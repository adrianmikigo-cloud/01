import crypto from 'node:crypto';

export const slugify = (text) => String(text)
  .toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/ł/g, 'l')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/(^-|-$)/g, '')
  .slice(0, 90) || `wpis-${Date.now()}`;

export const parseJSON = (value, fallback) => {
  try { return JSON.parse(value); } catch { return fallback; }
};
export const asBool = (v) => (v === true || v === 1 || v === '1' || v === 'true' ? 1 : 0);
export const hashIp = (ip = '') => crypto.createHash('sha256').update(`${ip}|lb-portal`).digest('hex').slice(0, 32);
export const nowSql = () => new Date().toISOString().slice(0, 19).replace('T', ' ');
export const escapeXml = (s = '') => String(s).replace(/[<>&\"']/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '\"': '&quot;', "'": '&apos;' }[c]));

export function articleDTO(row) {
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    content: row.content,
    cover: row.cover,
    category: row.category_id ? { id: row.category_id, slug: row.category_slug, name: row.category_name, color: row.category_color } : null,
    tags: parseJSON(row.tags, []),
    status: row.status,
    featured: !!row.featured,
    publishAt: row.publish_at,
    author: row.author,
    views: row.views,
    isDemo: !!row.is_demo,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export const ARTICLE_SELECT = `
  SELECT a.*, c.slug AS category_slug, c.name AS category_name, c.color AS category_color
  FROM articles a LEFT JOIN categories c ON c.id = a.category_id`;

export function publishedWhere(alias = 'a') {
  return `(${alias}.status = 'published' OR (${alias}.status = 'scheduled' AND ${alias}.publish_at <= datetime('now')))`;
}
