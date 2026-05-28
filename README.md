# MarkdownReader

一个简洁的Chrome扩展，用于在浏览器中直接渲染Markdown文件。

---

## 功能特性

| 功能 | 说明 |
|------|------|
| **Markdown渲染** | 自动检测并渲染 .md / .markdown 文件 |
| **黑白主题** | 自动跟随浏览器亮暗模式切换 |
| **GFM支持** | 支持GitHub Flavored Markdown语法 |
| **源码切换** | 一键查看原始Markdown源码 |
| **代码高亮** | 使用highlight.js实现专业语法高亮，支持多种语言 |
| **目录导航** | 自动生成文档目录，点击快速跳转 |
| **HTML导出** | 导出渲染后的HTML文件，保留样式 |
| **响应式设计** | 适配移动端和桌面端 |

---

## 安装方法

### 开发者模式安装

1. 打开Chrome浏览器
2. 访问 `chrome://extensions/`
3. 开启右上角的 **开发者模式**
4. 点击 **加载已解压的扩展程序**
5. 选择 `MarkdownReader` 目录

---

## 使用方法

1. 在Chrome中打开本地 Markdown 文件（如 `README.md`）
2. 扩展自动检测并渲染Markdown内容
3. 使用工具栏按钮：
   - **📑 目录** - 显示/隐藏文档目录
   - **💾 导出** - 导出为HTML文件
   - **📋 源码** - 查看原始Markdown内容
4. 点击 **📄 渲染** 返回渲染视图

---

## 主题切换

扩展自动跟随浏览器主题：

| 浏览器主题 | 扩展主题 |
|------------|---------|
| 亮色模式 | 白色背景 + 黑色文字 |
| 暗色模式 | 深色背景 + 浅色文字 |

**修改Chrome主题方法：**
- Windows/Linux: 设置 → 外观 → 主题
- macOS: 系统偏好设置 → 外观 → 浅色/深色

---

## 支持的Markdown语法

| 语法 | 示例 |
|------|------|
| 标题 | `# H1` `## H2` `### H3` |
| 段落 | 普通文本 |
| 链接 | `[文本](URL)` |
| 图片 | `![描述](图片URL)` |
| 强调 | `**粗体**` `*斜体*` |
| 代码 | `行内代码` 或代码块（带语法高亮） |
| 引用 | `> 引用内容` |
| 列表 | `- 无序` `1. 有序` |
| 表格 | Markdown表格语法 |
| 分隔线 | `---` |
| 任务列表 | `- [ ] 待办` `- [x] 完成` |

---

## 目录结构

```
MarkdownReader/
├── manifest.json          # 扩展配置
├── background/
│   └── background.js      # 后台服务
├── content/
│   └── markdown-renderer.js  # Markdown渲染
├── popup/
│   ├── popup.html         # 弹窗界面
│   ├── popup.css          # 弹窗样式
│   └── popup.js           # 弹窗脚本
├── styles/
│   ├── theme.css          # 主题样式
│   └── highlight.css      # 代码高亮样式
├── libs/
│   ├── marked.min.js      # Markdown解析库
│   └── highlight.min.js   # 代码高亮库
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

---

## 技术栈

- **Markdown解析**: [marked.js](https://github.com/markedjs/marked)
- **代码高亮**: [highlight.js](https://highlightjs.org/)
- **主题切换**: CSS `prefers-color-scheme` 媒体查询
- **Chrome API**: Manifest V3

---

## 版本历史

| 版本 | 日期 | 更新内容 |
|------|------|---------|
| 1.1.0 | 2026-05-28 | 添加目录导航、HTML导出、highlight.js代码高亮、响应式设计 |
| 1.0.0 | 2026-05-28 | 首次发布 |

---

## License

MIT

---

*Created by CastleWu*