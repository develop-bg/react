import { Router } from 'express';
import multer from 'multer';
import { existsSync, mkdirSync, readdirSync, writeFileSync, unlinkSync, statSync } from 'node:fs';
import { dirname, join, extname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { requireAdmin } from './auth.js';

const router = Router();
const __dirname = dirname(fileURLToPath(import.meta.url));
export const UPLOAD_DIR = join(__dirname, '..', 'uploads');
if (!existsSync(UPLOAD_DIR)) mkdirSync(UPLOAD_DIR, { recursive: true });

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 25 * 1024 * 1024 } });
const safeName = (n) => n.replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/-+/g, '-');

function nextFreeName(name) {
  const ext = extname(name); const base = basename(name, ext);
  let i = 1, candidate = name;
  while (existsSync(join(UPLOAD_DIR, candidate))) { candidate = `${base}-(${i})${ext}`; i++; }
  return candidate;
}

// List all media
router.get('/', requireAdmin, (_req, res) => {
  const files = readdirSync(UPLOAD_DIR).filter((f) => !f.startsWith('.')).map((f) => {
    const st = statSync(join(UPLOAD_DIR, f));
    return { name: f, url: '/uploads/' + f, size: st.size, modified: st.mtime };
  }).sort((a, b) => b.modified - a.modified);
  res.json(files);
});

// Check if a name exists (so the UI can warn before uploading)
router.get('/exists/:name', requireAdmin, (req, res) => {
  res.json({ exists: existsSync(join(UPLOAD_DIR, safeName(req.params.name))) });
});

// Upload. mode: 'rename' (default, auto -(1)), 'replace', or 'error'
router.post('/', requireAdmin, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Няма файл.' });
  const original = safeName(req.file.originalname);
  const mode = req.body.mode || 'rename';
  let finalName = original;
  const exists = existsSync(join(UPLOAD_DIR, original));

  if (exists) {
    if (mode === 'error') return res.status(409).json({ error: 'Файл с това име вече съществува.', exists: true, name: original });
    if (mode === 'rename') finalName = nextFreeName(original);
    // mode === 'replace' keeps the same name (overwrites)
  }
  writeFileSync(join(UPLOAD_DIR, finalName), req.file.buffer);
  res.status(201).json({ name: finalName, url: '/uploads/' + finalName, replaced: exists && mode === 'replace' });
});

router.delete('/:name', requireAdmin, (req, res) => {
  const p = join(UPLOAD_DIR, safeName(req.params.name));
  if (!existsSync(p)) return res.status(404).json({ error: 'Файлът не е намерен.' });
  unlinkSync(p);
  res.json({ ok: true });
});

export default router;
