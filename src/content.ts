import {generatePassword} from "./lib/core";
import { getSetting } from "./lib/settings";

(async () => {
  const _url = document.location;
  const secret = await getSetting('secret');
  console.log(_url.host, generatePassword(_url.host, secret));
  // const [activeTab] = await chrome.tabs.query({
  //   active: true,
  //   lastFocusedWindow: true,
  // });

  // const _url = new URL(activeTab.url);

  // console.log({ _url });
  // // document.body.innerText = _url.host;

  // console.log(activeTabs);
  // document.body.innerText = await getSetting('secret');
  // document.body.innerText = await getSetting('secret');
})();
