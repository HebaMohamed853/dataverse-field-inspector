/**
 * Service worker.
 *
 * The side panel stays enabled on every tab. An earlier version disabled it on
 * non-Dataverse tabs, which made Chrome close the panel the moment you switched
 * away — the page itself now explains when a tab has no Dynamics on it, and
 * keeps whatever was already on screen.
 */

const DATAVERSE_HOST = /\.(dynamics\.com|dynamics\.cn|microsoftdynamics\.de|appsplatform\.us|powerapps\.com|powerapps\.us|powerapps\.cn)$/i;

function isDataverseUrl(url) {
  try {
    const u = new URL(url);
    return u.protocol === 'https:' && DATAVERSE_HOST.test(u.hostname);
  } catch {
    return false;
  }
}

async function enablePanelEverywhere() {
  try {
    await chrome.sidePanel.setOptions({ path: 'ui/app.html?mode=panel', enabled: true });
  } catch {
    /* older Chrome without the side panel API */
  }
  try {
    await chrome.sidePanel.setPanelBehavior({ openPanelOnActionClick: false });
  } catch {
    /* not supported */
  }
}

chrome.runtime.onInstalled.addListener(enablePanelEverywhere);
chrome.runtime.onStartup.addListener(enablePanelEverywhere);

chrome.runtime.onMessage.addListener((msg, _sender, respond) => {
  if (msg?.type === 'open-side-panel') {
    chrome.sidePanel
      .open({ tabId: msg.tabId })
      .then(() => respond({ ok: true }))
      .catch((e) => respond({ ok: false, error: String(e?.message || e) }));
    return true;
  }
  if (msg?.type === 'is-dataverse') {
    respond({ ok: isDataverseUrl(msg.url) });
    return false;
  }
  return false;
});
