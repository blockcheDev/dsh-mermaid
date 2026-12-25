import { createMermaid } from 'mermaid';

// DSH loads this chunk only for a completed Mermaid fence.
window.__ModuleLoader__.load({
  id: '@local/mermaid',
  chunk: 'client.renderer.js',
  factory() {
    return async function render(code, scheme) {
      const engine = createMermaid();
      engine.initialize({
        theme: scheme === 'dark' ? 'dark' : 'default',
        securityLevel: 'stricter',
        flowchart: { wrappingWidth: 260, nodeSpacing: 22, rankSpacing: 36, padding: 10 },
        output: { cssVariables: false },
      });
      // Each SVG is its own image document, with no markup inserted into chat.
      const { svg, width } = await engine.render('diagram', code);
      return { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, width };
    };
  },
});
