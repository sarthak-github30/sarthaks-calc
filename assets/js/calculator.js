// Sarthak's Calc: free to type, answers behind a ₹100 UPI paywall.

const exprEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const paywall = document.getElementById("paywall");
const pwExpr = document.getElementById("pw-expr");
const payBtn = document.getElementById("pay-btn");
const cancelBtn = document.getElementById("cancel-btn");
const startPayBtn = document.getElementById("start-pay-btn");
const payStep = document.getElementById("pay-step");

let expr = "";

const PRETTY = { "*": "×", "/": "÷", "-": "−" };
const pretty = (s) => s.replace(/[*/-]/g, (c) => PRETTY[c]);

function render() {
  exprEl.textContent = pretty(expr);
  resultEl.textContent = expr === "" ? "0" : pretty(expr.slice(-14));
}

function input(v) {
  const last = expr.slice(-1);
  if ("+-*/".includes(v) && "+-*/".includes(last) && last !== "") {
    expr = expr.slice(0, -1); // replace operator
  }
  if (v === ".") {
    const lastNum = expr.split(/[+\-*/()]/).pop();
    if (lastNum.includes(".")) return;
  }
  expr += v;
  render();
}

// ---- Safe expression evaluator (shunting-yard, no eval) ----
function evaluate(src) {
  const tokens = src.match(/\d*\.?\d+|[+\-*/()]/g);
  if (!tokens || tokens.join("") !== src) throw new Error("Bad input");

  const out = [], ops = [];
  const prec = { "+": 1, "-": 1, "*": 2, "/": 2, "u": 3 };
  let prev = null;

  for (const t of tokens) {
    if (/\d/.test(t)) out.push(parseFloat(t));
    else if (t === "(") ops.push(t);
    else if (t === ")") {
      while (ops.length && ops.at(-1) !== "(") out.push(ops.pop());
      if (!ops.length) throw new Error("Brackets");
      ops.pop();
    } else {
      let op = t;
      if (t === "-" && (prev === null || "+-*/(".includes(prev))) op = "u"; // unary minus
      else if (prev === null || "+-*/(".includes(prev)) throw new Error("Operator");
      while (ops.length && ops.at(-1) !== "(" && op !== "u" && prec[ops.at(-1)] >= prec[op]) {
        out.push(ops.pop());
      }
      ops.push(op);
    }
    prev = t;
  }
  while (ops.length) {
    const op = ops.pop();
    if (op === "(") throw new Error("Brackets");
    out.push(op);
  }

  const st = [];
  for (const t of out) {
    if (typeof t === "number") st.push(t);
    else if (t === "u") st.push(-st.pop());
    else {
      const b = st.pop(), a = st.pop();
      if (a === undefined || b === undefined) throw new Error("Syntax");
      st.push(t === "+" ? a + b : t === "-" ? a - b : t === "*" ? a * b : a / b);
    }
  }
  if (st.length !== 1 || !isFinite(st[0])) throw new Error("Math error");
  return parseFloat(st[0].toPrecision(12));
}

// ---- Payment: UPI QR ----
// You check the UPI payment yourself and send the person an unlock code.
let pendingAnswer = null;
let paidExpr = "";

function equals() {
  if (!expr) return;
  // Already unlocked on this device? Show it again for free.
  const hit = loadHistory().find((h) => h.expr === expr);
  if (hit) {
    exprEl.textContent = pretty(expr) + " =";
    resultEl.textContent = fmt(hit.answer);
    toast("Already unlocked. No charge! 🎉");
    expr = String(hit.answer);
    return;
  }
  try {
    pendingAnswer = evaluate(expr);
  } catch {
    resultEl.textContent = "Error";
    return;
  }
  paidExpr = expr;
  pwExpr.textContent = pretty(expr) + " = ?";
  payStep.hidden = true;
  startPayBtn.hidden = false;
  showStatus("");
  paywall.hidden = false;
  startPayBtn.focus();
}

// Step 1: tap Pay -> show the QR
startPayBtn.addEventListener("click", () => {
  startPayBtn.hidden = true;
  payStep.hidden = false;
});

