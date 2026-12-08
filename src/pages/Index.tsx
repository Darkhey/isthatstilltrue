import { FactsDebunker } from "@/components/FactsDebunker";
import { MindBlowingFacts } from "@/components/MindBlowingFacts";
import { FAQSection, FAQ_ITEMS } from "@/components/FAQSection";
import { EducationalResources } from "@/components/EducationalResources";
import { FloatingBackground } from "@/components/FloatingBackground";
import { Link } from "react-router-dom";
import { Sparkles, Brain, Dices } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SEOHead } from "@/components/SEOHead";
import Footer from "@/components/Footer";
import { useLanguage } from "@/hooks/use-language";
import { FactArticleLinks } from "@/components/facts/FactArticleContent";

const Index = () => {
  const { t } = useLanguage();

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: FAQ_ITEMS.map(({ q, a }) => ({
      "@type": "Question",
      name: q,
      acceptedAnswer: { "@type": "Answer", text: a },
    })),
  };

  return (
    <div className="min-h-screen flex flex-col relative bg-gradient-background">
      <FloatingBackground />
      <SEOHead
        title="U.S. School Facts That Aren't True"
        description="Things you learned in school that aren't true, explored by U.S. graduation year. Get sourced corrections in science, history, and more."
        url="https://isthatstilltrue.com/"
        jsonLd={faqJsonLd}
      />
      <main className="flex-1 relative z-10">
        <FactsDebunker />

        {/* CTA Section: Bot + Quiz + Surprise — placed before MindBlowingFacts so mobile users see them immediately */}
        <section className="container mx-auto px-4 py-8 md:py-12">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {/* Surprise me CTA */}
            <div className="p-8 rounded-2xl border bg-card/80 backdrop-blur-md text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-glow hover:border-primary/40">
              <div className="text-4xl mb-3">🎲</div>
              <h2 className="text-xl font-bold mb-2 text-foreground">{t("surpriseMe")}</h2>
              <p className="text-muted-foreground mb-4 text-sm">{t("surpriseMeSub")}</p>
              <Button asChild variant="secondary" className="gap-2">
                <Link to="/?surprise=1">
                  <Dices className="h-4 w-4" />
                  {t("surpriseMe")}
                </Link>
              </Button>
            </div>

            {/* Fact-Checker Bot */}
            <div className="p-8 rounded-2xl border bg-card/80 backdrop-blur-md text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-glow hover:border-primary/40">
              <div className="text-4xl mb-3">🤓</div>
              <h2 className="text-xl font-bold mb-2 text-foreground">{t("gotQuestion")}</h2>
              <p className="text-muted-foreground mb-4 text-sm">{t("gotQuestionSub")}</p>
              <Button asChild className="gap-2">
                <Link to="/ask">
                  <Sparkles className="h-4 w-4" />
                  {t("askBot")}
                </Link>
              </Button>
            </div>

            {/* Quiz CTA */}
            <div className="p-8 rounded-2xl border bg-card/80 backdrop-blur-md text-center shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-glow hover:border-primary/40">
              <div className="text-4xl mb-3">🧠</div>
              <h2 className="text-xl font-bold mb-2 text-foreground">{t("quizTitle")}</h2>
              <p className="text-muted-foreground mb-4 text-sm">{t("quizSubtitle")}</p>
              <Button asChild variant="outline" className="gap-2">
                <Link to="/quiz">
                  <Brain className="h-4 w-4" />
                  {t("quizStart")}
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <MindBlowingFacts />

        <FactArticleLinks />

        <FAQSection />
        <EducationalResources />
      </main>
      <Footer />
    </div>
  );
};
export default Index;
