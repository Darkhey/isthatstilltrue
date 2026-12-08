import React from 'react';
import { ArrowRight, ArrowLeft, ExternalLink, BookOpen } from 'lucide-react';
import { factArticles, type FactArticle } from '../../content/factArticles';

export type ArticleActionProps = { href: string; children: React.ReactNode; subtle?: boolean };
function StaticAction({ href, children }: ArticleActionProps) {
  return <a href={href} className="inline-flex items-center text-primary font-medium underline underline-offset-4">{children}</a>;
}

function Citations({ article, indices }: { article: FactArticle; indices: number[] }) {
  return <span className="inline-flex flex-wrap gap-2 ml-2 text-sm">{indices.map(index => {
    const source = article.sources[index];
    return source ? <a key={index} href={source.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4" aria-label={source.label}>[{index + 1}]</a> : null;
  })}</span>;
}

export function FactArticleContent({ article, Action = StaticAction }: { article: FactArticle; Action?: React.ComponentType<ArticleActionProps> }) {
  return <>
    <header className="border-b bg-background">
      <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
        <a href="/" className="font-bold text-foreground">Is That Still True?</a>
        <Action href="/" subtle><ArrowLeft className="h-4 w-4 mr-2" />Home</Action>
      </div>
    </header>
    <main>
      <article>
        <div className="max-w-5xl mx-auto px-4 pt-8 pb-6 md:pt-12">
          <p className="text-sm text-muted-foreground mb-3">{article.category} · Fact check</p>
          <h1 className="text-3xl md:text-5xl font-bold leading-tight max-w-4xl break-words">{article.question}</h1>
          <p className="text-lg md:text-xl text-muted-foreground mt-4 max-w-3xl leading-relaxed">{article.hook}</p>
        </div>
        <figure className="max-w-5xl mx-auto px-4">
          <img src={article.image} alt={article.alt} width="1792" height="1008" className="w-full aspect-[16/9] object-cover rounded-lg" />
          <figcaption className="text-xs text-muted-foreground mt-2">Illustration, not a historical photograph or artifact record.</figcaption>
        </figure>
        <div className="max-w-3xl mx-auto px-4 py-8 md:py-12">
          <section className="border-l-4 border-primary pl-5 mb-10" aria-labelledby="short-answer">
            <h2 id="short-answer" className="text-sm font-semibold text-primary mb-2">The short answer</h2>
            <p className="text-lg md:text-xl leading-relaxed font-medium">{article.answer}<Citations article={article} indices={article.sources.map((_, i) => i)} /></p>
          </section>
          {article.timeline && <section className="mb-10" aria-labelledby="timeline-heading">
            <h2 id="timeline-heading" className="text-2xl font-bold mb-5">Three dates. One surprising timeline.</h2>
            <ol className="grid sm:grid-cols-3 gap-5 border-y py-6">{article.timeline.map(event => <li key={event.label}>
              <p className="text-lg font-bold">{event.date}</p><p className="text-sm text-muted-foreground mt-1">{event.label}<Citations article={article} indices={[event.source]} /></p>
            </li>)}</ol>
          </section>}
          <div className="space-y-9">{article.sections.map(section => <section key={section.heading}>
            <h2 className="text-2xl font-bold mb-3">{section.heading}</h2>
            <div className="space-y-4">{section.paragraphs.map(paragraph => <p key={paragraph.text} className="text-base md:text-lg text-muted-foreground leading-relaxed">{paragraph.text}<Citations article={article} indices={paragraph.sources} /></p>)}</div>
          </section>)}</div>
          <section className="border-t mt-10 pt-7" aria-labelledby="sources-heading">
            <h2 id="sources-heading" className="flex items-center gap-2 text-xl font-bold mb-4"><BookOpen className="h-5 w-5 text-primary" />Check the sources</h2>
            <ol className="space-y-3">{article.sources.map((source, i) => <li key={source.url}><a href={source.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-start gap-2 text-primary underline underline-offset-4 break-words"><span>[{i + 1}] {source.label}</span><ExternalLink className="h-4 w-4 mt-1 shrink-0" /></a></li>)}</ol>
          </section>
          <section className="border-t mt-9 pt-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-bold">What else did school get wrong?</h2>
            <Action href="/">Explore your school facts<ArrowRight className="h-4 w-4 ml-2" /></Action>
          </section>
        </div>
      </article>
      <FactArticleLinks currentSlug={article.slug} />
    </main>
  </>;
}

function relatedArticles(currentSlug?: string) {
  if (!currentSlug) return factArticles;
  const current = factArticles.find(article => article.slug === currentSlug);
  const others = factArticles.filter(article => article.slug !== currentSlug);
  const same = others.filter(article => article.category === current?.category);
  return [...same, ...others.filter(article => article.category !== current?.category)].slice(0, 3);
}

export function FactArticleLinks({ currentSlug }: { currentSlug?: string }) {
  return <section className="border-t bg-card py-10 md:py-14">
    <div className="max-w-5xl mx-auto px-4">
      <h2 className="text-2xl md:text-3xl font-bold mb-6">{currentSlug ? 'Another fact worth questioning' : 'Wait, is that actually true?'}</h2>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{relatedArticles(currentSlug).map(article => <a key={article.slug} href={`/facts/${article.slug}`} className="group border rounded-lg overflow-hidden bg-background transition-colors hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <img src={article.image} alt={article.alt} width="1792" height="1008" loading="lazy" className="w-full aspect-[16/9] object-cover" />
        <div className="p-5"><p className="text-xs text-muted-foreground mb-2">{article.category}</p><h3 className="font-bold text-lg leading-snug group-hover:text-primary">{article.question}</h3><span className="inline-flex items-center gap-2 text-sm text-primary mt-4">Read the answer<ArrowRight className="h-4 w-4" /></span></div>
      </a>)}</div>
    </div>
  </section>;
}
