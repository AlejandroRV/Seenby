export default defineBackground(() => {
  // Clicking the toolbar icon grants activeTab for the current tab, opens the
  // panel, and tells an already-open panel to inspect again.
  browser.action.onClicked.addListener((tab) => {
    if (!tab.id) return;
    // sidePanel.open must run synchronously inside the click handler.
    browser.sidePanel.open({ tabId: tab.id });
    browser.runtime.sendMessage({ type: 'seenby:inspect' }).catch(() => {
      // No panel was listening yet; it inspects by itself when it loads.
    });
  });
});
