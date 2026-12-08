# Fact pages about political changes

## Goal
Add pages that answer questions about political and map changes many people learned at school and that are no longer true. Each page gets its own search title, matching the existing Cleopatra, glass and Viking pages. Everything stays in English, and every claim gets a clickable source from Wikipedia, Britannica or a .gov or .edu site.

## New pages (neutral, fact-based, no party politics)
1. How many countries are there in the world? South Sudan became the newest country in 2011, and 193 countries are UN members.
2. What is the capital of Germany? Bonn was the capital until reunification in 1990, and the government moved to Berlin in 1999.
3. How many countries are in the EU? There have been 27 since Brexit in 2020, and many people learned 12, 15 or 28.
4. Is Czechoslovakia still a country? It split into Czechia and Slovakia in 1993.
5. What is Swaziland called now? It has been called Eswatini since 2018.
6. Is Burma now called Myanmar? The name changed in 1989, and usage is still disputed today.

Before writing, I check search demand for each question in the US and Germany and keep only questions with real demand or a strong hook. I'll say where the data is weak.

## On the site
- A new "Politics & Borders" category with its own label.
- The homepage section for these fact pages shows the new pages.
- Each page links to two or three related pages.
- The pages are added to the sitemap and to the AI guide file.

## Technical details
- New entries in `src/content/factArticles.ts` with category 'Politics'. The existing static-page plugin renders HTML and metadata for crawlers.
- Update `public/sitemap.xml` and `public/llms.txt`.
- Check: each page's HTML includes the title, description, canonical URL and FAQ schema, and the pages are checked in the browser on mobile and desktop.
