import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const ML4K_ALLOWED_ORIGIN = 'https://machinelearningforkids.co.uk';
const VALID_ML4K_LABELS = new Set([
  'PRODUCT_INQUIRY',
  'PRICE_INQUIRY',
  'STORE_INFORMATION',
  'ORDERING_INQUIRY',
  'PRODUCT_AVAILABILITY',
]);

function getSanitizedMl4kKey(): string | null {
  const raw = process.env.ML4K_API_KEY?.trim();
  if (!raw || raw === 'MY_ML4K_API_KEY') {
    return null;
  }
  // Prevent path traversal or unexpected URL characters in API key
  if (!/^[a-zA-Z0-9_-]{8,128}$/.test(raw)) {
    return null;
  }
  return raw;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/ml4k-status', (_req, res) => {
    const key = getSanitizedMl4kKey();
    res.json({ configured: Boolean(key) });
  });

  app.post('/api/classify', async (req, res) => {
    const rawMessage = req.body?.message;
    if (typeof rawMessage !== 'string') {
      res.status(400).json({ error: 'Message must be a text string.' });
      return;
    }

    const text = rawMessage.trim().slice(0, 500);
    if (!text) {
      res.status(400).json({ error: 'Message cannot be empty.' });
      return;
    }

    const apiKey = getSanitizedMl4kKey();
    if (!apiKey) {
      res.json({
        source: 'local',
        configured: false,
        prediction: null,
      });
      return;
    }

    try {
      const targetUrl = new URL(
        `/api/scratch/${encodeURIComponent(apiKey)}/classify`,
        ML4K_ALLOWED_ORIGIN,
      );
      targetUrl.searchParams.set('data', text);

      const response = await fetch(targetUrl.toString(), {
        method: 'GET',
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(5000),
      });

      if (!response.ok) {
        res.json({
          source: 'local',
          configured: true,
          prediction: null,
          fallbackReason: `ML4K returned HTTP ${response.status}`,
        });
        return;
      }

      const payload: unknown = await response.json();
      if (!Array.isArray(payload) || payload.length === 0) {
        res.json({
          source: 'local',
          configured: true,
          prediction: null,
        });
        return;
      }

      const top = payload[0] as { class_name?: unknown; confidence?: unknown };
      const label =
        typeof top?.class_name === 'string'
          ? top.class_name.trim().toUpperCase().replace(/[\s-]+/g, '_')
          : '';
      const rawConfidence = typeof top?.confidence === 'number' ? top.confidence : 0;
      const normalizedConfidence = rawConfidence > 1 ? rawConfidence / 100 : rawConfidence;

      if (!VALID_ML4K_LABELS.has(label)) {
        res.json({
          source: 'local',
          configured: true,
          prediction: null,
        });
        return;
      }

      res.json({
        source: 'ml4k',
        configured: true,
        prediction: {
          label,
          confidence: Math.max(0, Math.min(1, normalizedConfidence)),
        },
      });
    } catch {
      res.json({
        source: 'local',
        configured: true,
        prediction: null,
        fallbackReason: 'ML4K request timed out or failed',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CakeSis server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
