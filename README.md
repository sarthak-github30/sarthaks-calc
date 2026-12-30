# Sarthak's Calc 🧮

> **Typing is free. Answers are premium.**
> A full multi-page web app: a calculator where every answer costs ₹100, paid by UPI.

🔗 **Live site:** https://sarthak-github30.github.io/sarthaks-calc/

## ✨ Features
- **Calculator**: `+ − × ÷`, brackets, decimals, backspace, keyboard support, safe parser (no `eval`)
- **UPI paywall**: press **=** → **Pay ₹100** → scan the UPI QR → enter your **unlock code** → see the answer
- **Unlock codes**: the owner checks each payment and sends an 8-character code (`ABCD-1234`). Each code unlocks one answer per device.
- **History**: unlocked answers are saved on your device, so the same sum is free next time
- **Light / dark theme**, remembered between visits
- **Responsive**: phone, tablet, desktop, with a mobile menu
- **Installable app (PWA)** with offline support
- **Pages**: Home, Calculator, Pricing + FAQ, About, Contact, Terms, Privacy, Refund, 404
- **Accessible**: keyboard navigation, skip link, ARIA labels, reduced-motion support

## 🛠 Tech stack
| Tech | Why |
|---|---|
| HTML5 | Page structure, one file per page |
| CSS3 (custom properties) | Theming, responsive layout, no CSS framework |
| Vanilla JavaScript | Fast and simple, no build step |
| Web Crypto (SHA-256) | Checks unlock codes without storing them in plain text |
| Service Worker + Web Manifest | Installable app and offline pages |
| GitHub Pages + Actions | Free hosting, auto-deploy on every push |

## 🔑 Unlock codes (for the owner)
```bash
node tools/make-codes.mjs 20      # make 20 new codes
```
- The new codes are printed and saved in `tools/codes-private.txt` (**git-ignored, never uploaded**).
- Only scrambled (SHA-256) versions go into `assets/js/codes.js`.
- Commit and push `assets/js/codes.js` to activate the new codes.
- When someone sends you a UPI transaction ID, check it in your UPI app and send them one unused code.

> ⚠️ This is a static site with no server, so it can't check payments by itself. A code works once per device; a determined person could reuse a code on another device.

## 🚀 Run locally
```bash
git clone https://github.com/sarthak-github30/sarthaks-calc.git
cd sarthaks-calc
python -m http.server 8000
# open http://localhost:8000
```

## 📁 Project structure
```
sarthaks-calc/
├── index.html            # Home (landing page)
├── calculator.html       # The calculator + paywall
├── pricing.html          # Pricing + FAQ
├── about.html  contact.html
├── terms.html  privacy.html  refund.html  404.html
├── assets/
│   ├── css/  main.css (global), calculator.css
│   ├── js/   main.js (header, footer, theme), calculator.js, codes.js, contact.js
│   └── img/  icon.svg, upi-qr.png
├── tools/make-codes.mjs  # unlock-code generator
├── manifest.webmanifest  sw.js  robots.txt
├── .github/              # deploy workflow, issue & PR templates
├── CONTRIBUTING.md  LICENSE  README.md
```

## 🤝 Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License
[MIT](LICENSE) © Sarthak Dongare
