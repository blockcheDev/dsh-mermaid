# DSH Mermaid

在 [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) 的聊天消息中直接查看 Mermaid 图表。

消息生成时显示原始代码，输出完成后图表直接显示在正文中。遇到语法错误时，原始代码仍然可见。

将鼠标移到图表上，或按 Tab 键聚焦图表操作，右上角会显示两个按钮。触屏设备上按钮常驻。

- **查看源码** 切换到 DSH 原生代码块，保留复制按钮。点击 **查看图表** 返回。
- **放大查看图表** 打开预览。大图可以滚动查看。按 Esc、点击空白处或关闭按钮即可返回正文。

图表跟随 DSH 的明暗主题。时序图默认只在较长的图中重复显示底部参与者，也可以在图表配置中用 `sequence.mirrorActors` 指定是否显示。

## 安装

需要 Git、Node.js、npm 和 DSH Web。当前验证环境为 Node.js 26 和 DSH `0.4.0-rc.1`。

```sh
git clone https://github.com/blockcheDev/dsh-mermaid.git
cd dsh-mermaid
npm ci --ignore-scripts
npm run build
```

在 DSH 的 **插件 → 添加插件** 中选择本地目录，指定刚才构建的 `dsh-mermaid` 目录。安装后保留该目录。如果当前聊天页仍显示代码，可刷新页面。建议同一时间只启用一个 Mermaid 渲染插件。

## 试用

让助手用 `mermaid` 代码块回复一张流程图，例如下面这段。

````markdown
```mermaid
flowchart LR
    A[起草] --> B[评审]
    B -->|通过| C[发布]
    B -->|修改| A
```
````

插件只处理聊天中标记为 `mermaid` 的代码块。首次遇到完整图表时，浏览器从 DSH 加载随插件打包的 [Mermaid](https://github.com/mermaid-js/mermaid) 引擎。图表在浏览器内生成并以 SVG 图片显示，无需外部渲染服务。图中的链接和脚本不提供交互。

## 开发

[聊天入口](client.jsx) 注册 `conversation.chat.markdown.fence` 扩展点，处理源码切换和错误回退。[绘图模块](client.renderer.js) 负责渲染。修改后重新运行 `npm run build`，再从 DSH 的插件管理页重新启用插件。
