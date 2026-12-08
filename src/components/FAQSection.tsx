import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { HelpCircle } from "lucide-react";

export const FAQ_ITEMS: { q: string; a: string }[] = [
  {
    q: "What did you learn in U.S. school that isn't true anymore?",
    a: "Is That Still True? helps you explore school facts that research has since corrected or revised. Choose the United States and your graduation year to discover eight examples across science, history, technology, geography, and other subjects, each with a clickable source and a plain-English explanation.",
  },
  {
    q: "How do I find outdated facts from my U.S. school years?",
    a: "The United States is already selected on the homepage. Choose your graduation year and generate your facts to see what has changed since your school years. You can filter the results by subject or select another country at any time.",
  },
  {
    q: "Are the facts focused on the United States?",
    a: "Yes, when you keep United States selected, the generator uses that country and your graduation year to shape the results. The site does not claim to reproduce a specific state curriculum or textbook; instead, it provides sourced examples of how commonly taught knowledge has changed.",
  },
  {
    q: "Are these outdated school facts checked against reliable sources?",
    a: "Every fact includes a clickable source so you can verify the correction yourself. Sources include Wikipedia, Encyclopedia Britannica, academic institutions, government websites, JSTOR, Nature, Science.org, and Google Scholar.",
  },
  {
    q: "Can U.S. teachers and students use this in class?",
    a: "Yes. Teachers and students can use the examples to discuss critical thinking, media literacy, the scientific method, and why knowledge changes. Each correction links to its source, making it easy to investigate the evidence further.",
  },
  {
    q: "Why do school facts change over time?",
    a: "New research methods, technology, evidence, and historical sources can improve or overturn earlier explanations. A correction does not mean learning was pointless: comparing the old claim with current evidence shows how science and scholarship develop.",
  },
];

export const FAQSection = () => {
  return (
    <section className="w-full py-16 bg-muted/30">
      <div className="container mx-auto px-4 max-w-4xl">
        <Card>
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <div className="p-3 rounded-full bg-primary/10">
                <HelpCircle className="h-8 w-8 text-primary" />
              </div>
            </div>
            <CardTitle className="text-3xl font-bold">Frequently Asked Questions</CardTitle>
            <CardDescription className="text-lg mt-2">
              Answers for curious readers, students, and teachers in the United States
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Accordion type="single" collapsible className="w-full">
              {FAQ_ITEMS.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-left hover:text-primary transition-colors">
                    <span className="font-semibold">{faq.q}</span>
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground leading-relaxed">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};
