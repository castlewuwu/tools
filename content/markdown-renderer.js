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

  // 代码高亮（安全实现，使用DOM API避免XSS）
  const highlightCode = () => {
    const codeBlocks = document.querySelectorAll('pre code');
    const keywords = ['function', 'const', 'let', 'var', 'if', 'else', 'for', 'while',
      'return', 'class', 'import', 'export', 'from', 'async', 'await',
      'try', 'catch', 'throw', 'new', 'this', 'true', 'false', 'null'];

    codeBlocks.forEach(block => {
      // 使用 textContent 获取原始文本，避免 XSS
      const text = block.textContent;
      const fragment = document.createDocumentFragment();
      let lastIndex = 0;

      // 创建高亮 span 的辅助函数
      const createSpan = (text, className, style) => {
        const span = document.createElement('span');
        span.textContent = text;
        if (className) span.className = className;
        if (style) span.style.cssText = style;
        return span;
      };

      // 构建高亮内容
      const result = [];
      let processed = text;

      // 先处理多行注释
      const multiLineCommentRegex = /(\/\*[\s\S]*?\*\/)/g;
      // 单行注释
      const singleLineCommentRegex = /(\/\/[^\n]*)/g;
      // 字符串
      const stringRegex = /("[^"]*"|'[^']*')/g;
      // 关键字
      const keywordRegex = new RegExp(`\\b(${keywords.join('|')})\\b`, 'g');

      // 安全地高亮处理
      const highlightText = (text) => {
        // 按顺序处理：先注释，再字符串，最后关键字
        const parts = [];
        let temp = text;

        // 创建占位符来保护已处理的部分
        const protectedParts = [];
        const protect = (content, style) => {
          const index = protectedParts.length;
          protectedParts.push({ content, style });
          return `\x00${index}\x00`;
        };

        // 1. 保护多行注释
        temp = temp.replace(multiLineCommentRegex, (match) =>
          protect(match, 'color: #75715e; font-style: italic;')
        );

        // 2. 保护单行注释
        temp = temp.replace(singleLineCommentRegex, (match) =>
          protect(match, 'color: #75715e; font-style: italic;')
        );

        // 3. 保护字符串
        temp = temp.replace(stringRegex, (match) =>
          protect(match, 'color: #e6db74;')
        );

        // 4. 高亮关键字（在未被保护的部分）
        temp = temp.replace(keywordRegex, (match) =>
          protect(match, 'color: #f92672; font-weight: 500;')
        );

        // 重建内容
        block.textContent = '';
        let currentText = '';

        const flushText = () => {
          if (currentText) {
            block.appendChild(document.createTextNode(currentText));
            currentText = '';
          }
        };

        for (let i = 0; i < temp.length; i++) {
          if (temp[i] === '\x00') {
            flushText();
            let endIndex = temp.indexOf('\x00', i + 1);
            if (endIndex !== -1) {
              const index = parseInt(temp.slice(i + 1, endIndex));
              const { content, style } = protectedParts[index];
              const span = createSpan(content, null, style);
              block.appendChild(span);
              i = endIndex;
            }
          } else {
            currentText += temp[i];
          }
        }
        flushText();
      };

      highlightText(text);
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