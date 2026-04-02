let lastFocusedField = null;

document.addEventListener("focusin", (e) => {
  const el = e.target;
  if (
    el.tagName === "INPUT" ||
    el.tagName === "TEXTAREA" ||
    el.isContentEditable
  ) {
    lastFocusedField = el;
  }
});

function showToast(message, isError = false) {
  const existing = document.getElementById("jah-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "jah-toast";
  toast.textContent = message;
  Object.assign(toast.style, {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    background: isError ? "#c0392b" : "#2c3e50",
    color: "#fff",
    padding: "12px 18px",
    borderRadius: "6px",
    fontSize: "14px",
    zIndex: "2147483647",
    boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
    maxWidth: "360px",
    lineHeight: "1.4",
    transition: "opacity 0.3s",
  });
  document.body.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = "0";
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function pasteIntoField(el, text) {
  if (!el) return;
  if (el.tagName === "INPUT" || el.tagName === "TEXTAREA") {
    el.focus();
    el.value = text;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
  } else if (el.isContentEditable) {
    el.focus();
    document.execCommand("selectAll", false, null);
    document.execCommand("insertText", false, text);
  }
}

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === "JAH_LOADING") {
    showToast("Thinking...");
  } else if (msg.type === "JAH_RESPONSE") {
    navigator.clipboard.writeText(msg.text).catch(() => {});
    pasteIntoField(lastFocusedField, msg.text);
    showToast("Answer pasted and copied to clipboard.");
  } else if (msg.type === "JAH_ERROR") {
    showToast("Error: " + msg.message, true);
  }
});
