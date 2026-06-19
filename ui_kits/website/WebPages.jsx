// WebPages.jsx — assembles the marketing pages from shared sections.
const {
  SiteNav, Hero, TrustBar, CtaSection, SiteFooter, PageHeader,
  ProblemSection, ModulesSection, HallsSection, HowSection, MetricsSection, QuoteSection,
  DemoSection, PricingSection, FaqSection, TenancySection, ContactSection,
} = window;

function PageHome() {
  return (
    <div>
      <SiteNav current="index.html" />
      <Hero />
      <TrustBar />
      <ProblemSection />
      <ModulesSection />
      <HallsSection />
      <DemoSection />
      <MetricsSection />
      <QuoteSection />
      <CtaSection />
      <SiteFooter />
    </div>
  );
}
window.PageHome = PageHome;

function PageFeatures() {
  return (
    <div>
      <SiteNav current="features.html" />
      <PageHeader eyebrow="The platform" title="Everything behind a great event, in one system." sub="AI intake, smart matching, live asset tracking and automated operations — composed from the same components your team already trusts." />
      <ModulesSection />
      <HowSection />
      <DemoSection />
      <MetricsSection />
      <CtaSection />
      <SiteFooter />
    </div>
  );
}
window.PageFeatures = PageFeatures;

function PageVenues() {
  return (
    <div>
      <SiteNav current="venues.html" />
      <PageHeader eyebrow="For venues & networks" title="One platform for every venue you run." sub="Each venue is a secure, isolated workspace with its own team, spaces and brand — managed from a single Flowchestra account." />
      <TenancySection />
      <HallsSection />
      <QuoteSection />
      <MetricsSection />
      <CtaSection />
      <SiteFooter />
    </div>
  );
}
window.PageVenues = PageVenues;

function PagePricing() {
  return (
    <div>
      <SiteNav current="pricing.html" />
      <PageHeader eyebrow="Plans" title="Pricing that scales with your programming." sub="Start free with one space. Move to Venue for your whole site. Go Network to run many venues as one." />
      <PricingSection />
      <FaqSection />
      <CtaSection />
      <SiteFooter />
    </div>
  );
}
window.PagePricing = PagePricing;

function PageContact() {
  return (
    <div>
      <SiteNav current="contact.html" />
      <PageHeader eyebrow="Contact" title="Let’s orchestrate your operations." sub="Book a demo or start a free pilot — we’ll tailor it to your venue." />
      <ContactSection />
      <SiteFooter />
    </div>
  );
}
window.PageContact = PageContact;
