/**
 * MarkdownReader - Markdown渲染器
 * 自动检测并渲染Markdown文件
 */

(function() {
  'use strict';

  // 状态管理
  let originalMarkdown = null;
  let renderedHtml = null;
  let isRenderView = true;
  let renderedContainer = null;
  let sourceContainer = null;
  let tocVisible = false;
  let tocContainer = null;

  // 检查是否是Markdown文件
  const isMarkdownFile = () => {
    const url = window.location.href;
    return url.match(/\.(md|markdown)$/i) !== null;
  };

  // 获取页面原始Markdown内容
  const getMarkdownContent = () => {
    const pre = document.querySelector('pre');
    if (pre && pre.textContent) {
      return pre.textContent;
    }
    return document.body.innerText || document.body.textContent;
  };

  // 显示错误信息
  const showError = (message, error) => {
    console.error('MarkdownReader Error:', message, error);
    document.body.innerHTML = '';
    const errorDiv = document.createElement('div');
    errorDiv.className = 'markdown-reader-error';
    errorDiv.style.cssText = 'padding: 40px; text-align: center; color: #d32f2f;';
    errorDiv.innerHTML = `
      <h2 style="margin-bottom: 16px;">渲染错误</h2>
      <p style="margin-bottom: 8px;">${message}</p>
      <p style="font-size: 12px; opacity: 0.7;">请检查Markdown文件格式是否正确</p>
      <button onclick="location.reload()" style="margin-top: 16px; padding: 8px 16px; cursor: pointer;">
        刷新页面
      </button>
    `;
    document.body.appendChild(errorDiv);
  };

  // 渲染Markdown（带缓存和错误处理）
  const renderMarkdown = (markdown) => {
    if (renderedHtml) {
      return renderedHtml;
    }

    try {
      // 检查依赖
      if (typeof marked === 'undefined') {
        throw new Error('marked.js library not loaded');
      }

      // 配置 marked 使用 highlight.js
      marked.setOptions({
        breaks: true,
        gfm: true,
        headerIds: true,
        mangle: false
      });

      // 配置 highlight.js
      if (typeof hljs !== 'undefined') {
        marked.setOptions({
          highlight: function(code, lang) {
            try {
              if (lang && hljs.getLanguage(lang)) {
                return hljs.highlight(code, { language: lang }).value;
              }
              return hljs.highlightAuto(code).value;
            } catch (e) {
              console.warn('Highlight warning:', e.message);
              return code;
            }
          }
        });
      }

      renderedHtml = marked.parse(markdown);
      return renderedHtml;
    } catch (e) {
      showError('Markdown解析失败', e);
      throw e;
    }
  };

  // 创建渲染视图容器
  const createRenderedContainer = (htmlContent) => {
    const container = document.createElement('div');
    container.className = 'markdown-reader-container';
    container.id = 'markdown-render-view';

    const contentDiv = document.createElement('div');
    contentDiv.className = 'markdown-reader-body';
    contentDiv.innerHTML = htmlContent;

    container.appendChild(contentDiv);
    return container;
  };

  // 创建源码视图容器
  const createSourceContainer = (markdownContent) => {
    const container = document.createElement('div');
    container.id = 'markdown-source-view';
    container.style.cssText = 'display: none;';

    const pre = document.createElement('pre');
    pre.className = 'markdown-source-content';
    pre.style.cssText = 'padding: 20px; font-family: monospace; white-space: pre-wrap; line-height: 1.5;';
    pre.textContent = markdownContent;

    container.appendChild(pre);
    return container;
  };

  // 创建工具栏
  const createToolbar = () => {
    const toolbar = document.createElement('div');
    toolbar.className = 'markdown-reader-toolbar';
    toolbar.id = 'markdown-toolbar';

    // 目录按钮
    const tocBtn = document.createElement('button');
    tocBtn.id = 'toc-btn';
    tocBtn.textContent = '📑 目录';
    tocBtn.title = '显示/隐藏目录';
    tocBtn.addEventListener('click', toggleToc);

    // 导出按钮
    const exportBtn = document.createElement('button');
    exportBtn.id = 'export-btn';
    exportBtn.textContent = '💾 导出';
    exportBtn.title = '导出为HTML';
    exportBtn.addEventListener('click', exportHtml);

    // 源码按钮
    const viewSourceBtn = document.createElement('button');
    viewSourceBtn.id = 'view-source-btn';
    viewSourceBtn.textContent = '📋 源码';
    viewSourceBtn.title = '查看原始Markdown';
    viewSourceBtn.addEventListener('click', toggleView);

    toolbar.appendChild(tocBtn);
    toolbar.appendChild(exportBtn);
    toolbar.appendChild(viewSourceBtn);
    return toolbar;
  };

  // 导出HTML
  const exportHtml = () => {
    try {
      // 获取文件名
      const url = window.location.href;
      const fileName = url.split('/').pop().replace(/\.(md|markdown)$/i, '') || 'document';

      // 判断当前主题
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      const themeStyle = isDark ? 'dark' : 'light';

      // 构建完整的HTML文档
      const htmlContent = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${fileName}</title>
  <style>
${getExportStyles(themeStyle)}
  </style>
</head>
<body>
  <div class="markdown-reader-container">
    <div class="markdown-reader-body">
${renderedHtml}
    </div>
  </div>
</body>
</html>`;

      // 创建下载
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const downloadUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `${fileName}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(downloadUrl);

      console.log('MarkdownReader: HTML exported successfully');
    } catch (e) {
      console.error('Export error:', e);
      alert('导出失败: ' + e.message);
    }
  };

  // 获取导出样式
  const getExportStyles = (theme) => {
    const lightStyles = `
    :root {
      --bg: #ffffff;
      --text: #333333;
      --code-bg: #f5f5f5;
      --code-text: #c7254e;
      --link-color: #0066cc;
      --border-color: #e0e0e0;
    }`;

    const darkStyles = `
    :root {
      --bg: #1a1a2e;
      --text: #e0e0e0;
      --code-bg: #2d2d44;
      --code-text: #f92672;
      --link-color: #6db3f2;
      --border-color: #444;
    }`;

    const commonStyles = `
    body {
      background-color: var(--bg);
      color: var(--text);
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
      line-height: 1.6;
      margin: 0;
      padding: 0;
    }
    .markdown-reader-container {
      max-width: 900px;
      margin: 0 auto;
      padding: 40px 20px;
    }
    .markdown-reader-body {
      min-height: 100vh;
    }
    h1 { font-size: 2em; margin: 0.67em 0; border-bottom: 1px solid var(--border-color); padding-bottom: 0.3em; }
    h2 { font-size: 1.5em; margin: 0.83em 0; border-bottom: 1px solid var(--border-color); padding-bottom: 0.3em; }
    h3 { font-size: 1.17em; margin: 1em 0; }
    h4 { font-size: 1em; margin: 1.33em 0; }
    h5 { font-size: 0.83em; margin: 1.67em 0; }
    h6 { font-size: 0.67em; margin: 2.33em 0; }
    p { margin: 1em 0; }
    a { color: var(--link-color); text-decoration: none; }
    a:hover { text-decoration: underline; }
    code { padding: 2px 6px; border-radius: 4px; background-color: var(--code-bg); color: var(--code-text); font-family: monospace; font-size: 0.9em; }
    pre { padding: 16px; overflow: auto; border-radius: 6px; background-color: var(--code-bg); margin: 1em 0; }
    pre code { padding: 0; background: transparent; font-size: 0.85em; line-height: 1.45; }
    blockquote { padding: 10px 20px; margin: 1em 0; border-left: 4px solid var(--border-color); background-color: var(--code-bg); border-radius: 0 4px 4px 0; }
    blockquote p { margin: 0; }
    ul, ol { padding-left: 2em; margin: 1em 0; }
    li { margin: 0.5em 0; }
    table { border-collapse: collapse; width: 100%; margin: 1em 0; }
    th, td { border: 1px solid var(--border-color); padding: 8px 12px; text-align: left; }
    th { font-weight: 600; background-color: var(--code-bg); }
    hr { border: none; border-top: 1px solid var(--border-color); margin: 2em 0; }
    img { max-width: 100%; height: auto; display: block; margin: 1em auto; border-radius: 4px; }
    strong { font-weight: 600; }
    em { font-style: italic; }
    del { text-decoration: line-through; opacity: 0.6; }
    .hljs-comment { color: #6a737d; font-style: italic; }
    .hljs-keyword { color: #d73a49; }
    .hljs-string { color: #032f62; }
    .hljs-title { color: #6f42c1; }
    .hljs-function { color: #6f42c1; }
    .hljs-number { color: #005cc5; }
    .hljs-built_in { color: #e36209; }
    `;

    return theme === 'dark' ? darkStyles + commonStyles : lightStyles + commonStyles;
  };

  // 生成目录
  const generateToc = () => {
    const headings = renderedContainer.querySelectorAll('h1, h2, h3, h4, h5, h6');
    if (headings.length === 0) {
      return null;
    }

    const tocList = document.createElement('ul');
    tocList.className = 'toc-list';

    headings.forEach((heading, index) => {
      // 确保标题有ID
      if (!heading.id) {
        heading.id = `heading-${index}`;
      }

      const li = document.createElement('li');
      li.className = `toc-item toc-level-${heading.tagName.toLowerCase()}`;

      const a = document.createElement('a');
      a.href = `#${heading.id}`;
      a.textContent = heading.textContent;
      a.addEventListener('click', (e) => {
        e.preventDefault();
        heading.scrollIntoView({ behavior: 'smooth' });
        // 在移动端点击后隐藏目录
        if (window.innerWidth < 768) {
          toggleToc();
        }
      });

      li.appendChild(a);
      tocList.appendChild(li);
    });

    return tocList;
  };

  // 切换目录显示
  const toggleToc = () => {
    try {
      if (!tocContainer) {
        const tocList = generateToc();
        if (!tocList) {
          console.log('No headings found for TOC');
          return;
        }

        tocContainer = document.createElement('div');
        tocContainer.className = 'markdown-reader-toc';
        tocContainer.id = 'markdown-toc';

        const tocHeader = document.createElement('div');
        tocHeader.className = 'toc-header';
        tocHeader.textContent = '目录';
        tocContainer.appendChild(tocHeader);

        tocContainer.appendChild(tocList);
        document.body.appendChild(tocContainer);
      }

      tocVisible = !tocVisible;
      tocContainer.classList.toggle('toc-visible', tocVisible);
    } catch (e) {
      console.error('TOC toggle error:', e);
    }
  };

  // 切换视图
  const toggleView = () => {
    try {
      const sourceBtn = document.getElementById('view-source-btn');
      if (!sourceBtn || !renderedContainer || !sourceContainer) {
        console.warn('View toggle failed: elements not found');
        return;
      }

      if (isRenderView) {
        renderedContainer.style.display = 'none';
        sourceContainer.style.display = 'block';
        sourceBtn.textContent = '📄 渲染';
        sourceBtn.title = '返回渲染视图';
        isRenderView = false;
      } else {
        renderedContainer.style.display = 'block';
        sourceContainer.style.display = 'none';
        sourceBtn.textContent = '📋 源码';
        sourceBtn.title = '查看原始Markdown';
        isRenderView = true;
      }
    } catch (e) {
      console.error('View toggle error:', e);
    }
  };

  // 初始化页面
  const initPage = () => {
    document.body.innerHTML = '';

    renderedContainer = createRenderedContainer(renderedHtml);
    renderedContainer.style.display = 'block';

    sourceContainer = createSourceContainer(originalMarkdown);
    sourceContainer.style.display = 'none';

    document.body.appendChild(renderedContainer);
    document.body.appendChild(sourceContainer);
    document.body.appendChild(createToolbar());
  };

  // 监听主题变化
  const watchThemeChange = () => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', (e) => {
      console.log('Theme changed to:', e.matches ? 'dark' : 'light');
    });
  };

  // 初始化（带错误处理）
  const init = () => {
    try {
      if (!isMarkdownFile()) {
        console.log('Not a Markdown file');
        return;
      }

      console.log('MarkdownReader: Rendering Markdown file...');

      // 获取并保存原始内容
      const pre = document.querySelector('pre');
      if (pre) {
        originalMarkdown = pre.textContent;
      } else {
        originalMarkdown = document.body.innerText;
      }

      if (!originalMarkdown) {
        console.log('MarkdownReader: No content found');
        return;
      }

      // 渲染Markdown（带缓存）
      renderMarkdown(originalMarkdown);

      // 初始化页面
      initPage();
      watchThemeChange();

      console.log('MarkdownReader: Rendering complete');
    } catch (e) {
      showError('初始化失败', e);
    }
  };

  // 等待DOM加载完成后执行
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();