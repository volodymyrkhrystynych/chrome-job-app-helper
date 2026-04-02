const ollamaModelInput = document.getElementById("ollamaModel");
const saveBtn = document.getElementById("saveBtn");
const status = document.getElementById("status");

chrome.storage.sync.get(["ollamaModel"], ({ ollamaModel }) => {
  if (ollamaModel) ollamaModelInput.value = ollamaModel;
});

saveBtn.addEventListener("click", () => {
  const ollamaModel = ollamaModelInput.value.trim() || "gemma3:4b";

  chrome.storage.sync.set({ ollamaModel }, () => {
    if (chrome.runtime.lastError) {
      status.textContent = "Save failed: " + chrome.runtime.lastError.message;
      status.className = "error";
    } else {
      status.textContent = "Saved!";
      status.className = "";
      setTimeout(() => (status.textContent = ""), 2000);
    }
  });
});
