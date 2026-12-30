# Sarthak's Calc 🧮

A calculator that's **100% free to use**: type any expression you like.
But when you press **=**, the answer is locked behind a ₹100 Razorpay paywall. 💸

> The answer is computed **on the server**, and only after Razorpay confirms the payment.

## ✨ Features
- Clean, responsive calculator UI (works on mobile)
- `+ − × ÷ %`, decimals, brackets, backspace, clear
- Keyboard support (numbers, operators, `Enter`, `Backspace`, `Esc`)
- Safe expression parser (no `eval`)
- Real payments with Razorpay Checkout (UPI QR, GPay/PhonePe, cards, netbanking)
- Server-side payment verification (signature + order status check)

## 🛠 Tech stack
| Tech | Why |
|---|---|
| HTML5 | Page structure |
| CSS3 | Styling, animations, responsive layout |
| Vanilla JavaScript | Calculator logic and paywall, no frameworks or build step |
| Vercel Serverless Functions (Node.js) | Creates Razorpay orders and verifies payments, keeping the secret key off the browser |
| Razorpay | Payment gateway |
| Vercel + GitHub Pages | Hosting, auto-deploys on every push |

## 💳 How the payment works
1. Press **=**: the browser sends the expression to `/api/create-order`, which creates a ₹100 Razorpay order with the expression attached.
2. Razorpay Checkout opens (UPI QR, apps, cards).
3. After payment, `/api/verify-payment` checks the Razorpay signature **and** asks Razorpay that the order is paid.
4. Only then does the server calculate and return the answer.

## ⚙️ Setup
1. Get API keys from **Razorpay Dashboard → Settings → API Keys** (start with Test Mode).
2. Import this repo on **vercel.com** and add these environment variables (see `.env.example`):
   `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `PRICE_PAISE`, `ALLOWED_ORIGINS`
3. Deploy. Never commit real keys.

## 🚀 Run locally
```bash
git clone https://github.com/<your-username>/sarthaks-calc.git
cd sarthaks-calc
cp .env.example .env.local   # add your Razorpay test keys
npx vercel dev
```

## 📁 Project structure
```
sarthaks-calc/
├── index.html        # Markup
├── style.css         # Styles
├── script.js         # Calculator UI + Razorpay Checkout
├── api/              # Serverless functions (create-order, verify-payment)
├── .github/          # CI/CD workflow, issue & PR templates
├── CONTRIBUTING.md
├── LICENSE
└── README.md
```

## 🗺 Roadmap
- [x] Real payments via Razorpay
- [ ] Calculation history
- [ ] Dark / light theme toggle

## 🤝 Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md).

## 📄 License
[MIT](LICENSE) © Sarthak Dongare
