import { Router } from 'express';
import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { UPLOAD_DIR } from '../config.js';
import { requireAuth } from '../middleware/auth.js';
import { run, one, all } from '../db/database.js';

fs.mkdirSync(UPLOAD_DIR, { recursive: true });
const ALLOWED = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg', '.mp4', '.webm', '.mp3']);
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now().toString(36)}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 80 * 1024 * 1024, files: 10 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED.has(ext)) return cb(new Error('Niedozwolony typ pliku.'));
    cb(null, true);
  }
});

const router = Router();
router.post('/', requireAuth, (req, res) => {
  upload.array('files', 10)(req, res, (error) => {
    if (error) return res.status(400).json({ error: error.message });
    const files = (req.files || []).map((f) => {
      const url = `/uploads/${f.filename}`;
      const type = f.mimetype.startsWith('video') ? 'video' : f.mimetype.startsWith('audio') ? 'audio' : 'image';
      return { url, name: f.originalname, size: f.size, type };
    });
    res.status(201).json({ files });
  });
});
router.get('/library', requireAuth, (req, res) => {
  const files = fs.readdirSync(UPLOAD_DIR).filter((f) => !f.startsWith('.')).map((name) => {
    const stat = fs.statSync(path.join(UPLOAD_DIR, name));
    return { name, url: `/uploads/${name}`, size: stat.size, createdAt: stat.birthtime };
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(files);
});
router.delete('/:name', requireAuth, (req, res) => {
  const safe = path.basename(req.params.name);
  const target = path.join(UPLOAD_DIR, safe);
  if (fs.existsSync(target)) fs.unlinkSync(target);
  res.json({ ok: true });
});

export { upload, one, all, run };
export default router;
