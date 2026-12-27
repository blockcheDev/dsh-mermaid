import { labels as zh } from './locale/zh.json';
import { labels as en } from './locale/en.json';

const id = '@local/mermaid';
const slot = 'conversation.chat.markdown.fence';

const styles = `
  .dsh-mermaid {
    min-width: 0;
    overflow: clip;
    border-radius: var(--dsw-radius-lg, 12px);
    background: var(--dsw-alias-markdown-code-block, var(--dsw-alias-bg-layer-1));
  }
  .dsh-mermaid-header {
    display: flex;
    align-items: center;
    gap: 7px;
    padding: 6px 8px 6px 14px;
    background: var(--dsw-alias-markdown-code-block-banner, transparent);
    color: var(--dsw-alias-label-secondary);
    font-size: 12px;
    line-height: 18px;
  }
  .dsh-mermaid-header button {
    margin-inline-start: auto;
    padding: 5px 9px;
    border: 0;
    border-radius: 7px;
    color: inherit;
    background: transparent;
    font: inherit;
    cursor: pointer;
  }
  .dsh-mermaid-header button:is(:hover, :focus-visible) {
    color: var(--dsw-alias-label-primary);
    background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-border-l1));
  }
  .dsh-mermaid-header button:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); }
  .dsh-mermaid-canvas { padding: 12px 16px; overflow-x: auto; }
  .dsh-mermaid-canvas img { display: block; width: 100%; height: auto; margin: 0 auto; }
`;

window.__ModuleLoader__.load({
  id,
  factory(require) {
    const React = require('react');

    function Diagram({ code, scheme, t, children }) {
      const [image, setImage] = React.useState();
      const [source, showSource] = React.useState(false);

      React.useEffect(() => {
        let active = true;
        require.async('./client.renderer.js')
          .then(render => render(code, scheme))
          .then(result => { if (active) setImage(result); })
          .catch(() => { if (active) setImage(null); });
        return () => { active = false; };
      }, [code, scheme]);

      if (image === undefined) return children;
      if (image === null) return <>
        <div role="status" style={{ color: 'var(--dsw-alias-label-secondary)', fontSize: '0.9em' }}>{t('error')}</div>
        {children}
      </>;

      return <div className="dsh-mermaid">
        <style>{styles}</style>
        <div className="dsh-mermaid-header">
          <svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true">
            <rect x="5" y="1.5" width="6" height="4" rx="1" />
            <path d="M8 5.5V8M3.5 10.5V8h9v2.5" />
            <rect x="1" y="10.5" width="5" height="4" rx="1" />
            <rect x="10" y="10.5" width="5" height="4" rx="1" />
          </svg>
          Mermaid
          <button type="button" onClick={() => showSource(!source)}>
            {t(source ? 'diagram' : 'source')}
          </button>
        </div>
        {source ? children : <div className="dsh-mermaid-canvas">
          <img src={image.src} alt={t('alt')} onError={() => setImage(null)}
            style={{ minWidth: image.width * 0.84, maxWidth: image.width }} />
        </div>}
      </div>;
    }

    function Fence({ children, code, streaming, useTheme, t }) {
      const scheme = useTheme(snapshot => snapshot.active.colorScheme);
      if (streaming) return children;
      return <Diagram key={code} scheme={scheme} code={code} t={t}>{children}</Diagram>;
    }

    return {
      inject: ['slots', 'locale', 'theme'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(id, { zh, en }));
        ctx.slots.inject(slot, () => ctx.slots.register({ name: slot, key: 'mermaid', id, locale: id }, Fence));
      },
    };
  },
});
