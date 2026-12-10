/**
 * FindIt AI - Smart Search & Filtering Engine
 * Supports English & Telugu synonym expansion, fuzzy keyword matching, and multi-filter ranking.
 */

window.FindItSearch = (() => {
  const SYNONYM_GROUPS = [
    ['phone', 'mobile', 'smartphone', 'cell', 'android', 'iphone', 'ఫోన్', 'మొబైల్'],
    ['id', 'card', 'identity', 'badge', 'lanyard', 'ఐడి', 'కార్డు'],
    ['wallet', 'purse', 'leather', 'bifold', 'పర్సు', 'వాలెట్'],
    ['book', 'textbook', 'notebook', 'notes', 'manual', 'పుస్తకం', 'నోట్స్'],
    ['key', 'keys', 'keychain', 'bike', 'తాళం', 'తాళాలు'],
    ['library', 'reading', 'block', 'లైబ్రరీ'],
    ['canteen', 'cafeteria', 'food', 'క్యాంటీన్'],
    ['blue', 'navy', 'నీలం'],
    ['black', 'dark', 'నలుపు'],
    ['brown', 'tan', 'గోధుమ'],
    ['red', 'crimson', 'ఎరుపు']
  ];

  function expandKeywords(query) {
    const tokens = String(query || '')
      .toLowerCase()
      .trim()
      .split(/\s+/)
      .filter(Boolean);

    const expanded = new Set(tokens);
    for (const token of tokens) {
      for (const group of SYNONYM_GROUPS) {
        if (group.some((word) => word.includes(token) || token.includes(word))) {
          group.forEach((word) => expanded.add(word));
        }
      }
    }
    return { tokens, expanded: Array.from(expanded) };
  }

  function filterAndRank(items, filters) {
    const { query = '', type = 'all', category = 'all', location = '' } = filters || {};
    const { tokens, expanded } = expandKeywords(query);
    const locQuery = location.toLowerCase().trim();

    const results = [];

    for (const item of items) {
      if (type !== 'all' && item.type !== type) continue;
      if (category !== 'all' && item.category !== category) continue;
      if (locQuery && !item.location.toLowerCase().includes(locQuery)) continue;

      if (tokens.length === 0) {
        results.push({ item, score: 1 });
        continue;
      }

      const haystack = [
        item.title,
        item.description,
        item.location,
        item.category.replace('_', ' '),
        item.reporterName
      ]
        .join(' ')
        .toLowerCase();

      let score = 0;
      for (const t of tokens) {
        if (haystack.includes(t)) score += 3;
      }
      for (const syn of expanded) {
        if (haystack.includes(syn)) score += 1;
      }

      if (score > 0) {
        results.push({ item, score });
      }
    }

    if (tokens.length > 0) {
      results.sort((a, b) => b.score - a.score);
    }

    return results.map((r) => r.item);
  }

  return { filterAndRank, expandKeywords };
})();
