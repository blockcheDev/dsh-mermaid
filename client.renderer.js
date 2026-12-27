import { createMermaid } from 'mermaid';

// SVG images cannot inherit CSS variables. The built-in themes use these chat backgrounds.
const palettes = {
  dark: {
    paper: '#151517', node: '#252C38', border: '#42516A', text: '#E6EBF4',
    line: '#929DAF', signal: '#91B1E5', guide: '#505864', group: '#20242B',
  },
  light: {
    paper: '#FFFFFF', node: '#EDF3FC', border: '#9FB3CF', text: '#23344F',
    line: '#65758B', signal: '#476FA8', guide: '#A7B4C5', group: '#F2F5F9',
  },
};

function diagramTheme({ node, border, text, line, signal, guide, group }, paper) {
  return {
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', " +
      "'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif",
    fontSize: '15px', textColor: text, titleColor: text, dropShadow: 'none', strokeWidth: 1.1,
    borderColorArray: [], bkgColorArray: [],
    mainBkg: node, nodeBorder: border, nodeTextColor: text, nodePaddingX: 18, nodePaddingY: 15,
    lineColor: line, arrowheadColor: line, arrowheadLength: 7, arrowheadWidth: 7, edgeLabelBackground: paper,
    clusterBkg: group, clusterBorder: guide,
    actorBkg: node, actorBorder: border, actorTextColor: text, actorLineColor: guide,
    actorRadius: 8, actorGlyphBand: 22, actorFooterPadding: 0,
    signalColor: signal, signalTextColor: text,
  };
}

// A label can span several lifelines. Use its actual SVG bounds, including spaces
// and multi-line text, without measuring fonts or touching the host document.
function sequenceLabels(paper) {
  return `<defs>
    <filter id="message-paper" x="-3%" y="-10%" width="106%" height="120%" color-interpolation-filters="sRGB">
      <feFlood flood-color="${paper}" result="paper"/>
      <feMerge><feMergeNode in="paper"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <style>
    .actor-line { stroke-width: 1; stroke-dasharray: 4 5; }
    .messageText { filter: url(#message-paper); }
  </style>`;
}

// DSH loads this chunk only for a completed Mermaid fence.
window.__ModuleLoader__.load({
  id: '@local/mermaid',
  chunk: 'client.renderer.js',
  factory() {
    return async function render(code, scheme, background) {
      const engine = createMermaid();
      const palette = palettes[scheme];
      // Only interpolate literal colors into the standalone SVG filter.
      const paper = /^(?:#[\da-f]{3,8}|rgba?\([\d\s.,%/]+\))$/i.test(background) ? background : palette.paper;
      const type = engine.detectType(code);
      const config = {
        theme: scheme === 'dark' ? 'dark' : 'default',
        securityLevel: 'stricter',
        flowchart: {
          useMaxWidth: false, wrappingWidth: 300, minNodeWidth: 76, nodeSpacing: 24, rankSpacing: 38, padding: 14,
        },
        sequence: {
          useMaxWidth: false, width: 132, height: 46, actorMargin: 32, diagramMarginX: 8, diagramMarginY: 8,
          actorFontWeight: 600, messageFontSize: 15, boxMargin: 12, mirrorActors: false,
        },
        output: { cssVariables: false },
      };
      // Charts like pie and gantt rely on distinct series colors.
      if (['sequence', 'flowchart-v2', 'flowchart', 'classDiagram', 'er', 'stateDiagram'].includes(type)) {
        config.themeVariables = diagramTheme(palette, paper);
      }
      engine.initialize(config);
      let result = await engine.render('diagram', code);
      if (type === 'sequence' && result.height > 720) {
        engine.initialize({ ...config, sequence: { ...config.sequence, mirrorActors: true } });
        result = await engine.render('diagram', code);
      }

      // Each SVG is its own image document, with no markup inserted into chat.
      let { svg, width } = result;
      if (type === 'sequence') {
        svg = svg.replace(/<\/svg>$/, `${sequenceLabels(paper)}</svg>`);
      } else if (type === 'flowchart-v2' || type === 'flowchart') {
        svg = svg.replace(/<\/svg>$/, `<style>
          .node > rect:only-of-type:not([rx]):not([ry]) { rx: 11px; }
          .edgeLabel > rect { rx: 12px; }
          .edgeLabel > rect[stroke="${palette.line}"] { stroke-opacity: 0.55; }
        </style></svg>`);
      }
      return { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, width };
    };
  },
});
