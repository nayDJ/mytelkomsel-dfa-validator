const phoneInput = document.getElementById("phoneInput");
const clearBtn = document.getElementById("clearBtn");
const charCount = document.getElementById("charCount");
const resultSection = document.getElementById("resultSection");
const resultContent = document.getElementById("resultContent");
const statusBadge = document.getElementById("statusBadge");
const historySection = document.getElementById("historySection");
const historyContent = document.getElementById("historyContent");
const currentStateInfo = document.getElementById("currentStateInfo");

document.addEventListener("DOMContentLoaded", () => {
  loadPrefixes();
  setupEventListeners();
  setupTabs();
});

function setupEventListeners() {
  phoneInput.addEventListener("input", handlePhoneInput);
  clearBtn.addEventListener("click", clearInput);

  const testButtons = document.querySelectorAll(".btn-test");
  testButtons.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      const phone = e.target.closest(".example-item").dataset.phone;
      phoneInput.value = phone;
      validatePhone(phone);
    });
  });
}

function handlePhoneInput(e) {
  const value = e.target.value;
  charCount.textContent = value.length;

  if (value.length > 0) {
    clearBtn.classList.add("show");
  } else {
    clearBtn.classList.remove("show");
    resetVisualization();
    resultSection.style.display = "none";
    historySection.style.display = "none";
  }

  if (value.length > 0) {
    validatePhone(value);
  }
}

function clearInput() {
  phoneInput.value = "";
  charCount.textContent = "0";
  clearBtn.classList.remove("show");
  resetVisualization();
  resultSection.style.display = "none";
  historySection.style.display = "none";
}

async function validatePhone(phone) {
  try {
    const response = await fetch("/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone: phone }),
    });

    const result = await response.json();
    displayResult(result);
    updateVisualization(result);
    displayHistory(result);
  } catch (error) {
    console.error("Validation error:", error);
    showError("Terjadi kesalahan saat validasi");
  }
}

function displayResult(result) {
  resultSection.style.display = "block";

  if (result.is_valid) {
    statusBadge.className = "status-badge valid";
    statusBadge.innerHTML = '<i class="fas fa-check-circle"></i> VALID';
  } else {
    statusBadge.className = "status-badge invalid";
    statusBadge.innerHTML = '<i class="fas fa-times-circle"></i> INVALID';
  }

  let html = "";

  if (result.is_valid) {
    html = `
            <div class="result-item">
                <span class="result-label">Nomor Telepon:</span>
                <span class="result-value">${result.phone}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Operator:</span>
                <span class="result-value">${result.operator}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Prefix:</span>
                <span class="result-value">${result.prefix}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Panjang:</span>
                <span class="result-value">${result.length} digit</span>
            </div>
            <div class="result-item">
                <span class="result-label">Status:</span>
                <span class="result-value" style="color: var(--success-color);">✓ ${result.message}</span>
            </div>
        `;
  } else {
    html = `
            <div class="result-item">
                <span class="result-label">Nomor Input:</span>
                <span class="result-value">${result.phone || "-"}</span>
            </div>
            <div class="result-item">
                <span class="result-label">Panjang:</span>
                <span class="result-value">${
                  result.phone ? result.phone.length : 0
                } digit</span>
            </div>
            <div class="result-item">
                <span class="result-label">Alasan:</span>
                <span class="result-value" style="color: var(--error-color);">✗ ${
                  result.message
                }</span>
            </div>
        `;
  }

  resultContent.innerHTML = html;
}

function updateVisualization(result) {
  resetVisualization();

  if (!result.state_path || result.state_path.length === 0) {
    return;
  }

  const currentState = result.state_path[result.state_path.length - 1].state;

  result.state_path.forEach((stateInfo, index) => {
    const state = stateInfo.state;
    const stateElement = findStateElement(state);

    if (stateElement) {
      if (index === result.state_path.length - 1) {
        if (result.is_valid) {
          stateElement.classList.add("active");
        } else if (state === "qR") {
          stateElement.classList.add("reject");
        } else {
          stateElement.classList.add("active");
        }
      } else {
        stateElement.classList.add("passed");
      }
    }
  });

  const stateDesc = result.state_path[result.state_path.length - 1].description;
  currentStateInfo.innerHTML = `
        <i class="fas fa-info-circle"></i> 
        <strong>Current State:</strong> ${currentState} - ${stateDesc}
    `;
}

function findStateElement(state) {
  const stateMap = {
    q0: "q0",
    q1: "q1",
    q2: "q2",
    q3: "q3",
    q4: "q4",
    q5: "q5-q10",
    q6: "q5-q10",
    q7: "q5-q10",
    q8: "q5-q10",
    q9: "q5-q10",
    q10: "q5-q10",
    q11: "q11-q13",
    q12: "q11-q13",
    q13: "q11-q13",
    qF: "q11-q13",
    qR: "q11-q13",
  };

  const mappedState = stateMap[state] || state;
  return document.querySelector(`.state[data-state="${mappedState}"]`);
}

function resetVisualization() {
  const states = document.querySelectorAll(".state");
  states.forEach((state) => {
    state.classList.remove("active", "passed", "reject");
  });
  currentStateInfo.innerHTML =
    '<i class="fas fa-info-circle"></i> Mulai mengetik untuk melihat transisi state';
}

function displayHistory(result) {
  if (!result.history || result.history.length === 0) {
    historySection.style.display = "none";
    return;
  }

  historySection.style.display = "block";

  let html = "";
  result.history.forEach((item) => {
    html += `
            <div class="history-item">
                <div class="history-position">${item.position}</div>
                <div class="history-details">
                    <div>Input: <span class="history-char">'${
                      item.char
                    }'</span></div>
                    ${
                      item.from_state && item.to_state
                        ? `<div class="history-transition">${item.from_state} → ${item.to_state}</div>`
                        : `<div class="history-transition">${item.action}</div>`
                    }
                </div>
            </div>
        `;
  });

  historyContent.innerHTML = html;
}

function setupTabs() {
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");

  tabButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTab = btn.dataset.tab;

      tabButtons.forEach((b) => b.classList.remove("active"));
      tabPanes.forEach((p) => p.classList.remove("active"));

      btn.classList.add("active");
      document.getElementById(targetTab + "Tab").classList.add("active");
    });
  });
}

async function loadPrefixes() {
  try {
    const response = await fetch("/prefixes");
    const prefixes = await response.json();

    const prefixesGrid = document.getElementById("prefixesGrid");
    let html = "";

    for (const [prefix, operator] of Object.entries(prefixes)) {
      html += `
                <div class="prefix-card">
                    <div class="prefix-number">${prefix}</div>
                    <div class="prefix-operator">${operator}</div>
                </div>
            `;
    }

    prefixesGrid.innerHTML = html;
  } catch (error) {
    console.error("Error loading prefixes:", error);
    document.getElementById("prefixesGrid").innerHTML =
      '<div class="loading">Gagal memuat data prefix</div>';
  }
}

function showError(message) {
  alert(message);
}

document.addEventListener("keydown", (e) => {
  if ((e.ctrlKey || e.metaKey) && e.key === "k") {
    e.preventDefault();
    phoneInput.focus();
  }

  if (e.key === "Escape") {
    clearInput();
  }
});
