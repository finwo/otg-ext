export function getSetting(name: string): Promise<string> {
  return new Promise(resolve => {
    chrome.storage.sync.get(name, (data: Record<string, string>) => {
      resolve(data[name]);
    });
  });
}
