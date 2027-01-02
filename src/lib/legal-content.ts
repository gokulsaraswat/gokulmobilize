export interface LegalSection {
  heading: string;
  body: string;
}

/**
 * Real page content for the footer pages. The shared UI package's LegalPage
 * still renders pending-review copy, so the hub ships its own
 * accurate, minimal text instead.
 */
export const legalContent: Record<string, LegalSection[]> = {
  about: [
    {
      heading: "What this is",
      body: "Gokul's apps is a single hub for Gokul Saraswat's apps: Portfolio, G Crew, GSpace and InkForge (Markdown Studio). Each tile opens the live app. The hub itself is a lightweight, installable web app that also works offline once loaded.",
    },
    {
      heading: "No account needed",
      body: "Browsing the hub and opening apps needs no account. Sign-in, when offered, is optional and only adds account status and connected-account management.",
    },
  ],
  accessibility: [
    {
      heading: "Our approach",
      body: "The hub aims to be usable by keyboard, touch and screen reader: visible focus outlines, labelled controls, touch targets of at least 44px, text that can be enlarged in Display settings, a reduce-motion option, and light and dark themes.",
    },
    {
      heading: "Known limits",
      body: "Each linked app is responsible for its own accessibility. If something in the hub is hard to use, please raise it via the Contact page so it can be fixed.",
    },
  ],
  contact: [
    {
      heading: "Get in touch",
      body: "The fastest way to reach Gokul about these apps is through GitHub: github.com/gokulsaraswat. For portfolio enquiries, use the contact options on the Portfolio site linked from the hub.",
    },
    {
      heading: "Access requests",
      body: "Crew access is invite-only. If you need access to an app, ask Gokul directly; signing in alone does not grant access.",
    },
  ],
  cookies: [
    {
      heading: "What is stored on your device",
      body: "The hub does not use advertising or tracking cookies. It stores your display settings (theme, accent, contrast, density, text size, motion, glass, saved-list and install-button visibility) in local storage, caches the app list and pages for offline use, and keeps any \"Saved for later\" items in IndexedDB on this device.",
    },
    {
      heading: "Sign-in storage",
      body: "If you sign in, the authentication provider stores a session token in local storage so you stay signed in. Signing out removes it.",
    },
    {
      heading: "Clearing it",
      body: "You can clear all of this at any time from your browser's site-data settings for this site. The hub will simply start fresh with default settings.",
    },
  ],
  "data-deletion": [
    {
      heading: "Data on this device",
      body: "Display settings, cached pages and saved items live only on your device. Clearing this site's data in your browser deletes them immediately and completely.",
    },
    {
      heading: "Account data",
      body: "If you have an account, ask Gokul via the Contact page to delete it. Deleting the account removes your sign-in identities and app access; content you created inside an app may need a separate request for that app.",
    },
  ],
  faq: [
    {
      heading: "Do I need an account?",
      body: "No. The hub and the public apps work without signing in. Sign-in is only for people who manage the apps.",
    },
    {
      heading: "Can I install this as an app?",
      body: "Yes. Use the Install button when it appears, or on iPhone/iPad tap Share and then \"Add to Home Screen\". The installed hub opens full-screen and works offline for the app list.",
    },
    {
      heading: "Why does a tile open a different site?",
      body: "Each app runs on its own site; the hub is the launcher. Tiles open the live app so you always get its latest version.",
    },
    {
      heading: "What is \"Saved for later\"?",
      body: "Blog posts and courses saved in this browser appear here, so you can jump back to them from the hub. They are stored on this device only and can be removed with the ✕ next to each item.",
    },
  ],
  privacy: [
    {
      heading: "What the hub collects",
      body: "The hub itself collects no analytics and sets no tracking cookies. Your display settings, the cached app list and saved items stay on your device (see the Cookie Policy).",
    },
    {
      heading: "Sign-in",
      body: "Optional sign-in is handled by Supabase Auth with Google or GitHub. The hub receives your name, email and avatar from the provider you choose, shows your account status, and records an access request (your name and email) so the Boss or a crew lead can approve or deny hub access. It does not sell or share this data.",
    },
    {
      heading: "Linked apps",
      body: "Opening a tile takes you to that app's site, which has its own privacy practices. Hosting providers may log standard technical data such as IP address and browser type to operate and secure the service.",
    },
    {
      heading: "Your choices",
      body: "Clear site data to remove everything stored on your device, sign out to end a session, and use the Data Deletion page to request account deletion.",
    },
  ],
  terms: [
    {
      heading: "Using the hub",
      body: "Gokul's apps is provided as-is for accessing Gokul Saraswat's apps. You may use the hub and the public apps for personal, lawful purposes. Crew areas are invite-only and only for people granted access.",
    },
    {
      heading: "Availability",
      body: "Apps may change, move or be unavailable at times without notice. Content in each app belongs to its owner; do not copy or redistribute it without permission, except where an app explicitly allows it.",
    },
    {
      heading: "Liability",
      body: "To the extent allowed by law, the hub and apps are provided without warranties, and Gokul is not liable for losses arising from their use or unavailability.",
    },
  ],
};

export const sitemapLinks: { href: string; label: string }[] = [
  { href: "/apps/", label: "Apps (home)" },
  { href: "https://bestportofolio.vercel.app/", label: "Portfolio" },
  { href: "https://admin-eta-six-83.vercel.app/login", label: "G Crew" },
  { href: "https://g-space-mauve.vercel.app/", label: "GSpace" },
  { href: "https://gokulsaraswat.github.io/Markdown-studio/", label: "InkForge (Markdown Studio)" },
  { href: "https://bestportofolio.vercel.app/#ask-ai", label: "Ask AI" },
  { href: "https://bestportofolio.vercel.app/#music", label: "Music" },
  { href: "https://admin-eta-six-83.vercel.app/calendar", label: "Calendar" },
  { href: "/apps/about", label: "About" },
  { href: "/apps/faq", label: "FAQ" },
  { href: "/apps/contact", label: "Contact" },
  { href: "/apps/privacy", label: "Privacy Policy" },
  { href: "/apps/terms", label: "Terms of Service" },
  { href: "/apps/cookies", label: "Cookie Policy" },
  { href: "/apps/data-deletion", label: "Data Deletion Request" },
  { href: "/apps/accessibility", label: "Accessibility Statement" },
  { href: "/apps/sitemap", label: "Sitemap" },
];
