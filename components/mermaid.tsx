'use client';

import { useEffect, useId, useState } from 'react';

export interface MermaidProps {
  chart: string;
  title?: string;
}

export function Mermaid({ chart, title }: MermaidProps) {
  const reactId = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [svg, setSvg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark'),
  );

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const syncTheme = () => setIsDark(root.classList.contains('dark'));
    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function renderDiagram() {
      try {
        const { default: mermaid } = await import('mermaid');
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: 'strict',
          theme: isDark ? 'dark' : 'neutral',
        });
        const renderId = `mio-mermaid-${reactId}-${isDark ? 'dark' : 'light'}`;
        const result = await mermaid.render(renderId, chart);
        if (!cancelled) {
          setSvg(result.svg);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setSvg(null);
          setError(err instanceof Error ? err.message : String(err));
        }
      }
    }
    void renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [chart, isDark, reactId]);

  return (
    <figure className="mio-mermaid" data-mermaid>
      {title && <figcaption className="mio-mermaid-title">{title}</figcaption>}
      {svg ? (
        <div className="mio-mermaid-canvas" dangerouslySetInnerHTML={{ __html: svg }} />
      ) : (
        <pre className="mio-mermaid-fallback">
          <code>{chart}</code>
        </pre>
      )}
      {error && (
        <p className="mio-mermaid-error" role="status">
          Mermaid 图表渲染失败：{error}
        </p>
      )}
    </figure>
  );
}
