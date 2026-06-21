// Assembles the Flowchestra walkthrough deck (.pptx) from screenshots + copy.
const pptxgen = require('pptxgenjs');
const path = require('path');

const SHOTS = path.join(__dirname, 'shots');
const OUT = path.join(__dirname, '..', 'Flowchestra-Presentation.pptx');

// Palette (from tokens/colors.css)
const C = {
  brand: '4A32D6', brandInk: '2A1C7A', soft: 'EFEAFE',
  ink: '1B1530', text: '2A2535', muted: '6B6577', faint: '9A94A6',
  bg: 'FFFFFF', panel: 'F6F5F8', line: 'E7E4EE', white: 'FFFFFF',
};

const pptx = new pptxgen();
pptx.defineLayout({ name: 'W', width: 13.333, height: 7.5 });
pptx.layout = 'W';
pptx.author = 'Flowchestra';
pptx.company = 'Flowchestra';
pptx.title = 'Flowchestra — Product Walkthrough';

// ---------- content ----------
const console_ = [
  { id: 'dashboard', title: 'Mission Control', sub: "One screen that answers 'where do we stand right now?'", bullets: [
    'Live status of all four halls — Available, Reserved, Pending, In setup — at a glance.',
    'Real-time counts: open requests, halls in use, free chairs (70 of 250) and active conflicts.',
    '“Needs attention” surfaces conflicts and pending approvals, each with a suggested fix.',
    'Upcoming events show readiness %, plus a Copilot shortcut to start a new request.' ] },
  { id: 'intake', title: 'New Event Request', sub: 'Turn a plain-language request into an executable plan in minutes.', bullets: [
    'Staff or clients describe the event in words; AI extracts type, attendees, date and equipment.',
    'Every space is scored for fit — Blue 92%, Orange 74%, Green 58%, Yellow 41%.',
    'Generates an itemised quote (venue, AV, staffing, cleaning) → branded PDF proposal.',
    'One click reserves the hall and decrements live asset availability.' ] },
  { id: 'copilot', title: 'Flowchestra Copilot', sub: 'Ask in plain language, get a grounded, answer-first response.', bullets: [
    '“Can we host 220 next Friday?” → “Yes — Blue Hall is available,” then the reasoning.',
    'Grounded in live workspace data: spaces, bookings, inventory and pricing.',
    'Read-only and scoped to the tenant — every real action still flows through its screen.',
    'Turns the venue’s institutional knowledge into an instant answer for the whole team.' ] },
  { id: 'calendar', title: 'Calendar', sub: 'The whole week across every space, colour-coded by hall and status.', bullets: [
    'Each block is an event, labelled with its status and its hall colour.',
    'See setup, reserved, pending and available side by side, with no overlaps.',
    'Conflicts are flagged before they become a problem on the day.',
    'Every block links to a real reservation, its assets and its operational plan.' ] },
  { id: 'inventory', title: 'Asset Inventory', sub: 'Every chair, table, mic and projector is a tracked, QR-tagged object.', bullets: [
    'Live counts by category — total, reserved and free — updating in real time.',
    'Each batch carries a code, location and status (e.g. CHAIR-002, Blue Hall, reserved).',
    'A QR scan on the floor moves an asset and updates its location automatically.',
    'Honest, reserved-aware availability is what lets the platform catch shortages early.' ] },
  { id: 'planner', title: 'Operations Planner', sub: 'Approved events auto-generate a phased task plan with owners.', bullets: [
    'Tasks laid out by phase: T-7, T-2, event day and post-event.',
    'Every task has an assigned owner — nobody wonders whose job it is.',
    'A readiness meter rolls all tasks into one honest preparedness figure.',
    'Closes the loop from booking to the choreography that happens on the floor.' ] },
  { id: 'analytics', title: 'Analytics & Reports', sub: 'Turn every event into decisions: utilisation, revenue and assets.', bullets: [
    'Hall utilisation at a glance — Blue 82%, Orange 64%, Green 48%, Yellow 31%.',
    'Revenue trend by month, peaking at €34k in October.',
    'Asset usage highlights what to buy next (chairs 88%, microphones 72%).',
    'Event mix shows the venue’s identity: conferences, exhibitions, workshops, performances.' ] },
  { id: 'billing', title: 'Billing & Invoices', sub: 'Transparent plan, usage and a tidy invoice trail.', bullets: [
    'Plan and usage side by side: spaces, team, events and tracked assets.',
    'Unlimited spaces and team on the venue plan — grow without watching a meter.',
    'Downloadable PDF invoices (€390 / month), clearly dated.',
    'Each tenant has its own plan, currency and billing, fully separated.' ] },
  { id: 'audit', title: 'Audit Log', sub: 'An append-only record of every decision and change.', bullets: [
    'Every meaningful action is logged in order and can never be quietly edited.',
    'People and the system are equally accountable — AI is never a black box.',
    'Each entry captures who, what, which entity, the type and the exact time.',
    'Built-in accountability for compliance, handovers and incident review.' ] },
  { id: 'settings', title: 'Settings & Team', sub: 'Make the workspace yours — branding, roles and spaces.', bullets: [
    'Workspace branding, accent colour, currency and timezone, per tenant.',
    'Real role-based access: owner, admin, ops, crew and viewer.',
    'Invite a teammate with one field and a role — scoped and revocable.',
    'Define halls, capacities and the colours that flow through the whole product.' ] },
];

