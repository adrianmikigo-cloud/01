import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const ROOT = path.resolve(__dirname, '..');
export const PORT = Number(process.env.PORT || 8095);
export const JWT_SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me-32-characters';
export const PUBLIC_URL = (process.env.PUBLIC_URL || `http://localhost:${PORT}`).replace(/\/$/, '');
export const DB_PATH = process.env.DB_PATH || path.join(ROOT, 'data', 'portal.sqlite');
export const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(ROOT, 'storage', 'uploads');
export const IS_PROD = process.env.NODE_ENV === 'production';
