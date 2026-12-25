import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import sitemap from '@astrojs/sitemap';
import { readdirSync, readFileSync } from 'node:fs';
import { englishBuild } from './scripts/english-build.mjs';
import { SITE_NAME, DESCRIPTION } from './src/data/brand.mjs';
import pwa from './scripts/pwa/pwa.mjs';
import noDownloads from './scripts/no-downloads.mjs';
import { journeySidebar } from './src/lib/journeys-sidebar.ts';
import { siteEnv } from './scripts/lib/site-env.mjs';

// Site URL and base are placeholders until a release is approved (TO CONFIRM).
// Nothing is published from this repository by default. SITE_URL and BASE_PATH change them.
const { site, base } = siteEnv();

// The template labs (sample: true) are built for maintainers and tests, but not offered to search engines.
const samples = readdirSync('src/content/labs')
  .filter((f) => /^sample:\s*true\s*$/m.test(readFileSync(`src/content/labs/${f}`, 'utf8')))
  .map((f) => `/labs/${f.replace(/\.md$/, '')}/`);

export default defineConfig({
  site,
  base: base || '/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: SITE_NAME,
      description: DESCRIPTION,
      logo: { src: './src/assets/logo.svg', alt: '' },
      favicon: '/favicon.svg',
      customCss: [
        '@fontsource/atkinson-hyperlegible/latin-400.css',
        '@fontsource/atkinson-hyperlegible/latin-400-italic.css',
        '@fontsource/atkinson-hyperlegible/latin-700.css',
        './src/styles/theme.css',
        './src/styles/lab.css',
        './src/styles/mission.css',
        './src/styles/play.css',
        './src/styles/chrome.css',
        './src/styles/reading.css',
      ],
      components: {
        Header: './src/components/SiteHeader.astro',
        Hero: './src/components/home/Hero.astro',
        Footer: './src/components/SiteFooter.astro',
        Head: './src/components/overrides/Head.astro',
        PageTitle: './src/components/overrides/PageTitle.astro',
      },
      // The sidebar is grouped by journey, with numbered steps (src/lib/journeys-sidebar.ts).
      // Every older page keeps its address and stays in the menu.
      routeMiddleware: './src/route-middleware.ts',
      sidebar: [
        ...journeySidebar(),
        {
          label: 'Practice, no sign-in',
          items: [
            { label: 'All practices', link: '/practice/' },
            { label: 'Try one email', link: '/try-one/' },
            { label: 'Monday Inbox', link: '/monday/' },
            { label: 'Practice inbox', link: '/simulator/' },
            { label: 'Pick your desk', link: '/desks/' },
          ],
        },
        {
          label: 'Tools',
          items: [
            { label: 'All tools', link: '/tools/' },
            { label: 'Prompt Coach', link: '/prompt-coach/' },
            { label: 'Prompt library', link: '/prompts/' },
            { label: 'Daily Briefing Builder', link: '/briefing-builder/' },
            { label: 'Skill Worth Calculator', link: '/skill-worth/' },
            { label: 'Skill Starter', link: '/skill-starter/' },
            { label: 'Check your log', link: '/self-check/' },
            { label: 'Pilot decision card', link: '/pilot-card/' },
          ],
        },
        {
          label: 'Your progress',
          collapsed: true,
          items: [
            { label: 'Trophy shelf', link: '/trophies/' },
            { label: 'Your progress', link: '/progress/' },
            { label: 'Try it with a colleague', link: '/colleague/' },
            { label: 'Oops finder', link: '/oops/' },
            // The placeholder sample lab stays built for maintainers, but not in learner menus (navigation round).
          ],
        },
        {
          label: 'Start here',
          collapsed: true,
          items: [
            { slug: 'how-to-use' },
            { slug: 'who-is-this-for' },
            { slug: 'safety' },
            { slug: 'glossary' },
            { slug: 'download-pack' },
            { slug: 'privacy' },
            { slug: 'accessibility' },
          ],
        },
        {
          label: 'Facilitators',
          collapsed: true,
          items: [
            { label: 'Facilitator kit', link: '/facilitators/' },
            { label: 'Workshop pack', link: '/facilitators/workshop-pack/' },
            { label: 'Manager 15', link: '/facilitators/manager-15/' },
            { label: 'Pilot kit', link: '/facilitators/pilot-kit/' },
          ],
        },
        {
          label: 'Help us improve',
          collapsed: true,
          items: [
            { label: 'Your feedback', link: '/feedback/' },
            { label: 'You said, we did', link: '/you-said-we-did/' },
            { label: 'Roadmap', link: '/roadmap/' },
            { label: 'Changelog', link: '/changelog/' },
          ],
        },
      ],
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      lastUpdated: false,
      pagination: false,
    }),
    noDownloads(),
    // Starlight leaves its own sitemap out when one is listed here.
    sitemap({ filter: (page) => !samples.some((path) => page.endsWith(path)) }),
    pwa(),
    englishBuild(),
  ],
});
