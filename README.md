# Sarthak's Calc 🧮

> **Typing is free. Answers are premium.**
> A full multi-page web app: a calculator where every answer costs ₹100, paid by UPI.

🔗 **Live site:** https://sarthak-github30.github.io/sarthaks-calc/

## ✨ Features
- **Calculator**: `+ − × ÷`, brackets, decimals, backspace, keyboard support, safe parser (no `eval`)
- **UPI paywall**: press **=** → **Pay ₹100** → scan the UPI QR → enter the **reveal code** → see the answer
- **Reveal code**: one fixed 6-digit code reveals the answer after payment (stored only as a SHA-256 hash)
- **History**: unlocked answers are saved on your device, so the same sum is free next time
- **Light / dark theme**, remembered between visits
- **Responsive**: phone, tablet, desktop, with a mobile menu
- **Installable app (PWA)** with offline support
- **Membership**: Bronze ₹300 / 5 months, Silver ₹900 / 7 months, Gold ₹1,000 / 14 months, paid by UPI
- **Pages**: Home, Calculator, Pricing + FAQ, Membership, About, Contact, Terms, Privacy, Refund, 404
- **Accessible**: keyboard navigation, skip link, ARIA labels, reduced-motion support

## 🛠 Tech stack
| Tech | Why |
|---|---|
| HTML5 | Page structure, one file per page |
| CSS3 (custom properties) | Theming, responsive layout, no CSS framework |
| Vanilla JavaScript | Fast and simple, no build step |
| Web Crypto (SHA-256) | Checks the reveal code without storing it in plain text |
| Service Worker + Web Manifest | Installable app and offline pages |
| GitHub Pages + Actions | Free hosting, auto-deploy on every push |

## 🔑 Reveal code (for the owner)
The code is checked against `REVEAL_CODE_HASH` in `assets/js/calculator.js`. To change it:
```bash
node -e "console.log(require('crypto').createHash('sha256').update('sarthaks-calc:NEWCODE').digest('hex'))"
```
Paste the output into `REVEAL_CODE_HASH`, then commit and push.

> ⚠️ This is a static site, so it can't check payments itself. Anyone who learns the code can reveal answers.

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
├── membership.html       # Bronze / Silver / Gold plans
├── payment-details.html  # Members submit their UPI payment details
├── about.html  contact.html
├── terms.html  privacy.html  refund.html  404.html
├── assets/
│   ├── css/  main.css (global), calculator.css
│   ├── js/   main.js (header, footer, theme), calculator.js, contact.js
│   └── img/  icon.svg, upi-qr.png
├── manifest.webmanifest  sw.js  robots.txt
├── .github/              # deploy workflow, issue & PR templates
├── CONTRIBUTING.md  LICENSE  README.md
```

## 🤝 Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License
[MIT](LICENSE) © Sarthak Dongare
