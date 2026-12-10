// Main UI controller for FindIt AI

(function () {
  const state = {
    lang: localStorage.getItem('findit_lang') || 'en',
    items: [],
    typeFilter: 'all',
    categoryFilter: 'all',
    searchQuery: '',
    matchImageDataUrl: '',
    reportImageDataUrl: ''
  };

  const els = {
    langToggleBtn: document.getElementById('langToggleBtn'),
    greetingHeadline: document.getElementById('greetingHeadline'),
    statTotal: document.getElementById('statTotal'),
    statLost: document.getElementById('statLost'),
    statFound: document.getElementById('statFound'),
    statVerified: document.getElementById('statVerified'),
    itemsGrid: document.getElementById('itemsGrid'),
    smartSearchInput: document.getElementById('smartSearchInput'),
    categoryFilter: document.getElementById('categoryFilter'),
    clearFiltersBtn: document.getElementById('clearFiltersBtn'),
    filterPills: document.querySelectorAll('.filter-pill'),

    // Report modal
    reportModal: document.getElementById('reportModal'),
    reportModalTitle: document.getElementById('reportModalTitle'),
    reportForm: document.getElementById('reportForm'),
    reportType: document.getElementById('reportType'),
    reportCategory: document.getElementById('reportCategory'),
    reportTitle: document.getElementById('reportTitle'),
    reportColor: document.getElementById('reportColor'),
    reportLocation: document.getElementById('reportLocation'),
    reportDate: document.getElementById('reportDate'),
    reportName: document.getElementById('reportName'),
    reportContact: document.getElementById('reportContact'),
    reportDescription: document.getElementById('reportDescription'),
    reportPhoto: document.getElementById('reportPhoto'),
    reportPhotoPreview: document.getElementById('reportPhotoPreview'),
    verificationSetupGroup: document.getElementById('verificationSetupGroup'),
    reportVerifQ: document.getElementById('reportVerifQ'),
    reportVerifA: document.getElementById('reportVerifA'),
    reportFormMsg: document.getElementById('reportFormMsg'),

    // AI Image Match
    matchFileInput: document.getElementById('matchFileInput'),
    matchPreviewImg: document.getElementById('matchPreviewImg'),
    matchUploadPlaceholder: document.getElementById('matchUploadPlaceholder'),
    matchTargetType: document.getElementById('matchTargetType'),
    matchHintInput: document.getElementById('matchHintInput'),
    runMatchBtn: document.getElementById('runMatchBtn'),
    matchResultsContainer: document.getElementById('matchResultsContainer'),

    // Claim / Verification modal
    claimModal: document.getElementById('claimModal'),
    claimQuestionText: document.getElementById('claimQuestionText'),
    claimForm: document.getElementById('claimForm'),
    claimItemId: document.getElementById('claimItemId'),
    claimName: document.getElementById('claimName'),
    claimContact: document.getElementById('claimContact'),
    claimAnswer: document.getElementById('claimAnswer'),
    claimExtra: document.getElementById('claimExtra'),
    claimResultBox: document.getElementById('claimResultBox'),

    // Greeting assistant
    assistantToggleBtn: document.getElementById('assistantToggleBtn'),
    assistantPanel: document.getElementById('assistantPanel'),
    assistantCloseBtn: document.getElementById('assistantCloseBtn'),
    assistantMessages: document.getElementById('assistantMessages'),
    assistantForm: document.getElementById('assistantForm'),
    assistantInput: document.getElementById('assistantInput')
  };

  function t(key) {
    const dict = window.I18N[state.lang] || window.I18N.en;
    return dict[key] || window.I18N.en[key] || key;
  }

  function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text || '';
    return div.innerHTML;
  }

  function categoryLabel(cat) {
    const map = {
      'id-card': 'catIdCard',
      phone: 'catPhone',
      wallet: 'catWallet',
      books: 'catBooks',
      keys: 'catKeys',
      electronics: 'catElectronics',
      other: 'catOther'
    };
    return t(map[cat] || 'catOther');
  }

  function updateGreetingBanner() {
    const hour = new Date().getHours();
    let key = 'greetingEvening';
    if (hour < 12) key = 'greetingMorning';
    else if (hour < 17) key = 'greetingAfternoon';
    els.greetingHeadline.textContent = t(key);
  }

  function applyTranslations() {
    document.documentElement.lang = state.lang;
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const key = node.getAttribute('data-i18n');
      node.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
      const key = node.getAttribute('data-i18n-placeholder');
      node.setAttribute('placeholder', t(key));
    });
    updateGreetingBanner();
    renderItems();
  }

  function updateStats() {
    const total = state.items.length;
    const lost = state.items.filter((i) => i.type === 'lost').length;
    const found = state.items.filter((i) => i.type === 'found').length;
    const verified = state.items.filter((i) => i.verified || i.status === 'claimed' || i.status === 'returned').length;

    els.statTotal.textContent = total;
    els.statLost.textContent = lost;
    els.statFound.textContent = found;
    els.statVerified.textContent = verified;
  }

  function renderItems() {
    const filtered = window.FindItAI.smartSearchItems(
      state.items,
      state.searchQuery,
      state.typeFilter,
      state.categoryFilter
    );

    if (filtered.length === 0) {
      els.itemsGrid.innerHTML = `<p class="muted-note">${escapeHtml(t('noItemsFound'))}</p>`;
      return;
    }

    els.itemsGrid.innerHTML = filtered
      .map((item) => {
        const isLost = item.type === 'lost';
        const typeBadge = `<span class="badge ${isLost ? 'badge-lost' : 'badge-found'}">${escapeHtml(
          isLost ? t('badgeLost') : t('badgeFound')
        )}</span>`;

        let statusBadge = '';
        if (item.status === 'claimed' || item.verified) {
          statusBadge = `<span class="badge badge-status">${escapeHtml(t('badgeClaimed'))}</span>`;
        } else if (item.status === 'returned') {
          statusBadge = `<span class="badge badge-status">${escapeHtml(t('badgeReturned'))}</span>`;
        }

        const contactLine = item.contact
          ? `<div><strong>${escapeHtml(t('labelContact'))}:</strong> ${escapeHtml(item.contact)}</div>`
          : `<div class="locked-note">🔒 ${escapeHtml(t('contactHiddenNote'))}</div>`;

        const actionBtn = isLost
          ? `<button type="button" class="btn btn-outline btn-sm" data-notify-id="${escapeHtml(item.id)}">${escapeHtml(
              t('btnNotifyOwner')
            )}</button>`
          : `<button type="button" class="btn btn-primary btn-sm" data-claim-id="${escapeHtml(item.id)}">${escapeHtml(
              t('btnClaimItem')
            )}</button>`;

        const returnBtn =
          item.status !== 'returned'
            ? `<button type="button" class="btn btn-outline btn-sm" data-return-id="${escapeHtml(item.id)}">${escapeHtml(
                t('btnMarkReturned')
              )}</button>`
            : '';

        return `
          <article class="item-card">
            <div class="item-thumb">
              <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" />
              ${typeBadge}
              ${statusBadge}
            </div>
            <div class="item-body">
              <small class="muted-note">${escapeHtml(categoryLabel(item.category))}</small>
              <h3 class="item-title">${escapeHtml(item.title)}</h3>
              <p class="item-desc">${escapeHtml(item.description)}</p>
              <div class="item-meta">
                <div><strong>${escapeHtml(t('labelLocation'))}:</strong> ${escapeHtml(item.location)}</div>
                <div><strong>${escapeHtml(t('labelColor'))}:</strong> ${escapeHtml(item.color || '-')}</div>
                <div><strong>${escapeHtml(t('labelDate'))}:</strong> ${escapeHtml(item.date)}</div>
                <div><strong>${escapeHtml(t('labelReporter'))}:</strong> ${escapeHtml(item.reporterName)}</div>
                ${contactLine}
              </div>
              <div class="item-actions">
                ${actionBtn}
                ${returnBtn}
              </div>
            </div>
          </article>
        `;
      })
      .join('');
  }

  async function fetchItems() {
    try {
      const res = await fetch('/api/items');
      const data = await res.json();
      state.items = data.items || [];
      updateStats();
      renderItems();
    } catch (err) {
      els.itemsGrid.innerHTML = '<p class="muted-note">Unable to load items from server.</p>';
    }
  }

  // --- Modal Helpers ---
  function openModal(modal) {
    modal.classList.remove('hidden');
  }

  function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) modal.classList.add('hidden');
  }

  function toggleVerificationFields() {
    const isFound = els.reportType.value === 'found';
    els.verificationSetupGroup.classList.toggle('hidden', !isFound);
    els.reportVerifQ.required = isFound;
    els.reportVerifA.required = isFound;
    els.reportModalTitle.textContent = isFound ? t('reportModalFoundTitle') : t('reportModalLostTitle');
  }

  function openReportModal(defaultType) {
    els.reportForm.reset();
    els.reportFormMsg.textContent = '';
    state.reportImageDataUrl = '';
    els.reportPhotoPreview.classList.add('hidden');
    els.reportType.value = defaultType || 'lost';
    els.reportDate.value = new Date().toISOString().slice(0, 10);
    toggleVerificationFields();
    openModal(els.reportModal);
  }

  function readFileAsDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // --- Claim / Ownership Verification ---
  function openClaimModal(itemId) {
    const item = state.items.find((i) => i.id === itemId);
    if (!item) return;

    els.claimForm.reset();
    els.claimResultBox.classList.add('hidden');
    els.claimResultBox.className = 'claim-result hidden';
    els.claimItemId.value = item.id;
    els.claimQuestionText.textContent = item.verificationQuestion || 'Describe a unique mark on this item.';
    openModal(els.claimModal);
  }

  async function handleNotifyOwner(itemId) {
    const note = window.prompt(t('foundNotifyPrompt'));
    if (!note || !note.trim()) return;

    try {
      const res = await fetch(`/api/items/${encodeURIComponent(itemId)}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'open', finderNote: note.trim() })
      });
      if (res.ok) {
        window.alert(t('foundNotifySuccess'));
        await fetchItems();
      }
    } catch (err) {
      window.alert('Could not submit note.');
    }
  }

  async function handleMarkReturned(itemId) {
    try {
      const res = await fetch(`/api/items/${encodeURIComponent(itemId)}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'returned' })
      });
      if (res.ok) {
        await fetchItems();
      }
    } catch (err) {
      console.error(err);
    }
  }

  // --- AI Image Matching ---
  async function runImageMatching() {
    if (!state.matchImageDataUrl) {
      els.matchResultsContainer.innerHTML = `<p class="muted-note">${escapeHtml(t('matchEmptyPrompt'))}</p>`;
      return;
    }

    els.matchResultsContainer.innerHTML = '<p class="muted-note">Analyzing image features...</p>';
    const targetType = els.matchTargetType.value;
    const hintText = els.matchHintInput.value;

    try {
      const matches = await window.FindItAI.findImageMatches(
        state.matchImageDataUrl,
        hintText,
        state.items,
        targetType
      );

      if (matches.length === 0) {
        els.matchResultsContainer.innerHTML = `<p class="muted-note">${escapeHtml(t('noItemsFound'))}</p>`;
        return;
      }

      els.matchResultsContainer.innerHTML = `
        <div class="match-grid">
          ${matches
            .map(({ item, visualScore, textScore, overallScore }) => {
              const actionBtn =
                item.type === 'found'
                  ? `<button type="button" class="btn btn-primary btn-sm" data-claim-id="${escapeHtml(
                      item.id
                    )}">${escapeHtml(t('btnClaimItem'))}</button>`
                  : `<button type="button" class="btn btn-outline btn-sm" data-notify-id="${escapeHtml(
                      item.id
                    )}">${escapeHtml(t('btnNotifyOwner'))}</button>`;

              const textRow =
                textScore !== null
                  ? `<div class="score-row"><span>${escapeHtml(t('matchScoreText'))}</span><span>${textScore}%</span></div>`
                  : '';

              return `
                <div class="match-card">
                  <div class="match-card-top">
                    <img src="${escapeHtml(item.imageUrl)}" alt="${escapeHtml(item.title)}" />
                    <div>
                      <strong>${escapeHtml(item.title)}</strong>
                      <div class="muted-note">${escapeHtml(item.location)}</div>
                    </div>
                  </div>
                  <div class="score-bar-wrap">
                    <div class="score-row">
                      <span>${escapeHtml(t('matchScoreOverall'))}</span>
                      <span>${overallScore}%</span>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill" style="width: ${overallScore}%"></div>
                    </div>
                  </div>
                  <div class="score-bar-wrap">
                    <div class="score-row"><span>${escapeHtml(t('matchScoreVisual'))}</span><span>${visualScore}%</span></div>
                    ${textRow}
                  </div>
                  ${actionBtn}
                </div>
              `;
            })
            .join('')}
        </div>
      `;
    } catch (err) {
      els.matchResultsContainer.innerHTML = '<p class="muted-note">Failed to process image.</p>';
    }
  }

  // --- Assistant Chat ---
  function appendChatBubble(sender, text, actions) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${sender === 'user' ? 'chat-user' : 'chat-bot'}`;
    bubble.textContent = text;

    if (actions && actions.length > 0) {
      const actionsWrap = document.createElement('div');
      actionsWrap.className = 'chat-actions';
      actions.forEach((act) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'quick-chip';
        btn.textContent = act.label;
        btn.addEventListener('click', () => runAssistantAction(act));
        actionsWrap.appendChild(btn);
      });
      bubble.appendChild(actionsWrap);
    }

    els.assistantMessages.appendChild(bubble);
    els.assistantMessages.scrollTop = els.assistantMessages.scrollHeight;
  }

  function runAssistantAction(act) {
    if (act.action === 'open-lost') {
      openReportModal('lost');
    } else if (act.action === 'open-found') {
      openReportModal('found');
    } else if (act.action === 'goto-match') {
      document.getElementById('ai-match').scrollIntoView({ behavior: 'smooth' });
    } else if (act.action === 'search-found' || act.action === 'search-lost' || act.action === 'search-all') {
      const targetType = act.action === 'search-found' ? 'found' : act.action === 'search-lost' ? 'lost' : 'all';
      state.typeFilter = targetType;
      state.searchQuery = act.query || '';
      els.smartSearchInput.value = state.searchQuery;
      els.filterPills.forEach((p) => p.classList.toggle('active', p.dataset.type === targetType));
      renderItems();
      document.getElementById('explore').scrollIntoView({ behavior: 'smooth' });
    }
  }

  function handleAssistantMessage(rawText) {
    const text = String(rawText || '').trim();
    if (!text) return;
    appendChatBubble('user', text);
    const reply = window.FindItAI.generateAssistantReply(text, state.lang);
    appendChatBubble('bot', reply.text, reply.actions);
  }

  // --- Event Listeners ---
  function initEvents() {
    els.langToggleBtn.addEventListener('click', () => {
      state.lang = state.lang === 'en' ? 'te' : 'en';
      localStorage.setItem('findit_lang', state.lang);
      applyTranslations();
    });

    document.getElementById('navReportLost').addEventListener('click', () => openReportModal('lost'));
    document.getElementById('heroReportLost').addEventListener('click', () => openReportModal('lost'));
    document.getElementById('navReportFound').addEventListener('click', () => openReportModal('found'));
    document.getElementById('heroReportFound').addEventListener('click', () => openReportModal('found'));

    els.reportType.addEventListener('change', toggleVerificationFields);

    document.querySelectorAll('[data-close-modal]').forEach((el) => {
      el.addEventListener('click', () => closeModal(el.getAttribute('data-close-modal')));
    });

    els.reportPhoto.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) {
        state.reportImageDataUrl = '';
        els.reportPhotoPreview.classList.add('hidden');
        return;
      }
      state.reportImageDataUrl = await readFileAsDataUrl(file);
      els.reportPhotoPreview.src = state.reportImageDataUrl;
      els.reportPhotoPreview.classList.remove('hidden');
    });

    els.reportForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      els.reportFormMsg.textContent = '';

      const payload = {
        type: els.reportType.value,
        category: els.reportCategory.value,
        title: els.reportTitle.value,
        color: els.reportColor.value,
        location: els.reportLocation.value,
        date: els.reportDate.value,
        reporterName: els.reportName.value,
        contact: els.reportContact.value,
        description: els.reportDescription.value,
        verificationQuestion: els.reportVerifQ.value,
        verificationAnswer: els.reportVerifA.value,
        imageData: state.reportImageDataUrl
      };

      try {
        const res = await fetch('/api/items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) {
          els.reportFormMsg.textContent = data.error || 'Error submitting report.';
          return;
        }
        closeModal('reportModal');
        await fetchItems();
      } catch (err) {
        els.reportFormMsg.textContent = 'Network error while saving report.';
      }
    });

    // Smart search & filters
    els.smartSearchInput.addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderItems();
    });

    els.filterPills.forEach((pill) => {
      pill.addEventListener('click', () => {
        state.typeFilter = pill.dataset.type;
        els.filterPills.forEach((p) => p.classList.toggle('active', p === pill));
        renderItems();
      });
    });

    els.categoryFilter.addEventListener('change', (e) => {
      state.categoryFilter = e.target.value;
      renderItems();
    });

    els.clearFiltersBtn.addEventListener('click', () => {
      state.searchQuery = '';
      state.typeFilter = 'all';
      state.categoryFilter = 'all';
      els.smartSearchInput.value = '';
      els.categoryFilter.value = 'all';
      els.filterPills.forEach((p) => p.classList.toggle('active', p.dataset.type === 'all'));
      renderItems();
    });

    // Card actions (delegated for both main grid and match results)
    document.addEventListener('click', (e) => {
      const claimBtn = e.target.closest('[data-claim-id]');
      if (claimBtn) {
        openClaimModal(claimBtn.getAttribute('data-claim-id'));
        return;
      }
      const notifyBtn = e.target.closest('[data-notify-id]');
      if (notifyBtn) {
        handleNotifyOwner(notifyBtn.getAttribute('data-notify-id'));
        return;
      }
      const returnBtn = e.target.closest('[data-return-id]');
      if (returnBtn) {
        handleMarkReturned(returnBtn.getAttribute('data-return-id'));
      }
    });

    // Ownership verification submit
    els.claimForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const itemId = els.claimItemId.value;
      try {
        const res = await fetch(`/api/items/${encodeURIComponent(itemId)}/claim`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            claimantName: els.claimName.value,
            claimantContact: els.claimContact.value,
            answer: els.claimAnswer.value,
            extraDetails: els.claimExtra.value
          })
        });
        const data = await res.json();
        els.claimResultBox.classList.remove('hidden', 'success', 'pending');

        if (data.verified) {
          els.claimResultBox.classList.add('success');
          els.claimResultBox.innerHTML = `
            <strong>✅ ${escapeHtml(t('verifySuccessTitle'))}</strong>
            <p>${escapeHtml(t('verifySuccessBody'))}</p>
            <div><strong>${escapeHtml(t('labelReporter'))}:</strong> ${escapeHtml(data.reporterName)}</div>
            <div><strong>${escapeHtml(t('labelContact'))}:</strong> ${escapeHtml(data.contact)}</div>
          `;
          await fetchItems();
        } else {
          els.claimResultBox.classList.add('pending');
          els.claimResultBox.innerHTML = `
            <strong>⚠️ ${escapeHtml(t('verifyFailTitle'))}</strong>
            <p>${escapeHtml(t('verifyFailBody'))}</p>
          `;
        }
      } catch (err) {
        els.claimResultBox.classList.remove('hidden');
        els.claimResultBox.classList.add('pending');
        els.claimResultBox.textContent = 'Error verifying claim.';
      }
    });

    // AI Image Matching studio
    els.matchFileInput.addEventListener('change', async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      state.matchImageDataUrl = await readFileAsDataUrl(file);
      els.matchPreviewImg.src = state.matchImageDataUrl;
      els.matchPreviewImg.classList.remove('hidden');
      els.matchUploadPlaceholder.classList.add('hidden');
    });

    document.querySelectorAll('[data-sample-img]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.matchImageDataUrl = btn.getAttribute('data-sample-img');
        els.matchPreviewImg.src = state.matchImageDataUrl;
        els.matchPreviewImg.classList.remove('hidden');
        els.matchUploadPlaceholder.classList.add('hidden');
        runImageMatching();
      });
    });

    els.runMatchBtn.addEventListener('click', runImageMatching);

    // Assistant widget
    els.assistantToggleBtn.addEventListener('click', () => {
      const isHidden = els.assistantPanel.classList.contains('hidden');
      els.assistantPanel.classList.toggle('hidden', !isHidden);
      els.assistantToggleBtn.setAttribute('aria-expanded', String(isHidden));
    });

    els.assistantCloseBtn.addEventListener('click', () => {
      els.assistantPanel.classList.add('hidden');
      els.assistantToggleBtn.setAttribute('aria-expanded', 'false');
    });

    document.querySelectorAll('.assistant-quick .quick-chip').forEach((chip) => {
      chip.addEventListener('click', () => handleAssistantMessage(chip.dataset.msg));
    });

    els.assistantForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = els.assistantInput.value;
      els.assistantInput.value = '';
      handleAssistantMessage(val);
    });
  }

  // Initialize app
  initEvents();
  applyTranslations();
  appendChatBubble('bot', t('assistantWelcome'));
  fetchItems();
})();
