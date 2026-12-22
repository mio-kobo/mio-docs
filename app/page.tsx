import Link from '@/src/lib/native-link';
import { HomeLayout } from 'fumadocs-ui/layouts/home';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { layoutOptions, sections } from '@/lib/navigation';
import { HomeCode } from '@/src/components/home-code';
import { ReleaseLinks } from '@/components/release-links';
import { pageMetadata } from '@/lib/seo';

const homeVersion = '2.2.1';
const homeDocs = 'v2.2';

export const metadata = pageMetadata('Mio · 澪光文档', '认识 Mio 编程语言，阅读 Mio v2.2.1 正式版文档与发行信息。', '/');

export default function Home() {
  return <HomeLayout {...layoutOptions}>
    <main className="hikari-home" id="main-content" tabIndex={-1}>
      <section className="release-banner home-release" aria-labelledby="release-title"><div className="release-banner-copy"><div className="release-heading"><h2 id="release-title">Mio <span>V{homeVersion}</span></h2><span className="version-badge is-stable">语言正式版</span></div><p>Native AOT（六平台）· yuzuru 并发 · 内嵌 Bunko · 多语言 CLI</p><Link className="release-summary" href={`/releases/${homeVersion}`}>查看更新 <ArrowRight size={16} aria-hidden="true" /></Link></div><div className="release-banner-nav"><ReleaseLinks /></div></section>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-copy">
          <h1 id="hero-title"><span className="hero-name">Mio</span>小巧的核心，<br /><span>清晰地表达。</span></h1>
          <p className="hero-intro">认识 Mio，一门采用日语罗马音关键字的静态强类型编程语言。以精简的语言核心，组合按需导入的 Bunko 标准库。</p>
          <Link className="home-version" href={`/docs/${homeDocs}`}><span className="release-dot" aria-hidden="true" />默认文档：V2.2（{homeVersion}）<ArrowUpRight size={14} aria-hidden="true" /></Link>
          <div className="hero-actions"><Link className="primary-action" href={`/download/${homeVersion}`}>下载 Mio v{homeVersion} <ArrowRight size={18} aria-hidden="true" /></Link><Link className="secondary-action" href={`/docs/${homeDocs}/learn`}>开始学习 <ArrowRight size={18} aria-hidden="true" /></Link></div>
          <p className="hero-note">当前稳定版默认走 Native AOT 原生编译，亦支持 Mochi VM 与浏览器 Playground</p>
        </div>
        <HomeCode />
      </section>
      <section className="principles" aria-label="Mio 的设计取向">
        <div><h2>规则清晰，类型明确</h2><p>用 kaku 声明变量，用 waza 定义函数。数值转换显式书写，让代码的意图更容易读懂。</p></div>
        <div><h2>需要什么，导入什么</h2><p>通过 yobu 引入 kiso/ 模块。从数学运算开始，逐步探索数组、文本与文件处理。</p></div>
        <div><h2>从源码到执行</h2><p>先检查，再运行；也可以生成 .mochi 字节码，使用同一套 CLI 执行与反汇编。</p></div>
      </section>
      <section className="learning-path" aria-labelledby="path-title"><div><h2 id="path-title">从第一行，走向完整程序。</h2><p>第一次接触 Mio？从安装开始。已经有问题要查？直接进入对应的参考栏目。</p></div><div className="section-links">{sections.map((section) => <Link href={section.url} key={section.url}><span><strong>{section.label}<small>{section.title}</small></strong><span className="path-description">{section.description}</span></span><ArrowUpRight size={20} aria-hidden="true" /></Link>)}</div></section>
      <aside className="status-note"><strong>关于当前版本状态</strong><p>Mio v{homeVersion} 为当前稳定发行版，支持六平台 Native AOT 编译、<code>yuzuru</code> 并发与异步网络、单文件内嵌 Bunko 标准库、39 地区本地化 CLI（含可选 <code>MIO_TSUNDERE</code>）以及 Windows 控制台 Unicode 修复；文档站内置基于 WebAssembly 的交互式 Playground。</p><Link href={`/docs/${homeDocs}/internals/native-aot`}>了解 Native AOT 与版本边界 <ArrowRight size={15} aria-hidden="true" /></Link></aside>
      <footer className="home-footer"><span>Mio Kōbō · 澪光 / Hikari</span><span>中文文档 · <a href="https://github.com/mio-kobo/mio">核心源码 <ArrowUpRight size={13} aria-hidden="true" /></a></span></footer>
    </main>
  </HomeLayout>;
}
