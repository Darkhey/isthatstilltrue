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
  {
    slug: 'how-many-countries-are-there', category: 'Politics & Borders', question: 'How many countries are there in the world?',
    title: 'How Many Countries Are There in the World?', hook: 'The world map got a new country in 2011.',
    answer: 'The most common answer is 195: the 193 member states of the United Nations plus the two UN observer states, the Holy See and Palestine. The newest UN member is South Sudan, which became independent in 2011.',
    description: 'How many countries are there in the world? Why 195 is the common answer, what changed when South Sudan joined in 2011, and why counts differ.',
    image: '/facts/countries.jpg', alt: 'Illustration of a world map with a new border drawn in East Africa',
    sources: [
      { label: 'Wikipedia — Member states of the United Nations', url: 'https://en.wikipedia.org/wiki/Member_states_of_the_United_Nations' },
      { label: 'Wikipedia — South Sudan', url: 'https://en.wikipedia.org/wiki/South_Sudan' },
      { label: 'Wikipedia — List of sovereign states', url: 'https://en.wikipedia.org/wiki/List_of_sovereign_states' },
    ],
    timeline: [
      { label: 'South Sudan becomes independent', date: '9 July 2011', source: 1 },
      { label: 'South Sudan joins the UN as its 193rd member', date: '14 July 2011', source: 0 },
    ],
    sections: [
      { heading: 'Where does 195 come from?', paragraphs: [
        { text: 'The United Nations has 193 member states. Two more, the Holy See and the State of Palestine, are non-member observer states. Adding them gives 195, the number most atlases and quiz answers use today.', sources: [0] },
      ] },
      { heading: 'What changed since you were at school?', paragraphs: [
        { text: 'If you learned the count before 2011, your number is probably one too low. South Sudan split from Sudan after a 2011 referendum and was admitted to the UN within days, becoming its newest member.', sources: [0, 1] },
        { text: 'Older school counts changed even more. The breakup of the Soviet Union and Yugoslavia in the early 1990s and the split of Czechoslovakia in 1993 added many new states in just a few years.', sources: [2] },
      ] },
      { heading: 'Why do different sources give different numbers?', paragraphs: [
        { text: 'There is no single official world list. Places such as Kosovo and Taiwan are recognised by some governments but not others, so a count can be higher or lower depending on whose recognition you use. 195 is a convention, not a law of nature.', sources: [2] },
      ] },
    ],
  },
  {
    slug: 'what-is-the-capital-of-germany', category: 'Politics & Borders', question: 'What is the capital of Germany: Bonn or Berlin?',
    title: 'Bonn or Berlin? The Capital of Germany', hook: 'Your atlas may still say Bonn.',
    answer: 'Berlin. Bonn was the seat of government of West Germany from 1949. After reunification on 3 October 1990, Berlin became the capital, and the parliament and most of the government moved there by 1999.',
    description: 'Is the capital of Germany Bonn or Berlin? It is Berlin. Learn why Bonn was the capital of West Germany and when the government moved.',
    image: '/facts/germany.jpg', alt: 'Illustration of the Berlin Reichstag dome with a government building in Bonn behind it',
    sources: [
      { label: 'Wikipedia — Bonn', url: 'https://en.wikipedia.org/wiki/Bonn' },
      { label: 'Wikipedia — German reunification', url: 'https://en.wikipedia.org/wiki/German_reunification' },
      { label: 'Wikipedia — Berlin/Bonn Act', url: 'https://en.wikipedia.org/wiki/Berlin/Bonn_Act' },
    ],
    timeline: [
      { label: 'Bonn becomes the seat of government of West Germany', date: '1949', source: 0 },
      { label: 'Germany reunifies, Berlin becomes the capital', date: '3 October 1990', source: 1 },
      { label: 'Parliament votes to move to Berlin', date: '1991', source: 2 },
      { label: 'Parliament starts working in Berlin', date: '1999', source: 2 },
    ],
    sections: [
      { heading: 'Why did Bonn become the capital in the first place?', paragraphs: [
        { text: 'After the Second World War, Germany was divided. Berlin lay deep inside East Germany, so West Germany chose the smaller city of Bonn as its provisional seat of government in 1949. Generations of students in the West learned Bonn as the answer.', sources: [0] },
      ] },
      { heading: 'When did Berlin take over?', paragraphs: [
        { text: 'Germany reunified on 3 October 1990, and the reunification treaty named Berlin as the capital. Moving the government took longer: the parliament voted in 1991 to move, and it began working in Berlin in 1999.', sources: [1, 2] },
      ] },
      { heading: 'Does Bonn still matter?', paragraphs: [
        { text: 'Yes. Under the Berlin/Bonn Act, Bonn kept the title of Federal City, and several federal ministries still have their main offices there. So the answer is Berlin, but Bonn never stopped being part of the government.', sources: [0, 2] },
      ] },
    ],
  },
  {
    slug: 'how-many-countries-are-in-the-eu', category: 'Politics & Borders', question: 'How many countries are in the EU?',
    title: 'How Many Countries Are in the EU?', hook: 'If you learned 28, you learned it before Brexit.',
    answer: 'The European Union has 27 member countries. It had 28 from Croatia’s entry in 2013 until the United Kingdom left on 31 January 2020. Depending on when you went to school, you may have learned 12, 15, 25 or 27.',
    description: 'How many countries are in the EU? 27 since Brexit in 2020. See how the number grew from 6 founders and why your school answer may be out of date.',
    image: '/facts/eu.jpg', alt: 'Illustration of a circle of gold stars on blue with one star drifting away',
    sources: [
      { label: 'Wikipedia — Member state of the European Union', url: 'https://en.wikipedia.org/wiki/Member_state_of_the_European_Union' },
      { label: 'Wikipedia — Enlargement of the European Union', url: 'https://en.wikipedia.org/wiki/Enlargement_of_the_European_Union' },
      { label: 'Wikipedia — Brexit', url: 'https://en.wikipedia.org/wiki/Brexit' },
    ],
    timeline: [
      { label: 'Six founding countries', date: '1957', source: 1 },
      { label: '12 members', date: '1986', source: 1 },
      { label: '15 members', date: '1995', source: 1 },
      { label: '25 members', date: '2004', source: 1 },
      { label: '28 members after Croatia joins', date: '2013', source: 1 },
      { label: 'United Kingdom leaves, 27 members', date: '31 January 2020', source: 2 },
    ],
    sections: [
      { heading: 'Why does everyone remember a different number?', paragraphs: [
        { text: 'The EU and the communities before it have grown in waves. Six countries started it in the 1950s, and enlargements in 1973, 1981, 1986, 1995, 2004, 2007 and 2013 pushed the total to 28. Your school number depends on which wave you grew up in.', sources: [1] },
      ] },
      { heading: 'What did Brexit change?', paragraphs: [
        { text: 'The United Kingdom voted to leave in a 2016 referendum and formally left on 31 January 2020. It was the first member state to leave, and it brought the total back down from 28 to 27.', sources: [2, 0] },
      ] },
      { heading: 'Is the EU the same as Europe or the eurozone?', paragraphs: [
        { text: 'No. Several European countries, such as Norway and Switzerland, are not EU members, and not every EU member uses the euro. "How many countries are in Europe" and "how many use the euro" have different answers.', sources: [0] },
      ] },
    ],
  },
  {
    slug: 'is-czechoslovakia-still-a-country', category: 'Politics & Borders', question: 'Is Czechoslovakia still a country?',
    title: 'Is Czechoslovakia Still a Country?', hook: 'A country split in two without a single shot.',
    answer: 'No. Czechoslovakia peacefully split into two countries, the Czech Republic (Czechia) and Slovakia, on 1 January 1993. The split is often called the Velvet Divorce.',
    description: 'Is Czechoslovakia still a country? No. It split into Czechia and Slovakia on 1 January 1993. Here is what happened and what the countries are called now.',
    image: '/facts/czech.jpg', alt: 'Illustration of an old map of Czechoslovakia splitting into two pieces',
    sources: [
      { label: 'Wikipedia — Dissolution of Czechoslovakia', url: 'https://en.wikipedia.org/wiki/Dissolution_of_Czechoslovakia' },
      { label: 'Wikipedia — Czech Republic', url: 'https://en.wikipedia.org/wiki/Czech_Republic' },
      { label: 'Wikipedia — Slovakia', url: 'https://en.wikipedia.org/wiki/Slovakia' },
    ],
    timeline: [
      { label: 'Czechoslovakia dissolves into two countries', date: '1 January 1993', source: 0 },
      { label: 'Short name "Czechia" registered with the UN', date: '2016', source: 1 },
    ],
    sections: [
      { heading: 'What happened to Czechoslovakia?', paragraphs: [
        { text: 'After the end of communist rule in 1989, Czech and Slovak politicians could not agree on how to share power. They negotiated a split, and at midnight on 1 January 1993 Czechoslovakia ceased to exist.', sources: [0] },
        { text: 'The split happened without war or a referendum, which is why it is called the Velvet Divorce, echoing the Velvet Revolution of 1989.', sources: [0] },
      ] },
      { heading: 'What are the two countries called now?', paragraphs: [
        { text: 'The western part is the Czech Republic, with Prague as its capital. Since 2016 it also uses the official short name Czechia. The eastern part is Slovakia, with Bratislava as its capital.', sources: [1, 2] },
      ] },
    ],
  },
  {
    slug: 'what-is-swaziland-called-now', category: 'Politics & Borders', question: 'What is Swaziland called now?',
    title: 'What Is Swaziland Called Now?', hook: 'Swaziland is gone from the map, the country isn’t.',
    answer: 'Eswatini. King Mswati III announced in April 2018, on the 50th anniversary of independence, that the Kingdom of Swaziland would be called the Kingdom of Eswatini.',
    description: 'What is Swaziland called now? Since 2018 the country is officially called Eswatini. Learn when and why the name changed.',
    image: '/facts/eswatini.jpg', alt: 'Illustration of a southern African landscape next to an atlas page being relabeled',
    sources: [
      { label: 'Wikipedia — Eswatini', url: 'https://en.wikipedia.org/wiki/Eswatini' },
      { label: 'Britannica — Eswatini', url: 'https://www.britannica.com/place/Eswatini' },
    ],
    timeline: [
      { label: 'Independence from the United Kingdom', date: '1968', source: 0 },
      { label: 'Name changed to Eswatini', date: 'April 2018', source: 0 },
    ],
    sections: [
      { heading: 'Why did the name change?', paragraphs: [
        { text: '"Eswatini" means "land of the Swazis" in the Swazi language. The king said the change marked 50 years of independence and avoided confusion with Switzerland, which visitors and officials mixed up surprisingly often.', sources: [0] },
      ] },
      { heading: 'Is it the same country?', paragraphs: [
        { text: 'Yes. Only the name changed. Eswatini is a small landlocked kingdom between South Africa and Mozambique, and it remains one of the world’s last absolute monarchies.', sources: [0, 1] },
      ] },
    ],
  },
  {
    slug: 'is-burma-now-myanmar', category: 'Politics & Borders', question: 'Is Burma now called Myanmar?',
    title: 'Burma or Myanmar? What the Country Is Called', hook: 'One country, two names, and both are still used.',
    answer: 'Officially, yes. In 1989 the military government changed the country’s English name from Burma to Myanmar, and the United Nations uses Myanmar. Some governments and media, including the United States government, have kept using Burma.',
    description: 'Is Burma now called Myanmar? The name changed in 1989, but both names are still used. Learn why, and what happened to the capital.',
    image: '/facts/myanmar.jpg', alt: 'Illustration of a golden pagoda beside an old atlas page with a crossed-out name',
    sources: [
      { label: 'Wikipedia — Names of Myanmar', url: 'https://en.wikipedia.org/wiki/Names_of_Myanmar' },
      { label: 'Wikipedia — Myanmar', url: 'https://en.wikipedia.org/wiki/Myanmar' },
      { label: 'Wikipedia — Naypyidaw', url: 'https://en.wikipedia.org/wiki/Naypyidaw' },
    ],
    timeline: [
      { label: 'English name changed from Burma to Myanmar', date: '1989', source: 0 },
      { label: 'Capital moves from Yangon to Naypyidaw', date: '2005–2006', source: 2 },
    ],
    sections: [
      { heading: 'Why are there two names?', paragraphs: [
        { text: 'In the Burmese language, "Myanmar" and "Bamar" (the root of "Burma") are related forms of the same name. When the military government made Myanmar the official English name in 1989, it also renamed the city of Rangoon to Yangon.', sources: [0] },
      ] },
      { heading: 'Why do some people still say Burma?', paragraphs: [
        { text: 'Because the change was made by a military government without a public vote, some opposition groups and foreign governments refused to adopt it. Choosing a name has therefore often been read as a political signal, though many people now use the two interchangeably.', sources: [0] },
      ] },
      { heading: 'Did the capital change too?', paragraphs: [
        { text: 'Yes. If you learned Rangoon or Yangon as the capital, that is also out of date. The government moved to the purpose-built city of Naypyidaw in 2005 and 2006.', sources: [2, 1] },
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
