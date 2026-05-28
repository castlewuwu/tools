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

  // 渲染Markdown（带缓存）
  const renderMarkdown = (markdown) => {
    if (renderedHtml) {
      return renderedHtml;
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
          if (lang && hljs.getLanguage(lang)) {
            try {
              return hljs.highlight(code, { language: lang }).value;
            } catch (e) {
              console.error('Highlight error:', e);
            }
          }
          return hljs.highlightAuto(code).value;
        }
      });
    }

    renderedHtml = marked.parse(markdown);
    return renderedHtml;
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

    // 源码按钮
    const viewSourceBtn = document.createElement('button');
    viewSourceBtn.id = 'view-source-btn';
    viewSourceBtn.textContent = '📋 源码';
    viewSourceBtn.title = '查看原始Markdown';
    viewSourceBtn.addEventListener('click', toggleView);

    toolbar.appendChild(viewSourceBtn);
    return toolbar;
  };

  // 切换视图
  const toggleView = () => {
    const sourceBtn = document.getElementById('view-source-btn');

    if (isRenderView) {
      // 切换到源码视图
      renderedContainer.style.display = 'none';
      sourceContainer.style.display = 'block';
      sourceBtn.textContent = '📄 渲染';
      sourceBtn.title = '返回渲染视图';
      isRenderView = false;
    } else {
      // 切换到渲染视图
      renderedContainer.style.display = 'block';
      sourceContainer.style.display = 'none';
      sourceBtn.textContent = '📋 源码';
      sourceBtn.title = '查看原始Markdown';
      isRenderView = true;
    }
  };

  // 初始化页面
  const initPage = () => {
    // 清空原有内容
    document.body.innerHTML = '';

    // 创建渲染容器
    renderedContainer = createRenderedContainer(renderedHtml);
    renderedContainer.style.display = 'block';

    // 创建源码容器
    sourceContainer = createSourceContainer(originalMarkdown);
    sourceContainer.style.display = 'none';

    // 添加到页面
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

  // 初始化
  const init = () => {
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
  };

  // 等待DOM加载完成后执行
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();