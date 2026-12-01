import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'src',
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'Seenby – OG Preview, Meta Tag Inspector & AI Agent Readiness',
    short_name: 'Seenby',
    description:
      'Preview how a page looks on social networks, inspect its meta tags, and check what AI agents and crawlers can read.',
    // activeTab keeps the install prompt free of host warnings. Access to every
    // site is optional and only requested when the user turns on auto-inspect.
    permissions: ['activeTab', 'scripting', 'sidePanel'],
    optional_host_permissions: ['<all_urls>'],
    action: { default_title: 'Inspect this page with Seenby' },
    minimum_chrome_version: '116',
  },
});
