import { describe, expect, test } from 'bun:test';
import { factArticles, yearsBetweenBceAndCe } from '../src/content/factArticles';
import { renderFactDocument } from './fact-pages';

describe('dedicated fact pages', () => {
  test('BCE/CE comparison accounts for the missing year zero', () => {
    expect(yearsBetweenBceAndCe(30, 2007)).toBe(2036);
    expect(2500 - 30).toBeGreaterThan(yearsBetweenBceAndCe(30, 2007));
  });
  test('each editorial claim references an existing approved source', () => {
    for (const article of factArticles) {
      for (const source of article.sources) {
        expect(['en.wikipedia.org', 'kids.britannica.com']).toContain(new URL(source.url).hostname);
      }
      for (const paragraph of article.sections.flatMap(section => section.paragraphs)) {
        expect(paragraph.sources.length).toBeGreaterThan(0);
        for (const index of paragraph.sources) expect(article.sources[index]).toBeDefined();
      }
    }
  });
  test('every question has its own static document identity and readable answer', () => {
    const template = '<html><head><title>Old</title><link rel="canonical" href="https://old.test/"><meta property="og:url" content="https://old.test/"></head><body><div id="root"></div><script type="module" src="/assets/app.js"></script></body></html>';
    for (const article of factArticles) {
      const html = renderFactDocument(template, article);
      expect(html).toContain(`https://isthatstilltrue.lovable.app/facts/${article.slug}`);
      expect(html.match(/rel="canonical"/g)?.length).toBe(1);
      expect(html).not.toContain('https://old.test/');
      expect(html).toContain('"@type":"Article"');
      expect(html).toContain('/assets/app.js');
      expect(html).toContain(article.sources[0].url);
    }
  });
});
