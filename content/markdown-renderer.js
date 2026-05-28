/**
 * MarkdownReader - Markdown渲染器
 * 自动检测并渲染Markdown文件
 */

(function() {
  'use strict';

  // 检查是否是Markdown文件
  const isMarkdownFile = () => {
    const url = window.location.href;
    return url.match(/\.(md|markdown)$/i) !== null;
  };

  // 获取页面原始Markdown内容
  const getMarkdownContent = () => {
    // 获取<body>或<pre>标签中的原始文本
    const body = document.body;
    const pre = document.querySelector('pre');
    
    if (pre && pre.textContent) {
      return pre.textContent;
    }
    
    // Chrome直接打开.md文件时，内容可能在body中
    return body.innerText || body.textContent;
  };

  // 渲染Markdown
  const renderMarkdown = (markdown) => {
    // 配置marked选项
    marked.setOptions({
      breaks: true,
      gfm: true,
      headerIds: true,
      mangle: false
    });

    return marked.parse(markdown);
  };

  // 创建渲染后的页面结构
  const createRenderedPage = (htmlContent) => {
    // 清空原有内容
    document.body.innerHTML = '';
    
    // 创建容器
    const container = document.createElement('div');
    container.className = 'markdown-reader-container';
    
    // 创建内容区域
    const contentDiv = document.createElement('div');
    contentDiv.className = 'markdown-reader-body';
    contentDiv.innerHTML = htmlContent;
    
    container.appendChild(contentDiv);
    document.body.appendChild(container);
    
    // 添加工具栏
    addToolbar();
    
    // 处理代码高亮
    highlightCode();
  };

  // 添加工具栏
  const addToolbar = () => {
    const toolbar = document.createElement('div');
    toolbar.className = 'markdown-reader-toolbar';
    
    // 返回原始Markdown按钮
    const viewSourceBtn = document.createElement('button');
    viewSourceBtn.textContent = '📋 源码';
    viewSourceBtn.title = '查看原始Markdown';
    viewSourceBtn.addEventListener('click', () => {
      const originalContent = getOriginalContent();
      if (originalContent) {
        document.body.innerHTML = '';
        const pre = document.createElement('pre');
        pre.style.cssText = 'padding: 20px; font-family: monospace; white-space: pre-wrap;';
        pre.textContent = originalContent;
        document.body.appendChild(pre);
        
        // 添加返回渲染按钮
        const backBtn = document.createElement('button');
        backBtn.textContent = '📄 渲染';
        backBtn.style.cssText = 'position: fixed; top: 10px; right: 10px; padding: 8px 12px;';
        backBtn.addEventListener('click', () => {
          init();
        });
        document.body.appendChild(backBtn);
      }
    });
    
    toolbar.appendChild(viewSourceBtn);
    document.body.appendChild(toolbar);
  };

  // 存储原始内容
  let originalMarkdown = null;
  
  const getOriginalContent = () => {
    return originalMarkdown;
  };

  // 代码高亮（简单实现）
  const highlightCode = () => {
    const codeBlocks = document.querySelectorAll('pre code');
    codeBlocks.forEach(block => {
      // 简单的关键词高亮
      const keywords = ['function', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 
                       'return', 'class', 'import', 'export', 'from', 'async', 'await',
                       'try', 'catch', 'throw', 'new', 'this', 'true', 'false', 'null'];
      
      let content = block.innerHTML;
      keywords.forEach(keyword => {
        const regex = new RegExp(`\\b(${keyword})\\b`, 'g');
        content = content.replace(regex, `<span style="color: #f92672; font-weight: 500;">$1</span>`);
      });
      
      // 高亮字符串
      content = content.replace(/"([^"]*)"/g, '<span style="color: #e6db74;">"$1"</span>');
      content = content.replace(/'([^']*)'/g, "<span style=\"color: #e6db74;\">'$1'</span>");
      
      // 高亮注释
      content = content.replace(/(\/\/.*)/g, '<span style="color: #75715e; font-style: italic;">$1</span>');
      content = content.replace(/(\/\*[\s\S]*?\*\/)/g, '<span style="color: #75715e; font-style: italic;">$1</span>');
      
      block.innerHTML = content;
    });
  };

  // 监听主题变化
  const watchThemeChange = () => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    mediaQuery.addEventListener('change', (e) => {
      console.log('Theme changed to:', e.matches ? 'dark' : 'light');
      // 主题切换会自动通过CSS媒体查询生效
    });
  };

  // 初始化
  const init = () => {
    if (!isMarkdownFile()) {
      console.log('Not a Markdown file');
      return;
    }

    console.log('MarkdownReader: Rendering Markdown file...');
    
    // 保存原始内容
    const pre = document.querySelector('pre');
    if (pre) {
      originalMarkdown = pre.textContent;
    } else {
      originalMarkdown = document.body.innerText;
    }
    
    // 获取并渲染Markdown
    const markdown = originalMarkdown;
    if (markdown) {
      const htmlContent = renderMarkdown(markdown);
      createRenderedPage(htmlContent);
      watchThemeChange();
      console.log('MarkdownReader: Rendering complete');
    }
  };

  // 等待DOM加载完成后执行
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    // DOM已加载，直接执行
    init();
  }

})();