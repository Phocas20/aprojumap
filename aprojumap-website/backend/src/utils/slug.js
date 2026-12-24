import slugify from 'slugify';
export const makeSlug = (value) =>
  `${slugify(value, { lower: true, strict: true })}-${Date.now().toString(36)}`;
