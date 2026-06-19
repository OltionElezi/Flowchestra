// i18n.js — Flowchestra localization. en + sq (Albanian) for the console
// chrome, plus per-tenant currency/timezone formatters. window.FlowI18n.
(function () {
  const dict = {
    en: {
      'nav.dashboard': 'Mission Control', 'nav.intake': 'New Request', 'nav.copilot': 'Copilot',
      'nav.calendar': 'Calendar', 'nav.inventory': 'Inventory', 'nav.planner': 'Operations',
      'nav.analytics': 'Analytics', 'nav.billing': 'Billing', 'nav.audit': 'Audit Log', 'nav.settings': 'Settings & Team',
      'title.dashboard': 'Mission Control', 'title.intake': 'New Event Request', 'title.copilot': 'Flowchestra Copilot',
      'title.calendar': 'Calendar', 'title.inventory': 'Asset Inventory', 'title.planner': 'Operations Planner',
      'title.analytics': 'Analytics & Reports', 'title.billing': 'Billing & Invoices', 'title.audit': 'Audit Log', 'title.settings': 'Settings & Team',
      'search': 'Search events, assets, spaces…', 'notifications': 'Notifications', 'markAllRead': 'Mark all read',
      'onShift': 'On shift', 'workspaces': 'Your workspaces', 'addVenue': 'Add a venue', 'poweredBy': 'Powered by Flowchestra',
    },
    sq: {
      'nav.dashboard': 'Qendra e Kontrollit', 'nav.intake': 'Kërkesë e Re', 'nav.copilot': 'Kopiloti',
      'nav.calendar': 'Kalendari', 'nav.inventory': 'Inventari', 'nav.planner': 'Operacionet',
      'nav.analytics': 'Analitika', 'nav.billing': 'Faturimi', 'nav.audit': 'Regjistri', 'nav.settings': 'Cilësimet & Ekipi',
      'title.dashboard': 'Qendra e Kontrollit', 'title.intake': 'Kërkesë e Re për Event', 'title.copilot': 'Kopiloti Flowchestra',
      'title.calendar': 'Kalendari', 'title.inventory': 'Inventari i Aseteve', 'title.planner': 'Planifikuesi i Operacioneve',
      'title.analytics': 'Analitika & Raportet', 'title.billing': 'Faturimi & Faturat', 'title.audit': 'Regjistri i Auditimit', 'title.settings': 'Cilësimet & Ekipi',
      'search': 'Kërko evente, asete, hapësira…', 'notifications': 'Njoftimet', 'markAllRead': 'Shëno të gjitha si të lexuara',
      'onShift': 'Në turn', 'workspaces': 'Hapësirat tuaja', 'addVenue': 'Shto një vend', 'poweredBy': 'Mundësuar nga Flowchestra',
    },
  };
  const localeMap = { en: 'en-GB', sq: 'sq-AL' };

  window.FlowI18n = {
    locales: [{ id: 'en', label: 'EN' }, { id: 'sq', label: 'SQ' }],
    t(locale, key) { return (dict[locale] && dict[locale][key]) || dict.en[key] || key; },
    // currency formatter bound to the active tenant
    money(store) {
      const t = (store && store.tenant) || {};
      const cur = t.currency || 'EUR';
      const loc = localeMap[(store && store.locale) || 'en'] || 'en-GB';
      return (n) => new Intl.NumberFormat(loc, { style: 'currency', currency: cur, maximumFractionDigits: 0 }).format(n);
    },
  };
})();
