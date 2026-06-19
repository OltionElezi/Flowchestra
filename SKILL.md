---
name: flowchestra-design
description: Use this skill to generate well-branded interfaces and assets for Flowchestra — the multi-tenant AI event-operations platform — either for production or throwaway prototypes/mocks. Contains design guidelines, colors, type, fonts, assets, system design (DB/backend/security), and UI kits (management console, mobile, marketing website) for prototyping.
user-invocable: true
---

Read the `readme.md` file within this skill, and explore the other available files (`styles.css` + `tokens/`, `components/`, `ui_kits/` (backstage console, mobile, website), `system/` (architecture, database, backend, security), `guidelines/`, `assets/`).

If creating visual artifacts (slides, mocks, throwaway prototypes), copy assets out and create static HTML files — link `styles.css` for tokens and load `_ds_bundle.js` to use the React components (`window.PyramidBackstageDesignSystem_a16016` — an internal compiler id; the product is Flowchestra). If working on production code, copy assets and read the rules here to become an expert in designing with this brand.

Key brand spine: a raw-concrete neutral base + **Flowchestra brand violet** (`--brand`) for platform chrome, a **tenant-themable accent** (`--tenant-accent`, set per workspace via `[data-tenant]`), and four **space colors** (Blue/Orange/Green/Yellow) tenants assign to venues. Flowchestra is **multi-tenant**: every tenant is an isolated workspace. Status vocabulary is fixed: Available / Reserved / Pending / In setup / Conflict. The Pyramid of Tirana is a showcase tenant, not the brand.

If the user invokes this skill without other guidance, ask what they want to build, ask some questions, and act as an expert designer who outputs HTML artifacts _or_ production code, depending on the need.
