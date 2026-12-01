import express from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const RSVP_CSV_PATH = path.resolve(DATA_DIR, 'rsvp_responses.csv');
const CSV_HEADER = '\uFEFFTimestamp,Guest Names,Attendance\n';
const DEFAULT_GOOGLE_SHEETS_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbzWf82K6QAXfbyYHtYWDaWJdueCu-bCVt8B5EqWcI9UCTynZ0EpzMncP0tJmhaOvJpT/exec';

function ensureCsvExists(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(RSVP_CSV_PATH)) {
    fs.writeFileSync(RSVP_CSV_PATH, CSV_HEADER, 'utf8');
  }
}

// Prevent spreadsheet formula injection
function sanitizeSpreadsheetText(value: string): string {
  const cleaned = value.replace(/[\r\n]+/g, ' ').trim();
  return /^[=+\-@\t]/.test(cleaned) ? `'${cleaned}` : cleaned;
}

function escapeCsvCell(value: string): string {
  const safe = sanitizeSpreadsheetText(value);
  return `"${safe.replace(/"/g, '""')}"`;
}

async function appendToGoogleSheet(payload: {
  timestamp: string;
  guests: string;
  attending: 'yes' | 'no';
  attendanceLabel: string;
}): Promise<void> {
  const webhookUrl = (
    process.env.GOOGLE_SHEETS_WEBHOOK_URL || DEFAULT_GOOGLE_SHEETS_WEBHOOK_URL
  ).trim();

  if (!webhookUrl.startsWith('https://script.google.com/macros/s/')) {
    throw new Error('Invalid Google Apps Script webhook URL configuration.');
  }

  const response = await fetch(webhookUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      timestamp: sanitizeSpreadsheetText(payload.timestamp),
      guests: sanitizeSpreadsheetText(payload.guests),
      attending: payload.attending,
      attendanceLabel: sanitizeSpreadsheetText(payload.attendanceLabel),
    }),
    redirect: 'follow',
    signal: AbortSignal.timeout(8000),
  });

  if (!response.ok) {
    throw new Error(`Google Sheets webhook responded with HTTP ${response.status}`);
  }

  const text = await response.text();
  let parsed: { ok?: boolean; error?: string };
  try {
    parsed = JSON.parse(text) as { ok?: boolean; error?: string };
  } catch {
    throw new Error(
      'Google Sheets script returned a non-JSON response. Please verify the Web App is deployed with access set to Anyone.'
    );
  }

  if (parsed.ok !== true) {
    throw new Error(parsed.error || 'Google Sheets script returned an error.');
  }
}

async function startServer() {
  ensureCsvExists();

  const app = express();
  app.use(express.json({ limit: '16kb' }));

  app.post('/api/rsvp', async (req, res) => {
    const body = req.body as { guests?: unknown; attending?: unknown };
    const rawGuests = typeof body?.guests === 'string' ? body.guests.trim() : '';
    const attending = body?.attending === 'yes' ? 'yes' : body?.attending === 'no' ? 'no' : null;

    if (!rawGuests || rawGuests.length > 200 || !attending) {
      res.status(400).json({ error: 'Please provide guest names (up to 200 characters) and attendance.' });
      return;
    }

    const timestamp = new Date().toISOString();
    const attendanceLabel = attending === 'yes' ? 'Joyfully Accepts' : 'Regretfully Declines';
    const row = `${escapeCsvCell(timestamp)},${escapeCsvCell(rawGuests)},${escapeCsvCell(attendanceLabel)}\n`;

    ensureCsvExists();
    fs.appendFileSync(RSVP_CSV_PATH, row, 'utf8');

    try {
      await appendToGoogleSheet({
        timestamp,
        guests: rawGuests,
        attending,
        attendanceLabel,
      });
    } catch (err) {
      console.error('Failed to sync RSVP to Google Sheets:', err);
      res.status(502).json({
        error: 'Unable to save your RSVP to Google Sheets right now. Please try again in a moment.',
      });
      return;
    }

    res.status(201).json({
      ok: true,
      entry: {
        guests: rawGuests,
        attending,
        submittedAt: new Date().toLocaleDateString(),
      },
    });
  });

  app.get('/api/rsvp/export', (_req, res) => {
    ensureCsvExists();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="rsvp-responses.csv"');
    res.sendFile(RSVP_CSV_PATH);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
