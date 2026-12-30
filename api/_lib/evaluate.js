// Safe expression evaluator (shunting-yard, no eval). Runs on the server only.
export const MAX_LEN = 200;

export function evaluate(src) {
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
