// @ts-check

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  docs: [
    'intro',
    {
      type: 'category',
      label: 'News',
      link: { type: 'doc', id: 'news/overview' },
      items: [
        'news/2026-12-05-developer-portal',
        'news/2026-12-04-session-restore-fix',
        'news/2026-12-02-roles-and-permissions',
      ],
    },
    {
      type: 'category',
      label: 'Client build phases',
      link: {
        type: 'generated-index',
        title: 'Client build phases',
        description:
          'Build a Jasmen Water client (React web or Flutter mobile) in four shippable phases. Each phase lists the endpoints, events and acceptance checks it needs.',
        slug: '/client-phases',
      },
      items: [
        'client-phases/phase-1-auth',
        'client-phases/phase-2-customers-buildings',
        'client-phases/phase-3-realtime-control',
        'client-phases/phase-4-analytics',
      ],
    },
    {
      type: 'category',
      label: 'Guides',
      collapsed: false,
      items: [
        'guides/authentication',
        'guides/roles-permissions',
        'guides/errors',
        'guides/pagination',
        'guides/realtime-quickstart',
        {
          type: 'category',
          label: 'Domain flows',
          items: [
            'guides/flows/charging',
            'guides/flows/valve-and-reset',
            'guides/flows/building-onboarding',
            'guides/flows/device-provisioning',
          ],
        },
      ],
    },
    {
      type: 'category',
      label: 'Architecture',
      items: [
        'architecture/system-overview',
        'architecture/state-machines',
        'architecture/sequence-diagrams',
      ],
    },
  ],
};

export default sidebars;
