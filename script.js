// Sarthak's Calc: free to type, answers behind a (demo) paywall.

const exprEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const paywall = document.getElementById("paywall");
const pwExpr = document.getElementById("pw-expr");
const payBtn = document.getElementById("pay-btn");
const cancelBtn = document.getElementById("cancel-btn");

let expr = "";
let pendingAnswer = null;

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

function equals() {
  if (!expr) return;
  try {
    pendingAnswer = evaluate(expr);
  } catch {
    resultEl.textContent = "Error";
    return;
  }
  pwExpr.textContent = pretty(expr) + " = ?";
  paywall.hidden = false;
  payStep.hidden = true;
  startPayBtn.hidden = false;
  payBtn.disabled = false;
  payBtn.textContent = "Payment done, show my answer";
  startPayBtn.focus();
}

const startPayBtn = document.getElementById("start-pay-btn");
const payStep = document.getElementById("pay-step");

// Step 1: tap Pay -> show the QR and UPI options
startPayBtn.addEventListener("click", () => {
  startPayBtn.hidden = true;
  payStep.hidden = false;
});

// UPI payment can't be verified from a static site, so this trusts the user.
payBtn.addEventListener("click", () => {
  payBtn.disabled = true;
  payBtn.textContent = "Thank you! Revealing…";
  setTimeout(() => {
    paywall.hidden = true;
    exprEl.textContent = pretty(expr) + " =";
    resultEl.textContent = pendingAnswer.toLocaleString("en-IN", { maximumFractionDigits: 10 });
    expr = String(pendingAnswer);
  }, 1200);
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

render();