// website / mobile / admin copy (from research)
const other = {
  'website-home': { title: 'Marketing Site — Home', sub: 'The landing page: one plain-language request becomes an executable plan.', bullets: [
    'Before/after: scattered emails, spreadsheets and double-booked halls become one source of truth.',
    'Showcases the four modules, the eight-state workflow and the four Pyramid halls.',
    'Live copilot demo answers “Can we host 220 next Friday?” instantly.',
    'Headline metrics: under 5 min to a proposal, 100% assets tracked, zero double-bookings.' ] },
  'website-features': { title: 'Marketing Site — Features', sub: 'Deep dive: four modules working as one operating system.', bullets: [
    'AI Event Intake parses plain language into type, attendees, dates, layout and equipment.',
    'Smart Space Matching scores every request for capacity, availability and equipment fit.',
    'Asset Tracking gives every chair, mic and projector a QR tag and live count.',
    'Operations Planner auto-generates T-7, T-2, event-day and post-event task lists.' ] },
  'website-venues': { title: 'Marketing Site — For Venues', sub: 'Many venues, one platform, fully isolated.', bullets: [
    'Each venue is a secure workspace with its own team, spaces and brand accent.',
    'Row-level security keeps tenant data isolated; nothing crosses between workspaces.',
    'Examples: Pyramid (4 halls), Amphitheatre Co., Opera House (3 venues, 900 assets).',
    'Switch between workspaces in a click; assign each space its own colour.' ] },
  'website-pricing': { title: 'Marketing Site — Pricing', sub: 'Three plans that scale from one space to a whole network.', bullets: [
    'Single Space: free pilot, one space, AI intake and matching, up to 3 staff.',
    'Venue: €390/month, unlimited spaces, conflict detection, QR tracking, auto PDF quotes.',
    'Network: custom pricing for multiple venues, SSO, audit log, custom workflows.',
    'No per-event fees, no lock-in; FAQ covers intake, asset tracking and conflicts.' ] },
  'website-book': { title: 'Public Booking Widget', sub: 'Clients describe an event and get an instant answer.', bullets: [
    'Tenant-branded page where clients describe the event in their own words.',
    'AI checks availability and returns a verdict, a matched hall and a price estimate.',
    'Example: 180-person conference on 15 Oct, matched to Blue Hall from €1,150.',
    'Captures contact details and lands as a tracked event request for the team.' ] },
  'website-signup': { title: 'Workspace Onboarding', sub: 'A venue spins up its own workspace in minutes.', bullets: [
    'Four-step flow: name the workspace, add spaces, invite the team, done.',
    'Colour-code each space and set capacity; add more spaces later.',
    'Invite teammates with admin, ops, crew or viewer roles.',
    'Free single-space pilot, no card; ends by opening the live console.' ] },
  'website-contact': { title: 'Marketing Site — Contact', sub: 'Get started: book a demo or start a free pilot.', bullets: [
    'Short form captures name, venue and work email, plus how we can help.',
    'We show Flowchestra running a real event request end to end.',
    'A specialist responds within one business day.',
    'Direct contact: hello@flowchestra.com, Tirana, Albania.' ] },
  'mobile': { title: 'Mobile Floor App', sub: 'On-the-floor staff app inside an iOS frame, tenant-themed.', bullets: [
    'Today: a personal setup checklist with live progress (e.g. 1 of 5 tasks done).',
    'Scan: point at an asset QR tag, confirm a move, location updates instantly.',
    'Alerts: real-time conflict, task-assigned and reservation notifications.',
    'Ask: a pocket copilot answers floor questions on the spot.' ] },
  'admin': { title: 'Platform Admin', sub: 'Superadmin back-office: monitor every tenant, provision new clients.', bullets: [
    'Platform KPIs: active tenants, monthly recurring revenue, events today, 99.98% uptime.',
    'Filterable tenant table by plan, with MRR, health status and last activity.',
    'System-health panel shows API, database, realtime and AI-service latencies.',
    'Provision an enterprise client to create a dedicated, isolated workspace.' ] },
};

