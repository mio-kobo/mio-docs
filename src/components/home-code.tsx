import { ArrowRight, Terminal } from 'lucide-react';
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import example from '@/lib/home-example.json';
import { homePreview as preview } from 'virtual:mio-code-previews';
import { defaultVersion } from '@/lib/versions.mjs';

export function HomeCode() {
  return <div className="code-window">
    <CodeBlock title="hello-math.mio" icon={<Terminal size={15} aria-hidden="true" />} viewportProps={{ 'aria-label': 'Mio 数学示例，可横向滚动' }}>
      <Pre {...preview.preProps} dangerouslySetInnerHTML={{ __html: preview.html }} />
    </CodeBlock>
    <div className="code-output"><span>示例输出</span><pre tabIndex={0} aria-label="程序输出">{example.output}</pre></div>
    <a href={`/docs/${defaultVersion}/learn/packages`}>读懂这段程序 <ArrowRight size={16} aria-hidden="true" /></a>
  </div>;
}
