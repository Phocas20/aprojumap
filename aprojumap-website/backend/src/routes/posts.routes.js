import { Router } from 'express';
import fs from 'fs/promises';
import path from 'path';
import { pool } from '../config/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { makeSlug } from '../utils/slug.js';

const router = Router();
const imageUrl = (filename) => `/uploads/${filename}`;

async function attachImages(posts, imagesPerPost = Infinity) {
  if (!posts.length) return posts;
  const ids = posts.map((p) => p.id);
  const placeholders = ids.map(() => '?').join(',');
  const [images] = await pool.query(
    `SELECT id, post_id, filename, original_name FROM post_images WHERE post_id IN (${placeholders}) ORDER BY id`,
    ids
  );
  const grouped = new Map();
  for (const image of images) {
    const list = grouped.get(String(image.post_id)) || [];
    if (list.length >= imagesPerPost) continue;
    list.push({ id: image.id, url: imageUrl(image.filename), originalName: image.original_name });
    grouped.set(String(image.post_id), list);
  }
  return posts.map((post) => ({ ...post, images: grouped.get(String(post.id)) || [] }));
}

router.get('/', asyncHandler(async (req, res) => {
  const search = String(req.query.search || '').trim();
  const category = String(req.query.category || '').trim();
  const where = ["p.status = 'published'"];
  const params = [];
  if (search) {
    where.push('(p.title LIKE ? OR p.excerpt LIKE ? OR p.content LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (category && category !== 'All') {
    where.push('p.category = ?');
    params.push(category);
  }
  const withImages = String(req.query.withImages || '').toLowerCase() === 'true';
  if (withImages) where.push('EXISTS (SELECT 1 FROM post_images pi WHERE pi.post_id = p.id)');

  const requestedLimit = Number.parseInt(req.query.limit, 10);
  const limit = Number.isFinite(requestedLimit) && requestedLimit > 0 ? Math.min(requestedLimit, 50) : null;
  const requestedOffset = Number.parseInt(req.query.offset, 10);
  const offset = Number.isFinite(requestedOffset) && requestedOffset > 0 ? requestedOffset : 0;
  const whereSql = where.join(' AND ');
  const fetchLimit = limit === null ? null : limit + 1;
  const paginationSql = fetchLimit === null ? '' : ' LIMIT ? OFFSET ?';
  const queryParams = fetchLimit === null ? params : [...params, fetchLimit, offset];
  const [posts] = await pool.query(
    `SELECT p.id, p.title, p.slug, p.excerpt, p.category, p.location,
      p.event_date AS eventDate, p.status, p.created_at AS createdAt,
      a.name AS author
     FROM posts p JOIN admins a ON a.id = p.created_by
     WHERE ${whereSql} ORDER BY p.created_at DESC${paginationSql}`,
    queryParams
  );
  const imageLimit = Number.parseInt(req.query.imageLimit, 10);
  const imagesPerPost = Number.isFinite(imageLimit) && imageLimit > 0 ? Math.min(imageLimit, 8) : Infinity;
  const hasMore = limit !== null && posts.length > limit;
  const visiblePosts = hasMore ? posts.slice(0, limit) : posts;
  res.json({ posts: await attachImages(visiblePosts, imagesPerPost), hasMore });
}));
router.get('/admin/all', requireAdmin, asyncHandler(async (_req, res) => {
  const [posts] = await pool.query(
    `SELECT p.id, p.title, p.slug, p.excerpt, p.content, p.category, p.location,
      p.event_date AS eventDate, p.status, p.created_at AS createdAt,
      a.name AS author
     FROM posts p JOIN admins a ON a.id = p.created_by ORDER BY p.created_at DESC`
  );
  res.json({ posts: await attachImages(posts) });
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const [posts] = await pool.execute(
    `SELECT p.id, p.title, p.slug, p.excerpt, p.content, p.category, p.location,
      p.event_date AS eventDate, p.status, p.created_at AS createdAt,
      a.name AS author
     FROM posts p JOIN admins a ON a.id = p.created_by
     WHERE p.id = ? AND p.status = 'published'`,
    [req.params.id]
  );
  if (!posts[0]) return res.status(404).json({ message: 'Activity not found.' });
  const [result] = await attachImages(posts);
  res.json({ post: result });
}));

router.post('/', requireAdmin, uploadImages.array('images', 8), asyncHandler(async (req, res) => {
  const { title, excerpt, content, category, location, eventDate, status } = req.body;
  if (!title?.trim() || !excerpt?.trim() || !content?.trim()) {
    return res.status(400).json({ message: 'Title, short summary, and story are required.' });
  }
  const [result] = await pool.execute(
    `INSERT INTO posts (title, slug, excerpt, content, category, location, event_date, status, created_by)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [title.trim(), makeSlug(title), excerpt.trim(), content.trim(), category || 'Community',
      location || null, eventDate || null, status === 'draft' ? 'draft' : 'published', req.admin.id]
  );
  for (const file of req.files || []) {
    await pool.execute(
      'INSERT INTO post_images (post_id, filename, original_name) VALUES (?, ?, ?)',
      [result.insertId, file.filename, file.originalname]
    );
  }
  res.status(201).json({ message: 'Activity saved successfully.', id: result.insertId });
}));

router.put('/:id', requireAdmin, uploadImages.array('images', 8), asyncHandler(async (req, res) => {
  const { title, excerpt, content, category, location, eventDate, status } = req.body;
  const newFiles = req.files || [];
  if (!title?.trim() || !excerpt?.trim() || !content?.trim()) {
    return res.status(400).json({ message: 'Title, short summary, and story are required.' });
  }

  const connection = await pool.getConnection();
  let oldImages = [];
  try {
    await connection.beginTransaction();
    const [existing] = await connection.execute('SELECT id FROM posts WHERE id = ? FOR UPDATE', [req.params.id]);
    if (!existing.length) {
      await connection.rollback();
      await Promise.all(newFiles.map((file) => fs.unlink(file.path).catch(() => {})));
      return res.status(404).json({ message: 'Activity not found.' });
    }

    await connection.execute(
      `UPDATE posts SET title=?, excerpt=?, content=?, category=?, location=?, event_date=?, status=?
       WHERE id=?`,
      [title.trim(), excerpt.trim(), content.trim(), category || 'Community', location || null,
        eventDate || null, status === 'draft' ? 'draft' : 'published', req.params.id]
    );

    // Uploading new photos replaces the current photo set; no files means keep existing photos.
    if (newFiles.length) {
      [oldImages] = await connection.execute('SELECT filename FROM post_images WHERE post_id = ?', [req.params.id]);
      await connection.execute('DELETE FROM post_images WHERE post_id = ?', [req.params.id]);
      for (const file of newFiles) {
        await connection.execute(
          'INSERT INTO post_images (post_id, filename, original_name) VALUES (?, ?, ?)',
          [req.params.id, file.filename, file.originalname]
        );
      }
    }

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    await Promise.all(newFiles.map((file) => fs.unlink(file.path).catch(() => {})));
    throw error;
  } finally {
    connection.release();
  }

  await Promise.all(oldImages.map(({ filename }) =>
    fs.unlink(path.resolve('uploads', filename)).catch(() => {})
  ));
  res.json({ message: 'Activity updated successfully.', photosReplaced: newFiles.length > 0, photoCount: newFiles.length });
}));
router.delete('/:id', requireAdmin, asyncHandler(async (req, res) => {
  const [images] = await pool.execute('SELECT filename FROM post_images WHERE post_id = ?', [req.params.id]);
  const [result] = await pool.execute('DELETE FROM posts WHERE id = ?', [req.params.id]);
  if (!result.affectedRows) return res.status(404).json({ message: 'Activity not found.' });
  await Promise.all(images.map(({ filename }) =>
    fs.unlink(path.resolve('uploads', filename)).catch(() => {})
  ));
  res.json({ message: 'Activity deleted successfully.' });
}));

export default router;






