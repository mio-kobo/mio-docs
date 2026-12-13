import { ArrowRight, Terminal } from 'lucide-react';
import { CodeBlock, Pre } from 'fumadocs-ui/components/codeblock';
import Image from '@/src/lib/native-image';
import example from '@/lib/home-example.json';
import { homePreview as preview } from 'virtual:mio-code-previews';
import { defaultVersion } from '@/lib/versions.mjs';
import mioHero from '@/src/assets/mio-hero.webp';
import mioHeroHands from '@/src/assets/mio-hero-hands.webp';

export function HomeCode() {
  return <div className="hero-code-stage">
    <div className="hero-code-frame">
      <Image
        className="mio-mascot mio-mascot-body"
        src={mioHero}
        alt=""
        width={640}
        height={1497}
        aria-hidden="true"
        decoding="async"
      />
      <div className="code-window">
        <CodeBlock title="hello-math.mio" icon={<Terminal size={15} aria-hidden="true" />} viewportProps={{ 'aria-label': 'Mio 数学示例，可横向滚动' }}>
          <Pre {...preview.preProps} dangerouslySetInnerHTML={{ __html: preview.html }} />
        </CodeBlock>
        <div className="code-output"><span>示例输出</span><pre tabIndex={0} aria-label="程序输出">{example.output}</pre></div>
        <a href={`/docs/${defaultVersion}/learn/packages`}>读懂这段程序 <ArrowRight size={16} aria-hidden="true" /></a>
      </div>
      <Image
        className="mio-mascot mio-mascot-hands"
        src={mioHeroHands}
        alt=""
        width={640}
        height={75}
        aria-hidden="true"
        decoding="async"
      />
    </div>
  </div>;
}
