/**
 * FindIt AI - Simple Zero-Dependency Node.js Server
 * Serves the frontend and provides REST endpoints for items, image uploads, and ownership claims.
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DATA_DIR = path.join(ROOT_DIR, 'data');
const UPLOADS_DIR = path.join(ROOT_DIR, 'uploads');
const ITEMS_FILE = path.join(DATA_DIR, 'items.json');
const CLAIMS_FILE = path.join(DATA_DIR, 'claims.json');

// Ensure required folders and data files exist on startup
for (const dir of [DATA_DIR, UPLOADS_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}
if (!fs.existsSync(ITEMS_FILE)) fs.writeFileSync(ITEMS_FILE, '[]', 'utf8');
if (!fs.existsSync(CLAIMS_FILE)) fs.writeFileSync(CLAIMS_FILE, '[]', 'utf8');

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

function readJson(filePath) {
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(raw || '[]');
  } catch {
    return [];
  }
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

function normalizeText(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}

/**
 * Strip private fields (like secretAnswer and raw contactInfo) before returning items publicly.
 * Contact info is revealed when a claim is verified.
 */
function sanitizeItem(item, claims = []) {
  const itemClaims = claims.filter((c) => c.itemId === item.id);
  const hasVerifiedClaim = itemClaims.some((c) => c.status === 'verified');
  return {
    id: item.id,
    type: item.type,
    title: item.title,
    category: item.category,
    description: item.description,
    location: item.location,
    date: item.date,
    reporterName: item.reporterName,
    secretQuestion: item.secretQuestion || 'Describe a unique detail or hidden mark on this item.',
    hasSecretAnswer: Boolean(item.secretAnswer && item.secretAnswer.trim()),
    imageUrl: item.imageUrl || '/sample-images/id-card.svg',
    status: item.status || 'open',
    createdAt: item.createdAt,
    claimCount: itemClaims.length,
    hasVerifiedClaim,
    contactInfo: hasVerifiedClaim ? item.contactInfo : null
  };
}

function parseJsonBody(req, maxBytes = 6 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large (max 6MB).'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new Error('Invalid JSON body.'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Save a base64 data URL (data:image/png;base64,...) into /uploads and return its public path.
 */
function saveBase64Image(dataUrl, prefix = 'img') {
  if (!dataUrl || typeof dataUrl !== 'string') return '';
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,(.+)$/i);
  if (!match) return '';

  const extMap = {
    png: '.png',
    jpeg: '.jpg',
    jpg: '.jpg',
    webp: '.webp',
    'svg+xml': '.svg'
  };
  const ext = extMap[match[1].toLowerCase()] || '.png';
  const fileName = `${prefix}-${Date.now()}-${crypto.randomBytes(3).toString('hex')}${ext}`;
  const filePath = path.join(UPLOADS_DIR, fileName);
  fs.writeFileSync(filePath, Buffer.from(match[2], 'base64'));
  return `/uploads/${fileName}`;
}

