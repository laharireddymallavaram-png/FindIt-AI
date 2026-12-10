// Smart Search, AI Visual Image Matching, and Bilingual Greeting Assistant

(function () {
  const SYNONYM_MAP = {
    // Phones
    phone: ['mobile', 'smartphone', 'cell', 'android', 'iphone', 'ఫోన్', 'మొబైల్', 'సెల్'],
    mobile: ['phone', 'smartphone', 'ఫోన్', 'మొబైల్'],
    'ఫోన్': ['phone', 'mobile', 'smartphone'],
    'మొబైల్': ['phone', 'mobile', 'smartphone'],

    // Wallets
    wallet: ['purse', 'leather', 'cardholder', 'పర్సు', 'వాలెట్'],
    purse: ['wallet', 'పర్సు', 'వాలెట్'],
    'పర్సు': ['wallet', 'purse'],
    'వాలెట్': ['wallet', 'purse'],

    // ID Cards
    id: ['id-card', 'card', 'badge', 'lanyard', 'student', 'ఐడి', 'కార్డు'],
    card: ['id-card', 'id', 'badge', 'కార్డు'],
    'ఐడి': ['id-card', 'id', 'card'],
    'కార్డు': ['id-card', 'card'],

    // Books
    book: ['books', 'textbook', 'notebook', 'notes', 'పుస్తకం', 'పుస్తకాలు'],
    books: ['book', 'textbook', 'notebook', 'పుస్తకం', 'పుస్తకాలు'],
    'పుస్తకం': ['books', 'book', 'textbook'],
    'పుస్తకాలు': ['books', 'book', 'textbook'],

    // Keys
    key: ['keys', 'keychain', 'bike', 'hostel', 'తాళం', 'తాళాలు'],
    keys: ['key', 'keychain', 'తాళం', 'తాళాలు'],
    'తాళం': ['keys', 'key'],
    'తాళాలు': ['keys', 'key'],

    // Electronics
    earbuds: ['electronics', 'airpods', 'headphones', 'charger', 'ఇయర్‌బడ్స్'],
    electronics: ['earbuds', 'charger', 'watch', 'laptop', 'ఎలక్ట్రానిక్స్'],

    // Common colors & places (Telugu -> English)
    'నలుపు': ['black'],
    'తెలుపు': ['white'],
    'నీలం': ['blue'],
    'ఎరుపు': ['red'],
    'బ్రౌన్': ['brown'],
    'లైబ్రరీ': ['library'],
    'క్యాంటీన్': ['canteen'],
    'పార్కింగ్': ['parking'],
    'గేట్': ['gate']
  };

  const STOP_WORDS = new Set([
    'i', 'my', 'a', 'an', 'the', 'in', 'on', 'at', 'near', 'lost', 'found', 'is', 'was',
    'నా', 'ఒక', 'దగ్గర', 'పోయింది', 'దొరికింది'
  ]);

  function tokenize(text) {
    return String(text || '')
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\s-]/gu, ' ')
      .split(/\s+/)
      .filter((t) => t && !STOP_WORDS.has(t));
  }

  function expandTokens(tokens) {
    const expanded = new Set(tokens);
    tokens.forEach((tok) => {
      if (SYNONYM_MAP[tok]) {
        SYNONYM_MAP[tok].forEach((syn) => expanded.add(syn));
      }
    });
    return Array.from(expanded);
  }

  function editDistance(a, b) {
    const dp = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 0; j <= b.length; j++) dp[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        dp[i][j] =
          a[i - 1] === b[j - 1]
            ? dp[i - 1][j - 1]
            : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
    return dp[a.length][b.length];
  }

  // Lightweight similarity for minor spelling typos (e.g., walet -> wallet)
  function fuzzyTokenMatch(queryTok, targetText) {
    if (targetText.includes(queryTok)) return true;
    if (queryTok.length < 4) return false;
    const words = targetText.split(/\s+/);
    return words.some((w) => {
      if (Math.abs(w.length - queryTok.length) > 1) return false;
      return editDistance(queryTok, w) <= 1;
    });
  }

  function scoreTextMatch(query, item) {
    const rawTokens = tokenize(query);
    if (rawTokens.length === 0) return 0;
    const expanded = expandTokens(rawTokens);

    const fields = {
      title: String(item.title || '').toLowerCase(),
      category: String(item.category || '').toLowerCase(),
      color: String(item.color || '').toLowerCase(),
      location: String(item.location || '').toLowerCase(),
      description: String(item.description || '').toLowerCase()
    };

    const fullText = `${fields.title} ${fields.category} ${fields.color} ${fields.location} ${fields.description}`;
    let matchedCount = 0;
    let score = 0;

    rawTokens.forEach((tok) => {
      const variants = expandTokens([tok]);
      let hit = false;
      variants.forEach((v) => {
        if (fields.title.includes(v)) {
          score += 35;
          hit = true;
        } else if (fields.category.includes(v) || fields.color.includes(v)) {
          score += 28;
          hit = true;
        } else if (fields.location.includes(v) || fields.description.includes(v)) {
          score += 20;
          hit = true;
        } else if (fuzzyTokenMatch(v, fullText)) {
          score += 14;
          hit = true;
        }
      });
      if (hit) matchedCount++;
    });

    // Normalize bonus if multiple expanded tokens matched
    if (matchedCount === 0 && expanded.some((v) => fullText.includes(v))) {
      score += 15;
    }

    const maxPossible = rawTokens.length * 35;
    return Math.min(100, Math.round((score / Math.max(1, maxPossible)) * 100));
  }

  function smartSearchItems(items, query, typeFilter, categoryFilter) {
    const filtered = items.filter((item) => {
      if (typeFilter && typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (categoryFilter && categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      return true;
    });

    const trimmed = String(query || '').trim();
    if (!trimmed) return filtered;

    return filtered
      .map((item) => ({ item, score: scoreTextMatch(trimmed, item) }))
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((entry) => entry.item);
  }

  // --- AI Visual Image Feature Extraction (Canvas Color + Spatial Grid Signature) ---
  const fingerprintCache = new Map();

  function loadImageElement(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Could not load image'));
      img.src = src;
    });
  }

  async function extractImageFingerprint(src) {
    if (!src) return null;
    if (fingerprintCache.has(src)) return fingerprintCache.get(src);

    const img = await loadImageElement(src);
    const size = 32;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, size, size);

    const { data } = ctx.getImageData(0, 0, size, size);

    // 1. 27-bin quantized RGB color histogram (3x3x3)
    const hist = new Array(27).fill(0);
    // 2. 4x4 spatial grid average RGB + luminance (16 * 4 = 64 features)
    const grid = new Array(64).fill(0);
    const gridCounts = new Array(16).fill(0);

    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const idx = (y * size + x) * 4;
        const r = data[idx];
        const g = data[idx + 1];
        const b = data[idx + 2];
        const a = data[idx + 3];
        if (a < 30) continue;

        const rBin = Math.min(2, Math.floor((r / 256) * 3));
        const gBin = Math.min(2, Math.floor((g / 256) * 3));
        const bBin = Math.min(2, Math.floor((b / 256) * 3));
        hist[rBin * 9 + gBin * 3 + bBin] += 1;

        const gx = Math.floor(x / 8);
        const gy = Math.floor(y / 8);
        const cell = gy * 4 + gx;
        const base = cell * 4;
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;
        grid[base] += r / 255;
        grid[base + 1] += g / 255;
        grid[base + 2] += b / 255;
        grid[base + 3] += lum / 255;
        gridCounts[cell] += 1;
      }
    }

    const totalPixels = hist.reduce((s, v) => s + v, 0) || 1;
    const normHist = hist.map((v) => v / totalPixels);

    for (let c = 0; c < 16; c++) {
      const count = gridCounts[c] || 1;
      grid[c * 4] /= count;
      grid[c * 4 + 1] /= count;
      grid[c * 4 + 2] /= count;
      grid[c * 4 + 3] /= count;
    }

    // Combine weighted histogram and spatial grid into a single feature vector
    const vector = [
      ...normHist.map((v) => v * 1.4),
      ...grid.map((v) => v * 0.6)
    ];

    fingerprintCache.set(src, vector);
    return vector;
  }

  function cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
    let dot = 0;
    let magA = 0;
    let magB = 0;
    for (let i = 0; i < vecA.length; i++) {
      dot += vecA[i] * vecB[i];
      magA += vecA[i] * vecA[i];
      magB += vecB[i] * vecB[i];
    }
    if (!magA || !magB) return 0;
    return Math.max(0, Math.min(1, dot / (Math.sqrt(magA) * Math.sqrt(magB))));
  }

  async function findImageMatches(queryImgSrc, hintText, items, targetType) {
    const queryVec = await extractImageFingerprint(queryImgSrc);
    const candidates = items.filter((item) => !targetType || targetType === 'all' || item.type === targetType);

    const results = [];
    for (const item of candidates) {
      let visualScore = 0;
      try {
        const itemVec = await extractImageFingerprint(item.imageUrl);
        visualScore = Math.round(cosineSimilarity(queryVec, itemVec) * 100);
      } catch (e) {
        visualScore = 0;
      }

      const textScore = hintText && hintText.trim() ? scoreTextMatch(hintText, item) : null;
      const overallScore =
        textScore !== null
          ? Math.round(visualScore * 0.7 + textScore * 0.3)
          : visualScore;

      results.push({
        item,
        visualScore,
        textScore,
        overallScore
      });
    }

    return results.sort((a, b) => b.overallScore - a.overallScore).slice(0, 6);
  }

  // --- Bilingual Greeting & Help Assistant ---
  function generateAssistantReply(message, uiLang) {
    const text = String(message || '').trim();
    const lower = text.toLowerCase();
    const hasTelugu = /[\u0C00-\u0C7F]/.test(text);
    const replyLang = hasTelugu ? 'te' : uiLang;

    const isGreeting =
      /\b(hi|hello|hey|namaste|good morning|good afternoon|good evening|hii)\b/i.test(lower) ||
      /(నమస్కారం|నమస్తే|హాయ్|హలో|శుభోదయం)/.test(text);

    const mentionsLost =
      /\b(lost|missing|misplaced|dropped)\b/i.test(lower) ||
      /(పోయింది|పోగొట్టుకున్నాను|కనిపించడం)/.test(text);

    const mentionsFound =
      /\b(found|picked up|discovered)\b/i.test(lower) ||
      /(దొరికింది|దొరికాయి)/.test(text);

    const mentionsPhoto =
      /\b(photo|image|picture|match|scan)\b/i.test(lower) ||
      /(ఫోటో|చిత్రం)/.test(text);

    if (isGreeting && !mentionsLost && !mentionsFound) {
      if (replyLang === 'te') {
        return {
          text: 'నమస్కారం! 🙏 FindIt AI కి స్వాగతం. మీరు పోయిన వస్తువును వెతకాలా, లేదా దొరికిన వస్తువును నివేదించాలా?',
          actions: [
            { label: 'పోయిన వస్తువు నివేదించు', action: 'open-lost' },
            { label: 'దొరికిన వస్తువు నివేదించు', action: 'open-found' },
            { label: 'AI ఫోటో మ్యాచ్', action: 'goto-match' }
          ]
        };
      }
      return {
        text: 'Hello! 👋 Welcome to FindIt AI. How can I help you today? You can report an item, search in English or Telugu, or match a photo.',
        actions: [
          { label: 'Report Lost Item', action: 'open-lost' },
          { label: 'Report Found Item', action: 'open-found' },
          { label: 'Try AI Photo Match', action: 'goto-match' }
        ]
      };
    }

    if (mentionsLost) {
      const searchHint = tokenize(text).join(' ');
      if (replyLang === 'te') {
        return {
          text: 'మీ వస్తువు పోయినందుకు చింతిస్తున్నాము. ముందుగా దొరికిన వస్తువులలో వెతకండి లేదా కొత్త పోయిన నివేదికను నమోదు చేయండి.',
          actions: [
            { label: 'దొరికిన వాటిలో వెతకండి', action: 'search-found', query: searchHint },
            { label: 'పోయిన వస్తువు నివేదించు', action: 'open-lost' }
          ]
        };
      }
      return {
        text: 'Sorry to hear you lost an item! Let’s check existing Found items first, or you can post a Lost Item report right away.',
        actions: [
          { label: 'Search Found Items', action: 'search-found', query: searchHint },
          { label: 'Report Lost Item', action: 'open-lost' }
        ]
      };
    }

    if (mentionsFound) {
      if (replyLang === 'te') {
        return {
          text: 'చాలా మంచి పని చేశారు! దయచేసి దొరికిన వస్తువు వివరాలను ఒక రహస్య నిర్ధారణ ప్రశ్నతో నివేదించండి.',
          actions: [
            { label: 'దొరికిన వస్తువు నివేదించు', action: 'open-found' },
            { label: 'పోయిన వాటిలో చూడండి', action: 'search-lost', query: '' }
          ]
        };
      }
      return {
        text: 'Thank you for helping someone! Please report the Found item with a verification question so only the true owner can claim it.',
        actions: [
          { label: 'Report Found Item', action: 'open-found' },
          { label: 'Check Lost Reports', action: 'search-lost', query: '' }
        ]
      };
    }

    if (mentionsPhoto) {
      return {
        text:
          replyLang === 'te'
            ? 'AI ఫోటో మ్యాచింగ్ విభాగంలో మీ ఫోటోను అప్‌లోడ్ చేసి సరిపోయే వస్తువులను వెంటనే చూడండి.'
            : 'Head to the AI Image Matching studio below to upload a photo and compare it visually against reported items!',
        actions: [{ label: replyLang === 'te' ? 'AI ఫోటో మ్యాచ్ తెరవండి' : 'Go to AI Photo Match', action: 'goto-match' }]
      };
    }

    // Default helpful search redirect
    return {
      text:
        replyLang === 'te'
          ? `"${text}" కోసం వస్తువులలో వెతకాలా, లేదా సహాయ బటన్లను ఉపయోగించండి.`
          : `Want me to search FindIt AI for "${text}" or open a report form?`,
      actions: [
        { label: replyLang === 'te' ? `"${text}" వెతకండి` : `Search "${text}"`, action: 'search-all', query: text },
        { label: replyLang === 'te' ? 'పోయిన వస్తువు నివేదించు' : 'Report Lost', action: 'open-lost' }
      ]
    };
  }

  window.FindItAI = {
    smartSearchItems,
    findImageMatches,
    generateAssistantReply
  };
})();
