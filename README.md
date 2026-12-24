<img width="2559" height="1279" alt="Screenshot 2026-12-24 123511" src="https://github.com/user-attachments/assets/b6c998df-4dc2-468e-9e54-a1f43a3ab6a4" />
<img width="2559" height="1276" alt="Screenshot 2026-12-24 123531" src="https://github.com/user-attachments/assets/421de062-be30-4a83-adf2-27a18e441ea4" />
# 🏴‍☠️ TPB Modern UI — Netflix-Style Redesign

A complete visual and functional overhaul for **ThePirateBay**, built with **Tampermonkey** and **Stylus**. Transforms the classic table layout into a modern, fast, and clean streaming-style interface with automatic movie posters, quick filters, MediaInfo parsing, and full Bulgarian/English localization.

---

## ✨ Key Features

* **🎬 Dual View (List & Poster Grid):** Switch seamlessly between the classic table view and a Netflix-style poster grid with automatic cover fetching.
* **⚡ Quick Filters:** One-click filtering by resolution (`720p`, `1080p`, `2160p`), video codec (`x264`, `x265`), and release quality (`BluRay`, `HDR`, `REMUX`).
* **📊 Structured MediaInfo Parser:** Turns raw `.nfo` walls of text into clean, readable cards (`GENERAL`, `VIDEO`, `AUDIO`) with technical specs.
* **🏆 Redesigned Top 100:** Modern pill-based category navigation and clean subcategory cards.
* **🌍 Bilingual Support (EN / BG):** Automatic language detection and full Bulgarian localization.
* **🎄 Seasonal Themes:** Includes a festive night/winter theme option.

---

## 🚀 One-Click Installation

To get the full experience, install **both** the userscript (logic & posters) and the userstyle (modern theme):

### 1. Install Prerequisites
* [Tampermonkey](https://tampermonkey.net) (for Chrome, Edge, Firefox, Brave, Opera)
* [Stylus](https://add0n.com) (for Chrome, Edge, Firefox, Opera)

### 2. Install the Script & Theme
* 👉 **[Install Tampermonkey Script (`tpb-modern.user.js`)](https://githubusercontent.com)**
* 👉 **[Install Stylus Theme (`tpb-modern.user.css`)](https://githubusercontent.com)**

*(When you click the links above, Tampermonkey and Stylus will automatically prompt you to install them.)*

---

## 📸 Screenshots

> 💡 **Съвет към теб:** Изтрий този ред и просто провлачи (Drag & Drop) 3–4 от твоите скрийншоти директно тук, докато редактираш `README.md` в GitHub!

---

## 🛠️ Tech Stack
* Vanilla JavaScript (ES6+, Canvas API, MutationObserver)
* Wikipedia MediaWiki API (for instant poster fetching & caching)
* Modern CSS3 (Glassmorphism, CSS Variables, Grid/Flexbox)

---

## 📄 License

This project is licensed under the **[Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org)** license.

You are free to **share** and **adapt** this work for any purpose, provided you give appropriate credit to **ТВОЕТО_ИМЕ_ИЛИ_НИКНЕЙМ** and include a link to the original repository.
