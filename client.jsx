import { labels as zh } from './locale/zh.json';
import { labels as en } from './locale/en.json';

const id = '@local/mermaid';
const slot = 'conversation.chat.markdown.fence';

const styles = `
  .dsh-mermaid { position: relative; min-width: 0; }
  .dsh-mermaid-canvas {
    overflow-x: auto;
    /* Two 32px buttons and a 4px gap need 68px beside the centered image. */
    padding-block-start: clamp(0px, var(--dsh-mermaid-width) + 168px - 100%, 32px);
  }
  .dsh-mermaid-canvas img {
    display: block;
    margin: 0 auto;
    width: clamp(var(--dsh-mermaid-width) * 0.84, 100%, var(--dsh-mermaid-width));
    max-width: none;
    height: auto;
  }
  .dsh-mermaid-actions {
    position: absolute;
    inset-block-start: 0;
    inset-inline-end: 0;
    display: flex;
    gap: 4px;
  }
  @media (hover: hover) and (pointer: fine) {
    .dsh-mermaid:not(:hover) .dsh-mermaid-actions:not(:has(:focus-visible)) {
      opacity: 0;
      pointer-events: none;
    }
  }
  @media (prefers-reduced-motion: no-preference) {
    .dsh-mermaid-actions { transition: opacity 120ms ease; }
  }
  .dsh-mermaid-button {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    padding: 7px;
    border: 0;
    border-radius: 8px;
    color: var(--dsw-alias-label-secondary);
    background: transparent;
    font: inherit;
    font-size: 12px;
    line-height: 18px;
    cursor: pointer;
  }
  .dsh-mermaid-button:is(:hover, :focus-visible) {
    color: var(--dsw-alias-label-primary);
    background: var(--dsw-alias-interactive-bg-hover, var(--dsw-alias-border-l1));
  }
  .dsh-mermaid-button:focus-visible, .dsh-mermaid-stage:focus-visible, .dsh-mermaid-canvas:focus-visible {
    outline-style: solid;
  }
  .dsh-mermaid-return { display: flex; justify-content: flex-end; margin-bottom: 4px; }
  .dsh-mermaid-preview {
    box-sizing: border-box;
    width: calc(100vw - 32px);
    height: calc(100dvh - 32px);
    max-width: none;
    max-height: none;
    margin: auto;
    padding: 44px 12px 16px;
    border: 1px solid var(--dsw-alias-border-l1);
    border-radius: 16px;
    background: var(--dsw-alias-bg-base);
    color: var(--dsw-alias-label-primary);
  }
  .dsh-mermaid-preview::backdrop { background: color-mix(in srgb, var(--dsw-alias-bg-base) 75%, transparent); }
  .dsh-mermaid-preview .dsh-mermaid-button { position: absolute; top: 8px; right: 8px; }
  .dsh-mermaid-stage { display: flex; height: 100%; overflow: auto; overscroll-behavior: contain; }
  .dsh-mermaid-stage img {
    flex: none;
    margin: auto;
    width: clamp(var(--dsh-mermaid-width) * 1.25, 100%, var(--dsh-mermaid-width) * 2);
    max-width: none;
    height: auto;
  }
`;

window.__ModuleLoader__.load({
  id,
  factory(require) {
    const React = require('react');

    function Icon({ path }) {
      return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>;
    }

    function Preview({ image, t, onClose }) {
      const dialog = React.useRef(null);
      React.useLayoutEffect(() => { dialog.current.showModal(); }, []);

      function closeOnBackground(event) {
        if (event.target === event.currentTarget) dialog.current.close();
      }

      return <dialog ref={dialog} className="dsh-mermaid-preview" aria-label={t('preview')} onClose={onClose}
        onKeyDown={event => event.stopPropagation()} onClick={closeOnBackground}>
        <button type="button" className="dsh-mermaid-button" aria-label={t('close')} title={t('close')}
          onClick={() => dialog.current.close()}>
          <Icon path="M6 6l12 12M6 18L18 6" />
        </button>
        <div className="dsh-mermaid-stage" tabIndex={0} onClick={closeOnBackground}>
          <img src={image.src} alt={t('alt')} />
        </div>
      </dialog>;
    }

    function Diagram({ code, scheme, background, t, children }) {
      const [image, setImage] = React.useState();
      const [source, showSource] = React.useState(false);
      const [expanded, setExpanded] = React.useState(false);

      React.useEffect(() => {
        let active = true;
        require.async('./client.renderer.js')
          .then(render => render(code, scheme, background))
          .then(result => { if (active) setImage(result); })
          .catch(() => { if (active) setImage(null); });
        return () => { active = false; };
      }, [code, scheme, background]);

      if (image === undefined) return children;
      if (image === null) return <>
        <div role="status" style={{ color: 'var(--dsw-alias-label-secondary)', fontSize: '0.9em' }}>{t('error')}</div>
        {children}
      </>;

      const toggle = t(source ? 'diagram' : 'source');
      return <div className="dsh-mermaid" style={{ '--dsh-mermaid-width': `${image.width}px` }}>
        <style>{styles}</style>
        <div className={source ? 'dsh-mermaid-return' : 'dsh-mermaid-actions'}>
          <button type="button" className="dsh-mermaid-button" title={toggle} aria-label={toggle}
            onClick={() => showSource(!source)}>
            {source
              ? <><Icon path="M20 12H4m6-6-6 6 6 6" />{toggle}</>
              : <Icon path="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16" />}
          </button>
          {!source && <button type="button" className="dsh-mermaid-button" title={t('expand')}
            aria-label={t('expand')} aria-haspopup="dialog" onClick={() => setExpanded(true)}>
            <Icon path="M14 4h6v6m0-6-7 7M10 20H4v-6m0 6 7-7" />
          </button>}
        </div>
        {source ? children : <div className="dsh-mermaid-canvas" tabIndex={0}>
          <img src={image.src} alt={t('alt')} onError={() => setImage(null)} />
        </div>}
        {expanded && <Preview image={image} t={t} onClose={() => setExpanded(false)} />}
      </div>;
    }

    function Fence({ children, code, streaming, useTheme, t }) {
      const { colorScheme, tokens } = useTheme(snapshot => snapshot.active);
      if (streaming) return children;
      return <Diagram key={code} scheme={colorScheme} background={tokens['--dsw-alias-bg-base']} code={code} t={t}>
        {children}
      </Diagram>;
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
