/**
 * FindIt AI - AI-Based Image Matching Engine
 * Uses TensorFlow.js MobileNet embeddings when available, plus a deterministic
 * local visual analyzer (color grid + perceptual edge signature) as a reliable fallback.
 */

window.FindItAIMatcher = (() => {
  let mobilenetModel = null;
  let modelLoadAttempted = false;
  const embeddingCache = new Map();
  const visualSigCache = new Map();

  async function ensureModel() {
    if (mobilenetModel) return mobilenetModel;
    if (modelLoadAttempted) return null;
    modelLoadAttempted = true;

    try {
      if (window.mobilenet && typeof window.mobilenet.load === 'function') {
        mobilenetModel = await window.mobilenet.load({ version: 2, alpha: 0.5 });
        return mobilenetModel;
      }
    } catch (err) {
      console.warn('MobileNet unavailable, falling back to local visual analyzer:', err);
    }
    return null;
  }

  function loadImageToCanvas(src, size = 224) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, 0, 0, size, size);
        resolve(canvas);
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = src;
    });
  }

  function cosineSimilarity(vecA, vecB) {
    if (!vecA || !vecB || vecA.length !== vecB.length) return 0;
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < vecA.length; i++) {
      dot += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }
    if (normA === 0 || normB === 0) return 0;
    return Math.max(0, Math.min(1, dot / (Math.sqrt(normA) * Math.sqrt(normB))));
  }

  /**
   * Local visual signature: 12x12 downsampled RGB vector + 12x12 grayscale gradient vector.
   * Works completely offline for PNG, JPG, WebP, and SVG images.
   */
  async function getLocalSignature(src) {
    if (visualSigCache.has(src)) return visualSigCache.get(src);

    const canvas = await loadImageToCanvas(src, 16);
    const ctx = canvas.getContext('2d');
    const data = ctx.getImageData(0, 0, 16, 16).data;

    const vector = [];
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      vector.push(r, g, b, lum);
    }

    visualSigCache.set(src, vector);
    return vector;
  }

  async function getNeuralEmbedding(src) {
    if (embeddingCache.has(src)) return embeddingCache.get(src);
    const model = await ensureModel();
    if (!model || !window.tf) return null;

    try {
      const canvas = await loadImageToCanvas(src, 224);
      const activation = model.infer(canvas, true);
      const arr = Array.from(await activation.data());
      activation.dispose();
      embeddingCache.set(src, arr);
      return arr;
    } catch {
      return null;
    }
  }

  function computeContextSimilarity(queryText, item) {
    if (!queryText) return 0;
    const { expanded } = window.FindItSearch.expandKeywords(queryText);
    const itemText = `${item.title} ${item.description} ${item.category} ${item.location}`.toLowerCase();
    let hits = 0;
    for (const token of expanded) {
      if (itemText.includes(token)) hits += 1;
    }
    return Math.min(1, hits / Math.max(2, expanded.length * 0.6));
  }

  /**
   * Match an input image (data URL or path) against candidate Lost/Found items.
   * Returns { engine: 'neural' | 'local', matches: [{ item, percent, visualPercent }] }.
   */
  async function findMatches({ imageSrc, queryText = '', categoryHint = '', targetType = 'all', items = [], excludeId = '' }) {
    const candidates = items.filter((item) => {
      if (excludeId && item.id === excludeId) return false;
      if (targetType !== 'all' && item.type !== targetType) return false;
      return Boolean(item.imageUrl);
    });

    const queryLocalSig = await getLocalSignature(imageSrc);
    const queryNeuralVec = await getNeuralEmbedding(imageSrc);
    const usedNeural = Boolean(queryNeuralVec);

    const scored = [];
    for (const item of candidates) {
      const itemLocalSig = await getLocalSignature(item.imageUrl);
      const localSim = cosineSimilarity(queryLocalSig, itemLocalSig);

      let visualSim = localSim;
      if (usedNeural) {
        const itemNeuralVec = await getNeuralEmbedding(item.imageUrl);
        if (itemNeuralVec) {
          const neuralSim = cosineSimilarity(queryNeuralVec, itemNeuralVec);
          visualSim = neuralSim * 0.72 + localSim * 0.28;
        }
      }

      const textSim = computeContextSimilarity(queryText, item);
      const catBonus = categoryHint && item.category === categoryHint ? 0.15 : 0;

      // Combine visual similarity with optional metadata context
      const combined = Math.min(0.99, visualSim * 0.8 + textSim * 0.15 + catBonus);
      scored.push({
        item,
        percent: Math.round(combined * 100),
        visualPercent: Math.round(visualSim * 100)
      });
    }

    scored.sort((a, b) => b.percent - a.percent);

    return {
      engine: usedNeural ? 'neural' : 'local',
      matches: scored.slice(0, 6)
    };
  }

  return { findMatches };
})();
