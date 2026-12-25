import { labels as zh } from './locale/zh.json';
import { labels as en } from './locale/en.json';

const id = '@local/mermaid';
const slot = 'conversation.chat.markdown.fence';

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

      return <div style={{ margin: '0.75em 0', minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          color: 'var(--dsw-alias-label-secondary)', fontSize: '0.875em', marginBottom: 8 }}>
          Mermaid
          <button type="button" onClick={() => showSource(!source)} style={{ cursor: 'pointer', font: 'inherit',
            color: 'var(--dsw-alias-label-primary)', background: 'var(--dsw-alias-bg-layer-1)',
            border: '1px solid var(--dsw-alias-border-l1)', borderRadius: 8, padding: '4px 10px' }}>
            {t(source ? 'diagram' : 'source')}
          </button>
        </div>
        {source ? children : <div style={{ overflowX: 'auto' }}>
          <img src={image.src} alt={t('alt')} onError={() => setImage(null)}
            style={{ display: 'block', width: '100%', minWidth: image.width * 0.8,
              maxWidth: image.width, height: 'auto', margin: '0 auto' }} />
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
