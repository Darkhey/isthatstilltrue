export const FACT_SITE = 'https://isthatstilltrue.lovable.app';
export type FactArticle = {
  slug: string; question: string; title: string; category: string; hook: string;
  answer: string; description: string; image: string; alt: string;
  sources: { label: string; url: string }[];
  sections: { heading: string; paragraphs: { text: string; sources: number[] }[] }[];
  timeline?: { label: string; date: string; source: number }[];
};

export function yearsBetweenBceAndCe(bce: number, ce: number) {
  return bce + ce - 1; // The historical calendar has no year zero.
}

export const factArticles: FactArticle[] = [
  {
    slug: 'cleopatra-iphone-pyramids', category: 'History',
    question: 'Did Cleopatra live closer to the iPhone than the pyramids?',
    title: 'Cleopatra, the iPhone & the Pyramids',
    hook: 'Cleopatra lived closer to the iPhone.',
    answer: 'Yes. Cleopatra died in 30 BCE. The first iPhone arrived in 2007 CE, roughly 2,036 years later. The Great Pyramid was already about 2,470 years old when she died.',
    description: 'Did Cleopatra live closer to the iPhone than the pyramids? Yes. Compare the dates, see the calculation, and check the historical sources.',
    image: '/facts/cleopatra.jpg', alt: 'Conceptual illustration of a Cleopatra bust and an early smartphone in front of the Great Pyramid',
    sources: [
      { label: 'Britannica — Great Pyramid of Giza', url: 'https://kids.britannica.com/scholars/article/Great-Pyramid-of-Giza/637956' },
      { label: 'Wikipedia — Cleopatra', url: 'https://en.wikipedia.org/wiki/Cleopatra' },
      { label: 'Wikipedia — History of the iPhone', url: 'https://en.wikipedia.org/wiki/History_of_the_iPhone' },
    ],
    timeline: [
      { label: 'Great Pyramid completed', date: 'Around 2500 BCE', source: 0 },
      { label: 'Cleopatra died', date: '30 BCE', source: 1 },
      { label: 'First iPhone released', date: '2007 CE', source: 2 },
    ],
    sections: [
      { heading: 'The dates make it real', paragraphs: [
        { text: 'Britannica places the completion of the Great Pyramid in the early 25th century BCE. Using around 2500 BCE as a rounded date, the gap to Cleopatra’s death in 30 BCE is about 2,470 years. The pyramid was not a new monument in her lifetime. It was already thousands of years old.', sources: [0, 1] },
        { text: 'The first iPhone was introduced and released in 2007. From 30 BCE to 2007 CE, the calendar-year gap is 30 + 2007 − 1 = 2,036 years. We subtract one because the historical BCE/CE calendar has no year zero. That is roughly 434 years shorter than the pyramid-to-Cleopatra gap using our rounded construction date.', sources: [1, 2] },
      ] },
      { heading: 'Why do other versions use different numbers?', paragraphs: [
        { text: 'The pyramid’s construction is an ancient date, not a precisely documented modern launch date. Different chronologies and rounded estimates produce different totals. This comparison uses Britannica’s early-25th-century dating, rather than pretending that a single exact construction year is certain. The conclusion does not depend on a precise year.', sources: [0, 1, 2] },
      ] },
      { heading: 'Did Cleopatra build the pyramids?', paragraphs: [
        { text: 'No. The Great Pyramid was built for Khufu, a king of Egypt’s Fourth Dynasty. Cleopatra VII ruled from 51 to 30 BCE. They belong to very different chapters of Egyptian history, even if both names conjure the same pyramids-and-pharaohs picture.', sources: [0, 1] },
      ] },
      { heading: 'What does “closer to the iPhone” actually mean?', paragraphs: [
        { text: 'It means closer in time, not closer in location or technology. Comparing the end of Cleopatra’s life with the Great Pyramid’s completion and the first iPhone’s release gives the modern event the smaller gap. Ancient Egypt is not one short moment: this simple comparison exposes just how much history the label compresses.', sources: [0, 1, 2] },
      ] },
    ],
  },
  {
    slug: 'is-glass-a-liquid', category: 'Science', question: 'Is glass a liquid?',
    title: 'Is Glass a Liquid? The Solid Answer', hook: 'Your window isn’t slowly melting.',
    answer: 'No. Ordinary window glass at room temperature is an amorphous solid, not a slow-moving liquid. Uneven old window panes are not proof that glass has flowed downhill.',
    description: 'Is glass a liquid or a solid? Learn what amorphous means, why old windows can be thicker at the bottom, and what the sources actually say.',
    image: '/facts/glass.jpg', alt: 'Illustration of empty glass vessels and a solid window-glass sample in daylight',
    sources: [
      { label: 'Britannica — Glass', url: 'https://kids.britannica.com/students/article/glass/274573' },
      { label: 'Wikipedia — Glass', url: 'https://en.wikipedia.org/wiki/Glass' },
    ],
    sections: [
      { heading: 'What does “amorphous solid” mean?', paragraphs: [
        { text: '“Amorphous” means the atoms do not form the repeating, long-range pattern found in a crystal. “Solid” means glass retains a shape rather than behaving like an ordinary liquid. Those ideas are compatible: a material does not need a neat crystal arrangement to be a solid.', sources: [0, 1] },
        { text: 'Glass is commonly made by cooling molten material so that it does not form visible crystals. That origin is part of what makes the liquid story sound convincing. But a material’s earlier molten state is not the same as its state in your window at room temperature.', sources: [0, 1] },
      ] },
      { heading: 'Why are old windows thicker at the bottom?', paragraphs: [
        { text: 'Old glass-making methods could produce sheets of uneven thickness. A thicker edge therefore does not show that a pane has drained toward the bottom over centuries. The usual explanation is how the glass was manufactured and installed, not visible room-temperature flow.', sources: [1] },
        { text: 'The important distinction is between a familiar observation and an explanation. Some old panes are uneven; “therefore glass is a liquid” does not follow. The physical properties of glass, rather than the outline of one window pane, determine its classification.', sources: [0, 1] },
      ] },
      { heading: 'Can glass ever flow?', paragraphs: [
        { text: 'Yes, when heated sufficiently, glass can soften and be shaped. Britannica notes that glass has no sharp melting point and can be worked while hot. That is why “glass never flows under any conditions” would be the wrong correction. The room-temperature claim is the myth.', sources: [0] },
      ] },
      { heading: 'Is glass a supercooled liquid?', paragraphs: [
        { text: 'For an ordinary finished pane at room temperature, “amorphous solid” is the useful classification. Calling it a supercooled liquid blurs the distinction between the liquid involved in making glass and the resulting glassy state. Disordered atoms alone do not turn your window into a liquid.', sources: [0, 1] },
      ] },
    ],
  },
  {
    slug: 'did-vikings-wear-horned-helmets', category: 'Culture', question: 'Did Vikings wear horned helmets?',
    title: 'Did Vikings Wear Horned Helmets?', hook: 'The famous horns don’t fit the evidence.',
    answer: 'There is no good evidence that horned helmets were standard Viking battle equipment. Surviving Viking Age helmets such as the Gjermundbu helmet have no horns. Ceremonial imagery is a different question.',
    description: 'Did Vikings wear horned helmets in battle? Compare the popular image with surviving helmets, older horned headgear, and the limits of the evidence.',
    image: '/facts/vikings.jpg', alt: 'Illustrative reconstruction of a rounded iron Viking-style helmet with an eye guard and no horns',
    sources: [
      { label: 'Wikipedia — Gjermundbu helmet', url: 'https://en.wikipedia.org/wiki/Gjermundbu_helmet' },
      { label: 'Wikipedia — Horned helmet', url: 'https://en.wikipedia.org/wiki/Horned_helmet' },
    ],
    sections: [
      { heading: 'What does an actual Viking Age helmet look like?', paragraphs: [
        { text: 'The Gjermundbu helmet is made of iron, with a rounded cap and protection around the eyes and nose. It was recovered in Norway and reconstructed from excavated fragments. It has no horns. A surviving object gives us a firmer starting point than a costume or cartoon.', sources: [0] },
        { text: 'That does not mean every Viking wore an identical helmet. Surviving finds are limited, and the Gjermundbu helmet is one example, not a complete catalogue of everything worn across the Viking world. The narrower claim is that the familiar horned battle helmet is not established by this evidence.', sources: [0, 1] },
      ] },
      { heading: 'But aren’t there real ancient horned helmets?', paragraphs: [
        { text: 'Yes. Horned headgear existed in different places and periods. The bronze Viksø helmets from Denmark, for example, belong to the Bronze Age, long before the Viking Age. Finding an ancient horned helmet in Scandinavia does not automatically make it a Viking battle helmet.', sources: [1] },
      ] },
      { heading: 'Where did the familiar Viking image come from?', paragraphs: [
        { text: 'Later artistic portrayals and theatrical costumes helped make horned helmets part of the popular Viking look. The horned-helmet story mixes real ancient headgear with much later interpretations. Repetition in pictures is not the same as archaeological evidence for everyday combat equipment.', sources: [1] },
      ] },
      { heading: 'Can we say no Viking ever wore horns?', paragraphs: [
        { text: 'That would go too far. Images of horned figures and possible ceremonial headgear raise different questions from standard battlefield equipment. The careful answer is not “horns never existed.” It is that there is no good basis for treating horned helmets as the usual Viking battle kit.', sources: [1] },
      ] },
    ],
  },
];

export function factArticleSchema(article: FactArticle) {
  const url = `${FACT_SITE}/facts/${article.slug}`;
  return {
    '@context': 'https://schema.org', '@graph': [
      { '@type': 'Article', '@id': `${url}#article`, headline: article.question,
        description: article.description, inLanguage: 'en', mainEntityOfPage: url,
        publisher: { '@type': 'Organization', name: 'Is That Still True?' },
        citation: article.sources.map(source => source.url) },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Home', item: `${FACT_SITE}/` },
        { '@type': 'ListItem', position: 2, name: article.question, item: url },
      ] },
    ],
  };
}
