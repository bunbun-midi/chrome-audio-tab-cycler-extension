const configureButton = document.getElementById("configure");
const errorElement = document.getElementById("error");

function showError(error) {
  const message = error?.message || String(error);
  errorElement.textContent = message;
  errorElement.hidden = false;
  console.error(error);
}

configureButton.addEventListener("click", () => {
  errorElement.hidden = true;

  chrome.tabs.create(
    {
      url: "chrome://extensions/shortcuts",
      active: true
    },
    () => {
      if (chrome.runtime.lastError) {
        showError(chrome.runtime.lastError);
        return;
      }

      window.close();
    }
  );
});

chrome.commands.getAll((commands) => {
  if (chrome.runtime.lastError) {
    showError(chrome.runtime.lastError);
    return;
  }

  const next = commands.find(
    (command) => command.name === "next-audio-tab"
  );

  const previous = commands.find(
    (command) => command.name === "previous-audio-tab"
  );

  document.getElementById("next-shortcut").textContent =
    next?.shortcut || "Not assigned";

  document.getElementById("previous-shortcut").textContent =
    previous?.shortcut || "Not assigned";
});