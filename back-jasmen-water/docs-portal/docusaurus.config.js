// @ts-check
import { themes as prismThemes } from 'prism-react-renderer';

const API_ORIGIN = 'https://jasmen-full-production.up.railway.app';

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'Jasmen Water Developers',
  tagline: 'REST and realtime APIs for smart water metering — for web and mobile clients.',
  favicon: 'img/favicon.svg',

  url: process.env.DOCS_URL || 'https://jasmen-water-docs.vercel.app',
  baseUrl: '/',
  trailingSlash: false,

  onBrokenLinks: 'throw',
  onBrokenAnchors: 'warn',

  i18n: { defaultLocale: 'en', locales: ['en'] },

  markdown: {
    mermaid: true,
    hooks: { onBrokenMarkdownLinks: 'throw' },
  },
  themes: ['@docusaurus/theme-mermaid'],

  customFields: { apiOrigin: API_ORIGIN },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: './sidebars.js',
          routeBasePath: 'docs',
        },
        blog: false,
        theme: { customCss: './src/css/custom.css' },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      colorMode: { respectPrefersColorScheme: true },
      navbar: {
        title: 'Jasmen Water',
        logo: { alt: 'Jasmen Water', src: 'img/logo.svg' },
        items: [
          { type: 'docSidebar', sidebarId: 'docs', position: 'left', label: 'Guides' },
          { to: '/docs/news/overview', label: 'News', position: 'left' },
          { to: '/api-reference', label: 'REST API', position: 'left' },
          { to: '/realtime', label: 'Realtime', position: 'left' },
          {
            href: `${API_ORIGIN}/health`,
            label: 'API status',
            position: 'right',
          },
        ],
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Start here',
            items: [
              { label: 'Getting started', to: '/docs/intro' },
              { label: 'Authentication', to: '/docs/guides/authentication' },
              { label: 'Realtime quickstart', to: '/docs/guides/realtime-quickstart' },
            ],
          },
          {
            title: 'Reference',
            items: [
              { label: 'REST API (Scalar)', to: '/api-reference' },
              { label: 'Realtime (AsyncAPI)', to: '/realtime' },
              { label: 'openapi.yaml', href: 'pathname:///openapi/openapi.yaml' },
              { label: 'asyncapi.yaml', href: 'pathname:///asyncapi/asyncapi.yaml' },
            ],
          },
          {
            title: 'Platform',
            items: [
              { label: 'Architecture', to: '/docs/architecture/system-overview' },
              { label: 'Changelog', to: '/docs/news/overview' },
              { label: 'API health', href: `${API_ORIGIN}/health` },
            ],
          },
        ],
        copyright: `© ${new Date().getFullYear()} Jasmen Water. Specs are generated from the backend repository.`,
      },
      prism: {
        theme: prismThemes.github,
        darkTheme: prismThemes.dracula,
        additionalLanguages: ['bash', 'json', 'dart', 'yaml'],
      },
      mermaid: {
        theme: { light: 'neutral', dark: 'dark' },
      },
    }),
};

export default config;
