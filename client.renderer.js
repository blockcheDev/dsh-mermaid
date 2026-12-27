import { createMermaid } from 'mermaid';

// SVG images cannot inherit the chat's CSS variables. Match the code block surface.
const palettes = {
  dark: {
    paper: '#1B1B1C', node: '#252C38', border: '#4D607D', text: '#E6EBF4',
    line: '#91B1E5', guide: '#505864', group: '#20242B',
  },
  light: {
    paper: '#F9FAFB', node: '#EDF3FC', border: '#90A9CC', text: '#23344F',
    line: '#476FA8', guide: '#A7B4C5', group: '#F2F5F9',
  },
};

function diagramTheme({ paper, node, border, text, line, guide, group }) {
  return {
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB', " +
      "'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial, sans-serif",
    fontSize: '15px', textColor: text, titleColor: text, dropShadow: 'none', strokeWidth: 1.25,
    borderColorArray: [], bkgColorArray: [],
    mainBkg: node, nodeBorder: border, nodeTextColor: text,
    lineColor: line, arrowheadColor: line, edgeLabelBackground: paper,
    clusterBkg: group, clusterBorder: guide,
    actorBkg: node, actorBorder: border, actorTextColor: text, actorLineColor: guide,
    actorRadius: 8, actorGlyphBand: 22, actorFooterPadding: 0,
    signalColor: line, signalTextColor: text,
  };
}

// A label can span several lifelines. Use its actual SVG bounds, including spaces
// and multi-line text, without measuring fonts or touching the host document.
function sequenceLabels(paper) {
  return `<defs>
    <filter id="message-paper" x="-3%" y="-10%" width="106%" height="120%">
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
    return async function render(code, scheme) {
      const engine = createMermaid();
      const palette = palettes[scheme];
      const type = engine.detectType(code);
      const config = {
        theme: scheme === 'dark' ? 'dark' : 'default',
        securityLevel: 'stricter',
        flowchart: { wrappingWidth: 300, minNodeWidth: 76, nodeSpacing: 24, rankSpacing: 38, padding: 14 },
        sequence: {
          width: 132, height: 46, actorMargin: 32, diagramMarginX: 8, diagramMarginY: 8,
          actorFontWeight: 600, messageFontSize: 15, boxMargin: 12, mirrorActors: false,
        },
        output: { cssVariables: false },
      };
      // Charts like pie and gantt rely on distinct series colors.
      if (['sequence', 'flowchart-v2', 'flowchart', 'classDiagram', 'er', 'stateDiagram'].includes(type)) {
        config.themeVariables = diagramTheme(palette);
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
        svg = svg.replace(/<\/svg>$/, `${sequenceLabels(palette.paper)}</svg>`);
      } else if (type === 'flowchart-v2' || type === 'flowchart') {
        svg = svg.replace(/<\/svg>$/, '<style>.node > rect:only-of-type:not([rx]):not([ry]) { rx: 7px; }</style></svg>');
      }
      return { src: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`, width };
    };
  },
});
