// Serialize shortcut presses so rapid presses don't select the same tab
// while an earlier tab switch is still pending.
let pending = Promise.resolve();

chrome.commands.onCommand.addListener((command) => {
  let direction;

  if (command === "next-audio-tab") {
    direction = 1;
  } else if (command === "previous-audio-tab") {
    direction = -1;
  } else {
    return;
  }

  pending = pending
    .then(() => cycleAudioTabs(direction))
    .catch((error) => {
      console.error("Audio Tab Cycler:", error);
    });
});

async function cycleAudioTabs(direction) {
  const tabs = await chrome.tabs.query({
    currentWindow: true
  });

  tabs.sort((a, b) => a.index - b.index);

  const activeTab = tabs.find((tab) => tab.active);

  // Exclude muted tabs even if Chrome reports them as producing audio.
  const audioTabs = tabs.filter(
    (tab) =>
      tab.audible &&
      !tab.mutedInfo?.muted &&
      typeof tab.id === "number"
  );

  if (audioTabs.length === 0) {
    return;
  }

  const currentAudioIndex = audioTabs.findIndex(
    (tab) => tab.id === activeTab?.id
  );

  let target;

  if (currentAudioIndex !== -1) {
    // The active tab is playing audio: move to the next/previous match.
    const nextIndex =
      (currentAudioIndex + direction + audioTabs.length) %
      audioTabs.length;

    target = audioTabs[nextIndex];
  } else if (direction > 0) {
    // Start with the next audio tab to the right, wrapping if needed.
    target =
      audioTabs.find((tab) => tab.index > (activeTab?.index ?? -1)) ??
      audioTabs[0];
  } else {
    // Start with the next audio tab to the left, wrapping if needed.
    target =
      [...audioTabs]
        .reverse()
        .find((tab) => tab.index < (activeTab?.index ?? tabs.length)) ??
      audioTabs[audioTabs.length - 1];
  }

  await chrome.tabs.update(target.id, {
    active: true
  });
}