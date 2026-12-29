const resultEl = document.getElementById("result");
const historyEl = document.getElementById("history");

let expression = "";
let justEvaluated = false;

function formatNumber(value) {
  if (!Number.isFinite(value)) return "Error";

  if (Object.is(value, -0)) value = 0;
  const text = String(value);

  if (text.length <= 12) {
    return text;
  }

  return value.toPrecision(9).replace(/\.?0+$/, "").replace(/(\.\d*?[1-9])0+$/, "$1");
}

function displayExpression() {
  const readable = expression
    .replaceAll("*", " × ")
    .replaceAll("/", " ÷ ")
    .replaceAll("-", " − ")
    .replaceAll("+", " + ");
  historyEl.textContent = readable;
}

function appendValue(value) {
  if (justEvaluated) {
    expression = "";
    justEvaluated = false;
  }

  if (/\d/.test(value)) {
    const currentNumber = expression.split(/[+\-*/]/).pop();
    if (currentNumber === "0" && value !== ".") {
      expression = expression.slice(0, -1) + value;
    } else if (currentNumber.replace("-", "").length >= 12) {
      return;
    } else {
      expression += value;
    }
  } else if (value === ".") {
    const currentNumber = expression.split(/[+\-*/]/).pop();
    if (!currentNumber.includes(".") && !expression.endsWith(".")) {
      expression += currentNumber === "" ? "0." : ".";
    }
  } else {
    if (!expression) return;
    if (/[-+*/]$/.test(expression)) {
      expression = expression.slice(0, -1) + value;
    } else {
      expression += value;
    }
  }

  resultEl.textContent = expression.split(/[+\-*/]/).pop() || "0";
  displayExpression();
}

function clear() {
  expression = "";
  justEvaluated = false;
  historyEl.textContent = "";
  resultEl.textContent = "0";
}

function toggleSign() {
  if (!expression) return;

  const match = expression.match(/(-?)(\d*\.?\d+)$/);
  if (!match) return;

  const number = match[2];
  const start = expression.length - number.length;
  if (expression[start - 1] === "-") {
    expression = expression.slice(0, start - 1) + expression.slice(start);
  } else {
    expression = expression.slice(0, start) + "-" + expression.slice(start);
  }

  justEvaluated = false;
  resultEl.textContent = expression.split(/[+\-*/]/).pop() || "0";
  displayExpression();
}

function percent() {
  if (!expression) return;
  const match = expression.match(/(-?\d*\.?\d+)$/);
  if (!match) return;

  const number = match[1];
  const percentValue = Number(number) / 100;
  expression = expression.slice(0, -number.length) + formatNumber(percentValue);
  justEvaluated = false;
  resultEl.textContent = formatNumber(percentValue);
  displayExpression();
}

function evaluate() {
  if (!expression || /[+\-*/.]$/.test(expression)) return;

  try {
    if (!/^[0-9+\-*/. ]+$/.test(expression)) throw new Error("Invalid");

    const value = Function(`"use strict"; return (${expression})`)();
    const result = formatNumber(value);
    historyEl.textContent = expression
      .replaceAll("*", " × ")
      .replaceAll("/", " ÷ ")
      .replaceAll("-", " − ")
      .replaceAll("+", " + ") + " =";
    resultEl.textContent = result;
    expression = result === "Error" ? "" : result;
    justEvaluated = true;
  } catch {
    resultEl.textContent = "Error";
    historyEl.textContent = "";
    expression = "";
  }
}

document.querySelectorAll("[data-value]").forEach((button) => {
  button.addEventListener("click", () => appendValue(button.dataset.value));
});

document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    if (action === "clear") clear();
    if (action === "sign") toggleSign();
    if (action === "percent") percent();
    if (action === "equals") evaluate();
  });
});

document.addEventListener("keydown", (event) => {
  let key = event.key;

  if (/^[0-9.]$/.test(key)) appendValue(key);
  else if (["+", "-", "*", "/"].includes(key)) appendValue(key);
  else if (key === "Enter" || key === "=") evaluate();
  else if (key === "Escape" || key === "Backspace") {
    if (key === "Escape") clear();
    else {
      expression = expression.slice(0, -1);
      resultEl.textContent = expression.split(/[+\-*/]/).pop() || "0";
      displayExpression();
    }
  } else return;

  const matchingKey = [...document.querySelectorAll(".key")].find((button) => {
    if (button.dataset.value === key) return true;
    if ((key === "Enter" || key === "=") && button.dataset.action === "equals") return true;
    if (key === "Escape" && button.dataset.action === "clear") return true;
    return false;
  });

  if (matchingKey) {
    matchingKey.classList.add("pressed");
    setTimeout(() => matchingKey.classList.remove("pressed"), 100);
  }
});