// Step 2: enter the unlock code you received after paying
const codeForm = document.getElementById("code-form");
const codeInput = document.getElementById("code-input");
const statusEl = document.getElementById("pay-status");
const USED_KEY = "calc-used-codes";

async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
const usedCodes = () => { try { return JSON.parse(localStorage.getItem(USED_KEY)) || []; } catch { return []; } };
function showStatus(msg) { statusEl.textContent = msg; statusEl.hidden = !msg; }

codeInput.addEventListener("input", () => {
  // Auto-format as XXXX-XXXX
  const raw = codeInput.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8);
  codeInput.value = raw.length > 4 ? raw.slice(0, 4) + "-" + raw.slice(4) : raw;
  showStatus("");
});

codeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const code = codeInput.value.replace("-", "");
  if (code.length !== 8) return showStatus("Codes have 8 characters, like ABCD-1234.");
  payBtn.disabled = true;
  payBtn.textContent = "Checking…";
  const hash = await sha256("sarthaks-calc:" + code);
  const valid = window.UNLOCK_CODES && window.UNLOCK_CODES.has(hash);
  const used = usedCodes().includes(hash);
  payBtn.disabled = false;
  payBtn.textContent = "Unlock answer";
  if (!valid) return showStatus("❌ That code isn't valid. Check it and try again.");
  if (used) return showStatus("This code was already used. Each code unlocks one answer.");

  localStorage.setItem(USED_KEY, JSON.stringify([...usedCodes(), hash]));
  codeInput.value = "";
  paywall.hidden = true;
  exprEl.textContent = pretty(paidExpr) + " =";
  resultEl.textContent = fmt(pendingAnswer);
  expr = String(pendingAnswer);
  addHistory(paidExpr, pendingAnswer);
  toast("✅ Code accepted. Enjoy your answer!");
});

cancelBtn.addEventListener("click", () => {
  paywall.hidden = true;
  resultEl.textContent = "🔒 Locked";
});

document.querySelector(".keys").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const { value, action } = btn.dataset;
  if (value) input(value);
  else if (action === "clear") { expr = ""; render(); }
  else if (action === "back") { expr = expr.slice(0, -1); render(); }
  else if (action === "equals") equals();
});

document.addEventListener("keydown", (e) => {
  if (!paywall.hidden) {
    if (e.key === "Escape") cancelBtn.click();
    return;
  }
  if (/^[0-9.+\-*/()]$/.test(e.key)) input(e.key);
  else if (e.key === "Enter" || e.key === "=") { e.preventDefault(); equals(); }
  else if (e.key === "Backspace") { expr = expr.slice(0, -1); render(); }
  else if (e.key === "Escape") { expr = ""; render(); }
});

// ---- History of unlocked answers (stored only on this device) ----
const HKEY = "calc-history";
const listEl = document.getElementById("history-list");
const emptyEl = document.getElementById("history-empty");
function loadHistory() { try { return JSON.parse(localStorage.getItem(HKEY)) || []; } catch { return []; } }
function fmt(n) { return Number(n).toLocaleString("en-IN", { maximumFractionDigits: 10 }); }

function renderHistory() {
  const items = loadHistory();
  listEl.innerHTML = "";
  for (const h of items) {
    const li = document.createElement("li");
    const e = document.createElement("span"); e.className = "h-expr"; e.textContent = pretty(h.expr) + " =";
    const a = document.createElement("span"); a.className = "h-ans"; a.textContent = fmt(h.answer);
    li.append(e, a);
    listEl.append(li);
  }
  emptyEl.hidden = items.length > 0;
}

function addHistory(e, answer) {
  const items = loadHistory().filter((h) => h.expr !== e);
  items.unshift({ expr: e, answer, at: Date.now() });
  localStorage.setItem(HKEY, JSON.stringify(items.slice(0, 50)));
  renderHistory();
}

document.getElementById("clear-history").addEventListener("click", () => {
  if (!loadHistory().length) return;
  if (confirm("Clear all saved answers from this device? You would have to pay again to see them.")) {
    localStorage.removeItem(HKEY);
    renderHistory();
  }
});

renderHistory();
render();
