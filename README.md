# FindIt AI – Smart Lost and Found Platform

A beginner-friendly, responsive Lost and Found web application built with simple HTML, CSS, Vanilla JavaScript, and a zero-dependency Node.js backend.

## Features
1. **Lost Item Reporting** – Submit lost item details, photo, and a private verification question.
2. **Found Item Reporting** – Report found belongings with pickup/contact details kept hidden until verified.
3. **AI-Based Image Matching** – Compares uploaded photos using TensorFlow.js MobileNet Vision (with a built-in local visual similarity fallback when offline).
4. **Smart Search** – Search in English or Telugu with keyword synonym awareness and filters by status, category, and location.
5. **Ownership Verification** – Supports automatic secret-clue verification as well as manual Approve/Reject review by the reporter.
6. **Telugu & English Language Support** – Instant one-click `English / తెలుగు` toggle.
7. **Greeting Response** – Time-aware greeting banner and interactive FindIt AI Assistant supporting English and Telugu greetings.

## How to Run
```bash
node server.js
```
Then open `http://localhost:3000` in your browser.