// ---------- helpers ----------
function contentSlide(eyebrow, c, imgFile, accent) {
  const s = pptx.addSlide();
  s.background = { color: C.bg };
  // left accent rule
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.16, h: 7.5, fill: { color: accent || C.brand } });
  // eyebrow
  s.addText(eyebrow.toUpperCase(), { x: 0.55, y: 0.45, w: 5.4, h: 0.3, fontFace: 'Verdana', fontSize: 10, bold: true, color: accent || C.brand, charSpacing: 2 });
  // title
  s.addText(c.title, { x: 0.5, y: 0.78, w: 5.4, h: 0.9, fontFace: 'Verdana', fontSize: 27, bold: true, color: C.ink });
  // subtitle
  s.addText(c.sub, { x: 0.55, y: 1.72, w: 5.3, h: 0.8, fontFace: 'Verdana', fontSize: 13, color: C.muted, italic: true });
  // bullets
  s.addText(c.bullets.map(t => ({ text: t, options: { bullet: { code: '2022', indent: 16 }, paraSpaceAfter: 11 } })),
    { x: 0.55, y: 2.65, w: 5.35, h: 4.2, fontFace: 'Verdana', fontSize: 12.5, color: C.text, lineSpacingMultiple: 1.05 });
  // screenshot panel (shadow card)
  const ix = 6.35, iy = 1.5, iw = 6.55, ih = iw / (1360 / 900);
  s.addShape(pptx.ShapeType.roundRect, { x: ix - 0.06, y: iy - 0.06, w: iw + 0.12, h: ih + 0.12, rectRadius: 0.06,
    fill: { color: C.white }, line: { color: C.line, width: 1 }, shadow: { type: 'outer', color: '8E88A8', opacity: 0.35, blur: 12, offset: 4, angle: 90 } });
  s.addImage({ path: path.join(SHOTS, imgFile), x: ix, y: iy, w: iw, h: ih });
  return s;
}

// ---------- cover ----------
(function cover() {
  const s = pptx.addSlide();
  s.background = { color: C.brand };
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 6.95, w: 13.333, h: 0.55, fill: { color: C.brandInk } });
  s.addText('Flowchestra', { x: 0.9, y: 2.0, w: 11.5, h: 1.4, fontFace: 'Verdana', fontSize: 60, bold: true, color: C.white });
  s.addText('The operating system for the work behind every event.', { x: 0.95, y: 3.45, w: 11, h: 0.7, fontFace: 'Verdana', fontSize: 22, color: 'E7E2FB' });
  s.addText('Multi-tenant, AI-assisted event operations — a guided walkthrough of every page.', { x: 0.95, y: 4.25, w: 11, h: 0.5, fontFace: 'Verdana', fontSize: 14, color: 'C9C1F2' });
  s.addText('Flagship tenant: Pyramid of Tirana  ·  Built for AADF × Pyramid of Tirana — Challenge 2026', { x: 0.95, y: 6.35, w: 11.4, h: 0.4, fontFace: 'Verdana', fontSize: 12, color: 'BBB2EC' });
})();

