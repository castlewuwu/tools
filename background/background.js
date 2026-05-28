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