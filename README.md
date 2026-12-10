# FindIt AI – Smart Lost and Found Platform

An AI-powered Lost and Found web application built for campuses and public places to help people report lost belongings, report found items, match items visually, and verify ownership securely.

## Problem Statement
People frequently lose personal belongings such as ID cards, mobile phones, wallets, books, and keys in colleges and public spaces. Without a centralized smart platform, recovering lost items is slow and unreliable.

## Key Features
1. **Lost Item Reporting** — Report lost belongings with category, color/brand, location, date, description, contact info, and optional photo upload.
2. **Found Item Reporting** — Submit found items along with a hidden ownership verification question and answer.
3. **AI-Based Image Matching** — Browser-based visual similarity engine (`public/ai.js`) using HTML5 Canvas color histograms and 4x4 spatial grid fingerprints combined with attribute matching.
4. **Smart Search** — Bilingual natural-language and keyword search across English and Telugu with synonym expansion and typo-tolerant fuzzy matching.
5. **Ownership Verification** — Server-side verification (`server.js`) checks claimant answers and keeps finder contact details hidden until ownership is verified.
6. **Telugu & English Language Support** — Instant one-click `English / తెలుగు` UI switching (`public/i18n.js`).
7. **Greeting Response & Help Assistant** — Time-aware bilingual welcome banner and interactive assistant widget responding to greetings (`Hi`, `నమస్కారం`, etc.) and guiding users to report or search items.

## Tech Stack
- **Backend:** Node.js (built-in `http`, `fs`, `path`, `crypto` — zero external dependencies)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **AI & Search:** HTML5 Canvas visual feature extraction + cosine similarity, Levenshtein fuzzy search, English/Telugu dictionary

## Project Structure
```text
.
├── server.js          # Node.js HTTP server, REST APIs & ownership verification
├── public/
│   ├── index.html     # Responsive UI layout
│   ├── styles.css     # Styling & mobile-responsive rules
│   ├── i18n.js        # English & Telugu translations
│   ├── ai.js          # Smart search, AI image matcher & assistant logic
│   ├── app.js         # Frontend state & API integration
│   └── samples/       # Sample category SVG graphics
└── data/              # Local runtime data (gitignored for privacy)
```

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)

### Run Locally
1. Clone the repository:
   ```bash
   git clone <your-repo-url>
   cd findit-ai
   ```
2. Start the server:
   ```bash
   node server.js
   ```
   *(To use a custom port, set `PORT`, e.g., `PORT=3005 node server.js`.)*
3. Open your browser and visit:
   ```text
   http://localhost:3000
   ```
