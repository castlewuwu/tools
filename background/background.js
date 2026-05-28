/**
 * MarkdownReader - Background Service Worker
 */

// 监听扩展安装
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    console.log('MarkdownReader installed successfully!');
  } else if (details.reason === 'update') {
    console.log('MarkdownReader updated to version:', chrome.runtime.getManifest().version);
  }
});

// 监听来自popup的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'checkMarkdown') {
    // 检查当前标签页是否是Markdown文件
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      const currentTab = tabs[0];
      if (currentTab && currentTab.url) {
        const isMd = currentTab.url.match(/\.(md|markdown)$/i) !== null;
        sendResponse({ isMarkdown: isMd, url: currentTab.url });
      } else {
        sendResponse({ isMarkdown: false });
      }
    });
    return true; // 保持消息通道开启
  }
});