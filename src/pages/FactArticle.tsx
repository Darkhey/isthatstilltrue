import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { factArticles, factArticleSchema, FACT_SITE } from '@/content/factArticles';
import { FactArticleContent, type ArticleActionProps } from '@/components/facts/FactArticleContent';
import { Button } from '@/components/ui/button';
import Footer from '@/components/Footer';
import NotFound from './NotFound';

function ArticleAction({ href, children, subtle }: ArticleActionProps) {
  return <Button asChild variant={subtle ? 'ghost' : 'default'} size={subtle ? 'sm' : 'default'}><a href={href}>{children}</a></Button>;
}

export default function FactArticle() {
  const { slug } = useParams();
  const article = factArticles.find(item => item.slug === slug);
  useEffect(() => { window.scrollTo(0, 0); }, [slug]);
  if (!article) return <NotFound />;
  const title = `${article.title} | Is That Still True?`;
  const url = `${FACT_SITE}/facts/${article.slug}`;
  return <div className="min-h-screen flex flex-col bg-background">
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={article.description} />
      <link rel="canonical" href={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={article.description} />
      <meta property="og:type" content="article" />
      <meta property="og:url" content={url} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta property="twitter:title" content={title} />
      <meta property="twitter:description" content={article.description} />
      <meta property="twitter:url" content={url} />
      <script type="application/ld+json">{JSON.stringify(factArticleSchema(article))}</script>
    </Helmet>
    <FactArticleContent article={article} Action={ArticleAction} />
    <Footer />
  </div>;
}
