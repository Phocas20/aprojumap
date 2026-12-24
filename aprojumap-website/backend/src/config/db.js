import mysql from 'mysql2/promise';

export const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4'
});

export async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(190) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL,
      role ENUM('admin') NOT NULL DEFAULT 'admin',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS posts (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(220) NOT NULL,
      slug VARCHAR(255) NOT NULL UNIQUE,
      excerpt VARCHAR(500) NOT NULL,
      content LONGTEXT NOT NULL,
      category VARCHAR(80) NOT NULL DEFAULT 'Community',
      location VARCHAR(180) NULL,
      event_date DATE NULL,
      status ENUM('published','draft') NOT NULL DEFAULT 'published',
      created_by INT UNSIGNED NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
      CONSTRAINT fk_posts_admin FOREIGN KEY (created_by) REFERENCES admins(id) ON DELETE RESTRICT,
      INDEX idx_posts_status_date (status, created_at)
    ) ENGINE=InnoDB
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS post_images (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      post_id BIGINT UNSIGNED NOT NULL,
      filename VARCHAR(255) NOT NULL,
      original_name VARCHAR(255) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_images_post FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS password_resets (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      admin_id INT UNSIGNED NOT NULL,
      token_hash CHAR(64) NOT NULL UNIQUE,
      expires_at DATETIME NOT NULL,
      used_at DATETIME NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_resets_admin FOREIGN KEY (admin_id) REFERENCES admins(id) ON DELETE CASCADE,
      INDEX idx_resets_admin (admin_id)
    ) ENGINE=InnoDB
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(120) NOT NULL,
      email VARCHAR(190) NOT NULL,
      phone VARCHAR(40) NULL,
      subject VARCHAR(180) NOT NULL,
      message TEXT NOT NULL,
      is_read TINYINT(1) NOT NULL DEFAULT 0,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_contact_read (is_read, created_at)
    ) ENGINE=InnoDB
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id TINYINT UNSIGNED NOT NULL PRIMARY KEY,
      email VARCHAR(190) NOT NULL,
      phone_display VARCHAR(40) NOT NULL,
      phone_link VARCHAR(40) NOT NULL,
      address TEXT NOT NULL,
      theme VARCHAR(16) NOT NULL DEFAULT 'ocean',
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB
  `);
  const [themeColumn] = await pool.query("SHOW COLUMNS FROM site_settings LIKE 'theme'");
  if (!themeColumn.length) {
    await pool.query("ALTER TABLE site_settings ADD COLUMN theme VARCHAR(16) NOT NULL DEFAULT 'ocean'");
  }
  await pool.execute(
    `INSERT IGNORE INTO site_settings (id, email, phone_display, phone_link, address)
     VALUES (1, ?, ?, ?, ?)`,
    ['aprojumap5@gmail.com', '0788 301 429', '+250788301429', 'Village Bigangara, Cellule Gatobotobo\nSecteur Mbazi, District de Huye\nProvince du Sud, Rwanda']
  );
  const [admins] = await pool.execute('SELECT id FROM admins WHERE email = ?', [
    process.env.ADMIN_EMAIL
  ]);
  if (admins.length === 0) {
    const bcrypt = await import('bcryptjs');
    const passwordHash = await bcrypt.default.hash(process.env.ADMIN_PASSWORD, 12);
    await pool.execute(
      'INSERT INTO admins (name, email, password_hash) VALUES (?, ?, ?)',
      [process.env.ADMIN_NAME, process.env.ADMIN_EMAIL, passwordHash]
    );
    console.log(`Initial administrator created: ${process.env.ADMIN_EMAIL}`);
  }
}



