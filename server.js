const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');
const DATA_DIR = path.join(__dirname, 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const ITEMS_FILE = path.join(DATA_DIR, 'items.json');

// Ensure required folders exist on startup
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(PUBLIC_DIR, { recursive: true });

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon'
};

function readItems() {
  try {
    const raw = fs.readFileSync(ITEMS_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    return [];
  }
}

function writeItems(items) {
  fs.writeFileSync(ITEMS_FILE, JSON.stringify(items, null, 2), 'utf8');
}

// Hide private verification answers and finder contact details until verified
function sanitizeItem(item) {
  const safe = { ...item };
  delete safe.verificationAnswer;
  if (safe.type === 'found' && !safe.verified) {
    delete safe.contact;
  }
  return safe;
}

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function readJsonBody(req, maxBytes = 6 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;

    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Request payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch (err) {
        reject(new Error('Invalid JSON payload'));
      }
    });

    req.on('error', reject);
  });
}

function saveBase64Image(dataUrl, itemId) {
  if (!dataUrl || typeof dataUrl !== 'string') return '';
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,([A-Za-z0-9+/=]+)$/i);
  if (!match) return '';

  const extMap = {
    png: 'png',
    jpeg: 'jpg',
    jpg: 'jpg',
    webp: 'webp',
    gif: 'gif',
    'svg+xml': 'svg'
  };
  const ext = extMap[match[1].toLowerCase()] || 'png';
  const fileName = `${itemId}.${ext}`;
  const filePath = path.join(UPLOADS_DIR, fileName);
  fs.writeFileSync(filePath, Buffer.from(match[2], 'base64'));
  return `/uploads/${fileName}`;
}

function normalizeAnswer(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\u0C00-\u0C7F\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !['the', 'and', 'with', 'inside', 'there', 'is', 'on', 'it', 'my', 'an', 'of', 'in'].includes(w));
}

// Check if claimant's answer reasonably matches the finder's secret answer
function verifyOwnershipAnswer(expected, provided) {
  const expectedClean = String(expected || '').trim().toLowerCase();
  const providedClean = String(provided || '').trim().toLowerCase();
  if (!expectedClean || !providedClean) return false;

  if (providedClean === expectedClean || providedClean.includes(expectedClean) || expectedClean.includes(providedClean)) {
    return true;
  }

  const expectedTokens = normalizeAnswer(expectedClean);
  const providedTokens = normalizeAnswer(providedClean);
  if (expectedTokens.length === 0 || providedTokens.length === 0) return false;

  const matches = expectedTokens.filter((token) =>
    providedTokens.some((p) => p === token || p.includes(token) || token.includes(p))
  );
  const ratio = matches.length / expectedTokens.length;
  return ratio >= 0.5;
}

