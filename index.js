const display = document.getElementById("display");
const historyBtn = document.getElementById("historyBtn");
const historyPanel = document.getElementById("historyPanel");
const MAX_LENGTH = 14;

let history = [];
let historyVisible = false;

// ======================
// HISTORY (toggle + add item)
// ======================
historyPanel.style.display = "none"; // start hidden (matches toggle behavior)

function toggleHistory() {
  historyVisible = !historyVisible;
  historyPanel.style.display = historyVisible ? "block" : "none";
}

function addToHistory(expression, result) {
  const item = document.createElement("div");
  item.className = "history-item";
  item.textContent = `${expression} = ${result}`;
  historyPanel.prepend(item);

  history.unshift({ expression, result }); // optional: store in array for future features
}

historyBtn.addEventListener("click", toggleHistory);

// ======================
// APPEND NUMBERS
// ======================
function appendToDisplay(value) {
  if (display.value.length >= MAX_LENGTH) return;

  const current = display.value;
  const lastNumber = current.split(/[\+\−×÷\^\%]/).pop();

  // prevent multiple dots in the current number
  if (value === "." && lastNumber.includes(".")) return;

  display.value += value;
}

// ======================
// APPEND OPERATORS
// ======================
function appendOperator(op) {
  const current = display.value;
  if (!current || /[\+\−×÷\^\%]$/.test(current)) return;
  display.value += op;
}

// ======================
// APPEND PERCENT
// ======================
function appendPercent() {
  const current = display.value;
  if (!current || /[\+\−×÷\^\%]$/.test(current)) return;
  display.value += "%";
}

// ======================
// CLEAR & BACKSPACE
// ======================
function clearDisplay() {
  display.value = "";
}

function backspace() {
  display.value = display.value.slice(0, -1);
}

// ======================
// CALCULATE (calculator-style %)
// ======================
function calculate() {
  let expression = display.value;

  // allow expressions ending with %
  if (!expression || /[\+\−×÷\^]$/.test(expression)) return;

  try {
    // Split expression into numbers/operators (keeps % attached to number)
    let tokens = expression.match(/(\d+(\.\d+)?%?)|[\+\−×÷\^]/g);
    if (!tokens) return;

    // Convert % like a real calculator
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].includes("%")) {
        const pct = parseFloat(tokens[i]) / 100; // "10%" -> 0.1

        const prev = tokens[i - 1]; // operator before percent
        const base = tokens[i - 2]; // number before that operator

        // Case 1: "50%" alone -> 0.5
        if (i === 0) {
          tokens[i] = pct;
        }
        // Case 2: A × B% or A ÷ B% -> use B as decimal
        else if (prev === "×" || prev === "÷") {
          tokens[i] = pct;
        }
        // Case 3: A + B% or A − B% -> B% of A
        else if (
          (prev === "+" || prev === "−") &&
          base !== undefined &&
          !/[\+\−×÷\^]/.test(base)
        ) {
          tokens[i] = `(${base}*${pct})`;
        }
        // Fallback: treat as decimal
        else {
          tokens[i] = pct;
        }
      }
    }

    // Convert symbols for JS eval
    let exp = tokens
      .join("")
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/\^/g, "**");

    const result = eval(exp);

    display.value = result;
    addToHistory(expression, result);
  } catch (e) {
    console.log("Calculation error:", e);
  }
}

// ======================
// KEYBOARD SUPPORT
// ======================
document.addEventListener("keydown", (event) => {
  const key = event.key;

  if (key >= "0" && key <= "9") appendToDisplay(key);
  else if (key === ".") appendToDisplay(key);
  else if (["+", "-", "*", "/", "^"].includes(key)) {
    const opMap = { "+": "+", "-": "−", "*": "×", "/": "÷", "^": "^" };
    appendOperator(opMap[key]);
  } else if (key === "%") appendPercent();
  else if (key === "=" || key === "Enter") {
    event.preventDefault();
    calculate();
  } else if (key === "Backspace") {
    event.preventDefault();
    backspace();
  } else if (key.toLowerCase() === "c") clearDisplay();
});