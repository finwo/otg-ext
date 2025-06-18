import { getSetting } from "../lib/settings";

(async () => {

  const [activeTab] = await chrome.tabs.query({
    active: true,
    lastFocusedWindow: true,
  });

  const _url = new URL(activeTab.url);

  document.body.innerText = _url.host;

  // console.log(activeTabs);
  // document.body.innerText = await getSetting('secret');
  // document.body.innerText = await getSetting('secret');
})();
