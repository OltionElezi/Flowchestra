# Flowchestra — Marketing Website (multi-page, SEO)

The public marketing site for the **Flowchestra** platform. Multi-page, server-renderable-shaped, SEO-instrumented, built from the design-system components.

## Pages
| File | Purpose | SEO |
|---|---|---|
| `index.html` | Home — hero, problem→solution, modules, multi-tenant spaces, live copilot demo, metrics, customer story, CTA | title, description, canonical, Open Graph, JSON-LD `SoftwareApplication` |
| `features.html` | Platform deep-dive — modules, 8-state workflow, copilot demo, metrics | unique title/description/canonical |
| `venues.html` | For venues & networks — multi-tenant workspaces, space theming, Pyramid story | unique meta |
| `pricing.html` | Plans (Single Space / Venue / Network) + FAQ | unique meta |
| `contact.html` | Demo request + contact form (functional) | unique meta |
| `book.html` | **Public booking widget** (`/book/<tenant>`) — client describes an event, **live Claude** parses it, returns matched space + estimate, collects details | tenant-themed, unique meta |

## Shared code
- `WebChrome.jsx` — `SiteNav` (multi-page, mobile menu), `Hero`, `PageHeader`, `TrustBar`, `CtaSection`, `SiteFooter`.
- `WebSections.jsx` — content sections + `window.WebUI` layout helpers (`Container`, `Eyebrow`, `SectionHead`).
- `WebExtras.jsx` — interactive copilot demo, pricing, FAQ accordion, multi-tenant explainer, contact form.
- `WebPages.jsx` — assembles each page from the sections.

## Functionality
Smooth-scroll nav, responsive mobile menu (hamburger < 880px), interactive "Ask Flowchestra" demo, FAQ accordion, and a working contact form (client-side success state). All CTAs link across pages and into the live console (`../backstage/index.html`).

## Notes
Icons are the shared Lucide-derived set in `../backstage/Icon.jsx`. The Pyramid of Tirana appears as a featured customer/case study, not the brand.
