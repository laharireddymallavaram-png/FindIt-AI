/**
 * FindIt AI - Main Frontend Application Controller
 */

(() => {
  const { translations, getTimeGreeting, getGreetingReply } = window.FindItI18n;

  const state = {
    lang: localStorage.getItem('findit_lang') || 'en',
    items: [],
    claims: [],
    filters: {
      query: '',
      type: 'all',
      category: 'all',
      location: ''
    },
    reportImageData: '',
    aiQueryImageSrc: '',
    aiQueryText: '',
    aiQueryCategory: '',
    aiExcludeId: ''
  };

  function t(key) {
    return translations[state.lang]?.[key] || translations.en[key] || key;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message) {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.classList.remove('hidden');
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => toast.classList.add('hidden'), 3600);
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  /* ---------------- Language / i18n ---------------- */
  function applyTranslations() {
    document.documentElement.lang = state.lang;

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      el.textContent = t(key);
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const key = el.getAttribute('data-i18n-placeholder');
      el.setAttribute('placeholder', t(key));
    });

    document.getElementById('heroGreetingPill').textContent = getTimeGreeting(state.lang);
    updateReportModalHeading();
    renderItems();
    populateAiSampleSelect();
  }

  function toggleLanguage() {
    state.lang = state.lang === 'en' ? 'te' : 'en';
    localStorage.setItem('findit_lang', state.lang);
    applyTranslations();
  }

  /* ---------------- Data Loading & Stats ---------------- */
  async function loadData() {
    const [itemsRes, claimsRes] = await Promise.all([
      fetch('/api/items').then((r) => r.json()),
      fetch('/api/claims').then((r) => r.json())
    ]);
    state.items = itemsRes.items || [];
    state.claims = claimsRes.claims || [];
    renderStats();
    renderItems();
    populateAiSampleSelect();
  }

  function renderStats() {
    const total = state.items.length;
    const lost = state.items.filter((i) => i.type === 'lost').length;
    const found = state.items.filter((i) => i.type === 'found').length;
    const verified = state.claims.filter((c) => c.status === 'verified').length;

    document.getElementById('statTotal').textContent = total;
    document.getElementById('statLost').textContent = lost;
    document.getElementById('statFound').textContent = found;
    document.getElementById('statVerified').textContent = verified;
  }

  /* ---------------- Item Feed & Smart Search ---------------- */
  function renderItems() {
    const grid = document.getElementById('itemsGrid');
    const empty = document.getElementById('emptyItemsState');
    const filtered = window.FindItSearch.filterAndRank(state.items, state.filters);

    if (filtered.length === 0) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = filtered
      .map((item) => {
        const typeBadge =
          item.type === 'lost'
            ? `<span class="badge badge-lost badge-pos">${escapeHtml(t('statusLost'))}</span>`
            : `<span class="badge badge-found badge-pos">${escapeHtml(t('statusFound'))}</span>`;

        let rightBadge = '';
        if (item.status === 'returned') {
          rightBadge = `<span class="badge badge-returned badge-right">${escapeHtml(t('statusReturned'))}</span>`;
        } else if (item.hasVerifiedClaim) {
          rightBadge = `<span class="badge badge-verified badge-right">${escapeHtml(t('statusVerified'))}</span>`;
        }

        const catLabel = t(`cat_${item.category}`);

        return `
          <article class="item-card">
            <div class="item-thumb-wrap">
              <img class="item-thumb" src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" />
              ${typeBadge}
              ${rightBadge}
            </div>
            <div class="item-body">
              <div class="item-meta">
                <span>${escapeHtml(catLabel)}</span>
                <span>${escapeHtml(item.date)}</span>
              </div>
              <h3 class="item-title">${escapeHtml(item.title)}</h3>
              <p class="item-desc">${escapeHtml(item.description)}</p>
              <div class="item-loc">📍 ${escapeHtml(item.location)}</div>
              <div class="item-actions">
                <button type="button" class="btn btn-primary btn-sm" data-view-item="${escapeHtml(item.id)}">
                  ${escapeHtml(t('btnViewVerify'))}
                </button>
                <button type="button" class="btn btn-outline btn-sm" data-ai-item="${escapeHtml(item.id)}">
                  ${escapeHtml(t('btnFindMatches'))}
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  /* ---------------- Modals ---------------- */
  function openModal(id) {
    document.getElementById(id).classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id).classList.add('hidden');
  }

  function updateReportModalHeading() {
    const type = document.getElementById('reportType').value;
    document.getElementById('reportModalTitle').textContent =
      type === 'found' ? t('reportFoundTitle') : t('reportLostTitle');
  }

  function openReportModal(type = 'lost') {
    document.getElementById('reportType').value = type;
    document.querySelectorAll('[data-report-type]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-report-type') === type);
    });
    document.getElementById('reportDate').value = new Date().toISOString().slice(0, 10);
    updateReportModalHeading();
    openModal('reportModal');
  }

  async function handleReportSubmit(e) {
    e.preventDefault();

    const payload = {
      type: document.getElementById('reportType').value,
      title: document.getElementById('reportTitle').value.trim(),
      category: document.getElementById('reportCategory').value,
      date: document.getElementById('reportDate').value,
      location: document.getElementById('reportLocation').value.trim(),
      description: document.getElementById('reportDescription').value.trim(),
      reporterName: document.getElementById('reportName').value.trim(),
      contactInfo: document.getElementById('reportContact').value.trim(),
      secretQuestion: document.getElementById('reportSecretQ').value.trim(),
      secretAnswer: document.getElementById('reportSecretA').value.trim(),
      imageData: state.reportImageData
    };

    const res = await fetch('/api/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Could not save report.');
      return;
    }

    // Reset form & close modal
    document.getElementById('reportForm').reset();
    state.reportImageData = '';
    document.getElementById('reportPhotoPreview').classList.add('hidden');
    closeModal('reportModal');
    showToast(t('toastReportSaved'));

    await loadData();

    // Auto-run AI image match against opposite type (lost <-> found)
    const created = data.item;
    if (created && created.imageUrl) {
      const oppositeType = created.type === 'lost' ? 'found' : 'lost';
      triggerAiMatchForItem(created, oppositeType);
    }
  }

  /* ---------------- Ownership Verification & Detail Modal ---------------- */
  async function openDetailModal(itemId) {
    const item = state.items.find((i) => i.id === itemId);
    if (!item) return;

    const claimsRes = await fetch(`/api/claims?itemId=${encodeURIComponent(itemId)}`).then((r) => r.json());
    const itemClaims = claimsRes.claims || [];

    const contactHtml = item.contactInfo
      ? `<div class="contact-box unlocked"><strong>${escapeHtml(t('labelContactUnlocked'))}:</strong><br/>${escapeHtml(item.contactInfo)}</div>`
      : `<div class="contact-box locked">🔒 ${escapeHtml(t('labelContactLocked'))}</div>`;

    const claimsRowsHtml =
      itemClaims.length === 0
        ? `<p class="hint-text">${escapeHtml(t('noClaimsYet'))}</p>`
        : itemClaims
            .map((c) => {
              const badgeCls =
                c.status === 'verified'
                  ? 'badge-verified'
                  : c.status === 'rejected'
                  ? 'badge-rejected'
                  : 'badge-pending';
              const statusText =
                c.status === 'verified'
                  ? t('statusVerified')
                  : c.status === 'rejected'
                  ? t('statusRejected')
                  : t('statusPending');

              const actionsHtml =
                c.status === 'pending'
                  ? `<div style="display:flex;gap:0.4rem;">
                      <button type="button" class="btn btn-success btn-sm" data-claim-action="approve" data-claim-id="${escapeHtml(c.id)}" data-item-id="${escapeHtml(item.id)}">${escapeHtml(t('btnApprove'))}</button>
                      <button type="button" class="btn btn-danger btn-sm" data-claim-action="reject" data-claim-id="${escapeHtml(c.id)}" data-item-id="${escapeHtml(item.id)}">${escapeHtml(t('btnReject'))}</button>
                    </div>`
                  : '';

              return `
                <div class="claim-row">
                  <div>
                    <strong>${escapeHtml(c.claimantName)}</strong>
                    <span class="badge ${badgeCls}">${escapeHtml(statusText)}</span>
                    <div class="hint-text">Answer: "${escapeHtml(c.answer)}" ${c.notes ? `| ${escapeHtml(c.notes)}` : ''}</div>
                    <div class="hint-text">Contact: ${escapeHtml(c.claimantContact)}</div>
                  </div>
                  ${actionsHtml}
                </div>
              `;
            })
            .join('');

    const body = document.getElementById('detailModalBody');
    body.innerHTML = `
      <div class="detail-top">
        <img class="detail-img" src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" />
        <div>
          <span class="badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}">
            ${escapeHtml(item.type === 'lost' ? t('statusLost') : t('statusFound'))}
          </span>
          ${item.status === 'returned' ? `<span class="badge badge-returned">${escapeHtml(t('statusReturned'))}</span>` : ''}
          <h3 style="margin:0.45rem 0 0.35rem;">${escapeHtml(item.title)}</h3>
          <p style="margin:0 0 0.65rem;color:var(--muted);">${escapeHtml(item.description)}</p>
          <div class="hint-text"><strong>${escapeHtml(t('labelLocation'))}:</strong> ${escapeHtml(item.location)}</div>
          <div class="hint-text"><strong>${escapeHtml(t('labelDate'))}:</strong> ${escapeHtml(item.date)}</div>
          <div class="hint-text"><strong>${escapeHtml(t('labelReportedBy'))}:</strong> ${escapeHtml(item.reporterName)}</div>
          ${contactHtml}
          ${
            item.status !== 'returned'
              ? `<div style="margin-top:0.75rem;">
                  <button type="button" class="btn btn-outline btn-sm" id="markReturnedBtn" data-item-id="${escapeHtml(item.id)}">
                    ✓ ${escapeHtml(t('btnMarkReturned'))}
                  </button>
                </div>`
              : ''
          }
        </div>
      </div>

      <hr class="divider" />

      <h4 style="margin:0 0 0.65rem;">${escapeHtml(t('claimSectionTitle'))}</h4>
      <form id="claimForm" class="form-grid" data-item-id="${escapeHtml(item.id)}">
        <div class="secret-box">
          <strong>${escapeHtml(t('labelVerificationQ'))}:</strong>
          <span>${escapeHtml(item.secretQuestion)}</span>
        </div>

        <div class="two-col">
          <label class="field">
            <span>${escapeHtml(t('fieldClaimantName'))}</span>
            <input type="text" id="claimantName" required />
          </label>
          <label class="field">
            <span>${escapeHtml(t('fieldClaimantContact'))}</span>
            <input type="text" id="claimantContact" required />
          </label>
        </div>

        <label class="field">
          <span>${escapeHtml(t('fieldClaimAnswer'))}</span>
          <input type="text" id="claimAnswer" required />
        </label>

        <label class="field">
          <span>${escapeHtml(t('fieldClaimNotes'))}</span>
          <input type="text" id="claimNotes" />
        </label>

        <button type="submit" class="btn btn-primary">${escapeHtml(t('btnSubmitClaim'))}</button>
      </form>

      <hr class="divider" />

      <h4 style="margin:0 0 0.35rem;">${escapeHtml(t('claimsHistoryTitle'))}</h4>
      <div class="claims-list">${claimsRowsHtml}</div>
    `;

    openModal('detailModal');
  }

  async function handleDetailModalEvents(e) {
    // Mark returned
    const returnBtn = e.target.closest('#markReturnedBtn');
    if (returnBtn) {
      const itemId = returnBtn.getAttribute('data-item-id');
      await fetch(`/api/items/${encodeURIComponent(itemId)}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'returned' })
      });
      showToast(t('toastItemReturned'));
      await loadData();
      openDetailModal(itemId);
      return;
    }

    // Approve / Reject claim
    const claimBtn = e.target.closest('[data-claim-action]');
    if (claimBtn) {
      const claimId = claimBtn.getAttribute('data-claim-id');
      const action = claimBtn.getAttribute('data-claim-action');
      const itemId = claimBtn.getAttribute('data-item-id');

      const res = await fetch(`/api/claims/${encodeURIComponent(claimId)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      if (res.ok) {
        showToast(action === 'approve' ? t('toastClaimApproved') : t('toastClaimRejected'));
        await loadData();
        openDetailModal(itemId);
      }
    }
  }

  async function handleClaimSubmit(e) {
    if (e.target.id !== 'claimForm') return;
    e.preventDefault();

    const itemId = e.target.getAttribute('data-item-id');
    const payload = {
      itemId,
      claimantName: document.getElementById('claimantName').value.trim(),
      claimantContact: document.getElementById('claimantContact').value.trim(),
      answer: document.getElementById('claimAnswer').value.trim(),
      notes: document.getElementById('claimNotes').value.trim()
    };

    const res = await fetch('/api/claims', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Failed to submit claim.');
      return;
    }

    showToast(data.verified ? t('toastClaimVerified') : t('toastClaimPending'));
    await loadData();
    openDetailModal(itemId);
  }

  /* ---------------- AI-Based Image Matching ---------------- */
  function populateAiSampleSelect() {
    const select = document.getElementById('aiSampleSelect');
    const current = select.value;
    select.innerHTML = `<option value="">-- Select --</option>`;
    for (const item of state.items) {
      const opt = document.createElement('option');
      opt.value = item.id;
      opt.textContent = `[${item.type.toUpperCase()}] ${item.title}`;
      select.appendChild(opt);
    }
    if (current) select.value = current;
  }

  async function runAiMatching() {
    const resultsEl = document.getElementById('aiMatchResults');
    const engineBadge = document.getElementById('aiEngineBadge');
    const targetType = document.getElementById('aiTargetType').value;

    if (!state.aiQueryImageSrc) {
      resultsEl.innerHTML = `<p class="muted-center">${escapeHtml(t('aiNoMatches'))}</p>`;
      return;
    }

    resultsEl.innerHTML = `<p class="muted-center">${escapeHtml(t('aiAnalyzing'))}</p>`;

    const { engine, matches } = await window.FindItAIMatcher.findMatches({
      imageSrc: state.aiQueryImageSrc,
      queryText: state.aiQueryText,
      categoryHint: state.aiQueryCategory,
      targetType,
      items: state.items,
      excludeId: state.aiExcludeId
    });

    engineBadge.textContent = engine === 'neural' ? t('aiEngineNeural') : t('aiEngineLocal');
    engineBadge.classList.remove('hidden');

    if (matches.length === 0) {
      resultsEl.innerHTML = `<p class="muted-center">${escapeHtml(t('noItemsFound'))}</p>`;
      return;
    }

    resultsEl.innerHTML = matches
      .map(
        ({ item, percent }) => `
        <div class="match-card">
          <div class="match-top">
            <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" />
            <div>
              <span class="badge ${item.type === 'lost' ? 'badge-lost' : 'badge-found'}">
                ${escapeHtml(item.type === 'lost' ? t('statusLost') : t('statusFound'))}
              </span>
              <strong style="display:block;margin-top:4px;">${escapeHtml(item.title)}</strong>
              <small class="hint-text">📍 ${escapeHtml(item.location)}</small>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;font-size:0.84rem;font-weight:700;">
            <span>${escapeHtml(t('aiMatchScore'))}</span>
            <span>${percent}%</span>
          </div>
          <div class="score-bar-bg">
            <div class="score-bar-fill" style="width:${percent}%;"></div>
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-view-item="${escapeHtml(item.id)}">
            ${escapeHtml(t('btnViewVerify'))}
          </button>
        </div>
      `
      )
      .join('');
  }

  function triggerAiMatchForItem(item, targetType = 'all') {
    state.aiQueryImageSrc = item.imageUrl;
    state.aiQueryText = `${item.title} ${item.description}`;
    state.aiQueryCategory = item.category;
    state.aiExcludeId = item.id;

    const preview = document.getElementById('aiPreviewImg');
    preview.src = item.imageUrl;
    preview.classList.remove('hidden');
    document.getElementById('aiSampleSelect').value = item.id;
    document.getElementById('aiTargetType').value = targetType;

    document.getElementById('ai-match-section').scrollIntoView({ behavior: 'smooth' });
    runAiMatching();
  }

  /* ---------------- Greeting Assistant ---------------- */
  function appendAssistantMsg(text, sender = 'bot') {
    const box = document.getElementById('assistantMessages');
    const div = document.createElement('div');
    div.className = `msg-bubble ${sender === 'user' ? 'msg-user' : 'msg-bot'}`;
    div.textContent = text;
    box.appendChild(div);
    box.scrollTop = box.scrollHeight;
  }

  function initAssistant() {
    const box = document.getElementById('assistantMessages');
    box.innerHTML = '';
    appendAssistantMsg(getGreetingReply('hi', state.lang), 'bot');
  }

  function sendAssistantText(text) {
    const clean = text.trim();
    if (!clean) return;
    appendAssistantMsg(clean, 'user');
    setTimeout(() => {
      appendAssistantMsg(getGreetingReply(clean, state.lang), 'bot');
    }, 180);
  }

  /* ---------------- Event Bindings ---------------- */
  function bindEvents() {
    document.getElementById('langToggleBtn').addEventListener('click', () => {
      toggleLanguage();
      initAssistant();
    });

    // Open Report Modals
    document.getElementById('navReportLostBtn').addEventListener('click', () => openReportModal('lost'));
    document.getElementById('heroLostBtn').addEventListener('click', () => openReportModal('lost'));
    document.getElementById('navReportFoundBtn').addEventListener('click', () => openReportModal('found'));
    document.getElementById('heroFoundBtn').addEventListener('click', () => openReportModal('found'));

    document.querySelectorAll('[data-report-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const type = btn.getAttribute('data-report-type');
        document.getElementById('reportType').value = type;
        document.querySelectorAll('[data-report-type]').forEach((b) => b.classList.toggle('active', b === btn));
        updateReportModalHeading();
      });
    });

    // Close modal handlers
    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', () => closeModal(el.getAttribute('data-close-modal')));
    });

    // Photo preview for report form
    document.getElementById('reportPhotoInput').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const dataUrl = await readFileAsDataUrl(file);
      state.reportImageData = dataUrl;
      const preview = document.getElementById('reportPhotoPreview');
      preview.src = dataUrl;
      preview.classList.remove('hidden');
    });

    document.getElementById('reportForm').addEventListener('submit', handleReportSubmit);

    // Smart Search & Filter listeners
    document.getElementById('searchInput').addEventListener('input', (e) => {
      state.filters.query = e.target.value;
      renderItems();
    });

    document.querySelectorAll('[data-type-filter]').forEach((pill) => {
      pill.addEventListener('click', () => {
        state.filters.type = pill.getAttribute('data-type-filter');
        document.querySelectorAll('[data-type-filter]').forEach((p) => p.classList.toggle('active', p === pill));
        renderItems();
      });
    });

    document.getElementById('categoryFilter').addEventListener('change', (e) => {
      state.filters.category = e.target.value;
      renderItems();
    });

    document.getElementById('locationFilter').addEventListener('input', (e) => {
      state.filters.location = e.target.value;
      renderItems();
    });

    document.getElementById('resetFiltersBtn').addEventListener('click', () => {
      state.filters = { query: '', type: 'all', category: 'all', location: '' };
      document.getElementById('searchInput').value = '';
      document.getElementById('categoryFilter').value = 'all';
      document.getElementById('locationFilter').value = '';
      document.querySelectorAll('[data-type-filter]').forEach((p) =>
        p.classList.toggle('active', p.getAttribute('data-type-filter') === 'all')
      );
      renderItems();
    });

    // Delegated click for Item Cards & AI Match Cards
    document.body.addEventListener('click', (e) => {
      const viewBtn = e.target.closest('[data-view-item]');
      if (viewBtn) {
        openDetailModal(viewBtn.getAttribute('data-view-item'));
        return;
      }

      const aiBtn = e.target.closest('[data-ai-item]');
      if (aiBtn) {
        const item = state.items.find((i) => i.id === aiBtn.getAttribute('data-ai-item'));
        if (item) {
          const target = item.type === 'lost' ? 'found' : 'lost';
          triggerAiMatchForItem(item, target);
        }
      }
    });

    // Detail modal events
    const detailBody = document.getElementById('detailModalBody');
    detailBody.addEventListener('click', handleDetailModalEvents);
    detailBody.addEventListener('submit', handleClaimSubmit);

    // AI Image Match section controls
    document.getElementById('aiImageInput').addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const dataUrl = await readFileAsDataUrl(file);
      state.aiQueryImageSrc = dataUrl;
      state.aiQueryText = '';
      state.aiQueryCategory = '';
      state.aiExcludeId = '';
      document.getElementById('aiSampleSelect').value = '';
      const preview = document.getElementById('aiPreviewImg');
      preview.src = dataUrl;
      preview.classList.remove('hidden');
      runAiMatching();
    });

    document.getElementById('aiSampleSelect').addEventListener('change', (e) => {
      const item = state.items.find((i) => i.id === e.target.value);
      if (!item) return;
      state.aiQueryImageSrc = item.imageUrl;
      state.aiQueryText = `${item.title} ${item.description}`;
      state.aiQueryCategory = item.category;
      state.aiExcludeId = item.id;
      const preview = document.getElementById('aiPreviewImg');
      preview.src = item.imageUrl;
      preview.classList.remove('hidden');
      runAiMatching();
    });

    document.getElementById('runAiMatchBtn').addEventListener('click', runAiMatching);

    // Assistant widget
    document.getElementById('assistantFab').addEventListener('click', () => {
      document.getElementById('assistantPanel').classList.toggle('hidden');
    });

    document.getElementById('closeAssistantBtn').addEventListener('click', () => {
      document.getElementById('assistantPanel').classList.add('hidden');
    });

    document.getElementById('assistantForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('assistantInput');
      sendAssistantText(input.value);
      input.value = '';
    });

    document.querySelectorAll('[data-chip-key]').forEach((chip) => {
      chip.addEventListener('click', () => {
        sendAssistantText(chip.textContent);
      });
    });
  }

  async function init() {
    bindEvents();
    applyTranslations();
    initAssistant();
    await loadData();
  }

  document.addEventListener('DOMContentLoaded', init);
})();