function serveStaticFile(reqPath, res) {
  const decodedPath = decodeURIComponent(reqPath.split('?')[0]);
  let targetFile;

  if (decodedPath.startsWith('/uploads/')) {
    const safeRel = path.normalize(decodedPath.replace(/^\/uploads\//, '')).replace(/^(\.\.[/\\])+/, '');
    targetFile = path.join(UPLOADS_DIR, safeRel);
    if (!targetFile.startsWith(UPLOADS_DIR)) {
      sendJson(res, 403, { error: 'Forbidden' });
      return;
    }
  } else {
    const relPath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
    const safeRel = path.normalize(relPath).replace(/^(\.\.[/\\])+/, '');
    targetFile = path.join(PUBLIC_DIR, safeRel);
    if (!targetFile.startsWith(PUBLIC_DIR)) {
      sendJson(res, 403, { error: 'Forbidden' });
      return;
    }
  }

  if (!fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const ext = path.extname(targetFile).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
  fs.createReadStream(targetFile).pipe(res);
}

async function handleApi(req, res, pathname, urlObj) {
  // Health check
  if (req.method === 'GET' && pathname === '/api/health') {
    return sendJson(res, 200, { ok: true });
  }

  // List all items (sanitized)
  if (req.method === 'GET' && pathname === '/api/items') {
    const items = readJson(ITEMS_FILE);
    const claims = readJson(CLAIMS_FILE);
    const sorted = [...items].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return sendJson(res, 200, { items: sorted.map((item) => sanitizeItem(item, claims)) });
  }

  // Report a new Lost or Found item
  if (req.method === 'POST' && pathname === '/api/items') {
    const body = await parseJsonBody(req);
    const type = body.type === 'found' ? 'found' : 'lost';
    const title = String(body.title || '').trim();
    const category = String(body.category || 'other').trim();
    const description = String(body.description || '').trim();
    const location = String(body.location || '').trim();
    const date = String(body.date || new Date().toISOString().slice(0, 10)).trim();
    const reporterName = String(body.reporterName || 'Anonymous').trim();
    const contactInfo = String(body.contactInfo || '').trim();

    if (!title || !description || !location || !contactInfo) {
      return sendJson(res, 400, { error: 'Title, description, location, and contact info are required.' });
    }

    let imageUrl = '';
    if (body.imageData) {
      imageUrl = saveBase64Image(body.imageData, type);
    }
    if (!imageUrl) {
      const defaultImages = {
        id_card: '/sample-images/id-card.svg',
        mobile: '/sample-images/mobile-phone.svg',
        wallet: '/sample-images/wallet.svg',
        books: '/sample-images/textbook.svg',
        keys: '/sample-images/keys.svg',
        other: '/sample-images/wallet.svg'
      };
      imageUrl = defaultImages[category] || '/sample-images/id-card.svg';
    }

    const newItem = {
      id: `item-${Date.now()}`,
      type,
      title,
      category,
      description,
      location,
      date,
      reporterName,
      contactInfo,
      secretQuestion: String(body.secretQuestion || '').trim() || 'Mention a unique mark or detail on this item.',
      secretAnswer: String(body.secretAnswer || '').trim(),
      imageUrl,
      status: 'open',
      createdAt: new Date().toISOString()
    };

    const items = readJson(ITEMS_FILE);
    items.unshift(newItem);
    writeJson(ITEMS_FILE, items);

    return sendJson(res, 201, { item: sanitizeItem(newItem, []) });
  }

  // Update item status (open / returned)
  const itemStatusMatch = pathname.match(/^\/api\/items\/([^/]+)\/status$/);
  if (req.method === 'PATCH' && itemStatusMatch) {
    const itemId = itemStatusMatch[1];
    const body = await parseJsonBody(req);
    const items = readJson(ITEMS_FILE);
    const idx = items.findIndex((i) => i.id === itemId);
    if (idx === -1) return sendJson(res, 404, { error: 'Item not found.' });

    items[idx].status = body.status === 'returned' ? 'returned' : 'open';
    writeJson(ITEMS_FILE, items);
    const claims = readJson(CLAIMS_FILE);
    return sendJson(res, 200, { item: sanitizeItem(items[idx], claims) });
  }

  // List claims (optionally filtered by ?itemId=)
  if (req.method === 'GET' && pathname === '/api/claims') {
    const itemId = urlObj.searchParams.get('itemId');
    const claims = readJson(CLAIMS_FILE);
    const filtered = itemId ? claims.filter((c) => c.itemId === itemId) : claims;
    return sendJson(res, 200, { claims: filtered });
  }

  // Submit an ownership verification claim
  if (req.method === 'POST' && pathname === '/api/claims') {
    const body = await parseJsonBody(req);
    const itemId = String(body.itemId || '').trim();
    const claimantName = String(body.claimantName || '').trim();
    const claimantContact = String(body.claimantContact || '').trim();
    const answer = String(body.answer || '').trim();
    const notes = String(body.notes || '').trim();

    if (!itemId || !claimantName || !claimantContact || !answer) {
      return sendJson(res, 400, { error: 'Item ID, your name, contact info, and verification answer are required.' });
    }

    const items = readJson(ITEMS_FILE);
    const item = items.find((i) => i.id === itemId);
    if (!item) return sendJson(res, 404, { error: 'Item not found.' });

    const proofImageUrl = body.proofImageData ? saveBase64Image(body.proofImageData, 'proof') : '';

    // Check automatic clue match if the reporter set a secret answer
    const expected = normalizeText(item.secretAnswer);
    const provided = normalizeText(answer);
    const isAutoVerified = Boolean(
      expected &&
        provided &&
        (provided === expected || provided.includes(expected) || (provided.length >= 3 && expected.includes(provided)))
    );

    const claim = {
      id: `claim-${Date.now()}`,
      itemId,
      claimantName,
      claimantContact,
      answer,
      notes,
      proofImageUrl,
      status: isAutoVerified ? 'verified' : 'pending',
      verificationMethod: isAutoVerified ? 'auto_clue_match' : 'manual_review',
      createdAt: new Date().toISOString()
    };

    const claims = readJson(CLAIMS_FILE);
    claims.unshift(claim);
    writeJson(CLAIMS_FILE, claims);

    return sendJson(res, 201, {
      claim,
      verified: isAutoVerified,
      contactInfo: isAutoVerified ? item.contactInfo : null
    });
  }

  // Reporter manual Approve / Reject of a pending claim
  const claimPatchMatch = pathname.match(/^\/api\/claims\/([^/]+)$/);
  if (req.method === 'PATCH' && claimPatchMatch) {
    const claimId = claimPatchMatch[1];
    const body = await parseJsonBody(req);
    const action = body.action; // 'approve' | 'reject'
    if (action !== 'approve' && action !== 'reject') {
      return sendJson(res, 400, { error: 'Action must be "approve" or "reject".' });
    }

    const claims = readJson(CLAIMS_FILE);
    const idx = claims.findIndex((c) => c.id === claimId);
    if (idx === -1) return sendJson(res, 404, { error: 'Claim not found.' });

    claims[idx].status = action === 'approve' ? 'verified' : 'rejected';
    claims[idx].verificationMethod = 'manual_review';
    writeJson(CLAIMS_FILE, claims);

    const items = readJson(ITEMS_FILE);
    const item = items.find((i) => i.id === claims[idx].itemId);

    return sendJson(res, 200, {
      claim: claims[idx],
      contactInfo: action === 'approve' && item ? item.contactInfo : null
    });
  }

  return sendJson(res, 404, { error: 'API route not found.' });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = urlObj.pathname;

    if (pathname.startsWith('/api/')) {
      await handleApi(req, res, pathname, urlObj);
    } else {
      serveStaticFile(pathname, res);
    }
  } catch (err) {
    console.error('Server error:', err);
    sendJson(res, 500, { error: err.message || 'Internal Server Error' });
  }
});

server.listen(PORT, () => {
  console.log(`FindIt AI server running at http://localhost:${PORT}`);
});
