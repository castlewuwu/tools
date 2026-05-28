/**
 * MarkdownReader - Popup Script
 */

document.addEventListener('DOMContentLoaded', () => {
  const statusEl = document.getElementById('status');
  const infoEl = document.getElementById('info');

  // 检查当前标签页
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const currentTab = tabs[0];
    
    if (currentTab && currentTab.url) {
      const url = currentTab.url;
      const isMarkdown = url.match(/\.(md|markdown)$/i) !== null;
      
      if (isMarkdown) {
        statusEl.className = 'status active';
        statusEl.textContent = '✅ 当前页面是Markdown文件';
        infoEl.textContent = '正在渲染中...';
      } else if (url.startsWith('file://')) {
        statusEl.className = 'status inactive';
        statusEl.textContent = '⚠️ 当前不是Markdown文件';
        infoEl.textContent = '请打开 .md 或 .markdown 文件';
      } else {
        statusEl.className = 'status inactive';
        statusEl.textContent = 'ℹ️ 本扩展仅支持本地Markdown文件';
        infoEl.textContent = '请在Chrome中打开本地 .md 文件';
      }
    } else {
      statusEl.className = 'status inactive';
      statusEl.textContent = '无法获取当前页面信息';
    }
  });
});