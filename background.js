chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "answer-question",
    title: "Answer this question",
    contexts: ["selection"],
  });
});

chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== "answer-question") return;

  const question = info.selectionText?.trim();
  if (!question) return;

  const { ollamaModel } = await chrome.storage.sync.get(["ollamaModel"]);
  const model = ollamaModel || "gemma3:4b";

  let contextDoc;
  try {
    const res = await fetch(chrome.runtime.getURL("context.txt"));
    contextDoc = await res.text();
  } catch {
    chrome.tabs.sendMessage(tab.id, {
      type: "JAH_ERROR",
      message: "Could not read context.txt from extension folder.",
    });
    return;
  }

  chrome.tabs.sendMessage(tab.id, { type: "JAH_LOADING" });

  try {
    const response = await fetch("http://localhost:11434/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        messages: [
          {
            role: "system",
            content: `You are helping fill out job applications. Use the following background information about the applicant to answer questions from job application forms. Be concise and professional. Answer only the question asked — do not include preamble or explanation.\n\nBackground information:\n${contextDoc}`,
          },
          { role: "user", content: question },
        ],
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama returned ${response.status}`);
    }

    const data = await response.json();
    const text = data?.message?.content;

    if (!text) throw new Error("Empty response from Ollama");

    chrome.tabs.sendMessage(tab.id, { type: "JAH_RESPONSE", text });
  } catch (err) {
    const isNetworkError = err instanceof TypeError;
    chrome.tabs.sendMessage(tab.id, {
      type: "JAH_ERROR",
      message: isNetworkError
        ? "Cannot reach Ollama. Is it running on localhost:11434?"
        : err.message || "Unknown error",
    });
  }
});