// ---------- overview ----------
(function overview() {
  const s = pptx.addSlide();
  s.background = { color: C.bg };
  s.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 0.16, h: 7.5, fill: { color: C.brand } });
  s.addText('WHAT YOU’LL SEE', { x: 0.6, y: 0.5, w: 6, h: 0.3, fontFace: 'Verdana', fontSize: 10, bold: true, color: C.brand, charSpacing: 2 });
  s.addText('Four surfaces, one platform', { x: 0.55, y: 0.82, w: 12, h: 0.7, fontFace: 'Verdana', fontSize: 28, bold: true, color: C.ink });
  const cols = [
    ['MANAGEMENT CONSOLE', ['Mission Control', 'New Request (AI intake)', 'Copilot', 'Calendar', 'Inventory', 'Operations', 'Analytics', 'Billing', 'Audit Log', 'Settings & Team']],
    ['MARKETING SITE', ['Home', 'Features', 'For Venues', 'Pricing', 'Public Booking Widget', 'Workspace Onboarding', 'Contact']],
    ['MOBILE FLOOR APP', ['Today’s tasks', 'QR Scan & move', 'Alerts', 'Pocket Copilot']],
    ['PLATFORM ADMIN', ['Tenant monitoring & KPIs', 'System health', 'Provision enterprise clients']],
  ];
  let x = 0.55;
  const w = 3.0;
  cols.forEach(([h, items]) => {
    s.addShape(pptx.ShapeType.roundRect, { x, y: 1.8, w, h: 5.1, rectRadius: 0.06, fill: { color: C.panel }, line: { color: C.line, width: 1 } });
    s.addText(h, { x: x + 0.22, y: 2.0, w: w - 0.4, h: 0.4, fontFace: 'Verdana', fontSize: 10.5, bold: true, color: C.brand, charSpacing: 1 });
    s.addText(items.map(t => ({ text: t, options: { bullet: { code: '2022', indent: 12 }, paraSpaceAfter: 7 } })),
      { x: x + 0.22, y: 2.5, w: w - 0.42, h: 4.2, fontFace: 'Verdana', fontSize: 11.5, color: C.text, valign: 'top' });
    x += w + 0.18;
  });
})();

// ---------- console section divider ----------
function divider(label, sub) {
  const s = pptx.addSlide();
  s.background = { color: C.ink };
  s.addText(label, { x: 0.9, y: 3.0, w: 11.5, h: 1, fontFace: 'Verdana', fontSize: 40, bold: true, color: C.white });
  s.addText(sub, { x: 0.95, y: 4.1, w: 11, h: 0.6, fontFace: 'Verdana', fontSize: 16, color: 'B8B2C8' });
  s.addShape(pptx.ShapeType.rect, { x: 0.95, y: 2.7, w: 1.2, h: 0.08, fill: { color: C.brand } });
}

divider('Management Console', 'The tenant’s day-to-day app — ten screens, EN/SQ, tenant-themed.');
console_.forEach(c => contentSlide('Management Console', c, c.id + '.png'));

divider('Marketing Site', 'Multi-page SEO site, public booking and self-serve onboarding.');
['website-home', 'website-features', 'website-venues', 'website-pricing', 'website-book', 'website-signup', 'website-contact']
  .forEach(id => contentSlide('Marketing Site', other[id], id + '.png'));

divider('Mobile & Platform Admin', 'On-the-floor staff app and the superadmin back-office.');
contentSlide('Mobile Floor App', other['mobile'], 'mobile.png');
contentSlide('Platform Admin', other['admin'], 'admin.png');

// ---------- closing ----------
(function closing() {
  const s = pptx.addSlide();
  s.background = { color: C.brand };
  s.addText('From a sentence to a fully executable plan.', { x: 0.9, y: 2.6, w: 11.5, h: 1.4, fontFace: 'Verdana', fontSize: 34, bold: true, color: C.white });
  s.addText('Flowchestra — flow + orchestra. The invisible work behind every event, finally in one place.', { x: 0.95, y: 4.0, w: 11, h: 0.7, fontFace: 'Verdana', fontSize: 16, color: 'E7E2FB' });
  s.addText('hello@flowchestra.com   ·   Tirana, Albania', { x: 0.95, y: 6.2, w: 11, h: 0.4, fontFace: 'Verdana', fontSize: 13, color: 'C9C1F2' });
})();

pptx.writeFile({ fileName: OUT }).then(() => console.log('WROTE ' + OUT));
