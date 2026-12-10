/**
 * FindIt AI - Bilingual Translation Dictionary (English & Telugu)
 * Includes UI strings, categories, statuses, and Greeting Assistant responses.
 */

window.FindItI18n = (() => {
  const translations = {
    en: {
      brandName: 'FindIt AI',
      brandTagline: 'Smart Lost & Found Platform',
      navBrowse: 'Browse & Search',
      navReportLost: 'Report Lost',
      navReportFound: 'Report Found',
      navAiMatch: 'AI Image Match',
      langLabel: 'తెలుగు',

      heroBadge: 'AI-Powered Campus & Public Lost & Found',
      heroTitle: 'Lost something important? Let AI help reunite it.',
      heroSubtitle:
        'Report lost or found belongings in seconds, match items with AI image recognition, search smartly in English or Telugu, and verify true ownership safely.',
      btnReportLost: 'Report Lost Item',
      btnReportFound: 'Report Found Item',
      btnAiMatch: 'AI Image Match',

      statTotal: 'Total Reports',
      statLost: 'Lost Items',
      statFound: 'Found Items',
      statVerified: 'Verified Claims',

      searchTitle: 'Smart Search & Live Feed',
      searchPlaceholder: 'Search by item, keyword, color, or location (e.g., phone, ID card, library)...',
      filterAll: 'All Items',
      filterLost: 'Lost',
      filterFound: 'Found',
      filterCategoryAll: 'All Categories',
      filterLocationPlaceholder: 'Filter by location...',
      btnClearFilters: 'Reset',
      noItemsFound: 'No matching items found. Try another keyword or reset filters.',

      cat_id_card: 'ID Card',
      cat_mobile: 'Mobile Phone',
      cat_wallet: 'Wallet',
      cat_books: 'Books & Notes',
      cat_keys: 'Keys',
      cat_other: 'Other',

      statusLost: 'LOST',
      statusFound: 'FOUND',
      statusOpen: 'Open',
      statusReturned: 'Returned',
      statusVerified: 'Verified',
      statusPending: 'Pending Review',
      statusRejected: 'Rejected',

      btnViewVerify: 'Verify & Claim',
      btnFindMatches: 'Find AI Matches',

      aiSectionTitle: 'AI-Based Image Matching',
      aiSectionDesc:
        'Upload a photo of a lost or found item (or pick an existing item) to find visually similar belongings.',
      aiUploadLabel: 'Upload Item Photo to Match',
      aiTargetTypeLabel: 'Search Against',
      aiTargetAll: 'All Items',
      aiTargetFound: 'Found Items Only',
      aiTargetLost: 'Lost Items Only',
      aiOrSelectExisting: 'Or quick-test with an existing item:',
      aiRunMatchBtn: 'Run AI Image Match',
      aiAnalyzing: 'Analyzing image features...',
      aiEngineNeural: 'Engine: TensorFlow.js MobileNet Vision',
      aiEngineLocal: 'Engine: Local Visual Similarity Analyzer',
      aiMatchScore: 'Match',
      aiNoMatches: 'Upload or select an image above to discover matching items.',

      reportLostTitle: 'Report a Lost Item',
      reportFoundTitle: 'Report a Found Item',
      fieldType: 'Report Type',
      fieldTitle: 'Item Name / Title *',
      fieldCategory: 'Category *',
      fieldLocation: 'Location (Lost / Found) *',
      fieldDate: 'Date *',
      fieldDescription: 'Description (color, brand, marks) *',
      fieldPhoto: 'Upload Photo (for AI Image Matching)',
      fieldReporterName: 'Your Name *',
      fieldContactInfo: 'Contact Info (Phone / Email / Desk) *',
      fieldSecretQuestion: 'Ownership Verification Question',
      fieldSecretAnswer: 'Secret Answer (kept private for auto-verification)',
      secretHint:
        'Example Question: "What sticker is on the back?" | Answer: "sunflower". Hidden from public view.',
      btnSubmitReport: 'Submit Report',
      btnCancel: 'Cancel',

      modalItemDetails: 'Item Details & Ownership Verification',
      labelLocation: 'Location',
      labelDate: 'Date',
      labelReportedBy: 'Reported By',
      labelVerificationQ: 'Verification Question',
      labelContactUnlocked: 'Verified Contact / Pickup Details',
      labelContactLocked: 'Contact info is hidden until ownership is verified.',
      btnMarkReturned: 'Mark as Returned',

      claimSectionTitle: 'Claim This Item (Ownership Verification)',
      fieldClaimantName: 'Your Name *',
      fieldClaimantContact: 'Your Phone or Email *',
      fieldClaimAnswer: 'Your Answer to Verification Question *',
      fieldClaimNotes: 'Additional Proof / Details',
      fieldProofPhoto: 'Optional Proof Photo',
      btnSubmitClaim: 'Verify Ownership & Submit Claim',

      claimsHistoryTitle: 'Submitted Claims & Reporter Review',
      noClaimsYet: 'No ownership claims submitted for this item yet.',
      btnApprove: 'Approve',
      btnReject: 'Reject',

      assistantTitle: 'FindIt AI Assistant',
      assistantPlaceholder: 'Type Hi, Namaskaram, or ask for help...',
      assistantSend: 'Send',
      chipHi: 'Hi!',
      chipNamaskaram: 'నమస్కారం',
      chipHowReport: 'How to report?',
      chipHowVerify: 'How does verification work?',

      toastReportSaved: 'Report submitted! Checking AI matches...',
      toastClaimVerified: 'Ownership verified automatically! Contact details unlocked.',
      toastClaimPending: 'Claim submitted for reporter review.',
      toastClaimApproved: 'Claim approved! Contact details unlocked.',
      toastClaimRejected: 'Claim marked as rejected.',
      toastItemReturned: 'Item marked as returned!'
    },
    te: {
      brandName: 'FindIt AI',
      brandTagline: 'స్మార్ట్ పోగొట్టుకున్న & దొరికిన వస్తువుల వేదిక',
      navBrowse: 'వస్తువులు చూడండి',
      navReportLost: 'పోయిన వస్తువు నివేదించండి',
      navReportFound: 'దొరికిన వస్తువు నివేదించండి',
      navAiMatch: 'AI చిత్ర పోలిక',
      langLabel: 'English',

      heroBadge: 'AI ఆధారిత క్యాంపస్ & ప్రజా పోయిన/దొరికిన వస్తువుల వేదిక',
      heroTitle: 'ముఖ్యమైన వస్తువు పోయిందా? AI సహాయంతో తిరిగి పొందండి.',
      heroSubtitle:
        'పోగొట్టుకున్న లేదా దొరికిన వస్తువులను క్షణాల్లో నివేదించండి, AI ఇమేజ్ మ్యాచింగ్‌తో పోల్చండి, తెలుగు లేదా ఇంగ్లీష్‌లో వెతకండి మరియు యజమాని నిర్ధారణను సురక్షితంగా పూర్తి చేయండి.',
      btnReportLost: 'పోయిన వస్తువు నివేదించండి',
      btnReportFound: 'దొరికిన వస్తువు నివేదించండి',
      btnAiMatch: 'AI చిత్ర పోలిక',

      statTotal: 'మొత్తం నివేదికలు',
      statLost: 'పోయిన వస్తువులు',
      statFound: 'దొరికిన వస్తువులు',
      statVerified: 'నిర్ధారించిన క్లెయిమ్‌లు',

      searchTitle: 'స్మార్ట్ శోధన & తాజా నివేదికలు',
      searchPlaceholder: 'వస్తువు పేరు, రంగు లేదా ప్రదేశం ద్వారా వెతకండి (ఉదా: ఫోన్, ఐడి కార్డు, లైబ్రరీ)...',
      filterAll: 'అన్ని వస్తువులు',
      filterLost: 'పోయినవి',
      filterFound: 'దొరికినవి',
      filterCategoryAll: 'అన్ని వర్గాలు',
      filterLocationPlaceholder: 'ప్రదేశం ద్వారా వడపోత...',
      btnClearFilters: 'రీసెట్',
      noItemsFound: 'సరిపోయే వస్తువులు కనుగొనబడలేదు. దయచేసి వేరే పదంతో ప్రయత్నించండి.',

      cat_id_card: 'ఐడి కార్డు',
      cat_mobile: 'మొబైల్ ఫోన్',
      cat_wallet: 'పర్సు / వాలెట్',
      cat_books: 'పుస్తకాలు & నోట్స్',
      cat_keys: 'తాళాలు',
      cat_other: 'ఇతరాలు',

      statusLost: 'పోయింది',
      statusFound: 'దొరికింది',
      statusOpen: 'తెరిచి ఉంది',
      statusReturned: 'తిరిగి ఇవ్వబడింది',
      statusVerified: 'నిర్ధారించబడింది',
      statusPending: 'సమీక్షలో ఉంది',
      statusRejected: 'తిరస్కరించబడింది',

      btnViewVerify: 'నిర్ధారించి క్లెయిమ్ చేయండి',
      btnFindMatches: 'AI పోలికలు చూడండి',

      aiSectionTitle: 'AI ఆధారిత చిత్ర పోలిక (Image Matching)',
      aiSectionDesc:
        'పోయిన లేదా దొరికిన వస్తువు ఫోటోను అప్‌లోడ్ చేయండి (లేదా ఉన్న వస్తువును ఎంచుకోండి) — AI పోలిన వస్తువులను చూపిస్తుంది.',
      aiUploadLabel: 'పోల్చడానికి వస్తువు ఫోటో అప్‌లోడ్ చేయండి',
      aiTargetTypeLabel: 'ఎందులో వెతకాలి',
      aiTargetAll: 'అన్ని వస్తువులలో',
      aiTargetFound: 'దొరికిన వస్తువులలో మాత్రమే',
      aiTargetLost: 'పోయిన వస్తువులలో మాత్రమే',
      aiOrSelectExisting: 'లేదా ఇప్పటికే ఉన్న వస్తువుతో పరీక్షించండి:',
      aiRunMatchBtn: 'AI పోలిక ప్రారంభించండి',
      aiAnalyzing: 'చిత్ర లక్షణాలను విశ్లేషిస్తోంది...',
      aiEngineNeural: 'ఇంజిన్: TensorFlow.js MobileNet AI విజన్',
      aiEngineLocal: 'ఇంజిన్: లోకల్ విజువల్ సిమిలారిటీ విశ్లేషకము',
      aiMatchScore: 'పోలిక',
      aiNoMatches: 'పోలిన వస్తువులను చూడటానికి పైన ఫోటోను అప్‌లోడ్ చేయండి లేదా ఎంచుకోండి.',

      reportLostTitle: 'పోయిన వస్తువును నివేదించండి',
      reportFoundTitle: 'దొరికిన వస్తువును నివేదించండి',
      fieldType: 'నివేదిక రకం',
      fieldTitle: 'వస్తువు పేరు *',
      fieldCategory: 'వర్గం *',
      fieldLocation: 'ప్రదేశం (పోయిన / దొరికిన చోటు) *',
      fieldDate: 'తేదీ *',
      fieldDescription: 'వివరణ (రంగు, బ్రాండ్, గుర్తులు) *',
      fieldPhoto: 'ఫోటో అప్‌లోడ్ (AI పోలిక కోసం)',
      fieldReporterName: 'మీ పేరు *',
      fieldContactInfo: 'సంప్రదింపు వివరాలు (ఫోన్ / ఇమెయిల్) *',
      fieldSecretQuestion: 'యజమాని నిర్ధారణ ప్రశ్న',
      fieldSecretAnswer: 'రహస్య సమాధానం (ప్రైవేట్‌గా ఉంచబడుతుంది)',
      secretHint: 'ఉదా: ప్రశ్న "వెనుక ఏ స్టిక్కర్ ఉంది?" | సమాధానం "sunflower". ఇది పబ్లిక్‌గా కనిపించదు.',
      btnSubmitReport: 'నివేదిక సమర్పించండి',
      btnCancel: 'రద్దు చేయండి',

      modalItemDetails: 'వస్తువు వివరాలు & యజమాని నిర్ధారణ',
      labelLocation: 'ప్రదేశం',
      labelDate: 'తేదీ',
      labelReportedBy: 'నివేదించినవారు',
      labelVerificationQ: 'నిర్ధారణ ప్రశ్న',
      labelContactUnlocked: 'నిర్ధారించబడిన సంప్రదింపు వివరాలు',
      labelContactLocked: 'యజమాని నిర్ధారణ పూర్తయ్యే వరకు సంప్రదింపు వివరాలు దాచబడతాయి.',
      btnMarkReturned: 'తిరిగి ఇచ్చినట్లు గుర్తించండి',

      claimSectionTitle: 'ఈ వస్తువును క్లెయిమ్ చేయండి (యజమాని నిర్ధారణ)',
      fieldClaimantName: 'మీ పేరు *',
      fieldClaimantContact: 'మీ ఫోన్ లేదా ఇమెయిల్ *',
      fieldClaimAnswer: 'నిర్ధారణ ప్రశ్నకు మీ సమాధానం *',
      fieldClaimNotes: 'అదనపు ఆధారాలు / వివరాలు',
      fieldProofPhoto: 'ఆధార ఫోటో (ఐచ్ఛికం)',
      btnSubmitClaim: 'నిర్ధారించి క్లెయిమ్ పంపండి',

      claimsHistoryTitle: 'సమర్పించిన క్లెయిమ్‌లు & సమీక్ష',
      noClaimsYet: 'ఈ వస్తువుపై ఇంకా ఎవరూ క్లెయిమ్ చేయలేదు.',
      btnApprove: 'ఆమోదించు',
      btnReject: 'తిరస్కరించు',

      assistantTitle: 'FindIt AI సహాయకుడు',
      assistantPlaceholder: 'హాయ్, నమస్కారం లేదా సహాయం అని టైప్ చేయండి...',
      assistantSend: 'పంపు',
      chipHi: 'హాయ్!',
      chipNamaskaram: 'నమస్కారం',
      chipHowReport: 'ఎలా నివేదించాలి?',
      chipHowVerify: 'నిర్ధారణ ఎలా పనిచేస్తుంది?',

      toastReportSaved: 'నివేదిక సేవ్ చేయబడింది! AI పోలికలను తనిఖీ చేస్తోంది...',
      toastClaimVerified: 'యజమాని నిర్ధారణ ఆటోమేటిక్‌గా విజయవంతమైంది! సంప్రదింపు వివరాలు తెరవబడ్డాయి.',
      toastClaimPending: 'మీ క్లెయిమ్ సమీక్ష కోసం పంపబడింది.',
      toastClaimApproved: 'క్లెయిమ్ ఆమోదించబడింది! సంప్రదింపు వివరాలు తెరవబడ్డాయి.',
      toastClaimRejected: 'క్లెయిమ్ తిరస్కరించబడింది.',
      toastItemReturned: 'వస్తువు తిరిగి ఇవ్వబడినట్లు గుర్తించబడింది!'
    }
  };

  function getTimeGreeting(lang) {
    const hour = new Date().getHours();
    if (lang === 'te') {
      if (hour < 12) return 'శుభోదయం! నమస్కారం 🙏';
      if (hour < 17) return 'శుభ మధ్యాహ్నం! నమస్కారం 🙏';
      return 'శుభ సాయంత్రం! నమస్కారం 🙏';
    }
    if (hour < 12) return 'Good Morning! Welcome to FindIt AI 👋';
    if (hour < 17) return 'Good Afternoon! Welcome to FindIt AI 👋';
    return 'Good Evening! Welcome to FindIt AI 👋';
  }

  function getGreetingReply(input, lang) {
    const text = (input || '').toLowerCase().trim();
    const isTeluguInput = /[\u0C00-\u0C7F]/.test(text) || text.includes('namaskaram') || text.includes('ela');
    const replyLang = isTeluguInput ? 'te' : lang;

    if (!text || /^(hi|hello|hey|namaste|namaskaram|hlo|హాయ్|హలో|నమస్కారం)/.test(text)) {
      return replyLang === 'te'
        ? `${getTimeGreeting('te')} నేను FindIt AI సహాయకుడిని. పోయిన లేదా దొరికిన వస్తువులను నివేదించడానికి, AI ఫోటో మ్యాచింగ్ ఉపయోగించడానికి లేదా వస్తువులను వెతకడానికి నేను మీకు సహాయం చేయగలను!`
        : `${getTimeGreeting('en')} I am your FindIt AI assistant. I can help you report a lost or found item, run AI image matching, or verify ownership!`;
    }

    if (text.includes('report') || text.includes('lost') || text.includes('found') || text.includes('నివేదించ') || text.includes('పోయి') || text.includes('దొరికి')) {
      return replyLang === 'te'
        ? 'వస్తువును నివేదించడానికి పైన ఉన్న "పోయిన వస్తువు" లేదా "దొరికిన వస్తువు" బటన్ నొక్కండి. ఫోటో మరియు ఒక రహస్య నిర్ధారణ ప్రశ్న జతచేస్తే నిజమైన యజమానిని సులభంగా గుర్తించవచ్చు.'
        : 'Click "Report Lost Item" or "Report Found Item" at the top, upload a clear photo, and add a secret verification question so the rightful owner can be verified safely.';
    }

    if (text.includes('verify') || text.includes('claim') || text.includes('owner') || text.includes('నిర్ధారణ') || text.includes('క్లెయిమ్')) {
      return replyLang === 'te'
        ? 'ఏదైనా వస్తువుపై "నిర్ధారించి క్లెయిమ్ చేయండి" నొక్కి రహస్య ప్రశ్నకు సరైన సమాధానం ఇస్తే, సంప్రదింపు వివరాలు వెంటనే తెరవబడతాయి!'
        : 'Click "Verify & Claim" on any item and answer its verification question. If your answer matches the reporter’s secret clue (or when approved), contact details unlock immediately.';
    }

    if (text.includes('ai') || text.includes('image') || text.includes('photo') || text.includes('match') || text.includes('చిత్ర') || text.includes('ఫోటో')) {
      return replyLang === 'te'
        ? '"AI చిత్ర పోలిక" విభాగంలో ఫోటోను అప్‌లోడ్ చేయండి. AI చిత్రంలోని రంగు, ఆకృతి మరియు వర్గాన్ని విశ్లేషించి అత్యంత పోలిక ఉన్న వస్తువులను చూపిస్తుంది.'
        : 'Go to the "AI Image Match" section, upload a photo (or pick an existing item), and our AI Vision engine will rank matching items by similarity percentage.';
    }

    return replyLang === 'te'
      ? 'మీ సందేశానికి ధన్యవాదాలు! పోయిన/దొరికిన వస్తువులను వెతకడానికి స్మార్ట్ శోధన ఉపయోగించండి లేదా పైన ఉన్న బటన్లతో కొత్త నివేదికను ప్రారంభించండి.'
      : 'Thanks for reaching out! You can use the Smart Search bar to filter items, try AI Image Match with a photo, or click Report Lost / Report Found to begin.';
  }

  return { translations, getTimeGreeting, getGreetingReply };
})();
