const displayEl = document.getElementById("display");
let currentInput = "0";
let justEvaluated = false;

const operators = ["+", "-", "*", "/"];

function updateDisplay() {
  displayEl.textContent = currentInput;
}

function clearAll() {
  currentInput = "0";
  justEvaluated = false;
  updateDisplay();
}

function deleteLast() {
  if (justEvaluated || currentInput === "Error") {
    clearAll();
    return;
  }
  if (currentInput.length > 1) {
    currentInput = currentInput.slice(0, -1);
  } else {
    currentInput = "0";
  }
  updateDisplay();
}

function appendValue(val) {
  if (currentInput === "Error") {
    currentInput = "0";
  }

  if (operators.includes(val)) {
    justEvaluated = false;
    const lastChar = currentInput.slice(-1);
    if (operators.includes(lastChar)) {
      currentInput = currentInput.slice(0, -1) + val;
    } else if (currentInput === "0" && val !== "-") {
      currentInput = "0" + val;
    } else {
      currentInput += val;
    }
    updateDisplay();
    return;
  }

  if (val === ".") {
    if (justEvaluated) {
      currentInput = "0.";
      justEvaluated = false;
      updateDisplay();
      return;
    }
    const parts = currentInput.split(/[+\-*/]/);
    const currentNumber = parts[parts.length - 1];
    if (!currentNumber.includes(".")) {
      currentInput += ".";
      updateDisplay();
    }
    return;
  }

  if (justEvaluated) {
    currentInput = val;
    justEvaluated = false;
  } else if (currentInput === "0") {
    currentInput = val;
  } else {
    currentInput += val;
  }
  updateDisplay();
}

function applyPercent() {
  try {
    const parts = currentInput.split(/([+\-*/])/);
    const lastPart = parts[parts.length - 1];
    if (!lastPart || isNaN(Number(lastPart))) return;
    const percentValue = String(Number(lastPart) / 100);
    parts[parts.length - 1] = percentValue;
    currentInput = parts.join("");
    updateDisplay();
  } catch {
    currentInput = "Error";
    updateDisplay();
  }
}

function calculateResult() {
  try {
    let expression = currentInput;
    const lastChar = expression.slice(-1);
    if (operators.includes(lastChar)) {
      expression = expression.slice(0, -1);
    }
    if (!/^[0-9+\-*/().\s]+$/.test(expression)) {
      throw new Error("Invalid expression");
    }
    const result = Function('"use strict"; return (' + expression + ')')();
    if (typeof result !== "number" || !isFinite(result)) {
      currentInput = "Error";
    } else {
      currentInput = String(Number(result.toFixed(10)));
    }
    justEvaluated = true;
    updateDisplay();
  } catch {
    currentInput = "Error";
    justEvaluated = true;
    updateDisplay();
  }
}

document.querySelectorAll("button.btn-calc").forEach((btn) => {
  btn.addEventListener("click", () => {
    const value = btn.dataset.value;
    const action = btn.dataset.action;

    if (value !== undefined) {
      appendValue(value);
    } else if (action === "clear") {
      clearAll();
    } else if (action === "backspace") {
      deleteLast();
    } else if (action === "percent") {
      applyPercent();
    } else if (action === "equals") {
      calculateResult();
    }
  });
});

document.addEventListener("keydown", (event) => {
  const key = event.key;

  if ((key >= "0" && key <= "9") || operators.includes(key) || key === ".") {
    event.preventDefault();
    appendValue(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculateResult();
  } else if (key === "Escape") {
    event.preventDefault();
    clearAll();
  } else if (key === "Backspace") {
    event.preventDefault();
    deleteLast();
  }
});