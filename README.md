# Sarthak's Calc 🧮

A calculator that's **100% free to use**: type any expression you like.
But when you press **=**, the answer is locked behind a ₹100 UPI paywall. 💸

> This is a just-for-fun project. Paying is optional and is not verified automatically (it is a static site).

## ✨ Features
- Clean, responsive calculator UI (works on mobile)
- `+ − × ÷ %`, decimals, brackets, backspace, clear
- Keyboard support (numbers, operators, `Enter`, `Backspace`, `Esc`)
- Safe expression parser (no `eval`)
- "Pay to reveal" modal with a UPI QR code and a UPI app button

## 🛠 Tech stack
| Tech | Why |
|---|---|
| HTML5 | Page structure |
| CSS3 | Styling, animations, responsive layout |
| Vanilla JavaScript | Calculator logic and paywall, no frameworks or build step |
| GitHub Pages + Actions | Free hosting, auto-deploys on every push |

## 🚀 Run locally
```bash
git clone https://github.com/<your-username>/sarthaks-calc.git
cd sarthaks-calc
# open index.html in your browser, or:
python -m http.server 8000
```

## 📁 Project structure
```
sarthaks-calc/
├── index.html        # Markup
├── style.css         # Styles
├── script.js         # Calculator + paywall logic
├── .github/          # CI/CD workflow, issue & PR templates
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

## 🗺 Roadmap
- [ ] Real payments via Razorpay / Stripe payment link
- [ ] Calculation history
- [ ] Dark / light theme toggle

## 🤝 Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License
[MIT](LICENSE) © Sarthak Dongare
