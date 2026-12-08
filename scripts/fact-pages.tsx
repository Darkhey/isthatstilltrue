import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Plugin } from 'vite';
import { FactArticleContent } from '../src/components/facts/FactArticleContent';
import { factArticles, factArticleSchema, FACT_SITE, type FactArticle } from '../src/content/factArticles';

const escape = (value: string) => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] ?? char);

export function renderFactDocument(template: string, article: FactArticle) {
  const title = escape(`${article.title} | Is That Still True?`);
  const description = escape(article.description);
  const url = `${FACT_SITE}/facts/${article.slug}`;
  // Remove inherited page identity and share images; hosting supplies social imagery.
  let html = template.replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<link\b[^>]*rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<meta\b[^>]*(?:name|property)=["'](?:title|description|og:(?:title|description|url|type|image)|twitter:(?:title|description|url|card|image))["'][^>]*>/gi, '')
    .replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace('</head>', `<title>${title}</title>
<meta name="description" content="${description}" />
<link rel="canonical" href="${url}" />
<meta property="og:title" content="${title}" />
<meta property="og:description" content="${description}" />
<meta property="og:type" content="article" />
<meta property="og:url" content="${url}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${title}" />
<meta name="twitter:description" content="${description}" />
<script type="application/ld+json">${JSON.stringify(factArticleSchema(article)).replace(/</g, '\\u003c')}</script>
</head>`);
  return html.replace(/<div id="root"><\/div>/, `<div id="root">${renderToStaticMarkup(<FactArticleContent article={article} />)}</div>`);
}

export function factPagesPlugin(): Plugin {
  return {
    name: 'static-fact-pages',
    generateBundle: { order: 'post', handler(_, bundle) {
      const index = bundle['index.html'];
      if (!index || index.type !== 'asset' || typeof index.source !== 'string') {
        this.error('Cannot generate fact pages without the built index.html');
        return;
      }
      for (const article of factArticles) {
        this.emitFile({ type: 'asset', fileName: `facts/${article.slug}/index.html`, source: renderFactDocument(index.source, article) });
      }
    } },
  };
}