function serveStaticFile(reqPath, res) {
  const safePath = path.posix.normalize(String(reqPath || '/').replace(/\\/g, '/')).replace(/^(\.\.\/)+/, '');
  let filePath;

  if (safePath.startsWith('/uploads/')) {
    const fileName = path.basename(safePath);
    filePath = path.join(UPLOADS_DIR, fileName);
  } else {
    const rel = safePath === '/' ? 'index.html' : safePath.replace(/^\/+/, '') || 'index.html';
    filePath = path.join(PUBLIC_DIR, rel);
  }

  // Prevent path traversal outside allowed directories
  if (!filePath.startsWith(PUBLIC_DIR) && !filePath.startsWith(UPLOADS_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  // API: Get all items (newest first)
  if (req.method === 'GET' && pathname === '/api/items') {
    const items = readItems()
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .map(sanitizeItem);
    return sendJson(res, 200, { items });
  }

  // API: Report a lost or found item
  if (req.method === 'POST' && pathname === '/api/items') {
    try {
      const body = await readJsonBody(req);
      const {
        type,
        title,
        category,
        color,
        location,
        date,
        description,
        contact,
        reporterName,
        verificationQuestion,
        verificationAnswer,
        imageData
      } = body;

      if (!title || !category || !location || !contact || !['lost', 'found'].includes(type)) {
        return sendJson(res, 400, { error: 'Missing required fields.' });
      }

      if (type === 'found' && (!verificationQuestion || !verificationAnswer)) {
        return sendJson(res, 400, { error: 'Found items require a verification question and answer.' });
      }

      const id = `item-${crypto.randomBytes(4).toString('hex')}`;
      const savedImage = saveBase64Image(imageData, id);

      const newItem = {
        id,
        type,
        title: String(title).trim(),
        category: String(category).trim(),
        color: String(color || '').trim(),
        location: String(location).trim(),
        date: date || new Date().toISOString().slice(0, 10),
        description: String(description || '').trim(),
        reporterName: String(reporterName || 'Campus User').trim(),
        contact: String(contact).trim(),
        imageUrl: savedImage || `/samples/${category}.svg`,
        verificationQuestion: type === 'found' ? String(verificationQuestion).trim() : '',
        verificationAnswer: type === 'found' ? String(verificationAnswer).trim() : '',
        verified: false,
        status: 'open',
        claims: [],
        createdAt: new Date().toISOString()
      };

      const items = readItems();
      items.unshift(newItem);
      writeItems(items);

      return sendJson(res, 201, { item: sanitizeItem(newItem) });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Unable to save item.' });
    }
  }

  // API: Submit an ownership verification claim for a found item
  const claimMatch = pathname.match(/^\/api\/items\/([^/]+)\/claim$/);
  if (req.method === 'POST' && claimMatch) {
    try {
      const itemId = claimMatch[1];
      const body = await readJsonBody(req);
      const { claimantName, claimantContact, answer, extraDetails } = body;

      if (!claimantName || !claimantContact || !answer) {
        return sendJson(res, 400, { error: 'Please provide your name, contact, and verification answer.' });
      }

      const items = readItems();
      const idx = items.findIndex((item) => item.id === itemId);
      if (idx === -1) {
        return sendJson(res, 404, { error: 'Item not found.' });
      }

      const item = items[idx];
      const isMatch = verifyOwnershipAnswer(item.verificationAnswer, answer);

      const claimRecord = {
        id: `claim-${crypto.randomBytes(3).toString('hex')}`,
        claimantName: String(claimantName).trim(),
        claimantContact: String(claimantContact).trim(),
        extraDetails: String(extraDetails || '').trim(),
        verified: isMatch,
        createdAt: new Date().toISOString()
      };

      item.claims = item.claims || [];
      item.claims.push(claimRecord);

      if (isMatch) {
        item.verified = true;
        item.status = 'claimed';
      }

      writeItems(items);

      return sendJson(res, 200, {
        verified: isMatch,
        contact: isMatch ? item.contact : null,
        reporterName: isMatch ? item.reporterName : null,
        item: sanitizeItem(item)
      });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Unable to process claim.' });
    }
  }

  // API: Notify owner that someone spotted/found their lost item, or mark returned
  const resolveMatch = pathname.match(/^\/api\/items\/([^/]+)\/resolve$/);
  if (req.method === 'POST' && resolveMatch) {
    try {
      const itemId = resolveMatch[1];
      const body = await readJsonBody(req);
      const items = readItems();
      const idx = items.findIndex((item) => item.id === itemId);
      if (idx === -1) {
        return sendJson(res, 404, { error: 'Item not found.' });
      }

      items[idx].status = body.status || 'returned';
      if (body.finderNote) {
        items[idx].finderNotes = items[idx].finderNotes || [];
        items[idx].finderNotes.push({
          note: String(body.finderNote).trim(),
          contact: String(body.finderContact || '').trim(),
          createdAt: new Date().toISOString()
        });
      }
      writeItems(items);
      return sendJson(res, 200, { item: sanitizeItem(items[idx]) });
    } catch (err) {
      return sendJson(res, 400, { error: err.message || 'Unable to update item.' });
    }
  }

  // Serve frontend & uploaded files
  serveStaticFile(pathname, res);
});

server.listen(PORT, () => {
  console.log(`FindIt AI running at http://localhost:${PORT}`);
});
