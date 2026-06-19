/* @ds-bundle: {"format":3,"namespace":"PyramidBackstageDesignSystem_a16016","components":[{"name":"Avatar","sourcePath":"components/core/Avatar.jsx"},{"name":"Badge","sourcePath":"components/core/Badge.jsx"},{"name":"Button","sourcePath":"components/core/Button.jsx"},{"name":"IconButton","sourcePath":"components/core/IconButton.jsx"},{"name":"AssetRow","sourcePath":"components/data/AssetRow.jsx"},{"name":"HallCard","sourcePath":"components/data/HallCard.jsx"},{"name":"StatCard","sourcePath":"components/data/StatCard.jsx"},{"name":"NotificationItem","sourcePath":"components/feedback/NotificationItem.jsx"},{"name":"ReadinessMeter","sourcePath":"components/feedback/ReadinessMeter.jsx"},{"name":"StatusPill","sourcePath":"components/feedback/StatusPill.jsx"},{"name":"Toast","sourcePath":"components/feedback/Toast.jsx"},{"name":"Input","sourcePath":"components/forms/Input.jsx"},{"name":"Select","sourcePath":"components/forms/Select.jsx"}],"sourceHashes":{"components/core/Avatar.jsx":"89808bf810e8","components/core/Badge.jsx":"33600e200050","components/core/Button.jsx":"18cd2d55d074","components/core/IconButton.jsx":"1d96fbc535e5","components/data/AssetRow.jsx":"8a2233a90c2d","components/data/HallCard.jsx":"0effcf50b9f4","components/data/StatCard.jsx":"fffc8ef5160f","components/feedback/NotificationItem.jsx":"a7fda874646d","components/feedback/ReadinessMeter.jsx":"55896e9bdf91","components/feedback/StatusPill.jsx":"688d7d230141","components/feedback/Toast.jsx":"48f121c55701","components/forms/Input.jsx":"dbad84fd7f93","components/forms/Select.jsx":"55c0ab512e9e","ui_kits/admin/AdminApp.jsx":"b4c84d96c98c","ui_kits/backstage/AnalyticsScreen.jsx":"a54216b2aa51","ui_kits/backstage/AppShell.jsx":"a579dde62cc6","ui_kits/backstage/AuditLogScreen.jsx":"02ffea604724","ui_kits/backstage/BillingScreen.jsx":"e18fbd7be9f0","ui_kits/backstage/CalendarScreen.jsx":"7ffe45d230fc","ui_kits/backstage/CopilotScreen.jsx":"f91a9d86f067","ui_kits/backstage/DashboardScreen.jsx":"f4824d14655a","ui_kits/backstage/Icon.jsx":"139006cf8986","ui_kits/backstage/IntakeScreen.jsx":"8f322e892e1e","ui_kits/backstage/InventoryScreen.jsx":"24a8bf3f73a8","ui_kits/backstage/PlannerScreen.jsx":"6b9d34eef959","ui_kits/backstage/SettingsScreen.jsx":"d5dbb0bfcbc4","ui_kits/backstage/i18n.js":"66c1b103a5d1","ui_kits/mobile/MobileApp.jsx":"e4c6ad48c16e","ui_kits/mobile/ios-frame.jsx":"be3343be4b51","ui_kits/website/BookWidget.jsx":"df2cff240776","ui_kits/website/SignupFlow.jsx":"9f175227f9cd","ui_kits/website/WebChrome.jsx":"abf3a9970489","ui_kits/website/WebExtras.jsx":"d1fb889a6e65","ui_kits/website/WebPages.jsx":"30bc21babc68","ui_kits/website/WebSections.jsx":"2785ee43e9b4"},"inlinedExternals":[],"unexposedExports":[]} */

(() => {

const __ds_ns = (window.PyramidBackstageDesignSystem_a16016 = window.PyramidBackstageDesignSystem_a16016 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/core/Avatar.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Avatar — team member initials chip. Color derives deterministically
 * from the name so the same person is always the same hall color.
 */
function Avatar({
  name = '',
  size = 32,
  style = {},
  ...rest
}) {
  const palette = ['var(--hall-blue)', 'var(--hall-green)', 'var(--hall-orange)', 'var(--hall-yellow)'];
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';
  let h = 0;
  for (let i = 0; i < name.length; i++) h = h * 31 + name.charCodeAt(i) >>> 0;
  const bg = palette[h % palette.length];
  return /*#__PURE__*/React.createElement("span", _extends({
    title: name,
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      width: size,
      height: size,
      borderRadius: 'var(--radius-pill)',
      background: bg,
      color: '#fff',
      fontFamily: 'var(--font-sans)',
      fontWeight: 600,
      fontSize: Math.round(size * 0.4),
      lineHeight: 1,
      letterSpacing: '0.01em',
      flex: 'none',
      ...style
    }
  }, rest), initials);
}
Object.assign(__ds_scope, { Avatar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Avatar.jsx", error: String((e && e.message) || e) }); }

// components/core/Badge.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Badge — small count / label chip. For neutral tags, counts, and
 * lightweight categorization. For operational state use StatusPill.
 */
function Badge({
  children,
  tone = 'neutral',
  solid = false,
  style = {},
  ...rest
}) {
  const tones = {
    neutral: {
      soft: 'var(--concrete-100)',
      ink: 'var(--concrete-700)',
      strong: 'var(--concrete-700)'
    },
    blue: {
      soft: 'var(--hall-blue-soft)',
      ink: 'var(--hall-blue-ink)',
      strong: 'var(--hall-blue)'
    },
    green: {
      soft: 'var(--hall-green-soft)',
      ink: 'var(--hall-green-ink)',
      strong: 'var(--hall-green)'
    },
    orange: {
      soft: 'var(--hall-orange-soft)',
      ink: 'var(--hall-orange-ink)',
      strong: 'var(--hall-orange)'
    },
    yellow: {
      soft: 'var(--hall-yellow-soft)',
      ink: 'var(--hall-yellow-ink)',
      strong: 'var(--hall-yellow)'
    }
  };
  const t = tones[tone] || tones.neutral;
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 5,
      height: 20,
      padding: '0 8px',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-2xs)',
      fontWeight: 600,
      lineHeight: 1,
      borderRadius: 'var(--radius-xs)',
      background: solid ? t.strong : t.soft,
      color: solid ? '#fff' : t.ink,
      ...style
    }
  }, rest), children);
}
Object.assign(__ds_scope, { Badge });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Badge.jsx", error: String((e && e.message) || e) }); }

// components/core/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Button — primary action control for Pyramid Backstage.
 * Variants map to the operational hierarchy: solid ink for primary,
 * hall-blue accent for the key call-to-action, outline/ghost for secondary.
 */
function Button({
  children,
  variant = 'primary',
  size = 'md',
  iconLeft = null,
  iconRight = null,
  disabled = false,
  full = false,
  style = {},
  ...rest
}) {
  const sizes = {
    sm: {
      padding: '0 12px',
      height: 32,
      fontSize: 'var(--text-sm)',
      gap: 6
    },
    md: {
      padding: '0 16px',
      height: 38,
      fontSize: 'var(--text-md)',
      gap: 8
    },
    lg: {
      padding: '0 22px',
      height: 46,
      fontSize: 'var(--text-lg)',
      gap: 10
    }
  };
  const variants = {
    primary: {
      background: 'var(--concrete-900)',
      color: '#fff',
      border: '1px solid var(--concrete-900)'
    },
    accent: {
      background: 'var(--hall-blue)',
      color: '#fff',
      border: '1px solid var(--hall-blue)'
    },
    secondary: {
      background: 'var(--surface-card)',
      color: 'var(--text-strong)',
      border: '1px solid var(--border-default)'
    },
    ghost: {
      background: 'transparent',
      color: 'var(--text-body)',
      border: '1px solid transparent'
    },
    danger: {
      background: 'var(--status-conflict)',
      color: '#fff',
      border: '1px solid var(--status-conflict)'
    }
  };
  const s = sizes[size] || sizes.md;
  const v = variants[variant] || variants.primary;
  return /*#__PURE__*/React.createElement("button", _extends({
    disabled: disabled,
    style: {
      display: full ? 'flex' : 'inline-flex',
      width: full ? '100%' : 'auto',
      alignItems: 'center',
      justifyContent: 'center',
      gap: s.gap,
      height: s.height,
      padding: s.padding,
      fontFamily: 'var(--font-sans)',
      fontWeight: 600,
      fontSize: s.fontSize,
      lineHeight: 1,
      letterSpacing: '0.005em',
      borderRadius: 'var(--radius-sm)',
      cursor: disabled ? 'not-allowed' : 'pointer',
      opacity: disabled ? 0.45 : 1,
      transition: 'filter var(--dur-fast) var(--ease-standard), transform var(--dur-fast) var(--ease-standard)',
      ...v,
      ...style
    },
    onMouseDown: e => {
      if (!disabled) e.currentTarget.style.transform = 'translateY(1px)';
    },
    onMouseUp: e => {
      e.currentTarget.style.transform = 'translateY(0)';
    },
    onMouseEnter: e => {
      if (!disabled) e.currentTarget.style.filter = 'brightness(0.94)';
    },
    onMouseLeave: e => {
      e.currentTarget.style.filter = 'none';
      e.currentTarget.style.transform = 'translateY(0)';
    }
  }, rest), iconLeft, children, iconRight);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/core/IconButton.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * IconButton — square icon-only control for toolbars, headers and
 * mobile actions. Pass an icon node as children.
 */
function IconButton({
  children,
  variant = 'secondary',
  size = 38,
  label,
  style = {},
  ...rest
}) {
  const variants = {
    primary: {
      background: 'var(--concrete-900)',
      color: '#fff',
      border: '1px solid var(--concrete-900)'
    },
    accent: {
      background: 'var(--hall-blue)',
      color: '#fff',
      border: '1px solid var(--hall-blue)'
    },
    secondary: {
      background: 'var(--surface-card)',
      color: 'var(--text-body)',
      border: '1px solid var(--border-subtle)'
    },
    ghost: {
      background: 'transparent',
      color: 'var(--text-body)',
      border: '1px solid transparent'
    }
  };
  const v = variants[variant] || variants.secondary;
  return /*#__PURE__*/React.createElement("button", _extends({
    "aria-label": label,
    title: label,
    style: {
      width: size,
      height: size,
      display: 'grid',
      placeItems: 'center',
      borderRadius: 'var(--radius-sm)',
      cursor: 'pointer',
      flex: 'none',
      transition: 'filter var(--dur-fast) var(--ease-standard), transform var(--dur-fast)',
      ...v,
      ...style
    },
    onMouseEnter: e => {
      e.currentTarget.style.filter = variant === 'secondary' || variant === 'ghost' ? 'none' : 'brightness(0.94)';
      if (variant === 'secondary' || variant === 'ghost') e.currentTarget.style.background = 'var(--surface-sunken)';
    },
    onMouseLeave: e => {
      e.currentTarget.style.filter = 'none';
      e.currentTarget.style.background = v.background;
    },
    onMouseDown: e => {
      e.currentTarget.style.transform = 'translateY(1px)';
    },
    onMouseUp: e => {
      e.currentTarget.style.transform = 'translateY(0)';
    }
  }, rest), children);
}
Object.assign(__ds_scope, { IconButton });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/IconButton.jsx", error: String((e && e.message) || e) }); }

// components/data/StatCard.jsx
try { (() => {
/**
 * StatCard — a single KPI tile for the operations dashboard
 * (e.g. "Available chairs · 70", "Open requests · 8"). Optional
 * delta and accent stripe.
 */
function StatCard({
  label,
  value,
  unit = '',
  delta = null,
  accent = 'var(--concrete-300)',
  icon = null,
  style = {}
}) {
  const up = delta && delta.startsWith('+');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      padding: '16px 18px',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-xs)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      left: 0,
      top: 0,
      bottom: 0,
      width: 4,
      background: accent
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-2xs)',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--text-muted)'
    }
  }, label), icon && /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-faint)',
      display: 'inline-flex'
    }
  }, icon)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 6,
      marginTop: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-3xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      lineHeight: 1,
      letterSpacing: 'var(--tracking-tight)'
    }
  }, value), unit && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-md)',
      color: 'var(--text-muted)',
      fontWeight: 500
    }
  }, unit)), delta && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 8,
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      fontWeight: 500,
      color: up ? 'var(--hall-green-ink)' : 'var(--status-conflict)'
    }
  }, delta));
}
Object.assign(__ds_scope, { StatCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/StatCard.jsx", error: String((e && e.message) || e) }); }

// components/feedback/NotificationItem.jsx
try { (() => {
/**
 * NotificationItem — one row in the notification center / dropdown.
 * The left rail color encodes the event class (status token); an unread
 * dot and timestamp sit on the right. Pass an icon node.
 */
const KIND = {
  conflict: {
    color: 'var(--status-conflict)',
    soft: 'var(--status-conflict-soft)'
  },
  reserved: {
    color: 'var(--status-reserved)',
    soft: 'var(--status-reserved-soft)'
  },
  pending: {
    color: 'var(--status-pending)',
    soft: 'var(--status-pending-soft)'
  },
  setup: {
    color: 'var(--status-setup)',
    soft: 'var(--status-setup-soft)'
  },
  available: {
    color: 'var(--status-available)',
    soft: 'var(--status-available-soft)'
  }
};
function NotificationItem({
  kind = 'reserved',
  icon = null,
  title,
  body,
  time,
  unread = false,
  onClick,
  style = {}
}) {
  const k = KIND[kind] || KIND.reserved;
  return /*#__PURE__*/React.createElement("div", {
    onClick: onClick,
    style: {
      display: 'flex',
      gap: 12,
      padding: '13px 16px',
      cursor: onClick ? 'pointer' : 'default',
      background: unread ? 'var(--surface-sunken)' : 'var(--surface-card)',
      borderBottom: '1px solid var(--border-subtle)',
      position: 'relative',
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 32,
      height: 32,
      borderRadius: 'var(--radius-sm)',
      flex: 'none',
      background: k.soft,
      color: k.color,
      display: 'grid',
      placeItems: 'center'
    }
  }, icon), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, title), body && /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)',
      marginTop: 2,
      lineHeight: 1.4
    }
  }, body)), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-end',
      gap: 6,
      flex: 'none'
    }
  }, time && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-faint)',
      whiteSpace: 'nowrap'
    }
  }, time), unread && /*#__PURE__*/React.createElement("span", {
    style: {
      width: 8,
      height: 8,
      borderRadius: 999,
      background: k.color
    }
  })));
}
Object.assign(__ds_scope, { NotificationItem });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/NotificationItem.jsx", error: String((e && e.message) || e) }); }

// components/feedback/ReadinessMeter.jsx
try { (() => {
/**
 * ReadinessMeter — circular gauge for an event's readiness score
 * (e.g. "95% ready"). Color shifts green/yellow/red by threshold.
 */
function ReadinessMeter({
  value = 0,
  size = 96,
  label = 'Ready',
  style = {}
}) {
  const pct = Math.max(0, Math.min(100, value));
  const stroke = 8;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color = pct >= 80 ? 'var(--status-available)' : pct >= 50 ? 'var(--status-pending)' : 'var(--status-conflict)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 6,
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      width: size,
      height: size
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: size,
    height: size,
    style: {
      transform: 'rotate(-90deg)'
    }
  }, /*#__PURE__*/React.createElement("circle", {
    cx: size / 2,
    cy: size / 2,
    r: r,
    fill: "none",
    stroke: "var(--concrete-200)",
    strokeWidth: stroke
  }), /*#__PURE__*/React.createElement("circle", {
    cx: size / 2,
    cy: size / 2,
    r: r,
    fill: "none",
    stroke: color,
    strokeWidth: stroke,
    strokeLinecap: "round",
    strokeDasharray: c,
    strokeDashoffset: c * (1 - pct / 100),
    style: {
      transition: 'stroke-dashoffset var(--dur-slow) var(--ease-out)'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: 'var(--font-display)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: size * 0.28,
      fontWeight: 700,
      color: 'var(--text-strong)',
      lineHeight: 1
    }
  }, pct, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: size * 0.14
    }
  }, "%")))), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-xs)',
      fontWeight: 600,
      color: 'var(--text-muted)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)'
    }
  }, label));
}
Object.assign(__ds_scope, { ReadinessMeter });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/ReadinessMeter.jsx", error: String((e && e.message) || e) }); }

// components/feedback/StatusPill.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * StatusPill — the operational state indicator used across venues,
 * assets and tasks. This is the core of the "mission control" visual
 * language: a colored dot + label, soft-tinted.
 */
function StatusPill({
  status = 'available',
  label = null,
  size = 'md',
  style = {},
  ...rest
}) {
  const map = {
    available: {
      soft: 'var(--status-available-soft)',
      ink: 'var(--hall-green-ink)',
      dot: 'var(--status-available)',
      text: 'Available'
    },
    reserved: {
      soft: 'var(--status-reserved-soft)',
      ink: 'var(--hall-blue-ink)',
      dot: 'var(--status-reserved)',
      text: 'Reserved'
    },
    pending: {
      soft: 'var(--status-pending-soft)',
      ink: 'var(--hall-yellow-ink)',
      dot: 'var(--status-pending)',
      text: 'Pending'
    },
    setup: {
      soft: 'var(--status-setup-soft)',
      ink: 'var(--hall-orange-ink)',
      dot: 'var(--status-setup)',
      text: 'In Setup'
    },
    conflict: {
      soft: 'var(--status-conflict-soft)',
      ink: '#9c241a',
      dot: 'var(--status-conflict)',
      text: 'Conflict'
    }
  };
  const s = map[status] || map.available;
  const dims = size === 'sm' ? {
    h: 20,
    pad: '0 8px',
    fs: 'var(--text-2xs)',
    dot: 6
  } : {
    h: 26,
    pad: '0 11px',
    fs: 'var(--text-xs)',
    dot: 8
  };
  return /*#__PURE__*/React.createElement("span", _extends({
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 7,
      height: dims.h,
      padding: dims.pad,
      borderRadius: 'var(--radius-pill)',
      background: s.soft,
      color: s.ink,
      fontFamily: 'var(--font-sans)',
      fontSize: dims.fs,
      fontWeight: 600,
      lineHeight: 1,
      whiteSpace: 'nowrap',
      ...style
    }
  }, rest), /*#__PURE__*/React.createElement("span", {
    style: {
      width: dims.dot,
      height: dims.dot,
      borderRadius: 999,
      background: s.dot,
      flex: 'none'
    }
  }), label || s.text);
}
Object.assign(__ds_scope, { StatusPill });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/StatusPill.jsx", error: String((e && e.message) || e) }); }

// components/data/AssetRow.jsx
try { (() => {
/**
 * AssetRow — one tracked inventory item in a list (chair, mic, projector).
 * Shows asset ID (mono), name, current location, status, and quantity.
 */
function AssetRow({
  id,
  name,
  location,
  status = 'available',
  qty = null,
  selected = false,
  onClick,
  style = {}
}) {
  return /*#__PURE__*/React.createElement("div", {
    onClick: onClick,
    style: {
      display: 'grid',
      gridTemplateColumns: '108px 1fr 150px 116px 56px',
      alignItems: 'center',
      gap: 12,
      padding: '11px 16px',
      background: selected ? 'var(--hall-blue-soft)' : 'var(--surface-card)',
      borderBottom: '1px solid var(--border-subtle)',
      cursor: onClick ? 'pointer' : 'default',
      fontFamily: 'var(--font-sans)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      color: 'var(--text-muted)',
      letterSpacing: '0.01em'
    }
  }, id), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-strong)',
      fontWeight: 500
    }
  }, name), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)',
      display: 'inline-flex',
      alignItems: 'center',
      gap: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 5,
      height: 5,
      borderRadius: 999,
      background: 'var(--concrete-400)'
    }
  }), location), /*#__PURE__*/React.createElement(__ds_scope.StatusPill, {
    status: status,
    size: "sm"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      color: 'var(--text-strong)',
      textAlign: 'right'
    }
  }, qty != null ? `×${qty}` : ''));
}
Object.assign(__ds_scope, { AssetRow });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/AssetRow.jsx", error: String((e && e.message) || e) }); }

// components/data/HallCard.jsx
try { (() => {
/**
 * HallCard — venue tile for one of the Pyramid's four halls. Shows the
 * hall's color identity, capacity, current status and a match score.
 */
const HALL_COLORS = {
  Blue: {
    strong: 'var(--hall-blue)',
    soft: 'var(--hall-blue-soft)',
    ink: 'var(--hall-blue-ink)'
  },
  Orange: {
    strong: 'var(--hall-orange)',
    soft: 'var(--hall-orange-soft)',
    ink: 'var(--hall-orange-ink)'
  },
  Green: {
    strong: 'var(--hall-green)',
    soft: 'var(--hall-green-soft)',
    ink: 'var(--hall-green-ink)'
  },
  Yellow: {
    strong: 'var(--hall-yellow)',
    soft: 'var(--hall-yellow-soft)',
    ink: 'var(--hall-yellow-ink)'
  }
};
function HallCard({
  hall = 'Blue',
  capacity,
  status = 'available',
  match = null,
  selected = false,
  onClick,
  style = {}
}) {
  const c = HALL_COLORS[hall] || HALL_COLORS.Blue;
  return /*#__PURE__*/React.createElement("button", {
    onClick: onClick,
    style: {
      textAlign: 'left',
      cursor: onClick ? 'pointer' : 'default',
      width: '100%',
      background: 'var(--surface-card)',
      border: `1px solid ${selected ? c.strong : 'var(--border-subtle)'}`,
      boxShadow: selected ? `0 0 0 1px ${c.strong}, var(--shadow-md)` : 'var(--shadow-xs)',
      borderRadius: 'var(--radius-md)',
      padding: 0,
      overflow: 'hidden',
      transition: 'box-shadow var(--dur-base) var(--ease-standard), border-color var(--dur-base) var(--ease-standard)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: 8,
      background: c.strong
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '14px 16px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-lg)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, hall, " Hall"), capacity != null && /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      color: 'var(--text-muted)',
      marginTop: 3
    }
  }, "cap. ", capacity)), /*#__PURE__*/React.createElement(__ds_scope.StatusPill, {
    status: status,
    size: "sm"
  })), match != null && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-xs)',
      marginBottom: 5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-muted)',
      fontWeight: 600
    }
  }, "Match"), /*#__PURE__*/React.createElement("span", {
    style: {
      color: c.ink,
      fontWeight: 700,
      fontFamily: 'var(--font-mono)'
    }
  }, match, "%")), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 6,
      borderRadius: 999,
      background: 'var(--concrete-100)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      width: `${match}%`,
      background: c.strong,
      borderRadius: 999
    }
  })))));
}
Object.assign(__ds_scope, { HallCard });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/data/HallCard.jsx", error: String((e && e.message) || e) }); }

// components/feedback/Toast.jsx
try { (() => {
/**
 * Toast — transient confirmation / alert card. Accent rail + icon by tone.
 * Render a stack of these fixed to a corner of the viewport.
 */
const TONES = {
  success: {
    color: 'var(--status-available)'
  },
  info: {
    color: 'var(--status-reserved)'
  },
  warning: {
    color: 'var(--status-pending)'
  },
  conflict: {
    color: 'var(--status-conflict)'
  }
};
function Toast({
  tone = 'info',
  icon = null,
  title,
  body,
  onClose,
  style = {}
}) {
  const t = TONES[tone] || TONES.info;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12,
      alignItems: 'flex-start',
      width: 340,
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderLeft: `3px solid ${t.color}`,
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-lg)',
      padding: '14px 14px 14px 16px',
      ...style
    }
  }, icon && /*#__PURE__*/React.createElement("span", {
    style: {
      color: t.color,
      marginTop: 1,
      flex: 'none'
    }
  }, icon), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, title), body && /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)',
      marginTop: 3,
      lineHeight: 1.4
    }
  }, body)), onClose && /*#__PURE__*/React.createElement("button", {
    onClick: onClose,
    "aria-label": "Dismiss",
    style: {
      border: 'none',
      background: 'transparent',
      cursor: 'pointer',
      color: 'var(--text-faint)',
      fontSize: 18,
      lineHeight: 1,
      padding: 0,
      flex: 'none'
    }
  }, "\xD7"));
}
Object.assign(__ds_scope, { Toast });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/feedback/Toast.jsx", error: String((e && e.message) || e) }); }

// components/forms/Input.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Input — labelled text field for the operational forms (request intake,
 * filters, search). Includes optional label, hint, and error state.
 */
function Input({
  label,
  hint,
  error = false,
  iconLeft = null,
  style = {},
  id,
  ...rest
}) {
  const fieldId = id || (label ? `in-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);
  const borderColor = error ? 'var(--status-conflict)' : 'var(--border-default)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      ...style
    }
  }, label && /*#__PURE__*/React.createElement("label", {
    htmlFor: fieldId,
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-xs)',
      fontWeight: 600,
      color: 'var(--text-body)',
      letterSpacing: '0.01em'
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center'
    }
  }, iconLeft && /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      left: 11,
      display: 'inline-flex',
      color: 'var(--text-faint)'
    }
  }, iconLeft), /*#__PURE__*/React.createElement("input", _extends({
    id: fieldId,
    style: {
      width: '100%',
      height: 38,
      padding: iconLeft ? '0 12px 0 34px' : '0 12px',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-md)',
      color: 'var(--text-strong)',
      background: 'var(--surface-card)',
      border: `1px solid ${borderColor}`,
      borderRadius: 'var(--radius-sm)',
      outline: 'none',
      boxSizing: 'border-box',
      transition: 'border-color var(--dur-fast) var(--ease-standard), box-shadow var(--dur-fast) var(--ease-standard)'
    },
    onFocus: e => {
      e.target.style.borderColor = error ? 'var(--status-conflict)' : 'var(--hall-blue)';
      e.target.style.boxShadow = 'var(--focus-ring)';
    },
    onBlur: e => {
      e.target.style.borderColor = borderColor;
      e.target.style.boxShadow = 'none';
    }
  }, rest))), hint && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-xs)',
      color: error ? 'var(--status-conflict)' : 'var(--text-muted)'
    }
  }, hint));
}
Object.assign(__ds_scope, { Input });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Input.jsx", error: String((e && e.message) || e) }); }

// components/forms/Select.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
/**
 * Select — labelled native dropdown styled to match Input.
 */
function Select({
  label,
  hint,
  options = [],
  error = false,
  style = {},
  id,
  ...rest
}) {
  const fieldId = id || (label ? `sel-${label.replace(/\s+/g, '-').toLowerCase()}` : undefined);
  const borderColor = error ? 'var(--status-conflict)' : 'var(--border-default)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 6,
      ...style
    }
  }, label && /*#__PURE__*/React.createElement("label", {
    htmlFor: fieldId,
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-xs)',
      fontWeight: 600,
      color: 'var(--text-body)',
      letterSpacing: '0.01em'
    }
  }, label), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("select", _extends({
    id: fieldId,
    style: {
      width: '100%',
      height: 38,
      padding: '0 34px 0 12px',
      appearance: 'none',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-md)',
      color: 'var(--text-strong)',
      background: 'var(--surface-card)',
      border: `1px solid ${borderColor}`,
      borderRadius: 'var(--radius-sm)',
      outline: 'none',
      boxSizing: 'border-box',
      cursor: 'pointer',
      transition: 'border-color var(--dur-fast) var(--ease-standard), box-shadow var(--dur-fast) var(--ease-standard)'
    },
    onFocus: e => {
      e.target.style.borderColor = 'var(--hall-blue)';
      e.target.style.boxShadow = 'var(--focus-ring)';
    },
    onBlur: e => {
      e.target.style.borderColor = borderColor;
      e.target.style.boxShadow = 'none';
    }
  }, rest), options.map(o => {
    const value = typeof o === 'string' ? o : o.value;
    const text = typeof o === 'string' ? o : o.label;
    return /*#__PURE__*/React.createElement("option", {
      key: value,
      value: value
    }, text);
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      right: 12,
      top: '50%',
      transform: 'translateY(-50%)',
      pointerEvents: 'none',
      color: 'var(--text-faint)',
      fontSize: 12
    }
  }, "\u25BE")), hint && /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-xs)',
      color: error ? 'var(--status-conflict)' : 'var(--text-muted)'
    }
  }, hint));
}
Object.assign(__ds_scope, { Select });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/forms/Select.jsx", error: String((e && e.message) || e) }); }

// ui_kits/admin/AdminApp.jsx
try { (() => {
// AdminApp.jsx — Flowchestra platform back-office (operator/superadmin).
// Monitor every tenant + manually provision enterprise clients.
function AdminApp() {
  const {
    useState
  } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    Button,
    Badge,
    StatCard,
    StatusPill,
    Avatar,
    Input,
    Select,
    Toast
  } = DS;
  const INITIAL = [{
    name: 'Pyramid of Tirana',
    initial: 'P',
    plan: 'Venue',
    mrr: 390,
    health: 'available',
    region: 'Tirana, AL',
    spaces: 4,
    staff: 11,
    active: '2m ago'
  }, {
    name: 'National Theatre',
    initial: 'N',
    plan: 'Network',
    mrr: 1200,
    health: 'available',
    region: 'Tirana, AL',
    spaces: 3,
    staff: 28,
    active: '18m ago'
  }, {
    name: 'Opera House',
    initial: 'O',
    plan: 'Network',
    mrr: 1200,
    health: 'pending',
    region: 'London, UK',
    spaces: 3,
    staff: 41,
    active: '1h ago'
  }, {
    name: 'Tirana Expo Center',
    initial: 'T',
    plan: 'Venue',
    mrr: 390,
    health: 'available',
    region: 'Tirana, AL',
    spaces: 6,
    staff: 19,
    active: '3m ago'
  }, {
    name: 'Amphitheatre Co.',
    initial: 'A',
    plan: 'Single Space',
    mrr: 0,
    health: 'setup',
    region: 'Rome, IT',
    spaces: 1,
    staff: 3,
    active: '2d ago'
  }, {
    name: 'Casa Studio',
    initial: 'C',
    plan: 'Single Space',
    mrr: 0,
    health: 'setup',
    region: 'Durrës, AL',
    spaces: 1,
    staff: 2,
    active: '5d ago'
  }];
  const [tenants, setTenants] = useState(INITIAL);
  const [filter, setFilter] = useState('All');
  const [modal, setModal] = useState(false);
  const [toasts, setToasts] = useState([]);
  const notify = (title, body, tone = 'success') => {
    const id = Date.now();
    setToasts(t => [...t, {
      id,
      title,
      body,
      tone
    }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3400);
  };
  const planTone = {
    'Single Space': 'neutral',
    'Venue': 'blue',
    'Network': 'orange'
  };
  const FILTERS = ['All', 'Network', 'Venue', 'Single Space'];
  const shown = filter === 'All' ? tenants : tenants.filter(t => t.plan === filter);
  const mrr = tenants.reduce((s, t) => s + t.mrr, 0);

  // create-client form
  const [form, setForm] = useState({
    name: '',
    plan: 'Venue',
    email: '',
    region: 'Albania',
    spaces: '4'
  });
  const setF = (k, v) => setForm(f => ({
    ...f,
    [k]: v
  }));
  const create = e => {
    e.preventDefault();
    const mrrMap = {
      'Single Space': 0,
      'Venue': 390,
      'Network': 1200
    };
    setTenants(t => [{
      name: form.name || 'New client',
      initial: (form.name || 'N')[0].toUpperCase(),
      plan: form.plan,
      mrr: mrrMap[form.plan],
      health: 'setup',
      region: form.region,
      spaces: Number(form.spaces) || 1,
      staff: 0,
      active: 'just now'
    }, ...t]);
    setModal(false);
    setForm({
      name: '',
      plan: 'Venue',
      email: '',
      region: 'Albania',
      spaces: '4'
    });
    notify('Client provisioned', `${form.name || 'New client'} workspace is being set up.`);
  };
  const card = {
    background: 'var(--surface-card)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--shadow-xs)'
  };
  const head = {
    fontSize: 'var(--text-2xs)',
    textTransform: 'uppercase',
    letterSpacing: 'var(--tracking-label)',
    color: 'var(--text-muted)',
    fontWeight: 600
  };
  const services = [['API', '42ms'], ['Database', '8ms'], ['Realtime', 'connected'], ['AI service', '310ms']];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100vh',
      background: 'var(--surface-canvas)',
      fontFamily: 'var(--font-sans)'
    }
  }, /*#__PURE__*/React.createElement("header", {
    style: {
      height: 60,
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '0 28px',
      background: 'var(--concrete-900)',
      position: 'sticky',
      top: 0,
      zIndex: 20
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/flowchestra-mark.svg",
    width: "26",
    height: "26",
    alt: "",
    style: {
      filter: 'brightness(2.4)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 'var(--text-md)',
      color: '#fff'
    }
  }, "Flowchestra"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--brand-400)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      fontWeight: 600
    }
  }, "Platform Admin")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginLeft: 'auto',
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 7,
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--concrete-300)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 7,
      height: 7,
      borderRadius: 999,
      background: 'var(--status-available)'
    }
  }), " All systems operational"), /*#__PURE__*/React.createElement(Avatar, {
    name: "Ops Admin",
    size: 32
  }))), /*#__PURE__*/React.createElement("main", {
    style: {
      maxWidth: 1200,
      margin: '0 auto',
      padding: '28px',
      display: 'flex',
      flexDirection: 'column',
      gap: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: 0,
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-2xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      letterSpacing: 'var(--tracking-tight)'
    }
  }, "Tenant monitoring"), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "md",
    style: {
      marginLeft: 'auto',
      background: 'var(--brand-600)',
      borderColor: 'var(--brand-600)'
    },
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "plus",
      size: 16
    }),
    onClick: () => setModal(true)
  }, "New enterprise client")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4,1fr)',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(StatCard, {
    label: "Active tenants",
    value: tenants.length,
    delta: "+2 this month",
    accent: "var(--brand-600)",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "layers",
      size: 18
    })
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Monthly recurring",
    value: `€${mrr.toLocaleString()}`,
    delta: "+12%",
    accent: "var(--hall-green)",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "trending-up",
      size: 18
    })
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Events today",
    value: 14,
    accent: "var(--hall-blue)",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "calendar",
      size: 18
    })
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Uptime (30d)",
    value: "99.98%",
    accent: "var(--hall-orange)",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "shield",
      size: 18
    })
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 280px',
      gap: 22,
      alignItems: 'start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      padding: '14px 18px',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-lg)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, "Tenants"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      marginLeft: 'auto'
    }
  }, FILTERS.map(f => /*#__PURE__*/React.createElement("button", {
    key: f,
    onClick: () => setFilter(f),
    style: {
      padding: '5px 11px',
      borderRadius: 'var(--radius-pill)',
      cursor: 'pointer',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-xs)',
      fontWeight: 600,
      border: '1px solid ' + (filter === f ? 'var(--concrete-900)' : 'var(--border-default)'),
      background: filter === f ? 'var(--concrete-900)' : 'var(--surface-card)',
      color: filter === f ? '#fff' : 'var(--text-body)'
    }
  }, f)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1.5fr 1fr 90px 110px 90px',
      gap: 12,
      padding: '10px 18px',
      background: 'var(--surface-sunken)',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, ['Tenant', 'Plan', 'MRR', 'Health', 'Active'].map((h, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      ...head,
      textAlign: i === 2 ? 'right' : 'left'
    }
  }, h))), shown.map((tn, i) => /*#__PURE__*/React.createElement("div", {
    key: tn.name + i,
    style: {
      display: 'grid',
      gridTemplateColumns: '1.5fr 1fr 90px 110px 90px',
      gap: 12,
      alignItems: 'center',
      padding: '12px 18px',
      borderTop: i ? '1px solid var(--border-subtle)' : 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 11,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 30,
      height: 30,
      borderRadius: 'var(--radius-sm)',
      background: 'var(--brand-600)',
      color: '#fff',
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 13,
      flex: 'none'
    }
  }, tn.initial), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      color: 'var(--text-strong)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, tn.name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)'
    }
  }, tn.region, " \xB7 ", tn.spaces, " space(s) \xB7 ", tn.staff, " staff"))), /*#__PURE__*/React.createElement(Badge, {
    tone: planTone[tn.plan]
  }, tn.plan), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-strong)',
      textAlign: 'right'
    }
  }, tn.mrr ? `€${tn.mrr}` : '—'), /*#__PURE__*/React.createElement(StatusPill, {
    status: tn.health,
    size: "sm",
    label: tn.health === 'available' ? 'Healthy' : tn.health === 'pending' ? 'High usage' : 'Trial'
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-faint)'
    }
  }, tn.active)))), /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: head
  }, "System health"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12,
      marginTop: 14
    }
  }, services.map(([s, v]) => /*#__PURE__*/React.createElement("div", {
    key: s,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 8,
      height: 8,
      borderRadius: 999,
      background: 'var(--status-available)',
      flex: 'none'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontSize: 'var(--text-sm)',
      color: 'var(--text-strong)',
      fontWeight: 500
    }
  }, s), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)'
    }
  }, v)))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 18,
      paddingTop: 14,
      borderTop: '1px solid var(--border-subtle)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)',
      lineHeight: 1.5
    }
  }, "Every tenant is isolated by row-level security. Provisioning a client creates a dedicated, secure workspace.")))), modal && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 100,
      background: 'var(--surface-overlay)',
      display: 'grid',
      placeItems: 'center',
      padding: 20
    },
    onClick: () => setModal(false)
  }, /*#__PURE__*/React.createElement("div", {
    onClick: e => e.stopPropagation(),
    style: {
      width: 520,
      maxWidth: '100%',
      background: 'var(--surface-card)',
      borderRadius: 'var(--radius-lg)',
      boxShadow: 'var(--shadow-popover)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '18px 22px',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 34,
      height: 34,
      borderRadius: 'var(--radius-sm)',
      background: 'var(--brand-soft)',
      color: 'var(--brand-600)',
      display: 'grid',
      placeItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 18
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-lg)',
      fontWeight: 700,
      color: 'var(--text-strong)'
    }
  }, "Provision enterprise client"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-xs)',
      color: 'var(--text-muted)'
    }
  }, "Creates a dedicated, isolated workspace")), /*#__PURE__*/React.createElement("button", {
    onClick: () => setModal(false),
    "aria-label": "Close",
    style: {
      border: 'none',
      background: 'transparent',
      cursor: 'pointer',
      color: 'var(--text-faint)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 20
  }))), /*#__PURE__*/React.createElement("form", {
    onSubmit: create,
    style: {
      padding: 22,
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Organisation name",
    placeholder: "e.g. National Theatre",
    value: form.name,
    onChange: e => setF('name', e.target.value),
    required: true
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Select, {
    label: "Plan",
    options: ['Single Space', 'Venue', 'Network'],
    value: form.plan,
    onChange: e => setF('plan', e.target.value)
  }), /*#__PURE__*/React.createElement(Select, {
    label: "Region",
    options: ['Albania', 'Kosovo', 'Italy', 'United Kingdom', 'Other'],
    value: form.region,
    onChange: e => setF('region', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Primary contact email",
    type: "email",
    placeholder: "admin@venue.com",
    value: form.email,
    onChange: e => setF('email', e.target.value),
    required: true
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Initial spaces",
    value: form.spaces,
    onChange: e => setF('spaces', e.target.value)
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      justifyContent: 'flex-end',
      marginTop: 4
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    type: "button",
    onClick: () => setModal(false)
  }, "Cancel"), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    type: "submit",
    style: {
      background: 'var(--brand-600)',
      borderColor: 'var(--brand-600)'
    },
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 16
    })
  }, "Create workspace"))))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'fixed',
      bottom: 24,
      right: 24,
      zIndex: 200,
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, toasts.map(tt => /*#__PURE__*/React.createElement(Toast, {
    key: tt.id,
    tone: tt.tone,
    title: tt.title,
    body: tt.body,
    onClose: () => setToasts(s => s.filter(x => x.id !== tt.id)),
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "check",
      size: 18
    })
  }))));
}
window.AdminApp = AdminApp;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/admin/AdminApp.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/AnalyticsScreen.jsx
try { (() => {
// AnalyticsScreen.jsx — utilization, revenue & asset reporting.
function AnalyticsScreen({
  store
}) {
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    StatCard
  } = DS;
  const util = [{
    hall: 'Blue',
    pct: 82,
    color: 'var(--hall-blue)'
  }, {
    hall: 'Orange',
    pct: 64,
    color: 'var(--hall-orange)'
  }, {
    hall: 'Green',
    pct: 48,
    color: 'var(--hall-green)'
  }, {
    hall: 'Yellow',
    pct: 31,
    color: 'var(--hall-yellow)'
  }];
  const revenue = [{
    m: 'May',
    v: 18
  }, {
    m: 'Jun',
    v: 24
  }, {
    m: 'Jul',
    v: 21
  }, {
    m: 'Aug',
    v: 16
  }, {
    m: 'Sep',
    v: 29
  }, {
    m: 'Oct',
    v: 34
  }];
  const maxRev = Math.max(...revenue.map(r => r.v));
  const assets = [['Chairs', 88], ['Microphones', 72], ['Projectors', 61], ['Tables', 54], ['Screens', 40]];
  const types = [{
    t: 'Conferences',
    n: 14,
    tone: 'var(--hall-blue)'
  }, {
    t: 'Exhibitions',
    n: 9,
    tone: 'var(--hall-orange)'
  }, {
    t: 'Workshops',
    n: 7,
    tone: 'var(--hall-green)'
  }, {
    t: 'Performances',
    n: 5,
    tone: 'var(--hall-yellow)'
  }];
  const totalTypes = types.reduce((s, x) => s + x.n, 0);
  const card = {
    background: 'var(--surface-card)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--shadow-xs)',
    padding: 20
  };
  const head = {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-lg)',
    fontWeight: 600,
    color: 'var(--text-strong)',
    marginBottom: 16
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 'var(--content-max)',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4,1fr)',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(StatCard, {
    label: "Events this month",
    value: 11,
    delta: "+3 vs Sep",
    accent: "var(--hall-blue)",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "calendar",
      size: 18
    })
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Avg occupancy",
    value: "56%",
    delta: "+8 pts",
    accent: "var(--hall-green)",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "trending-up",
      size: 18
    })
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Revenue (MTD)",
    value: "\u20AC34k",
    delta: "+17%",
    accent: "var(--hall-orange)",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "trending-up",
      size: 18
    })
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Avg readiness",
    value: "78%",
    accent: "var(--hall-yellow)",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "check-circle",
      size: 18
    })
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: card
  }, /*#__PURE__*/React.createElement("div", {
    style: head
  }, "Hall utilization"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 14
    }
  }, util.map(u => /*#__PURE__*/React.createElement("div", {
    key: u.hall
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 'var(--text-sm)',
      marginBottom: 6
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-body)',
      fontWeight: 600
    }
  }, u.hall, " Hall"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      color: 'var(--text-strong)',
      fontWeight: 600
    }
  }, u.pct, "%")), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 10,
      borderRadius: 999,
      background: 'var(--concrete-100)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      width: `${u.pct}%`,
      background: u.color,
      borderRadius: 999
    }
  })))))), /*#__PURE__*/React.createElement("div", {
    style: card
  }, /*#__PURE__*/React.createElement("div", {
    style: head
  }, "Revenue \xB7 last 6 months"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'flex-end',
      gap: 12,
      height: 180,
      paddingTop: 8
    }
  }, revenue.map(r => /*#__PURE__*/React.createElement("div", {
    key: r.m,
    style: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 8,
      height: '100%',
      justifyContent: 'flex-end'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)'
    }
  }, "\u20AC", r.v, "k"), /*#__PURE__*/React.createElement("div", {
    style: {
      width: '100%',
      maxWidth: 34,
      height: `${r.v / maxRev * 130}px`,
      background: r.m === 'Oct' ? 'var(--tenant-accent)' : 'var(--concrete-300)',
      borderRadius: '4px 4px 0 0'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)'
    }
  }, r.m))))), /*#__PURE__*/React.createElement("div", {
    style: card
  }, /*#__PURE__*/React.createElement("div", {
    style: head
  }, "Asset usage rate"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, assets.map(([name, pct]) => /*#__PURE__*/React.createElement("div", {
    key: name,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 90,
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)'
    }
  }, name), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 8,
      borderRadius: 999,
      background: 'var(--concrete-100)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      width: `${pct}%`,
      background: 'var(--concrete-700)',
      borderRadius: 999
    }
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      color: 'var(--text-muted)',
      width: 34,
      textAlign: 'right'
    }
  }, pct, "%"))))), /*#__PURE__*/React.createElement("div", {
    style: card
  }, /*#__PURE__*/React.createElement("div", {
    style: head
  }, "Event mix \xB7 this quarter"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      height: 14,
      borderRadius: 999,
      overflow: 'hidden',
      marginBottom: 16
    }
  }, types.map(t => /*#__PURE__*/React.createElement("div", {
    key: t.t,
    style: {
      width: `${t.n / totalTypes * 100}%`,
      background: t.tone
    }
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 10
    }
  }, types.map(t => /*#__PURE__*/React.createElement("div", {
    key: t.t,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      fontSize: 'var(--text-sm)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 10,
      height: 10,
      borderRadius: 3,
      background: t.tone
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-body)',
      flex: 1
    }
  }, t.t), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      color: 'var(--text-strong)',
      fontWeight: 600
    }
  }, t.n)))))));
}
window.AnalyticsScreen = AnalyticsScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/AnalyticsScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/AppShell.jsx
try { (() => {
// AppShell.jsx — Flowchestra management console: tenant-aware sidebar,
// org switcher, topbar + screen router. Exports App to window.
const {
  useState
} = React;
const DS = window.PyramidBackstageDesignSystem_a16016;
const {
  Avatar,
  NotificationItem,
  Toast
} = DS;
const TENANTS = [{
  id: 'pyramid',
  name: 'Pyramid of Tirana',
  initial: 'P',
  plan: 'Venue',
  spaces: '4 halls · 250 assets',
  currency: 'EUR',
  tz: 'Europe/Tirane'
}, {
  id: 'amphitheatre',
  name: 'Amphitheatre Co.',
  initial: 'A',
  plan: 'Single Space',
  spaces: '1 stage · 120 assets',
  currency: 'EUR',
  tz: 'Europe/Rome'
}, {
  id: 'opera',
  name: 'Opera House',
  initial: 'O',
  plan: 'Network',
  spaces: '3 venues · 900 assets',
  currency: 'GBP',
  tz: 'Europe/London'
}];
const NAV = [{
  id: 'dashboard',
  icon: 'layout-grid'
}, {
  id: 'intake',
  icon: 'sparkles'
}, {
  id: 'copilot',
  icon: 'message-square'
}, {
  id: 'calendar',
  icon: 'calendar'
}, {
  id: 'inventory',
  icon: 'package'
}, {
  id: 'planner',
  icon: 'list-checks'
}, {
  id: 'analytics',
  icon: 'trending-up'
}, {
  id: 'billing',
  icon: 'file-text'
}, {
  id: 'audit',
  icon: 'shield'
}, {
  id: 'settings',
  icon: 'workflow'
}];
const t = (loc, key) => window.FlowI18n ? window.FlowI18n.t(loc, key) : key;
const NOTIFS = [{
  kind: 'conflict',
  icon: 'alert-triangle',
  title: 'Chair shortage detected',
  body: 'Balkan Design Week needs 140 — 70 free. Relocate 70 from Yellow Hall.',
  time: '2m',
  unread: true
}, {
  kind: 'reserved',
  icon: 'check',
  title: 'Assets reserved',
  body: '180 chairs, 3 mics held for Startup Conference ’26.',
  time: '14m',
  unread: true
}, {
  kind: 'pending',
  icon: 'clock',
  title: 'Approval waiting',
  body: 'Quote €920 sent for AADF Grantee Mixer.',
  time: '1h',
  unread: false
}, {
  kind: 'available',
  icon: 'package',
  title: 'Inventory updated',
  body: '12 folding tables returned to Storage B.',
  time: '3h',
  unread: false
}];
const INITIAL_EVENTS = [{
  id: 'EVT-204',
  name: 'Tirana Tech Summit',
  hall: 'Blue',
  date: '15 Oct',
  status: 'reserved',
  attendees: 180,
  readiness: 95
}, {
  id: 'EVT-205',
  name: 'Balkan Design Week',
  hall: 'Orange',
  date: '18 Oct',
  status: 'setup',
  attendees: 140,
  readiness: 62
}, {
  id: 'EVT-206',
  name: 'AADF Grantee Mixer',
  hall: 'Green',
  date: '21 Oct',
  status: 'pending',
  attendees: 90,
  readiness: 40
}];
function App() {
  const [screen, setScreen] = useState('dashboard');
  const [notifOpen, setNotifOpen] = useState(false);
  const [tenantOpen, setTenantOpen] = useState(false);
  const [tenant, setTenant] = useState(TENANTS[0]);
  const [locale, setLocale] = useState('en');
  const [toasts, setToasts] = useState([]);
  const notify = (title, body, tone = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, {
      id,
      title,
      body,
      tone
    }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3400);
  };
  const [events, setEvents] = useState(INITIAL_EVENTS);
  const [inventory, setInventory] = useState({
    chairs: {
      total: 250,
      reserved: 180
    },
    tables: {
      total: 30,
      reserved: 18
    },
    mics: {
      total: 15,
      reserved: 8
    },
    screens: {
      total: 6,
      reserved: 1
    },
    projectors: {
      total: 6,
      reserved: 2
    }
  });
  const store = {
    events,
    setEvents,
    inventory,
    setInventory,
    goTo: setScreen,
    tenant,
    locale,
    notify
  };
  const Screen = {
    dashboard: window.DashboardScreen,
    intake: window.IntakeScreen,
    copilot: window.CopilotScreen,
    calendar: window.CalendarScreen,
    inventory: window.InventoryScreen,
    planner: window.PlannerScreen,
    analytics: window.AnalyticsScreen,
    billing: window.BillingScreen,
    audit: window.AuditLogScreen,
    settings: window.SettingsScreen
  }[screen];
  const tenantTile = (t, size = 30) => /*#__PURE__*/React.createElement("span", {
    style: {
      width: size,
      height: size,
      borderRadius: 'var(--radius-sm)',
      background: 'var(--tenant-accent)',
      color: '#fff',
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: size * 0.45,
      flex: 'none'
    }
  }, t.initial);
  return /*#__PURE__*/React.createElement("div", {
    "data-tenant": tenant.id,
    style: {
      display: 'flex',
      height: '100vh',
      overflow: 'hidden',
      background: 'var(--surface-canvas)',
      fontFamily: 'var(--font-sans)'
    }
  }, /*#__PURE__*/React.createElement("aside", {
    style: {
      width: 'var(--sidebar-w)',
      flex: 'none',
      background: 'var(--concrete-900)',
      display: 'flex',
      flexDirection: 'column',
      borderRight: '1px solid var(--border-inverse)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      padding: '14px 12px 12px'
    }
  }, /*#__PURE__*/React.createElement("button", {
    onClick: () => setTenantOpen(o => !o),
    style: {
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '8px 10px',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border-inverse)',
      background: 'rgba(255,255,255,0.04)',
      cursor: 'pointer',
      textAlign: 'left'
    }
  }, tenantTile(tenant), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 600,
      fontSize: 'var(--text-sm)',
      color: '#fff',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, tenant.name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      color: 'var(--concrete-400)'
    }
  }, tenant.plan)), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--concrete-400)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "chevron-down",
    size: 16
  }))), tenantOpen && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    onClick: () => setTenantOpen(false),
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 60
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 12,
      right: 12,
      top: 60,
      zIndex: 70,
      background: 'var(--surface-card)',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-popover)',
      overflow: 'hidden',
      border: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--text-muted)',
      fontWeight: 600,
      padding: '10px 12px 6px'
    }
  }, t(locale, 'workspaces')), TENANTS.map(t => /*#__PURE__*/React.createElement("button", {
    key: t.id,
    "data-tenant": t.id,
    onClick: () => {
      setTenant(t);
      setTenantOpen(false);
    },
    style: {
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '9px 12px',
      border: 'none',
      background: t.id === tenant.id ? 'var(--surface-sunken)' : 'transparent',
      cursor: 'pointer',
      textAlign: 'left'
    }
  }, tenantTile(t, 26), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, t.name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)'
    }
  }, t.spaces)), t.id === tenant.id && /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 15,
    color: "var(--tenant-accent)"
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      borderTop: '1px solid var(--border-subtle)',
      padding: '9px 12px',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      color: 'var(--text-muted)',
      fontSize: 'var(--text-sm)',
      cursor: 'pointer'
    },
    onClick: () => {
      setTenantOpen(false);
      notify('Add a venue', 'Workspace provisioning opens here.', 'info');
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 15
  }), " ", t(locale, 'addVenue'))))), /*#__PURE__*/React.createElement("nav", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 2,
      padding: '4px 12px'
    }
  }, NAV.map(n => {
    const active = screen === n.id;
    return /*#__PURE__*/React.createElement("button", {
      key: n.id,
      onClick: () => setScreen(n.id),
      style: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        gap: 11,
        padding: '10px 12px',
        borderRadius: 'var(--radius-sm)',
        border: 'none',
        cursor: 'pointer',
        textAlign: 'left',
        background: active ? 'rgba(255,255,255,0.10)' : 'transparent',
        color: active ? '#fff' : 'var(--concrete-300)',
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-md)',
        fontWeight: active ? 600 : 500,
        transition: 'background var(--dur-fast) var(--ease-standard)'
      },
      onMouseEnter: e => {
        if (!active) e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
      },
      onMouseLeave: e => {
        if (!active) e.currentTarget.style.background = 'transparent';
      }
    }, active && /*#__PURE__*/React.createElement("span", {
      style: {
        position: 'absolute',
        left: 0,
        top: 8,
        bottom: 8,
        width: 3,
        borderRadius: 999,
        background: 'var(--tenant-accent)'
      }
    }), /*#__PURE__*/React.createElement(Icon, {
      name: n.icon,
      size: 18
    }), t(locale, 'nav.' + n.id));
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 'auto',
      padding: 16,
      borderTop: '1px solid var(--border-inverse)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--concrete-500)',
      fontWeight: 600,
      marginBottom: 10
    }
  }, t(locale, 'onShift')), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      marginBottom: 16
    }
  }, ['Elira Hoxha', 'Genti Berisha', 'Arben Krasniqi', 'Mira Dervishi'].map((n, i) => /*#__PURE__*/React.createElement("span", {
    key: n,
    style: {
      marginLeft: i ? -8 : 0,
      boxShadow: '0 0 0 2px var(--concrete-900)',
      borderRadius: 999
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: n,
    size: 28
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      opacity: 0.7
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/flowchestra-mark.svg",
    width: "16",
    height: "16",
    alt: "",
    style: {
      filter: 'brightness(2.4)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--concrete-400)'
    }
  }, t(locale, 'poweredBy'))))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("header", {
    style: {
      height: 'var(--topbar-h)',
      flex: 'none',
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      position: 'relative',
      padding: '0 28px',
      background: 'var(--surface-card)',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("h1", {
    style: {
      margin: 0,
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-xl)',
      fontWeight: 600,
      color: 'var(--text-strong)',
      letterSpacing: 'var(--tracking-tight)'
    }
  }, t(locale, 'title.' + screen)), /*#__PURE__*/React.createElement("div", {
    style: {
      marginLeft: 'auto',
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      color: 'var(--text-faint)',
      background: 'var(--surface-sunken)',
      padding: '8px 12px',
      borderRadius: 'var(--radius-sm)',
      minWidth: 240
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "search",
    size: 16
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--text-muted)'
    }
  }, t(locale, 'search'))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-sm)',
      overflow: 'hidden'
    }
  }, (window.FlowI18n ? window.FlowI18n.locales : [{
    id: 'en',
    label: 'EN'
  }]).map(l => /*#__PURE__*/React.createElement("button", {
    key: l.id,
    onClick: () => setLocale(l.id),
    style: {
      padding: '0 10px',
      height: 38,
      border: 'none',
      cursor: 'pointer',
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      fontWeight: 700,
      background: locale === l.id ? 'var(--concrete-900)' : 'var(--surface-card)',
      color: locale === l.id ? '#fff' : 'var(--text-muted)'
    }
  }, l.label))), /*#__PURE__*/React.createElement("button", {
    onClick: () => setNotifOpen(o => !o),
    style: {
      position: 'relative',
      border: '1px solid var(--border-subtle)',
      background: notifOpen ? 'var(--surface-sunken)' : 'var(--surface-card)',
      width: 38,
      height: 38,
      borderRadius: 'var(--radius-sm)',
      display: 'grid',
      placeItems: 'center',
      cursor: 'pointer',
      color: 'var(--text-body)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "bell",
    size: 18
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      position: 'absolute',
      top: 8,
      right: 9,
      width: 7,
      height: 7,
      borderRadius: 999,
      background: 'var(--status-conflict)',
      boxShadow: '0 0 0 2px var(--surface-card)'
    }
  })), /*#__PURE__*/React.createElement(Avatar, {
    name: "Elira Hoxha",
    size: 38
  }), notifOpen && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    onClick: () => setNotifOpen(false),
    style: {
      position: 'fixed',
      inset: 0,
      zIndex: 40
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 54,
      right: 24,
      width: 380,
      zIndex: 50,
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-popover)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '13px 16px',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-md)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, t(locale, 'notifications')), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-xs)',
      color: 'var(--tenant-accent)',
      fontWeight: 600,
      cursor: 'pointer'
    },
    onClick: () => {
      setNotifOpen(false);
      notify('Notifications cleared', 'All caught up.', 'success');
    }
  }, t(locale, 'markAllRead'))), /*#__PURE__*/React.createElement("div", {
    style: {
      maxHeight: 360,
      overflowY: 'auto'
    }
  }, NOTIFS.map((n, i) => /*#__PURE__*/React.createElement(NotificationItem, {
    key: i,
    kind: n.kind,
    title: n.title,
    body: n.body,
    time: n.time,
    unread: n.unread,
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: n.icon,
      size: 17
    })
  })))))), /*#__PURE__*/React.createElement("main", {
    style: {
      flex: 1,
      overflowY: 'auto',
      padding: '28px'
    }
  }, Screen ? /*#__PURE__*/React.createElement(Screen, {
    store: store
  }) : null)), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'fixed',
      bottom: 24,
      right: 24,
      zIndex: 200,
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, toasts.map(tt => /*#__PURE__*/React.createElement(Toast, {
    key: tt.id,
    tone: tt.tone,
    title: tt.title,
    body: tt.body,
    onClose: () => setToasts(s => s.filter(x => x.id !== tt.id)),
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: tt.tone === 'conflict' ? 'alert-triangle' : tt.tone === 'info' ? 'sparkles' : 'check',
      size: 18
    })
  }))));
}
window.App = App;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/AppShell.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/AuditLogScreen.jsx
try { (() => {
// AuditLogScreen.jsx — append-only record of every decision & change.
function AuditLogScreen({
  store
}) {
  const {
    useState
  } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    Avatar,
    Badge,
    Button
  } = DS;
  const entries = [{
    who: 'Elira Hoxha',
    action: 'approved event',
    entity: 'Startup Conference ’26',
    kind: 'Event',
    tone: 'blue',
    time: 'Today · 14:32'
  }, {
    who: 'System',
    action: 'reserved 180 chairs, 3 mics, 1 projector for',
    entity: 'Blue Hall',
    kind: 'Reservation',
    tone: 'green',
    time: 'Today · 14:32'
  }, {
    who: 'Genti Berisha',
    action: 'moved 70 chairs from Yellow storage to',
    entity: 'Orange Hall',
    kind: 'Asset',
    tone: 'orange',
    time: 'Today · 11:08'
  }, {
    who: 'System',
    action: 'detected chair shortage on',
    entity: 'Balkan Design Week',
    kind: 'Conflict',
    tone: 'neutral',
    time: 'Today · 10:55'
  }, {
    who: 'Mira Dervishi',
    action: 'sent quote €920 for',
    entity: 'AADF Grantee Mixer',
    kind: 'Quote',
    tone: 'blue',
    time: 'Yesterday · 17:20'
  }, {
    who: 'Elira Hoxha',
    action: 'invited driton@pyramid.al as',
    entity: 'viewer',
    kind: 'Member',
    tone: 'neutral',
    time: 'Yesterday · 09:14'
  }, {
    who: 'Arben Krasniqi',
    action: 'marked task “mic check” done on',
    entity: 'Tirana Tech Summit',
    kind: 'Task',
    tone: 'green',
    time: '17 Jun · 16:40'
  }, {
    who: 'Elira Hoxha',
    action: 'changed workspace accent to',
    entity: 'Blue',
    kind: 'Settings',
    tone: 'neutral',
    time: '16 Jun · 12:02'
  }];
  const FILTERS = ['All', 'Event', 'Asset', 'Reservation', 'Quote', 'Member', 'Settings'];
  const [filter, setFilter] = useState('All');
  const shown = filter === 'All' ? entries : entries.filter(e => e.kind === filter || filter === 'Event' && e.kind === 'Conflict');
  return /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 980,
      margin: '0 auto'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      marginBottom: 16,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      flexWrap: 'wrap'
    }
  }, FILTERS.map(f => /*#__PURE__*/React.createElement("button", {
    key: f,
    onClick: () => setFilter(f),
    style: {
      padding: '6px 12px',
      borderRadius: 'var(--radius-pill)',
      cursor: 'pointer',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      border: '1px solid ' + (filter === f ? 'var(--concrete-900)' : 'var(--border-default)'),
      background: filter === f ? 'var(--concrete-900)' : 'var(--surface-card)',
      color: filter === f ? '#fff' : 'var(--text-body)'
    }
  }, f))), /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "secondary",
    style: {
      marginLeft: 'auto'
    },
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "file-text",
      size: 15
    }),
    onClick: () => store.notify('Export started', 'The audit log is being exported (CSV).')
  }, "Export log")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      marginBottom: 14,
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "shield",
    size: 14,
    color: "var(--hall-green)"
  }), " Append-only \xB7 every entry is immutable and exportable for compliance"), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-xs)'
    }
  }, shown.map((e, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '13px 18px',
      borderTop: i ? '1px solid var(--border-subtle)' : 'none'
    }
  }, e.who === 'System' ? /*#__PURE__*/React.createElement("span", {
    style: {
      width: 30,
      height: 30,
      borderRadius: 999,
      background: 'var(--concrete-900)',
      color: '#fff',
      display: 'grid',
      placeItems: 'center',
      flex: 'none'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "zap",
    size: 15
  })) : /*#__PURE__*/React.createElement(Avatar, {
    name: e.who,
    size: 30
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      minWidth: 0,
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)',
      lineHeight: 1.4
    }
  }, /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--text-strong)',
      fontWeight: 600
    }
  }, e.who), " ", e.action, " ", /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--text-strong)',
      fontWeight: 600
    }
  }, e.entity)), /*#__PURE__*/React.createElement(Badge, {
    tone: e.tone
  }, e.kind), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-faint)',
      whiteSpace: 'nowrap',
      width: 120,
      textAlign: 'right'
    }
  }, e.time)))));
}
window.AuditLogScreen = AuditLogScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/AuditLogScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/BillingScreen.jsx
try { (() => {
// BillingScreen.jsx — plan, usage and invoices.
function BillingScreen({
  store
}) {
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    Button,
    Badge,
    StatusPill
  } = DS;
  const fmt = window.FlowI18n && store ? window.FlowI18n.money(store) : n => '€' + n.toLocaleString();
  const usage = [{
    label: 'Spaces',
    used: 5,
    cap: '∞'
  }, {
    label: 'Team members',
    used: 11,
    cap: 'Unlimited'
  }, {
    label: 'Events this cycle',
    used: 14,
    cap: 'Unlimited'
  }, {
    label: 'Tracked assets',
    used: 250,
    cap: '∞'
  }];
  const invoices = [{
    id: 'INV-2026-006',
    date: '01 Jun 2026',
    amount: 390,
    status: 'available'
  }, {
    id: 'INV-2026-005',
    date: '01 May 2026',
    amount: 390,
    status: 'available'
  }, {
    id: 'INV-2026-004',
    date: '01 Apr 2026',
    amount: 390,
    status: 'available'
  }, {
    id: 'INV-2026-003',
    date: '01 Mar 2026',
    amount: 390,
    status: 'available'
  }];
  const card = {
    background: 'var(--surface-card)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--shadow-xs)'
  };
  const head = {
    fontSize: 'var(--text-2xs)',
    textTransform: 'uppercase',
    letterSpacing: 'var(--tracking-label)',
    color: 'var(--text-muted)',
    fontWeight: 600
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 980,
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1.3fr 1fr',
      gap: 20,
      alignItems: 'start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: head
  }, "Current plan"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 10,
      margin: '12px 0 4px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-3xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      letterSpacing: 'var(--tracking-tight)'
    }
  }, "Venue"), /*#__PURE__*/React.createElement(Badge, {
    tone: "green",
    solid: true
  }, "Active")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)'
    }
  }, fmt(390), " / month \xB7 renews 01 Jul 2026"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 16,
      marginTop: 20
    }
  }, usage.map(u => /*#__PURE__*/React.createElement("div", {
    key: u.label
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      fontSize: 'var(--text-sm)',
      marginBottom: 4
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-muted)'
    }
  }, u.label), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      color: 'var(--text-strong)',
      fontWeight: 600
    }
  }, u.used, " ", /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-faint)'
    }
  }, "/ ", u.cap))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 6,
      borderRadius: 999,
      background: 'var(--concrete-100)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      width: typeof u.cap === 'number' ? `${u.used / u.cap * 100}%` : '34%',
      background: 'var(--tenant-accent)',
      borderRadius: 999
    }
  }))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      marginTop: 22
    }
  }, /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "primary",
    onClick: () => store.notify('Upgrade', 'Talk to us about the Network plan.', 'info')
  }, "Upgrade to Network"), /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "ghost",
    onClick: () => store.notify('Change plan', 'Plan options opened.', 'info')
  }, "Change plan"))), /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: head
  }, "Payment method"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      margin: '14px 0 18px',
      padding: 14,
      background: 'var(--surface-sunken)',
      borderRadius: 'var(--radius-sm)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 40,
      height: 28,
      borderRadius: 4,
      background: 'var(--concrete-900)',
      color: '#fff',
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'var(--font-mono)',
      fontSize: 10,
      fontWeight: 700
    }
  }, "VISA"), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-strong)',
      fontWeight: 600
    }
  }, "\u2022\u2022\u2022\u2022 4042"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)'
    }
  }, "Expires 09 / 28"))), /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "secondary",
    full: true,
    onClick: () => store.notify('Payment method', 'Securely update your card.', 'info')
  }, "Update payment method"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 16,
      paddingTop: 14,
      borderTop: '1px solid var(--border-subtle)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-muted)',
      lineHeight: 1.5
    }
  }, "Billed in EUR. VAT invoices issued monthly. Cancel anytime."))), /*#__PURE__*/React.createElement("div", {
    style: card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 18px',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-lg)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, "Invoices"), /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "ghost",
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "file-text",
      size: 15
    }),
    onClick: () => store.notify('Export started', 'Your invoices are being exported.')
  }, "Export all")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '140px 1fr 110px 110px',
      gap: 12,
      padding: '11px 18px',
      background: 'var(--surface-sunken)',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, ['Invoice', 'Date', 'Amount', ''].map((h, i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: head
  }, h))), invoices.map((inv, i) => /*#__PURE__*/React.createElement("div", {
    key: inv.id,
    style: {
      display: 'grid',
      gridTemplateColumns: '140px 1fr 110px 110px',
      gap: 12,
      alignItems: 'center',
      padding: '13px 18px',
      borderTop: i ? '1px solid var(--border-subtle)' : 'none'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-strong)',
      fontWeight: 600
    }
  }, inv.id), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)'
    }
  }, inv.date), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-strong)'
    }
  }, fmt(inv.amount)), /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(StatusPill, {
    status: "available",
    size: "sm",
    label: "Paid"
  }))))));
}
window.BillingScreen = BillingScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/BillingScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/CalendarScreen.jsx
try { (() => {
// CalendarScreen.jsx — week schedule across the tenant's spaces.
function CalendarScreen({
  store
}) {
  const {
    useState
  } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    Button,
    StatusPill
  } = DS;
  const DAYS = [['Mon', 13], ['Tue', 14], ['Wed', 15], ['Thu', 16], ['Fri', 17], ['Sat', 18], ['Sun', 19]];
  const events = [{
    day: 0,
    time: '10:00',
    name: 'Vendor walkthrough',
    hall: 'Green',
    status: 'setup'
  }, {
    day: 2,
    time: '09:00',
    name: 'Tirana Tech Summit',
    hall: 'Blue',
    status: 'reserved'
  }, {
    day: 2,
    time: '14:00',
    name: 'Press briefing',
    hall: 'Yellow',
    status: 'pending'
  }, {
    day: 4,
    time: '09:00',
    name: 'Startup Conference ’26',
    hall: 'Blue',
    status: 'reserved'
  }, {
    day: 5,
    time: '11:00',
    name: 'Balkan Design Week',
    hall: 'Orange',
    status: 'setup'
  }, {
    day: 5,
    time: '19:00',
    name: 'Evening recital',
    hall: 'Yellow',
    status: 'available'
  }, {
    day: 6,
    time: '12:00',
    name: 'AADF Grantee Mixer',
    hall: 'Green',
    status: 'pending'
  }];
  const [active, setActive] = useState(2);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 'var(--content-max)',
      margin: '0 auto'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: 0,
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-2xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      letterSpacing: 'var(--tracking-tight)'
    }
  }, "October 2026"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-muted)'
    }
  }, "Week of 13\u201319"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      marginLeft: 8
    }
  }, /*#__PURE__*/React.createElement("button", {
    style: navBtn
  }, "\u2039"), /*#__PURE__*/React.createElement("button", {
    style: navBtn
  }, "\u203A")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginLeft: 'auto',
      display: 'flex',
      gap: 6
    }
  }, ['Week', 'Month'].map((v, i) => /*#__PURE__*/React.createElement("button", {
    key: v,
    style: {
      padding: '7px 14px',
      borderRadius: 'var(--radius-pill)',
      cursor: 'pointer',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      border: '1px solid ' + (i === 0 ? 'var(--tenant-accent)' : 'var(--border-default)'),
      background: i === 0 ? 'var(--tenant-accent)' : 'var(--surface-card)',
      color: i === 0 ? '#fff' : 'var(--text-body)'
    }
  }, v)), /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "primary",
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "plus",
      size: 15
    }),
    onClick: () => store.goTo('intake')
  }, "New event"))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(7, 1fr)',
      gap: 10
    }
  }, DAYS.map(([d, n], di) => {
    const dayEvents = events.filter(e => e.day === di);
    const isToday = di === active;
    return /*#__PURE__*/React.createElement("div", {
      key: d,
      onClick: () => setActive(di),
      style: {
        background: 'var(--surface-card)',
        border: '1px solid ' + (isToday ? 'var(--tenant-accent)' : 'var(--border-subtle)'),
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        minHeight: 360,
        boxShadow: isToday ? 'var(--shadow-sm)' : 'var(--shadow-xs)',
        cursor: 'pointer'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        padding: '10px 12px',
        borderBottom: '1px solid var(--border-subtle)',
        background: isToday ? 'var(--tenant-accent-soft)' : 'transparent'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 'var(--text-2xs)',
        textTransform: 'uppercase',
        letterSpacing: 'var(--tracking-label)',
        color: 'var(--text-muted)',
        fontWeight: 600
      }
    }, d), /*#__PURE__*/React.createElement("div", {
      style: {
        fontFamily: 'var(--font-display)',
        fontSize: 'var(--text-xl)',
        fontWeight: 700,
        color: isToday ? 'var(--tenant-accent-ink)' : 'var(--text-strong)'
      }
    }, n)), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 8,
        display: 'flex',
        flexDirection: 'column',
        gap: 8
      }
    }, dayEvents.map((e, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        borderLeft: `3px solid var(--hall-${e.hall.toLowerCase()})`,
        background: `var(--hall-${e.hall.toLowerCase()}-soft)`,
        borderRadius: 'var(--radius-xs)',
        padding: '8px 9px'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-2xs)',
        color: 'var(--text-muted)'
      }
    }, e.time, " \xB7 ", e.hall), /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 'var(--text-sm)',
        fontWeight: 600,
        color: 'var(--text-strong)',
        marginTop: 2,
        lineHeight: 1.25
      }
    }, e.name))), dayEvents.length === 0 && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 'var(--text-xs)',
        color: 'var(--text-faint)',
        padding: '8px 4px'
      }
    }, "\u2014")));
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 18,
      marginTop: 16,
      flexWrap: 'wrap'
    }
  }, ['Blue', 'Orange', 'Green', 'Yellow'].map(h => /*#__PURE__*/React.createElement("span", {
    key: h,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 7,
      fontSize: 'var(--text-sm)',
      color: 'var(--text-muted)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 10,
      height: 10,
      borderRadius: 3,
      background: `var(--hall-${h.toLowerCase()})`
    }
  }), h, " Hall"))));
}
const navBtn = {
  width: 30,
  height: 30,
  borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border-default)',
  background: 'var(--surface-card)',
  cursor: 'pointer',
  color: 'var(--text-body)',
  fontSize: 16,
  lineHeight: 1
};
window.CalendarScreen = CalendarScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/CalendarScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/CopilotScreen.jsx
try { (() => {
// CopilotScreen.jsx — "Ask Flowchestra" copilot. Calls real Claude
// (window.claude.complete) grounded in the workspace data; falls back
// to a canned structured answer if the API is unavailable.
function CopilotScreen({
  store
}) {
  const {
    useState,
    useRef,
    useEffect
  } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    Button,
    HallCard,
    StatusPill
  } = DS;
  const tenant = store && store.tenant || {
    name: 'Pyramid of Tirana'
  };

  // Live-ish workspace context handed to the model.
  const CONTEXT = `Venue: ${tenant.name}.
Spaces: Blue Hall cap 220; Orange Hall cap 160; Green Hall cap 120; Yellow Hall cap 80; plus entrance/corridors.
Current bookings: Blue Hall booked 15 Oct 09:00-18:00 (Tirana Tech Summit); Orange Hall in setup 18 Oct; Green Hall pending 21 Oct; Yellow Hall free this week.
Inventory: chairs 250 total / 70 free; folding tables 30 / 12 free; microphones 15 / 7 free; projectors 6 / 4 free; screens 6 / 5 free.
Pricing guide (EUR): hall ~800/day, AV package ~200, staffing ~150, cleaning ~100.`;
  const SCHEMA = `Reply with COMPACT JSON ONLY, no prose, no markdown fences:
{"verdict":"yes|tight|no","headline":"short verdict sentence","sub":"one supporting sentence","recommendation":{"space":"Blue|Orange|Green|Yellow|null","capacity":int_or_null,"match":int_0_100_or_null},"assets":[{"label":"e.g. 220 chairs","status":"available|pending|reserved|conflict","note":"short"}],"cost":int_eur_or_null,"next":"one concrete next action"}`;
  const FALLBACK = {
    verdict: 'yes',
    headline: 'Yes — Orange Hall can host this.',
    sub: 'Blue Hall is booked Friday. Orange Hall fits 220 and is free.',
    recommendation: {
      space: 'Orange',
      capacity: 240,
      match: 88
    },
    assets: [{
      label: '220 chairs',
      status: 'pending',
      note: '190 free · relocate 30 from Green Hall'
    }, {
      label: '4 microphones',
      status: 'available',
      note: 'in AV cabinet'
    }, {
      label: '1 projector + screen',
      status: 'available',
      note: 'ready'
    }],
    cost: 1450,
    next: 'Relocate 30 chairs from Green Hall, then approve to reserve.'
  };
  const QUESTIONS = ['Can we host a startup conference for 220 people next Friday?', 'How many chairs are free next week?', 'Any conflicts in Blue Hall this month?'];
  const [msgs, setMsgs] = useState([{
    who: 'ai',
    kind: 'text',
    text: `Hi Elira — ask me anything about ${tenant.name}'s spaces, assets, costs or conflicts. I read the whole operation in real time.`
  }]);
  const [draft, setDraft] = useState('');
  const [live, setLive] = useState(typeof window !== 'undefined' && !!(window.claude && window.claude.complete));
  const endRef = useRef(null);
  useEffect(() => {
    if (endRef.current) endRef.current.scrollTop = endRef.current.scrollHeight;
  }, [msgs]);
  const parseJSON = txt => {
    try {
      return JSON.parse(txt);
    } catch (e) {}
    const m = txt && txt.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        return JSON.parse(m[0]);
      } catch (e) {}
    }
    return null;
  };
  const ask = async q => {
    if (!q.trim()) return;
    setMsgs(m => [...m, {
      who: 'me',
      kind: 'text',
      text: q
    }, {
      who: 'ai',
      kind: 'typing'
    }]);
    setDraft('');
    let answer;
    if (window.claude && window.claude.complete) {
      try {
        const out = await window.claude.complete({
          messages: [{
            role: 'user',
            content: `You are Flowchestra's event-operations copilot. Use ONLY this data.\n\n${CONTEXT}\n\n${SCHEMA}\n\nQUESTION: ${q}`
          }]
        });
        const data = parseJSON(out);
        answer = data ? {
          who: 'ai',
          kind: 'answer',
          data
        } : {
          who: 'ai',
          kind: 'text',
          text: out || 'I could not reach an answer just now.'
        };
      } catch (e) {
        answer = {
          who: 'ai',
          kind: 'answer',
          data: FALLBACK,
          demo: true
        };
      }
    } else {
      await new Promise(r => setTimeout(r, 700));
      answer = {
        who: 'ai',
        kind: 'answer',
        data: FALLBACK,
        demo: true
      };
    }
    setMsgs(m => [...m.filter(x => x.kind !== 'typing'), answer]);
  };
  const Bubble = ({
    children,
    me
  }) => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: me ? 'flex-end' : 'flex-start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: '78%',
      padding: '11px 15px',
      borderRadius: me ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
      background: me ? 'var(--tenant-accent)' : 'var(--surface-card)',
      color: me ? '#fff' : 'var(--text-strong)',
      border: me ? 'none' : '1px solid var(--border-subtle)',
      boxShadow: me ? 'none' : 'var(--shadow-xs)',
      fontSize: 'var(--text-md)',
      lineHeight: 1.5
    }
  }, children));
  const VERDICT = {
    yes: {
      soft: 'var(--status-available-soft)',
      ink: 'var(--hall-green-ink)',
      dot: 'var(--status-available)',
      icon: 'check-circle'
    },
    tight: {
      soft: 'var(--status-pending-soft)',
      ink: 'var(--hall-yellow-ink)',
      dot: 'var(--status-pending)',
      icon: 'alert-triangle'
    },
    no: {
      soft: 'var(--status-conflict-soft)',
      ink: '#9c241a',
      dot: 'var(--status-conflict)',
      icon: 'x'
    }
  };
  const AnswerCard = ({
    data,
    demo
  }) => {
    const v = VERDICT[data.verdict] || VERDICT.yes;
    const rec = data.recommendation || {};
    return /*#__PURE__*/React.createElement("div", {
      style: {
        maxWidth: '88%',
        background: 'var(--surface-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: '14px 14px 14px 4px',
        boxShadow: 'var(--shadow-sm)',
        overflow: 'hidden'
      }
    }, /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '14px 16px',
        background: v.soft,
        borderBottom: '1px solid var(--border-subtle)'
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: v.icon,
      size: 20,
      color: v.dot
    }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontFamily: 'var(--font-display)',
        fontSize: 'var(--text-lg)',
        fontWeight: 700,
        color: v.ink
      }
    }, data.headline), data.sub && /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-body)',
        marginTop: 2
      }
    }, data.sub))), /*#__PURE__*/React.createElement("div", {
      style: {
        padding: 16,
        display: 'grid',
        gridTemplateColumns: rec.space ? '180px 1fr' : '1fr',
        gap: 16
      }
    }, rec.space && /*#__PURE__*/React.createElement(HallCard, {
      hall: rec.space,
      capacity: rec.capacity || undefined,
      status: "available",
      match: rec.match || undefined,
      selected: true
    }), /*#__PURE__*/React.createElement("div", null, Array.isArray(data.assets) && data.assets.length > 0 && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
      style: {
        fontSize: 'var(--text-2xs)',
        textTransform: 'uppercase',
        letterSpacing: 'var(--tracking-label)',
        color: 'var(--text-muted)',
        fontWeight: 600,
        marginBottom: 10
      }
    }, "Required assets"), data.assets.map((a, i) => /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        marginBottom: 9
      }
    }, /*#__PURE__*/React.createElement(StatusPill, {
      status: a.status || 'available',
      size: "sm"
    }), /*#__PURE__*/React.createElement("div", {
      style: {
        minWidth: 0
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 'var(--text-sm)',
        fontWeight: 600,
        color: 'var(--text-strong)'
      }
    }, a.label), a.note && /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-muted)'
      }
    }, " \u2014 ", a.note))))), data.cost != null && /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'baseline',
        gap: 8,
        marginTop: 12,
        paddingTop: 12,
        borderTop: '1px solid var(--border-subtle)'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-muted)',
        fontWeight: 600
      }
    }, "Estimated cost"), /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-mono)',
        fontSize: 'var(--text-xl)',
        fontWeight: 700,
        color: 'var(--text-strong)'
      }
    }, "\u20AC", Number(data.cost).toLocaleString())))), data.next && /*#__PURE__*/React.createElement("div", {
      style: {
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 16px',
        background: 'var(--surface-sunken)',
        borderTop: '1px solid var(--border-subtle)'
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "zap",
      size: 16,
      color: "var(--hall-orange)"
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontSize: 'var(--text-sm)',
        color: 'var(--text-body)',
        flex: 1
      }
    }, /*#__PURE__*/React.createElement("strong", {
      style: {
        color: 'var(--text-strong)'
      }
    }, "Next:"), " ", data.next), /*#__PURE__*/React.createElement(Button, {
      variant: "primary",
      size: "sm",
      onClick: () => store.goTo('intake'),
      iconLeft: /*#__PURE__*/React.createElement(Icon, {
        name: "check",
        size: 15
      })
    }, "Start request")));
  };
  const Typing = () => /*#__PURE__*/React.createElement(Bubble, null, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'inline-flex',
      gap: 4
    }
  }, [0, 1, 2].map(i => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      width: 6,
      height: 6,
      borderRadius: 999,
      background: 'var(--text-faint)',
      animation: `pbdot 1s ${i * 0.15}s infinite`
    }
  }))));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 860,
      margin: '0 auto',
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement("style", null, `@keyframes pbdot{0%,60%,100%{opacity:.3;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}`), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 14,
      paddingBottom: 16
    },
    ref: endRef
  }, msgs.map((m, i) => m.kind === 'typing' ? /*#__PURE__*/React.createElement(Typing, {
    key: i
  }) : m.kind === 'answer' ? /*#__PURE__*/React.createElement(AnswerCard, {
    key: i,
    data: m.data,
    demo: m.demo
  }) : /*#__PURE__*/React.createElement(Bubble, {
    key: i,
    me: m.who === 'me'
  }, m.text))), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      marginBottom: 10,
      flexWrap: 'wrap'
    }
  }, QUESTIONS.map(q => /*#__PURE__*/React.createElement("button", {
    key: q,
    onClick: () => ask(q),
    style: {
      padding: '7px 12px',
      borderRadius: 'var(--radius-pill)',
      cursor: 'pointer',
      border: '1px solid var(--border-default)',
      background: 'var(--surface-card)',
      color: 'var(--text-body)',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-sm)'
    }
  }, q))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      alignItems: 'center',
      background: 'var(--surface-card)',
      border: '1px solid var(--border-default)',
      borderRadius: 'var(--radius-md)',
      padding: '8px 8px 8px 16px',
      boxShadow: 'var(--shadow-xs)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "sparkles",
    size: 18,
    color: "var(--tenant-accent)"
  }), /*#__PURE__*/React.createElement("input", {
    value: draft,
    onChange: e => setDraft(e.target.value),
    onKeyDown: e => {
      if (e.key === 'Enter') ask(draft);
    },
    placeholder: "Ask about spaces, assets, costs or conflicts\u2026",
    style: {
      flex: 1,
      border: 'none',
      outline: 'none',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-md)',
      color: 'var(--text-strong)',
      background: 'transparent'
    }
  }), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    size: "sm",
    onClick: () => ask(draft),
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "send",
      size: 15
    })
  }, "Ask"))));
}
window.CopilotScreen = CopilotScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/CopilotScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/DashboardScreen.jsx
try { (() => {
// DashboardScreen.jsx — the "Mission Control" overview.
function DashboardScreen({
  store
}) {
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    StatCard,
    HallCard,
    StatusPill,
    ReadinessMeter,
    Button
  } = DS;
  const {
    events,
    inventory,
    goTo
  } = store;
  const chairsFree = inventory.chairs.total - inventory.chairs.reserved;
  const hallState = {
    Blue: {
      status: 'reserved',
      cap: 220
    },
    Orange: {
      status: 'setup',
      cap: 160
    },
    Green: {
      status: 'pending',
      cap: 120
    },
    Yellow: {
      status: 'available',
      cap: 80
    }
  };
  const alerts = [{
    tone: 'conflict',
    title: 'Chair shortage — Balkan Design Week',
    body: 'Needs 140, 70 free. Relocate 70 from Yellow Hall storage.'
  }, {
    tone: 'pending',
    title: 'Approval waiting — AADF Grantee Mixer',
    body: 'Quote €920 sent 2 days ago. Awaiting client confirmation.'
  }];
  const sectionTitle = t => /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-2xs)',
      fontWeight: 600,
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--text-muted)',
      marginBottom: 14
    }
  }, t);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 'var(--content-max)',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 28
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 14
    }
  }, /*#__PURE__*/React.createElement(StatCard, {
    label: "Open requests",
    value: events.filter(e => e.status === 'pending').length + 5,
    delta: "+3 today",
    accent: "var(--hall-blue)",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "file-text",
      size: 18
    })
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Halls in use",
    value: "3 / 4",
    accent: "var(--hall-orange)",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "layout-grid",
      size: 18
    })
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Available chairs",
    value: chairsFree,
    unit: `of ${inventory.chairs.total}`,
    delta: `-${inventory.chairs.reserved} reserved`,
    accent: "var(--hall-yellow)",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "package",
      size: 18
    })
  }), /*#__PURE__*/React.createElement(StatCard, {
    label: "Active conflicts",
    value: 1,
    accent: "var(--status-conflict)",
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: "alert-triangle",
      size: 18
    })
  })), /*#__PURE__*/React.createElement("div", null, sectionTitle('Hall board · today'), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 14
    }
  }, ['Blue', 'Orange', 'Green', 'Yellow'].map(h => /*#__PURE__*/React.createElement(HallCard, {
    key: h,
    hall: h,
    capacity: hallState[h].cap,
    status: hallState[h].status
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1.4fr 1fr',
      gap: 28
    }
  }, /*#__PURE__*/React.createElement("div", null, sectionTitle('Upcoming events'), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-xs)'
    }
  }, events.map((e, i) => /*#__PURE__*/React.createElement("div", {
    key: e.id,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 14,
      padding: '14px 18px',
      borderTop: i ? '1px solid var(--border-subtle)' : 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 10,
      height: 10,
      borderRadius: 999,
      background: `var(--hall-${e.hall.toLowerCase()})`,
      flex: 'none'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0,
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-md)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, e.name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      color: 'var(--text-muted)',
      marginTop: 2
    }
  }, e.id, " \xB7 ", e.hall, " Hall \xB7 ", e.date, " \xB7 ", e.attendees, " pax")), /*#__PURE__*/React.createElement(StatusPill, {
    status: e.status,
    size: "sm"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 60,
      textAlign: 'right',
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      color: e.readiness >= 80 ? 'var(--hall-green-ink)' : e.readiness >= 50 ? 'var(--hall-yellow-ink)' : 'var(--status-conflict)'
    }
  }, e.readiness, "%"))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 28
    }
  }, /*#__PURE__*/React.createElement("div", null, sectionTitle('Needs attention'), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, alerts.map((a, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      gap: 12,
      padding: '13px 15px',
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderLeft: `3px solid var(--status-${a.tone})`,
      borderRadius: 'var(--radius-sm)',
      boxShadow: 'var(--shadow-xs)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: `var(--status-${a.tone})`,
      marginTop: 1
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "alert-triangle",
    size: 17
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, a.title), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)',
      marginTop: 3,
      lineHeight: 1.45
    }
  }, a.body)))))), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--concrete-900)',
      borderRadius: 'var(--radius-md)',
      padding: '20px',
      color: '#fff',
      display: 'flex',
      alignItems: 'center',
      gap: 18
    }
  }, /*#__PURE__*/React.createElement(ReadinessMeter, {
    value: 66,
    label: "Venue avg",
    size: 86
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-lg)',
      fontWeight: 600
    }
  }, "Flowchestra Copilot"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--concrete-300)',
      margin: '4px 0 12px',
      lineHeight: 1.45
    }
  }, "\u201CCan we host 220 people next Friday?\u201D \u2014 get an instant feasibility answer."), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    size: "sm",
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "sparkles",
      size: 15
    }),
    onClick: () => goTo('intake')
  }, "New request"))))));
}
window.DashboardScreen = DashboardScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/DashboardScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/Icon.jsx
try { (() => {
// Icon.jsx — small set of Lucide-derived stroke icons (ISC).
// Stroke 1.75, currentColor. Keeps the kit dependency-free.
const ICON_PATHS = {
  'layout-grid': '<rect width="7" height="7" x="3" y="3" rx="1"/><rect width="7" height="7" x="14" y="3" rx="1"/><rect width="7" height="7" x="14" y="14" rx="1"/><rect width="7" height="7" x="3" y="14" rx="1"/>',
  'sparkles': '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>',
  'package': '<path d="M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z"/><path d="M12 22V12"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="m7.5 4.27 9 5.15"/>',
  'list-checks': '<path d="m3 17 2 2 4-4"/><path d="m3 7 2 2 4-4"/><path d="M13 6h8"/><path d="M13 12h8"/><path d="M13 18h8"/>',
  'search': '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
  'plus': '<path d="M5 12h14"/><path d="M12 5v14"/>',
  'check': '<path d="M20 6 9 17l-5-5"/>',
  'alert-triangle': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  'chevron-right': '<path d="m9 18 6-6-6-6"/>',
  'users': '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  'clock': '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  'map-pin': '<path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
  'calendar': '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>',
  'bell': '<path d="M10.268 21a2 2 0 0 0 3.464 0"/><path d="M3.262 15.326A1 1 0 0 0 4 17h16a1 1 0 0 0 .74-1.673C19.41 13.956 18 12.499 18 8A6 6 0 0 0 6 8c0 4.499-1.41 5.956-2.738 7.326"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  'send': '<path d="M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z"/><path d="m21.854 2.147-10.94 10.939"/>',
  'qr-code': '<rect width="5" height="5" x="3" y="3" rx="1"/><rect width="5" height="5" x="16" y="3" rx="1"/><rect width="5" height="5" x="3" y="16" rx="1"/><path d="M21 16h-3a2 2 0 0 0-2 2v3"/><path d="M21 21v.01"/><path d="M12 7v3a2 2 0 0 1-2 2H7"/><path d="M3 12h.01"/><path d="M12 3h.01"/><path d="M12 16v.01"/><path d="M16 12h1"/><path d="M21 12v.01"/><path d="M12 21v-1"/>',
  'file-text': '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  'message-square': '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  'zap': '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  'check-circle': '<path d="M21.801 10A10 10 0 1 1 17 3.335"/><path d="m9 11 3 3L22 4"/>',
  'x': '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  'menu': '<path d="M4 12h16"/><path d="M4 6h16"/><path d="M4 18h16"/>',
  'chevron-down': '<path d="m6 9 6 6 6-6"/>',
  'layers': '<path d="M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z"/><path d="M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12"/><path d="M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17"/>',
  'shield': '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  'mail': '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  'trending-up': '<path d="M16 7h6v6"/><path d="m22 7-8.5 8.5-5-5L2 17"/>',
  'workflow': '<rect width="8" height="8" x="3" y="3" rx="2"/><path d="M7 11v4a2 2 0 0 0 2 2h4"/><rect width="8" height="8" x="13" y="13" rx="2"/>'
};
function Icon({
  name,
  size = 18,
  color = 'currentColor',
  strokeWidth = 1.75,
  style = {}
}) {
  return /*#__PURE__*/React.createElement("svg", {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: color,
    strokeWidth: strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    style: {
      flex: 'none',
      display: 'block',
      ...style
    },
    dangerouslySetInnerHTML: {
      __html: ICON_PATHS[name] || ''
    }
  });
}
window.Icon = Icon;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/Icon.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/IntakeScreen.jsx
try { (() => {
// IntakeScreen.jsx — AI request intake → venue match → quote → reserve.
function IntakeScreen({
  store
}) {
  const {
    useState
  } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    Button,
    Input,
    Select,
    HallCard,
    StatusPill,
    Badge
  } = DS;
  const {
    goTo,
    inventory,
    setInventory,
    events,
    setEvents
  } = store;
  const [text, setText] = useState('I want to organize a startup conference for 180 people on October 15, 09:00–17:00. We need a stage, a projector and 3 microphones.');
  const [step, setStep] = useState(0); // 0 input, 1 parsing, 2 parsed+match, 3 quoted, 4 done
  const [hall, setHall] = useState('Blue');
  const parse = () => {
    setStep(1);
    setTimeout(() => setStep(2), 900);
  };
  const parsed = {
    type: 'Conference',
    attendees: 180,
    date: '15 Oct 2026',
    duration: '8h',
    needs: ['Stage', 'Projector ×1', 'Microphones ×3', 'Chairs ×180', 'Registration desk']
  };
  const matches = {
    Blue: 92,
    Orange: 74,
    Green: 58,
    Yellow: 41
  };
  const caps = {
    Blue: 220,
    Orange: 160,
    Green: 120,
    Yellow: 80
  };
  const quote = [{
    k: 'Venue — Blue Hall (8h)',
    v: 800
  }, {
    k: 'AV package (projector + 3 mics + stage)',
    v: 200
  }, {
    k: 'Staffing — 4 crew',
    v: 150
  }, {
    k: 'Cleaning & teardown',
    v: 100
  }];
  const total = quote.reduce((s, x) => s + x.v, 0);
  const approve = () => {
    setInventory({
      ...inventory,
      chairs: {
        ...inventory.chairs,
        reserved: Math.min(inventory.chairs.total, inventory.chairs.reserved + 180)
      },
      mics: {
        ...inventory.mics,
        reserved: Math.min(inventory.mics.total, inventory.mics.reserved + 3)
      },
      projectors: {
        ...inventory.projectors,
        reserved: Math.min(inventory.projectors.total, inventory.projectors.reserved + 1)
      }
    });
    setEvents([{
      id: 'EVT-207',
      name: 'Startup Conference ’26',
      hall,
      date: '15 Oct',
      status: 'reserved',
      attendees: 180,
      readiness: 78
    }, ...events]);
    setStep(4);
  };
  const Step = ({
    n,
    title,
    children,
    active
  }) => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 16,
      opacity: active ? 1 : 0.4,
      transition: 'opacity var(--dur-slow)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      flex: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 30,
      height: 30,
      borderRadius: 999,
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      background: active ? 'var(--concrete-900)' : 'var(--concrete-200)',
      color: active ? '#fff' : 'var(--text-muted)'
    }
  }, n), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 2,
      flex: 1,
      background: 'var(--border-subtle)',
      marginTop: 6
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      paddingBottom: 28
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-lg)',
      fontWeight: 600,
      color: 'var(--text-strong)',
      marginBottom: 12
    }
  }, title), children));
  const card = {
    background: 'var(--surface-card)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--shadow-xs)'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 880,
      margin: '0 auto'
    }
  }, /*#__PURE__*/React.createElement(Step, {
    n: 1,
    title: "Describe the event",
    active: true
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 18
    }
  }, /*#__PURE__*/React.createElement("textarea", {
    value: text,
    onChange: e => setText(e.target.value),
    rows: 3,
    style: {
      width: '100%',
      border: '1px solid var(--border-default)',
      borderRadius: 'var(--radius-sm)',
      padding: 12,
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-md)',
      color: 'var(--text-strong)',
      resize: 'vertical',
      boxSizing: 'border-box',
      outline: 'none'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 14
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--text-muted)'
    }
  }, "No forms, no emails \u2014 just describe it."), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "sparkles",
      size: 16
    }),
    onClick: parse
  }, step === 1 ? 'Reading…' : 'Parse with AI')))), /*#__PURE__*/React.createElement(Step, {
    n: 2,
    title: "Backstage understood",
    active: step >= 2
  }, step >= 2 && /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4,1fr)',
      gap: 14,
      marginBottom: 16
    }
  }, [['Type', parsed.type], ['Attendees', parsed.attendees], ['Date', parsed.date], ['Duration', parsed.duration]].map(([k, v]) => /*#__PURE__*/React.createElement("div", {
    key: k
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--text-muted)',
      fontWeight: 600
    }
  }, k), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-xl)',
      fontWeight: 600,
      color: 'var(--text-strong)',
      marginTop: 4
    }
  }, v)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      flexWrap: 'wrap'
    }
  }, parsed.needs.map(n => /*#__PURE__*/React.createElement(Badge, {
    key: n,
    tone: "blue"
  }, n))))), /*#__PURE__*/React.createElement(Step, {
    n: 3,
    title: "Recommended hall",
    active: step >= 2
  }, step >= 2 && /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4,1fr)',
      gap: 12
    }
  }, ['Blue', 'Orange', 'Green', 'Yellow'].map(h => /*#__PURE__*/React.createElement(HallCard, {
    key: h,
    hall: h,
    capacity: caps[h],
    status: h === 'Yellow' ? 'available' : h === 'Orange' ? 'available' : 'available',
    match: matches[h],
    selected: hall === h,
    onClick: () => setHall(h)
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)',
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 16,
    color: "var(--hall-green)"
  }), hall, " Hall fits 180 in theater layout with ", caps[hall] - 180, " seats to spare. Available 15 Oct.", step < 3 && /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "sm",
    style: {
      marginLeft: 'auto'
    },
    onClick: () => setStep(3),
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "file-text",
      size: 15
    })
  }, "Generate proposal")))), /*#__PURE__*/React.createElement(Step, {
    n: 4,
    title: "Proposal & assets",
    active: step >= 3
  }, step >= 3 && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 300px',
      gap: 16,
      alignItems: 'start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 18
    }
  }, quote.map(q => /*#__PURE__*/React.createElement("div", {
    key: q.k,
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '9px 0',
      borderBottom: '1px solid var(--border-subtle)',
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)'
    }
  }, /*#__PURE__*/React.createElement("span", null, q.k), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      color: 'var(--text-strong)'
    }
  }, "\u20AC", q.v))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      paddingTop: 12,
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 'var(--text-xl)',
      color: 'var(--text-strong)'
    }
  }, /*#__PURE__*/React.createElement("span", null, "Total"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)'
    }
  }, "\u20AC", total.toLocaleString()))), /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--text-muted)',
      fontWeight: 600,
      marginBottom: 12
    }
  }, "To reserve"), [['180 chairs', 'available'], ['3 microphones', 'available'], ['1 projector', 'available'], ['Stage modules', 'available']].map(([k, s]) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--text-strong)'
    }
  }, k), /*#__PURE__*/React.createElement(StatusPill, {
    status: s,
    size: "sm"
  }))), step < 4 ? /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    style: {
      marginTop: 6
    },
    onClick: approve,
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "check",
      size: 16
    })
  }, "Approve & reserve") : /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      color: 'var(--hall-green-ink)',
      fontWeight: 600,
      fontSize: 'var(--text-sm)',
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 16,
    color: "var(--hall-green)"
  }), "Reserved & scheduled"), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    onClick: () => goTo('planner'),
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 16
    })
  }, "View operations plan"))))));
}
window.IntakeScreen = IntakeScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/IntakeScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/InventoryScreen.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
// InventoryScreen.jsx — asset tracking with live availability.
function InventoryScreen({
  store
}) {
  const {
    useState
  } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    StatCard,
    AssetRow,
    Button,
    Badge
  } = DS;
  const {
    inventory
  } = store;
  const cats = [{
    key: 'chairs',
    label: 'Chairs',
    accent: 'var(--hall-yellow)'
  }, {
    key: 'tables',
    label: 'Tables',
    accent: 'var(--hall-orange)'
  }, {
    key: 'mics',
    label: 'Microphones',
    accent: 'var(--hall-blue)'
  }, {
    key: 'screens',
    label: 'Screens',
    accent: 'var(--hall-green)'
  }];
  const rows = [{
    id: 'CHAIR-001',
    name: 'Stacking chair (batch A)',
    location: 'Storage Room A',
    status: 'available',
    qty: 70
  }, {
    id: 'CHAIR-002',
    name: 'Stacking chair (batch B)',
    location: 'Blue Hall',
    status: 'reserved',
    qty: 180
  }, {
    id: 'TABLE-055',
    name: 'Folding table 180cm',
    location: 'Storage Room B',
    status: 'available',
    qty: 12
  }, {
    id: 'MIC-012',
    name: 'Wireless handheld mic',
    location: 'Blue Hall',
    status: 'reserved',
    qty: 3
  }, {
    id: 'MIC-015',
    name: 'Lavalier mic',
    location: 'AV Cabinet',
    status: 'available',
    qty: 4
  }, {
    id: 'PROJ-004',
    name: 'Laser projector 6000lm',
    location: 'Green Hall',
    status: 'setup',
    qty: 1
  }, {
    id: 'SCRN-002',
    name: 'Projection screen 4m',
    location: 'Storage Room B',
    status: 'available',
    qty: 5
  }, {
    id: 'STAGE-01',
    name: 'Stage module 2×1m',
    location: 'Orange Hall',
    status: 'conflict',
    qty: 8
  }];
  const [filter, setFilter] = useState('all');
  const FILTERS = ['all', 'available', 'reserved', 'setup', 'conflict'];
  const shown = filter === 'all' ? rows : rows.filter(r => r.status === filter);
  const headCol = {
    fontSize: 'var(--text-2xs)',
    textTransform: 'uppercase',
    letterSpacing: 'var(--tracking-label)',
    color: 'var(--text-muted)',
    fontWeight: 600
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 'var(--content-max)',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 24
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4,1fr)',
      gap: 14
    }
  }, cats.map(c => {
    const inv = inventory[c.key];
    const free = inv.total - inv.reserved;
    return /*#__PURE__*/React.createElement(StatCard, {
      key: c.key,
      label: c.label,
      value: free,
      unit: `free of ${inv.total}`,
      delta: `${inv.reserved} reserved`,
      accent: c.accent
    });
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6
    }
  }, FILTERS.map(f => /*#__PURE__*/React.createElement("button", {
    key: f,
    onClick: () => setFilter(f),
    style: {
      padding: '6px 12px',
      borderRadius: 'var(--radius-pill)',
      cursor: 'pointer',
      border: '1px solid ' + (filter === f ? 'var(--concrete-900)' : 'var(--border-default)'),
      background: filter === f ? 'var(--concrete-900)' : 'var(--surface-card)',
      color: filter === f ? '#fff' : 'var(--text-body)',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      textTransform: 'capitalize'
    }
  }, f))), /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "sm",
    style: {
      marginLeft: 'auto'
    },
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "qr-code",
      size: 16
    }),
    onClick: () => store.notify('Scan mode', 'Open the mobile app to scan an asset QR tag.', 'info')
  }, "Scan asset"), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "sm",
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "plus",
      size: 16
    }),
    onClick: () => store.notify('Asset added', 'A new asset has been added to inventory.')
  }, "Add asset")), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-xs)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '108px 1fr 150px 116px 56px',
      gap: 12,
      padding: '11px 16px',
      background: 'var(--surface-sunken)',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: headCol
  }, "Asset ID"), /*#__PURE__*/React.createElement("span", {
    style: headCol
  }, "Name"), /*#__PURE__*/React.createElement("span", {
    style: headCol
  }, "Location"), /*#__PURE__*/React.createElement("span", {
    style: headCol
  }, "Status"), /*#__PURE__*/React.createElement("span", {
    style: {
      ...headCol,
      textAlign: 'right'
    }
  }, "Qty")), shown.map(r => /*#__PURE__*/React.createElement(AssetRow, _extends({
    key: r.id
  }, r))), shown.length === 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 24,
      textAlign: 'center',
      color: 'var(--text-muted)',
      fontSize: 'var(--text-sm)'
    }
  }, "No assets in this state."))));
}
window.InventoryScreen = InventoryScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/InventoryScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/PlannerScreen.jsx
try { (() => {
// PlannerScreen.jsx — auto-generated operational plan with task timeline.
function PlannerScreen({
  store
}) {
  const {
    useState
  } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    ReadinessMeter,
    Avatar,
    StatusPill,
    Badge
  } = DS;
  const PHASES = [{
    label: 'T–7 days',
    items: [{
      t: 'Confirm final attendee count',
      who: 'Elira Hoxha',
      done: true
    }, {
      t: 'Confirm catering order',
      who: 'Mira Dervishi',
      done: true
    }]
  }, {
    label: 'T–2 days',
    items: [{
      t: 'Relocate 180 chairs to Blue Hall',
      who: 'Genti Berisha',
      done: true
    }, {
      t: 'Build stage & install projector',
      who: 'Arben Krasniqi',
      done: false
    }, {
      t: 'Mic check — 3 wireless units',
      who: 'Arben Krasniqi',
      done: false
    }]
  }, {
    label: 'Event day · 15 Oct',
    items: [{
      t: 'Set up registration desk (08:00)',
      who: 'Mira Dervishi',
      done: false
    }, {
      t: 'Sound & AV final check (08:30)',
      who: 'Arben Krasniqi',
      done: false
    }, {
      t: 'Open doors (09:00)',
      who: 'Elira Hoxha',
      done: false
    }]
  }, {
    label: 'Post-event',
    items: [{
      t: 'Teardown & equipment collection',
      who: 'Genti Berisha',
      done: false
    }, {
      t: 'Inventory verification (QR scan)',
      who: 'Genti Berisha',
      done: false
    }, {
      t: 'Deep clean Blue Hall',
      who: 'Mira Dervishi',
      done: false
    }]
  }];
  const [phases, setPhases] = useState(PHASES);
  const toggle = (pi, ii) => setPhases(p => p.map((ph, i) => i !== pi ? ph : {
    ...ph,
    items: ph.items.map((it, j) => j !== ii ? it : {
      ...it,
      done: !it.done
    })
  }));
  const all = phases.flatMap(p => p.items);
  const done = all.filter(i => i.done).length;
  const pct = Math.round(done / all.length * 100);
  const card = {
    background: 'var(--surface-card)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--shadow-xs)'
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 980,
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 24
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 22,
      display: 'flex',
      alignItems: 'center',
      gap: 22
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 8,
      alignSelf: 'stretch',
      borderRadius: 999,
      background: 'var(--hall-blue)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("h2", {
    style: {
      margin: 0,
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-2xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      letterSpacing: 'var(--tracking-tight)'
    }
  }, "Startup Conference \u201926"), /*#__PURE__*/React.createElement(StatusPill, {
    status: "reserved"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-muted)',
      marginTop: 6
    }
  }, "EVT-207 \xB7 Blue Hall \xB7 15 Oct 2026 \xB7 180 pax \xB7 \u20AC1,150"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "blue"
  }, "Conference"), /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "180 chairs"), /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "3 mics"), /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "1 projector"))), /*#__PURE__*/React.createElement(ReadinessMeter, {
    value: pct,
    label: "Plan complete"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 18
    }
  }, phases.map((ph, pi) => /*#__PURE__*/React.createElement("div", {
    key: ph.label
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      marginBottom: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-md)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, ph.label), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      height: 1,
      background: 'var(--border-subtle)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      color: 'var(--text-muted)'
    }
  }, ph.items.filter(i => i.done).length, "/", ph.items.length)), /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      overflow: 'hidden'
    }
  }, ph.items.map((it, ii) => /*#__PURE__*/React.createElement("div", {
    key: ii,
    onClick: () => toggle(pi, ii),
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 13,
      padding: '12px 16px',
      borderTop: ii ? '1px solid var(--border-subtle)' : 'none',
      cursor: 'pointer'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 20,
      height: 20,
      borderRadius: 'var(--radius-xs)',
      border: '1.5px solid ' + (it.done ? 'var(--hall-green)' : 'var(--border-strong)'),
      background: it.done ? 'var(--hall-green)' : 'transparent',
      display: 'grid',
      placeItems: 'center',
      flex: 'none'
    }
  }, it.done && /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 13,
    color: "#fff",
    strokeWidth: 2.5
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontSize: 'var(--text-md)',
      color: it.done ? 'var(--text-muted)' : 'var(--text-strong)',
      textDecoration: it.done ? 'line-through' : 'none'
    }
  }, it.t), /*#__PURE__*/React.createElement(Avatar, {
    name: it.who,
    size: 26
  }))))))));
}
window.PlannerScreen = PlannerScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/PlannerScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/SettingsScreen.jsx
try { (() => {
// SettingsScreen.jsx — multi-tenant management: workspace, team (RBAC), spaces.
function SettingsScreen({
  store
}) {
  const {
    useState
  } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    Button,
    Badge,
    Avatar,
    Input,
    Select,
    StatusPill
  } = DS;
  const tenant = store && store.tenant || {
    name: 'Pyramid of Tirana',
    plan: 'Full Pyramid'
  };
  const [tab, setTab] = useState('team');
  const members = [{
    name: 'Elira Hoxha',
    email: 'elira@pyramid.al',
    role: 'owner',
    status: 'available'
  }, {
    name: 'Genti Berisha',
    email: 'genti@pyramid.al',
    role: 'ops',
    status: 'available'
  }, {
    name: 'Arben Krasniqi',
    email: 'arben@pyramid.al',
    role: 'crew',
    status: 'setup'
  }, {
    name: 'Mira Dervishi',
    email: 'mira@pyramid.al',
    role: 'ops',
    status: 'available'
  }, {
    name: 'Driton Leka',
    email: 'driton@pyramid.al',
    role: 'viewer',
    status: 'pending'
  }];
  const roleTone = {
    owner: 'blue',
    admin: 'blue',
    ops: 'green',
    crew: 'orange',
    viewer: 'neutral'
  };
  const roles = [['owner', 'Billing, settings, manage admins, delete workspace'], ['admin', 'Manage members, spaces & asset catalog, approve events'], ['ops', 'Create, match, quote events; reserve assets; plan tasks'], ['crew', 'View assigned tasks, scan & move assets, read alerts'], ['viewer', 'Read-only dashboards']];
  const spaces = [{
    name: 'Blue Hall',
    color: 'blue',
    cap: 220,
    kind: 'Hall · Floor 0'
  }, {
    name: 'Orange Hall',
    color: 'orange',
    cap: 160,
    kind: 'Hall · Floor 0'
  }, {
    name: 'Green Hall',
    color: 'green',
    cap: 120,
    kind: 'Hall · Floor −1'
  }, {
    name: 'Yellow Hall',
    color: 'yellow',
    cap: 80,
    kind: 'Hall · Floor −1'
  }, {
    name: 'Main Entrance',
    color: 'blue',
    cap: 300,
    kind: 'Transitional · Floor 0'
  }];
  const card = {
    background: 'var(--surface-card)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-md)',
    boxShadow: 'var(--shadow-xs)'
  };
  const head = {
    fontSize: 'var(--text-2xs)',
    textTransform: 'uppercase',
    letterSpacing: 'var(--tracking-label)',
    color: 'var(--text-muted)',
    fontWeight: 600
  };
  const TABS = [['team', 'Team & roles'], ['workspace', 'Workspace'], ['spaces', 'Spaces']];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 980,
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6
    }
  }, TABS.map(([id, label]) => /*#__PURE__*/React.createElement("button", {
    key: id,
    onClick: () => setTab(id),
    style: {
      padding: '8px 14px',
      borderRadius: 'var(--radius-pill)',
      cursor: 'pointer',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      border: '1px solid ' + (tab === id ? 'var(--tenant-accent)' : 'var(--border-default)'),
      background: tab === id ? 'var(--tenant-accent)' : 'var(--surface-card)',
      color: tab === id ? '#fff' : 'var(--text-body)'
    }
  }, label))), tab === 'team' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1.5fr 1fr',
      gap: 22,
      alignItems: 'start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 18px',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-lg)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, "Members"), /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "primary",
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "plus",
      size: 15
    }),
    onClick: () => store.notify('Invite sent', 'An invitation email is on its way.')
  }, "Invite")), members.map((m, i) => /*#__PURE__*/React.createElement("div", {
    key: m.email,
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 110px 90px',
      alignItems: 'center',
      gap: 12,
      padding: '12px 18px',
      borderTop: i ? '1px solid var(--border-subtle)' : 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 11,
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement(Avatar, {
    name: m.name,
    size: 34
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      minWidth: 0
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-md)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, m.name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)',
      whiteSpace: 'nowrap',
      overflow: 'hidden',
      textOverflow: 'ellipsis'
    }
  }, m.email))), /*#__PURE__*/React.createElement(Badge, {
    tone: roleTone[m.role]
  }, m.role), /*#__PURE__*/React.createElement(StatusPill, {
    status: m.status,
    size: "sm"
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: head
  }, "Roles (RBAC)"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 12,
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, roles.map(([r, d]) => /*#__PURE__*/React.createElement("div", {
    key: r
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: roleTone[r]
  }, r), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)',
      marginTop: 5,
      lineHeight: 1.4
    }
  }, d)))))), tab === 'workspace' && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 22,
      alignItems: 'start'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: head
  }, "Workspace"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16,
      marginTop: 14
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Workspace name",
    defaultValue: tenant.name
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Public booking slug",
    defaultValue: "pyramid",
    hint: "flowchestra.com/book/pyramid"
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-xs)',
      fontWeight: 600,
      color: 'var(--text-body)',
      marginBottom: 8
    }
  }, "Workspace accent"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, ['blue', 'orange', 'green', 'yellow'].map(c => /*#__PURE__*/React.createElement("span", {
    key: c,
    style: {
      width: 32,
      height: 32,
      borderRadius: 'var(--radius-sm)',
      background: `var(--hall-${c})`,
      boxShadow: c === 'blue' ? '0 0 0 2px var(--surface-card), 0 0 0 4px var(--hall-blue)' : 'none',
      cursor: 'pointer'
    }
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      paddingTop: 16,
      borderTop: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--text-muted)',
      fontWeight: 600,
      marginBottom: 12
    }
  }, "Localization"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Select, {
    label: "Default language",
    options: ['English', 'Shqip (Albanian)']
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Currency",
    defaultValue: tenant.currency || 'EUR'
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Timezone",
    defaultValue: tenant.tz || 'Europe/Tirane'
  })))))), /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 20
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: head
  }, "Plan & billing"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 8,
      margin: '14px 0 6px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-2xl)',
      fontWeight: 700,
      color: 'var(--text-strong)'
    }
  }, tenant.plan), /*#__PURE__*/React.createElement(Badge, {
    tone: "green",
    solid: true
  }, "Active")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)',
      lineHeight: 1.5
    }
  }, "All four halls + in-between spaces, live conflict detection, QR asset tracking, unlimited staff."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      marginTop: 18
    }
  }, /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "secondary",
    onClick: () => store.notify('Billing portal', 'Opening your billing portal…', 'info')
  }, "Manage billing"), /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "ghost",
    onClick: () => store.goTo('billing')
  }, "View invoices")), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 18,
      paddingTop: 16,
      borderTop: '1px solid var(--border-subtle)',
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "shield",
    size: 18,
    color: "var(--hall-green)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)'
    }
  }, "SSO & audit log available on Multi-venue")))), tab === 'spaces' && /*#__PURE__*/React.createElement("div", {
    style: card
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '14px 18px',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-lg)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, "Spaces"), /*#__PURE__*/React.createElement(Button, {
    size: "sm",
    variant: "primary",
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "plus",
      size: 15
    }),
    onClick: () => store.notify('Space added', 'Configure its capacity and color.')
  }, "Add space")), spaces.map((s, i) => /*#__PURE__*/React.createElement("div", {
    key: s.name,
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 160px 90px',
      alignItems: 'center',
      gap: 12,
      padding: '13px 18px',
      borderTop: i ? '1px solid var(--border-subtle)' : 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 12,
      height: 28,
      borderRadius: 'var(--radius-xs)',
      background: `var(--hall-${s.color})`
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-md)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, s.name)), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-muted)'
    }
  }, s.kind), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-strong)',
      textAlign: 'right'
    }
  }, "cap. ", s.cap)))));
}
window.SettingsScreen = SettingsScreen;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/SettingsScreen.jsx", error: String((e && e.message) || e) }); }

// ui_kits/backstage/i18n.js
try { (() => {
// i18n.js — Flowchestra localization. en + sq (Albanian) for the console
// chrome, plus per-tenant currency/timezone formatters. window.FlowI18n.
(function () {
  const dict = {
    en: {
      'nav.dashboard': 'Mission Control',
      'nav.intake': 'New Request',
      'nav.copilot': 'Copilot',
      'nav.calendar': 'Calendar',
      'nav.inventory': 'Inventory',
      'nav.planner': 'Operations',
      'nav.analytics': 'Analytics',
      'nav.billing': 'Billing',
      'nav.audit': 'Audit Log',
      'nav.settings': 'Settings & Team',
      'title.dashboard': 'Mission Control',
      'title.intake': 'New Event Request',
      'title.copilot': 'Flowchestra Copilot',
      'title.calendar': 'Calendar',
      'title.inventory': 'Asset Inventory',
      'title.planner': 'Operations Planner',
      'title.analytics': 'Analytics & Reports',
      'title.billing': 'Billing & Invoices',
      'title.audit': 'Audit Log',
      'title.settings': 'Settings & Team',
      'search': 'Search events, assets, spaces…',
      'notifications': 'Notifications',
      'markAllRead': 'Mark all read',
      'onShift': 'On shift',
      'workspaces': 'Your workspaces',
      'addVenue': 'Add a venue',
      'poweredBy': 'Powered by Flowchestra'
    },
    sq: {
      'nav.dashboard': 'Qendra e Kontrollit',
      'nav.intake': 'Kërkesë e Re',
      'nav.copilot': 'Kopiloti',
      'nav.calendar': 'Kalendari',
      'nav.inventory': 'Inventari',
      'nav.planner': 'Operacionet',
      'nav.analytics': 'Analitika',
      'nav.billing': 'Faturimi',
      'nav.audit': 'Regjistri',
      'nav.settings': 'Cilësimet & Ekipi',
      'title.dashboard': 'Qendra e Kontrollit',
      'title.intake': 'Kërkesë e Re për Event',
      'title.copilot': 'Kopiloti Flowchestra',
      'title.calendar': 'Kalendari',
      'title.inventory': 'Inventari i Aseteve',
      'title.planner': 'Planifikuesi i Operacioneve',
      'title.analytics': 'Analitika & Raportet',
      'title.billing': 'Faturimi & Faturat',
      'title.audit': 'Regjistri i Auditimit',
      'title.settings': 'Cilësimet & Ekipi',
      'search': 'Kërko evente, asete, hapësira…',
      'notifications': 'Njoftimet',
      'markAllRead': 'Shëno të gjitha si të lexuara',
      'onShift': 'Në turn',
      'workspaces': 'Hapësirat tuaja',
      'addVenue': 'Shto një vend',
      'poweredBy': 'Mundësuar nga Flowchestra'
    }
  };
  const localeMap = {
    en: 'en-GB',
    sq: 'sq-AL'
  };
  window.FlowI18n = {
    locales: [{
      id: 'en',
      label: 'EN'
    }, {
      id: 'sq',
      label: 'SQ'
    }],
    t(locale, key) {
      return dict[locale] && dict[locale][key] || dict.en[key] || key;
    },
    // currency formatter bound to the active tenant
    money(store) {
      const t = store && store.tenant || {};
      const cur = t.currency || 'EUR';
      const loc = localeMap[store && store.locale || 'en'] || 'en-GB';
      return n => new Intl.NumberFormat(loc, {
        style: 'currency',
        currency: cur,
        maximumFractionDigits: 0
      }).format(n);
    }
  };
})();
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/backstage/i18n.js", error: String((e && e.message) || e) }); }

// ui_kits/mobile/MobileApp.jsx
try { (() => {
// MobileApp.jsx — Pyramid Backstage mobile (on-the-floor staff app).
// Custom branded UI inside the iOS bezel. Tabs: Today, Scan, Alerts, Ask.
const {
  useState
} = React;
const MDS = window.PyramidBackstageDesignSystem_a16016;
const TABS = [{
  id: 'today',
  label: 'Today',
  icon: 'list-checks'
}, {
  id: 'scan',
  label: 'Scan',
  icon: 'qr-code'
}, {
  id: 'alerts',
  label: 'Alerts',
  icon: 'bell'
}, {
  id: 'ask',
  label: 'Ask',
  icon: 'message-square'
}];
function MobileHeader({
  title,
  sub
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 'none',
      background: 'var(--concrete-900)',
      color: '#fff',
      padding: '56px 20px 16px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/flowchestra-mark.svg",
    width: "24",
    height: "24",
    alt: "",
    style: {
      filter: 'brightness(2.4)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 'var(--text-lg)',
      letterSpacing: 'var(--tracking-tight)'
    }
  }, title), sub && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-xs)',
      color: 'var(--concrete-400)',
      marginTop: 1
    }
  }, sub)), /*#__PURE__*/React.createElement(MDS.Avatar, {
    name: "Genti Berisha",
    size: 32
  })));
}

// ---------- Today ----------
function TodayView() {
  const {
    StatusPill,
    Avatar
  } = MDS;
  const [tasks, setTasks] = useState([{
    t: 'Relocate 180 chairs → Blue Hall',
    tag: 'Blue',
    done: true
  }, {
    t: 'Build stage & install projector',
    tag: 'Blue',
    done: false
  }, {
    t: 'Mic check — 3 wireless units',
    tag: 'Blue',
    done: false
  }, {
    t: 'Move 70 chairs ← Yellow storage',
    tag: 'Orange',
    done: false
  }, {
    t: 'Prep registration desk',
    tag: 'Green',
    done: false
  }]);
  const toggle = i => setTasks(t => t.map((x, j) => j === i ? {
    ...x,
    done: !x.done
  } : x));
  const done = tasks.filter(t => t.done).length;
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      padding: 16,
      marginBottom: 16,
      boxShadow: 'var(--shadow-xs)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--text-muted)',
      fontWeight: 600
    }
  }, "My tasks today"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-3xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      marginTop: 4
    }
  }, done, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-xl)',
      color: 'var(--text-muted)'
    }
  }, "/", tasks.length))), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 56,
      height: 56,
      position: 'relative'
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "56",
    height: "56",
    style: {
      transform: 'rotate(-90deg)'
    }
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "28",
    cy: "28",
    r: "24",
    fill: "none",
    stroke: "var(--concrete-200)",
    strokeWidth: "6"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "28",
    cy: "28",
    r: "24",
    fill: "none",
    stroke: "var(--hall-green)",
    strokeWidth: "6",
    strokeLinecap: "round",
    strokeDasharray: 2 * Math.PI * 24,
    strokeDashoffset: 2 * Math.PI * 24 * (1 - done / tasks.length)
  }))))), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--text-muted)',
      fontWeight: 600,
      marginBottom: 10
    }
  }, "Setup checklist"), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-xs)'
    }
  }, tasks.map((t, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    onClick: () => toggle(i),
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '13px 14px',
      borderTop: i ? '1px solid var(--border-subtle)' : 'none'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 22,
      height: 22,
      borderRadius: 'var(--radius-xs)',
      border: '1.5px solid ' + (t.done ? 'var(--hall-green)' : 'var(--border-strong)'),
      background: t.done ? 'var(--hall-green)' : 'transparent',
      display: 'grid',
      placeItems: 'center',
      flex: 'none'
    }
  }, t.done && /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 14,
    color: "#fff",
    strokeWidth: 2.5
  })), /*#__PURE__*/React.createElement("span", {
    style: {
      flex: 1,
      fontSize: 'var(--text-md)',
      color: t.done ? 'var(--text-muted)' : 'var(--text-strong)',
      textDecoration: t.done ? 'line-through' : 'none',
      lineHeight: 1.3
    }
  }, t.t), /*#__PURE__*/React.createElement("span", {
    style: {
      width: 9,
      height: 9,
      borderRadius: 999,
      background: `var(--hall-${t.tag.toLowerCase()})`,
      flex: 'none'
    }
  })))));
}

// ---------- Scan ----------
function ScanView() {
  const {
    Button,
    StatusPill
  } = MDS;
  const [state, setState] = useState('idle'); // idle, scanned, moved
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      background: 'var(--concrete-900)',
      height: 300,
      display: 'grid',
      placeItems: 'center',
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 180,
      height: 180,
      position: 'relative'
    }
  }, [['top', 'left'], ['top', 'right'], ['bottom', 'left'], ['bottom', 'right']].map(([v, h], i) => /*#__PURE__*/React.createElement("span", {
    key: i,
    style: {
      position: 'absolute',
      [v]: 0,
      [h]: 0,
      width: 34,
      height: 34,
      [`border${v[0].toUpperCase() + v.slice(1)}`]: '3px solid var(--hall-blue)',
      [`border${h[0].toUpperCase() + h.slice(1)}`]: '3px solid var(--hall-blue)',
      [`border${v}${h[0].toUpperCase() + h.slice(1)}Radius`]: 8
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      left: 0,
      right: 0,
      top: state === 'idle' ? '50%' : 0,
      height: 2,
      background: 'var(--hall-blue)',
      boxShadow: '0 0 12px var(--hall-blue)',
      transition: 'top 1.4s linear'
    }
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 14,
      left: 0,
      right: 0,
      textAlign: 'center',
      color: 'var(--concrete-300)',
      fontSize: 'var(--text-sm)'
    }
  }, "Point at an asset QR sticker")), state === 'idle' && /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    onClick: () => setState('scanned'),
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "qr-code",
      size: 18
    })
  }, "Scan asset tag"), state !== 'idle' && /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      padding: 16,
      boxShadow: 'var(--shadow-sm)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-muted)'
    }
  }, "CHAIR-002"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-lg)',
      fontWeight: 600,
      color: 'var(--text-strong)',
      marginTop: 2
    }
  }, "Stacking chair \xB7 batch B")), /*#__PURE__*/React.createElement(StatusPill, {
    status: state === 'moved' ? 'reserved' : 'available',
    size: "sm"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '12px 0',
      borderTop: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--text-muted)',
      fontWeight: 600
    }
  }, "From"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-strong)',
      fontWeight: 500,
      marginTop: 2
    }
  }, "Storage A")), /*#__PURE__*/React.createElement(Icon, {
    name: "arrow-right",
    size: 18,
    color: "var(--text-faint)"
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      textAlign: 'right'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--text-muted)',
      fontWeight: 600
    }
  }, "To"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-md)',
      color: state === 'moved' ? 'var(--hall-blue)' : 'var(--text-strong)',
      fontWeight: 600,
      marginTop: 2
    }
  }, "Blue Hall"))), state === 'scanned' ? /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    style: {
      marginTop: 8
    },
    onClick: () => setState('moved'),
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "check",
      size: 16
    })
  }, "Confirm move to Blue Hall") : /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 10,
      display: 'flex',
      alignItems: 'center',
      gap: 8,
      color: 'var(--hall-green-ink)',
      fontWeight: 600,
      fontSize: 'var(--text-sm)',
      justifyContent: 'center'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check-circle",
    size: 17,
    color: "var(--hall-green)"
  }), "Location updated \xB7 reserved for Blue Hall"), state === 'moved' && /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    full: true,
    size: "sm",
    style: {
      marginTop: 8
    },
    onClick: () => setState('idle')
  }, "Scan another")));
}

// ---------- Alerts ----------
function AlertsView() {
  const {
    NotificationItem
  } = MDS;
  const items = [{
    kind: 'conflict',
    icon: 'alert-triangle',
    title: 'Chair shortage',
    body: 'Move 70 chairs from Yellow storage before 14:00.',
    time: '2m',
    unread: true
  }, {
    kind: 'setup',
    icon: 'list-checks',
    title: 'Task assigned to you',
    body: 'Build stage & install projector — Blue Hall.',
    time: '20m',
    unread: true
  }, {
    kind: 'reserved',
    icon: 'check',
    title: 'Reservation confirmed',
    body: 'Startup Conference ’26 is good to go.',
    time: '1h',
    unread: false
  }, {
    kind: 'available',
    icon: 'package',
    title: 'Returned to stock',
    body: '12 folding tables back in Storage B.',
    time: '3h',
    unread: false
  }];
  return /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-card)',
      borderTop: '1px solid var(--border-subtle)'
    }
  }, items.map((n, i) => /*#__PURE__*/React.createElement(NotificationItem, {
    key: i,
    kind: n.kind,
    title: n.title,
    body: n.body,
    time: n.time,
    unread: n.unread,
    icon: /*#__PURE__*/React.createElement(Icon, {
      name: n.icon,
      size: 16
    })
  })));
}

// ---------- Ask ----------
function AskView() {
  const {
    Button
  } = MDS;
  const [asked, setAsked] = useState(false);
  return /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'flex-end',
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--hall-blue)',
      color: '#fff',
      borderRadius: '14px 14px 4px 14px',
      padding: '10px 14px',
      fontSize: 'var(--text-md)',
      maxWidth: '85%'
    }
  }, "Can we fit 90 more people in Green Hall tonight?")), !asked ? /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    onClick: () => setAsked(true),
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "sparkles",
      size: 16
    })
  }, "Ask Backstage") : /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: '14px 14px 14px 4px',
      boxShadow: 'var(--shadow-sm)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      padding: '12px 14px',
      background: 'var(--status-pending-soft)',
      alignItems: 'flex-start'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "alert-triangle",
    size: 18,
    color: "var(--status-pending)",
    style: {
      marginTop: 1
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-md)',
      fontWeight: 700,
      color: 'var(--hall-yellow-ink)'
    }
  }, "Tight \u2014 capacity allows it, seating doesn\u2019t yet.")), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 14,
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)',
      lineHeight: 1.5
    }
  }, "Green Hall holds 120 (currently 30). Adding 90 needs ", /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--text-strong)'
    }
  }, "90 more chairs"), " \u2014 70 free in storage. ", /*#__PURE__*/React.createElement("strong", {
    style: {
      color: 'var(--text-strong)'
    }
  }, "Relocate 20 from Yellow Hall"), " to close the gap.")));
}
function MobileApp() {
  const [tab, setTab] = useState('today');
  const titles = {
    today: ['Pyramid of Tirana', 'Tue · 4 events live'],
    scan: ['Scan & Move', 'Update asset location'],
    alerts: ['Alerts', '2 unread'],
    ask: ['Flowchestra Copilot', 'Instant answers']
  };
  const View = {
    today: TodayView,
    scan: ScanView,
    alerts: AlertsView,
    ask: AskView
  }[tab];
  return /*#__PURE__*/React.createElement("div", {
    "data-tenant": "pyramid",
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--surface-canvas)'
    }
  }, /*#__PURE__*/React.createElement(MobileHeader, {
    title: titles[tab][0],
    sub: titles[tab][1]
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflowY: 'auto'
    }
  }, /*#__PURE__*/React.createElement(View, null)), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 'none',
      display: 'flex',
      background: 'var(--surface-card)',
      borderTop: '1px solid var(--border-subtle)',
      padding: '8px 8px 26px'
    }
  }, TABS.map(t => {
    const active = tab === t.id;
    return /*#__PURE__*/React.createElement("button", {
      key: t.id,
      onClick: () => setTab(t.id),
      style: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 4,
        padding: '6px 0',
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        color: active ? 'var(--tenant-accent)' : 'var(--text-faint)'
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: t.icon,
      size: 22,
      strokeWidth: active ? 2 : 1.75
    }), /*#__PURE__*/React.createElement("span", {
      style: {
        fontFamily: 'var(--font-sans)',
        fontSize: 'var(--text-2xs)',
        fontWeight: active ? 700 : 500
      }
    }, t.label));
  })));
}
window.MobileApp = MobileApp;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/mobile/MobileApp.jsx", error: String((e && e.message) || e) }); }

// ui_kits/mobile/ios-frame.jsx
try { (() => {
// @ds-adherence-ignore -- omelette starter scaffold (raw elements/hex/px by design)

/* BEGIN USAGE */
// iOS.jsx — Simplified iOS 26 (Liquid Glass) device frame
// Based on the iOS 26 UI Kit + Figma status bar spec. No assets, no deps.
// Exports (to window): IOSDevice, IOSStatusBar, IOSNavBar, IOSGlassPill, IOSList, IOSListRow, IOSKeyboard
//
// Usage — wrap your screen content in <IOSDevice> to get the bezel, status bar
// and home indicator (props: title, dark, keyboard):
//
//   <IOSDevice title="Settings">
//     ...your screen content...
//   </IOSDevice>
//   <IOSDevice dark title="Search" keyboard>…</IOSDevice>
/* END USAGE */

// ─────────────────────────────────────────────────────────────
// Status bar
// ─────────────────────────────────────────────────────────────
function IOSStatusBar({
  dark = false,
  time = '9:41'
}) {
  const c = dark ? '#fff' : '#000';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 154,
      alignItems: 'center',
      justifyContent: 'center',
      padding: '21px 24px 19px',
      boxSizing: 'border-box',
      position: 'relative',
      zIndex: 20,
      width: '100%'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      paddingTop: 1.5
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: '-apple-system, "SF Pro", system-ui',
      fontWeight: 590,
      fontSize: 17,
      lineHeight: '22px',
      color: c
    }
  }, time)), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 22,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 7,
      paddingTop: 1,
      paddingRight: 1
    }
  }, /*#__PURE__*/React.createElement("svg", {
    width: "19",
    height: "12",
    viewBox: "0 0 19 12"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0",
    y: "7.5",
    width: "3.2",
    height: "4.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "4.8",
    y: "5",
    width: "3.2",
    height: "7",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "9.6",
    y: "2.5",
    width: "3.2",
    height: "9.5",
    rx: "0.7",
    fill: c
  }), /*#__PURE__*/React.createElement("rect", {
    x: "14.4",
    y: "0",
    width: "3.2",
    height: "12",
    rx: "0.7",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "17",
    height: "12",
    viewBox: "0 0 17 12"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M8.5 3.2C10.8 3.2 12.9 4.1 14.4 5.6L15.5 4.5C13.7 2.7 11.2 1.5 8.5 1.5C5.8 1.5 3.3 2.7 1.5 4.5L2.6 5.6C4.1 4.1 6.2 3.2 8.5 3.2Z",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8.5 6.8C9.9 6.8 11.1 7.3 12 8.2L13.1 7.1C11.8 5.9 10.2 5.1 8.5 5.1C6.8 5.1 5.2 5.9 3.9 7.1L5 8.2C5.9 7.3 7.1 6.8 8.5 6.8Z",
    fill: c
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "8.5",
    cy: "10.5",
    r: "1.5",
    fill: c
  })), /*#__PURE__*/React.createElement("svg", {
    width: "27",
    height: "13",
    viewBox: "0 0 27 13"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "0.5",
    y: "0.5",
    width: "23",
    height: "12",
    rx: "3.5",
    stroke: c,
    strokeOpacity: "0.35",
    fill: "none"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "2",
    y: "2",
    width: "20",
    height: "9",
    rx: "2",
    fill: c
  }), /*#__PURE__*/React.createElement("path", {
    d: "M25 4.5V8.5C25.8 8.2 26.5 7.2 26.5 6.5C26.5 5.8 25.8 4.8 25 4.5Z",
    fill: c,
    fillOpacity: "0.4"
  }))));
}

// ─────────────────────────────────────────────────────────────
// Liquid glass pill — blur + tint + shine
// ─────────────────────────────────────────────────────────────
function IOSGlassPill({
  children,
  dark = false,
  style = {}
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      height: 44,
      minWidth: 44,
      borderRadius: 9999,
      position: 'relative',
      overflow: 'hidden',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: dark ? '0 2px 6px rgba(0,0,0,0.35), 0 6px 16px rgba(0,0,0,0.2)' : '0 1px 3px rgba(0,0,0,0.07), 0 3px 10px rgba(0,0,0,0.06)',
      ...style
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.28)' : 'rgba(255,255,255,0.5)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 9999,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15), inset -1px -1px 1px rgba(255,255,255,0.08)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 1,
      display: 'flex',
      alignItems: 'center',
      padding: '0 4px'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Navigation bar — glass pills + large title
// ─────────────────────────────────────────────────────────────
function IOSNavBar({
  title = 'Title',
  dark = false,
  trailingIcon = true
}) {
  const muted = dark ? 'rgba(255,255,255,0.6)' : '#404040';
  const text = dark ? '#fff' : '#000';
  const pillIcon = content => /*#__PURE__*/React.createElement(IOSGlassPill, {
    dark: dark
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 36,
      height: 36,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    }
  }, content));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      paddingTop: 62,
      paddingBottom: 10,
      position: 'relative',
      zIndex: 5
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px'
    }
  }, pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "12",
    height: "20",
    viewBox: "0 0 12 20",
    fill: "none",
    style: {
      marginLeft: -1
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M10 2L2 10l8 8",
    stroke: muted,
    strokeWidth: "2.5",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  }))), trailingIcon && pillIcon(/*#__PURE__*/React.createElement("svg", {
    width: "22",
    height: "6",
    viewBox: "0 0 22 6"
  }, /*#__PURE__*/React.createElement("circle", {
    cx: "3",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "11",
    cy: "3",
    r: "2.5",
    fill: muted
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "19",
    cy: "3",
    r: "2.5",
    fill: muted
  })))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '0 16px',
      fontFamily: '-apple-system, system-ui',
      fontSize: 34,
      fontWeight: 700,
      lineHeight: '41px',
      color: text,
      letterSpacing: 0.4
    }
  }, title));
}

// ─────────────────────────────────────────────────────────────
// Grouped list (inset card, r:26) + row (52px)
// ─────────────────────────────────────────────────────────────
function IOSListRow({
  title,
  detail,
  icon,
  chevron = true,
  isLast = false,
  dark = false
}) {
  const text = dark ? '#fff' : '#000';
  const sec = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const ter = dark ? 'rgba(235,235,245,0.3)' : 'rgba(60,60,67,0.3)';
  const sep = dark ? 'rgba(84,84,88,0.65)' : 'rgba(60,60,67,0.12)';
  return /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      minHeight: 52,
      padding: '0 16px',
      position: 'relative',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      letterSpacing: -0.43
    }
  }, icon && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 30,
      height: 30,
      borderRadius: 7,
      background: icon,
      marginRight: 12,
      flexShrink: 0
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      color: text
    }
  }, title), detail && /*#__PURE__*/React.createElement("span", {
    style: {
      color: sec,
      marginRight: 6
    }
  }, detail), chevron && /*#__PURE__*/React.createElement("svg", {
    width: "8",
    height: "14",
    viewBox: "0 0 8 14",
    style: {
      flexShrink: 0
    }
  }, /*#__PURE__*/React.createElement("path", {
    d: "M1 1l6 6-6 6",
    stroke: ter,
    strokeWidth: "2",
    fill: "none",
    strokeLinecap: "round",
    strokeLinejoin: "round"
  })), !isLast && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      left: icon ? 58 : 16,
      height: 0.5,
      background: sep
    }
  }));
}
function IOSList({
  header,
  children,
  dark = false
}) {
  const hc = dark ? 'rgba(235,235,245,0.6)' : 'rgba(60,60,67,0.6)';
  const bg = dark ? '#1C1C1E' : '#fff';
  return /*#__PURE__*/React.createElement("div", null, header && /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: '-apple-system, system-ui',
      fontSize: 13,
      color: hc,
      textTransform: 'uppercase',
      padding: '8px 36px 6px',
      letterSpacing: -0.08
    }
  }, header), /*#__PURE__*/React.createElement("div", {
    style: {
      background: bg,
      borderRadius: 26,
      margin: '0 16px',
      overflow: 'hidden'
    }
  }, children));
}

// ─────────────────────────────────────────────────────────────
// Device frame
// ─────────────────────────────────────────────────────────────
function IOSDevice({
  children,
  width = 402,
  height = 874,
  dark = false,
  title,
  keyboard = false
}) {
  return /*#__PURE__*/React.createElement("div", {
    style: {
      width,
      height,
      borderRadius: 48,
      overflow: 'hidden',
      position: 'relative',
      background: dark ? '#000' : '#F2F2F7',
      boxShadow: '0 40px 80px rgba(0,0,0,0.18), 0 0 0 1px rgba(0,0,0,0.12)',
      fontFamily: '-apple-system, system-ui, sans-serif',
      WebkitFontSmoothing: 'antialiased'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 11,
      left: '50%',
      transform: 'translateX(-50%)',
      width: 126,
      height: 37,
      borderRadius: 24,
      background: '#000',
      zIndex: 50
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 10
    }
  }, /*#__PURE__*/React.createElement(IOSStatusBar, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      height: '100%',
      display: 'flex',
      flexDirection: 'column'
    }
  }, title !== undefined && /*#__PURE__*/React.createElement(IOSNavBar, {
    title: title,
    dark: dark
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      overflow: 'auto'
    }
  }, children), keyboard && /*#__PURE__*/React.createElement(IOSKeyboard, {
    dark: dark
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      zIndex: 60,
      height: 34,
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'flex-end',
      paddingBottom: 8,
      pointerEvents: 'none'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 139,
      height: 5,
      borderRadius: 100,
      background: dark ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.25)'
    }
  })));
}

// ─────────────────────────────────────────────────────────────
// Keyboard — iOS 26 liquid glass
// ─────────────────────────────────────────────────────────────
function IOSKeyboard({
  dark = false
}) {
  const glyph = dark ? 'rgba(255,255,255,0.7)' : '#595959';
  const sugg = dark ? 'rgba(255,255,255,0.6)' : '#333';
  const keyBg = dark ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.85)';

  // special-key icons
  const icons = {
    shift: /*#__PURE__*/React.createElement("svg", {
      width: "19",
      height: "17",
      viewBox: "0 0 19 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M9.5 1L1 9.5h4.5V16h8V9.5H18L9.5 1z",
      fill: glyph
    })),
    del: /*#__PURE__*/React.createElement("svg", {
      width: "23",
      height: "17",
      viewBox: "0 0 23 17"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M7 1h13a2 2 0 012 2v11a2 2 0 01-2 2H7l-6-7.5L7 1z",
      fill: "none",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinejoin: "round"
    }), /*#__PURE__*/React.createElement("path", {
      d: "M10 5l7 7M17 5l-7 7",
      stroke: glyph,
      strokeWidth: "1.6",
      strokeLinecap: "round"
    })),
    ret: /*#__PURE__*/React.createElement("svg", {
      width: "20",
      height: "14",
      viewBox: "0 0 20 14"
    }, /*#__PURE__*/React.createElement("path", {
      d: "M18 1v6H4m0 0l4-4M4 7l4 4",
      fill: "none",
      stroke: "#fff",
      strokeWidth: "1.8",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }))
  };
  const key = (content, {
    w,
    flex,
    ret,
    fs = 25,
    k
  } = {}) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      height: 42,
      borderRadius: 8.5,
      flex: flex ? 1 : undefined,
      width: w,
      minWidth: 0,
      background: ret ? '#08f' : keyBg,
      boxShadow: '0 1px 0 rgba(0,0,0,0.075)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: '-apple-system, "SF Compact", system-ui',
      fontSize: fs,
      fontWeight: 458,
      color: ret ? '#fff' : glyph
    }
  }, content);
  const row = (keys, pad = 0) => /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      justifyContent: 'center',
      padding: `0 ${pad}px`
    }
  }, keys.map(l => key(l, {
    flex: true,
    k: l
  })));
  return /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative',
      zIndex: 15,
      borderRadius: 27,
      overflow: 'hidden',
      padding: '11px 0 2px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      boxShadow: dark ? '0 -2px 20px rgba(0,0,0,0.09)' : '0 -1px 6px rgba(0,0,0,0.018), 0 -3px 20px rgba(0,0,0,0.012)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      backdropFilter: 'blur(12px) saturate(180%)',
      WebkitBackdropFilter: 'blur(12px) saturate(180%)',
      background: dark ? 'rgba(120,120,128,0.14)' : 'rgba(255,255,255,0.25)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      inset: 0,
      borderRadius: 27,
      boxShadow: dark ? 'inset 1.5px 1.5px 1px rgba(255,255,255,0.15)' : 'inset 1.5px 1.5px 1px rgba(255,255,255,0.7), inset -1px -1px 1px rgba(255,255,255,0.4)',
      border: dark ? '0.5px solid rgba(255,255,255,0.15)' : '0.5px solid rgba(0,0,0,0.06)',
      pointerEvents: 'none'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 20,
      alignItems: 'center',
      padding: '8px 22px 13px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, ['"The"', 'the', 'to'].map((w, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: i
  }, i > 0 && /*#__PURE__*/React.createElement("div", {
    style: {
      width: 1,
      height: 25,
      background: '#ccc',
      opacity: 0.3
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      textAlign: 'center',
      fontFamily: '-apple-system, system-ui',
      fontSize: 17,
      color: sugg,
      letterSpacing: -0.43,
      lineHeight: '22px'
    }
  }, w)))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 13,
      padding: '0 6.5px',
      width: '100%',
      boxSizing: 'border-box',
      position: 'relative'
    }
  }, row(['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']), row(['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'], 20), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 14.25,
      alignItems: 'center'
    }
  }, key(icons.shift, {
    w: 45,
    k: 'shift'
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6.5,
      flex: 1
    }
  }, ['z', 'x', 'c', 'v', 'b', 'n', 'm'].map(l => key(l, {
    flex: true,
    k: l
  }))), key(icons.del, {
    w: 45,
    k: 'del'
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      alignItems: 'center'
    }
  }, key('ABC', {
    w: 92.25,
    fs: 18,
    k: 'abc'
  }), key('', {
    flex: true,
    k: 'space'
  }), key(icons.ret, {
    w: 92.25,
    ret: true,
    k: 'ret'
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      height: 56,
      width: '100%',
      position: 'relative'
    }
  }));
}
Object.assign(window, {
  IOSDevice,
  IOSStatusBar,
  IOSNavBar,
  IOSGlassPill,
  IOSList,
  IOSListRow,
  IOSKeyboard
});
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/mobile/ios-frame.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/BookWidget.jsx
try { (() => {
// BookWidget.jsx — public, client-facing event-request page for a tenant
// (flowchestra.com/book/<tenant>). AI-parses the request via real Claude,
// shows a matched space + estimate, then collects contact details.
function BookWidget() {
  const {
    useState
  } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    Button,
    HallCard,
    StatusPill,
    Input,
    Badge
  } = DS;
  const TENANT = {
    id: 'pyramid',
    name: 'Pyramid of Tirana',
    initial: 'P'
  };
  const CONTEXT = `Venue: ${TENANT.name}. Public event booking.
Spaces: Blue Hall cap 220; Orange Hall cap 160; Green Hall cap 120; Yellow Hall cap 80.
Availability next 2 weeks: Blue free except 15 Oct; Orange free; Green free except 21 Oct; Yellow free.
Pricing guide (EUR): hall ~800/day, AV package ~200, staffing ~150, cleaning ~100.`;
  const SCHEMA = `Reply with COMPACT JSON ONLY (no markdown):
{"verdict":"yes|tight|no","headline":"warm verdict for a client","sub":"one sentence","recommendation":{"space":"Blue|Orange|Green|Yellow|null","capacity":int_or_null,"match":int_or_null},"details":[{"label":"e.g. Theatre layout","value":"e.g. 180 seats"}],"cost":int_eur_or_null}`;
  const FALLBACK = {
    verdict: 'yes',
    headline: 'Great news — we can host your event.',
    sub: 'Blue Hall fits your group comfortably and is available on your date.',
    recommendation: {
      space: 'Blue',
      capacity: 220,
      match: 92
    },
    details: [{
      label: 'Layout',
      value: 'Theatre · 180 seats'
    }, {
      label: 'Includes',
      value: 'Stage, projector, 3 mics'
    }, {
      label: 'Duration',
      value: 'Up to 8h'
    }],
    cost: 1150
  };
  const [step, setStep] = useState('describe'); // describe | result | details | done
  const [text, setText] = useState('A startup conference for 180 people on 15 October, 9am to 5pm. We’ll need a stage, a projector and a few microphones.');
  const [busy, setBusy] = useState(false);
  const [live] = useState(typeof window !== 'undefined' && !!(window.claude && window.claude.complete));
  const [res, setRes] = useState(null);
  const parseJSON = txt => {
    try {
      return JSON.parse(txt);
    } catch (e) {}
    const m = txt && txt.match(/\{[\s\S]*\}/);
    if (m) {
      try {
        return JSON.parse(m[0]);
      } catch (e) {}
    }
    return null;
  };
  const check = async () => {
    if (!text.trim()) return;
    setBusy(true);
    let data = FALLBACK;
    if (window.claude && window.claude.complete) {
      try {
        const out = await window.claude.complete({
          messages: [{
            role: 'user',
            content: `You help clients book events at a venue. Use ONLY this data.\n\n${CONTEXT}\n\n${SCHEMA}\n\nCLIENT REQUEST: ${text}`
          }]
        });
        data = parseJSON(out) || FALLBACK;
      } catch (e) {
        data = FALLBACK;
      }
    } else {
      await new Promise(r => setTimeout(r, 800));
    }
    setRes(data);
    setBusy(false);
    setStep('result');
  };
  const V = {
    yes: {
      soft: 'var(--status-available-soft)',
      ink: 'var(--hall-green-ink)',
      dot: 'var(--status-available)',
      icon: 'check-circle'
    },
    tight: {
      soft: 'var(--status-pending-soft)',
      ink: 'var(--hall-yellow-ink)',
      dot: 'var(--status-pending)',
      icon: 'alert-triangle'
    },
    no: {
      soft: 'var(--status-conflict-soft)',
      ink: '#9c241a',
      dot: 'var(--status-conflict)',
      icon: 'x'
    }
  };
  const card = {
    background: 'var(--surface-card)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-md)'
  };
  return /*#__PURE__*/React.createElement("div", {
    "data-tenant": TENANT.id,
    style: {
      minHeight: '100vh',
      background: 'var(--surface-canvas)',
      fontFamily: 'var(--font-sans)',
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement("header", {
    style: {
      borderBottom: '1px solid var(--border-subtle)',
      background: 'var(--surface-card)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 760,
      margin: '0 auto',
      padding: '16px 24px',
      display: 'flex',
      alignItems: 'center',
      gap: 12
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 34,
      height: 34,
      borderRadius: 'var(--radius-md)',
      background: 'var(--tenant-accent)',
      color: '#fff',
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'var(--font-display)',
      fontWeight: 700
    }
  }, TENANT.initial), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 'var(--text-md)',
      color: 'var(--text-strong)'
    }
  }, TENANT.name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)'
    }
  }, "Event booking")), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      opacity: 0.8
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/flowchestra-mark.svg",
    width: "16",
    height: "16",
    alt: ""
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)'
    }
  }, "Powered by Flowchestra")))), /*#__PURE__*/React.createElement("main", {
    style: {
      flex: 1,
      maxWidth: 760,
      width: '100%',
      margin: '0 auto',
      padding: '40px 24px 64px',
      boxSizing: 'border-box'
    }
  }, step === 'describe' && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-4xl)',
      fontWeight: 700,
      letterSpacing: 'var(--tracking-tight)',
      color: 'var(--text-strong)',
      margin: 0,
      textWrap: 'balance'
    }
  }, "Plan your event at the Pyramid."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-lg)',
      color: 'var(--text-body)',
      lineHeight: 1.55,
      margin: '14px 0 26px',
      textWrap: 'pretty'
    }
  }, "Describe it in your own words. We\u2019ll check availability and send an estimate \u2014 usually in seconds, no back-and-forth."), /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 18
    }
  }, /*#__PURE__*/React.createElement("textarea", {
    value: text,
    onChange: e => setText(e.target.value),
    rows: 4,
    style: {
      width: '100%',
      border: '1px solid var(--border-default)',
      borderRadius: 'var(--radius-sm)',
      padding: 14,
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-md)',
      color: 'var(--text-strong)',
      resize: 'vertical',
      boxSizing: 'border-box',
      outline: 'none',
      lineHeight: 1.5
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginTop: 14,
      gap: 12,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 7,
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "zap",
    size: 13,
    color: "var(--tenant-accent)"
  }), " Instant availability check"), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    onClick: check,
    disabled: busy,
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 16
    })
  }, busy ? 'Checking…' : 'Check availability')))), step === 'result' && res && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '18px 20px',
      background: (V[res.verdict] || V.yes).soft,
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: (V[res.verdict] || V.yes).icon,
    size: 24,
    color: (V[res.verdict] || V.yes).dot
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-xl)',
      fontWeight: 700,
      color: (V[res.verdict] || V.yes).ink
    }
  }, res.headline), res.sub && /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)',
      marginTop: 2
    }
  }, res.sub))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 20,
      display: 'grid',
      gridTemplateColumns: res.recommendation && res.recommendation.space ? '200px 1fr' : '1fr',
      gap: 20
    }
  }, res.recommendation && res.recommendation.space && /*#__PURE__*/React.createElement(HallCard, {
    hall: res.recommendation.space,
    capacity: res.recommendation.capacity || undefined,
    status: "available",
    match: res.recommendation.match || undefined,
    selected: true
  }), /*#__PURE__*/React.createElement("div", null, Array.isArray(res.details) && res.details.map((d, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '8px 0',
      borderBottom: '1px solid var(--border-subtle)',
      fontSize: 'var(--text-md)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-muted)'
    }
  }, d.label), /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--text-strong)',
      fontWeight: 600
    }
  }, d.value))), res.cost != null && /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 8,
      marginTop: 14
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-muted)',
      fontWeight: 600
    }
  }, "Estimated from"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xl)',
      fontWeight: 700,
      color: 'var(--text-strong)'
    }
  }, "\u20AC", Number(res.cost).toLocaleString()))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      marginTop: 18,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "lg",
    onClick: () => setStep('details'),
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 18
    })
  }, "Request this date"), /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    size: "lg",
    onClick: () => setStep('describe')
  }, "Edit my request"))), step === 'details' && /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-3xl)',
      fontWeight: 700,
      letterSpacing: 'var(--tracking-tight)',
      color: 'var(--text-strong)',
      margin: 0
    }
  }, "Almost there."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)',
      margin: '12px 0 22px'
    }
  }, "Leave your details and our events team will confirm within one business day."), /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: 22
    }
  }, /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      setStep('done');
    },
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Full name",
    placeholder: "Your name",
    required: true
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Organisation",
    placeholder: "Company / group"
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Email",
    type: "email",
    placeholder: "you@email.com",
    required: true
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Phone",
    placeholder: "+355 \u2026"
  })), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    full: true,
    size: "lg",
    type: "submit",
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "send",
      size: 16
    })
  }, "Submit request")))), step === 'done' && /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      padding: '48px 28px',
      textAlign: 'center',
      marginTop: 12
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check-circle",
    size: 48,
    color: "var(--hall-green)",
    style: {
      margin: '0 auto 16px'
    }
  }), /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-2xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      margin: 0
    }
  }, "Request received."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)',
      margin: '12px auto 0',
      maxWidth: 420,
      lineHeight: 1.5
    }
  }, "Thanks \u2014 the ", TENANT.name, " events team has your request and the proposed plan. You\u2019ll hear back within one business day."), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 20
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "green"
  }, "Tracked as a new event request")))));
}
window.BookWidget = BookWidget;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/BookWidget.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/SignupFlow.jsx
try { (() => {
// SignupFlow.jsx — create-a-workspace onboarding (platform-branded).
function SignupFlow() {
  const {
    useState
  } = React;
  const DS = window.PyramidBackstageDesignSystem_a16016;
  const {
    Button,
    Input,
    Select,
    Badge
  } = DS;
  const STEPS = ['Workspace', 'Spaces', 'Team', 'Done'];
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const COLORS = ['blue', 'orange', 'green', 'yellow'];
  const [spaces, setSpaces] = useState([{
    n: 'Main Hall',
    cap: '200',
    c: 'blue'
  }]);
  const [invites, setInvites] = useState([{
    email: '',
    role: 'ops'
  }]);
  const addSpace = () => setSpaces(s => [...s, {
    n: '',
    cap: '',
    c: COLORS[s.length % 4]
  }]);
  const setSpace = (i, k, v) => setSpaces(s => s.map((x, j) => j === i ? {
    ...x,
    [k]: v
  } : x));
  const addInvite = () => setInvites(s => [...s, {
    email: '',
    role: 'crew'
  }]);
  const setInvite = (i, k, v) => setInvites(s => s.map((x, j) => j === i ? {
    ...x,
    [k]: v
  } : x));
  const card = {
    background: 'var(--surface-card)',
    border: '1px solid var(--border-subtle)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-md)',
    padding: 28
  };
  const fieldLabel = {
    fontSize: 'var(--text-xs)',
    fontWeight: 600,
    color: 'var(--text-body)',
    marginBottom: 6
  };
  return /*#__PURE__*/React.createElement("div", {
    style: {
      minHeight: '100vh',
      background: 'var(--surface-canvas)',
      fontFamily: 'var(--font-sans)',
      display: 'flex',
      flexDirection: 'column'
    }
  }, /*#__PURE__*/React.createElement("header", {
    style: {
      borderBottom: '1px solid var(--border-subtle)',
      background: 'var(--surface-card)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 720,
      margin: '0 auto',
      padding: '16px 24px',
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: "index.html",
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      textDecoration: 'none'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/flowchestra-mark.svg",
    width: "26",
    height: "26",
    alt: ""
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 'var(--text-lg)',
      color: 'var(--text-strong)'
    }
  }, "Flowchestra")), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: 'auto',
      fontSize: 'var(--text-sm)',
      color: 'var(--text-muted)'
    }
  }, "Free single-space pilot \xB7 no card required"))), /*#__PURE__*/React.createElement("main", {
    style: {
      flex: 1,
      width: '100%',
      maxWidth: 620,
      margin: '0 auto',
      padding: '40px 24px 64px',
      boxSizing: 'border-box'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      marginBottom: 28
    }
  }, STEPS.map((s, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: s
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 26,
      height: 26,
      borderRadius: 999,
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      fontWeight: 700,
      background: i <= step ? 'var(--brand-600)' : 'var(--concrete-200)',
      color: i <= step ? '#fff' : 'var(--text-muted)'
    }
  }, i < step ? '✓' : i + 1), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      color: i <= step ? 'var(--text-strong)' : 'var(--text-muted)'
    }
  }, s)), i < STEPS.length - 1 && /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1,
      height: 2,
      background: i < step ? 'var(--brand-600)' : 'var(--border-default)',
      margin: '0 10px'
    }
  })))), step === 0 && /*#__PURE__*/React.createElement("div", {
    style: card
  }, /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-2xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      margin: '0 0 6px',
      letterSpacing: 'var(--tracking-tight)'
    }
  }, "Create your workspace"), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)',
      margin: '0 0 22px'
    }
  }, "Your venue gets its own secure, isolated Flowchestra workspace."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Venue / organisation name",
    placeholder: "e.g. Pyramid of Tirana",
    value: name,
    onChange: e => setName(e.target.value)
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Select, {
    label: "Venue type",
    options: ['Cultural centre', 'Conference venue', 'Theatre / opera', 'Exhibition hall', 'Multi-venue network']
  }), /*#__PURE__*/React.createElement(Select, {
    label: "Country",
    options: ['Albania', 'Kosovo', 'North Macedonia', 'Italy', 'Other']
  }))), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    style: {
      marginTop: 24
    },
    onClick: () => setStep(1),
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 16
    })
  }, "Continue")), step === 1 && /*#__PURE__*/React.createElement("div", {
    style: card
  }, /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-2xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      margin: '0 0 6px',
      letterSpacing: 'var(--tracking-tight)'
    }
  }, "Add your spaces"), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)',
      margin: '0 0 22px'
    }
  }, "Define the rooms, halls or areas you run events in. Color-code them \u2014 you can add more later."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, spaces.map((sp, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 90px auto',
      gap: 10,
      alignItems: 'end'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: fieldLabel
  }, "Space name"), /*#__PURE__*/React.createElement("input", {
    value: sp.n,
    onChange: e => setSpace(i, 'n', e.target.value),
    placeholder: "Blue Hall",
    style: inp
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: fieldLabel
  }, "Capacity"), /*#__PURE__*/React.createElement("input", {
    value: sp.cap,
    onChange: e => setSpace(i, 'cap', e.target.value),
    placeholder: "220",
    style: inp
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 5,
      paddingBottom: 9
    }
  }, COLORS.map(c => /*#__PURE__*/React.createElement("span", {
    key: c,
    onClick: () => setSpace(i, 'c', c),
    style: {
      width: 22,
      height: 22,
      borderRadius: 'var(--radius-xs)',
      background: `var(--hall-${c})`,
      cursor: 'pointer',
      boxShadow: sp.c === c ? '0 0 0 2px var(--surface-card), 0 0 0 4px var(--concrete-900)' : 'none'
    }
  })))))), /*#__PURE__*/React.createElement("button", {
    onClick: addSpace,
    style: addBtn
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 15
  }), " Add another space"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      marginTop: 22
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    onClick: () => setStep(0)
  }, "Back"), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    onClick: () => setStep(2),
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 16
    })
  }, "Continue"))), step === 2 && /*#__PURE__*/React.createElement("div", {
    style: card
  }, /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-2xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      margin: '0 0 6px',
      letterSpacing: 'var(--tracking-tight)'
    }
  }, "Invite your team"), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)',
      margin: '0 0 22px'
    }
  }, "Assign roles now or skip \u2014 you can manage everyone from Settings later."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, invites.map((iv, i) => /*#__PURE__*/React.createElement("div", {
    key: i,
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 130px',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("input", {
    value: iv.email,
    onChange: e => setInvite(i, 'email', e.target.value),
    placeholder: "colleague@venue.com",
    style: inp
  }), /*#__PURE__*/React.createElement("select", {
    value: iv.role,
    onChange: e => setInvite(i, 'role', e.target.value),
    style: {
      ...inp,
      cursor: 'pointer'
    }
  }, ['admin', 'ops', 'crew', 'viewer'].map(r => /*#__PURE__*/React.createElement("option", {
    key: r,
    value: r
  }, r)))))), /*#__PURE__*/React.createElement("button", {
    onClick: addInvite,
    style: addBtn
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "plus",
    size: 15
  }), " Add another teammate"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      marginTop: 22
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    onClick: () => setStep(1)
  }, "Back"), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    onClick: () => setStep(3),
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "check",
      size: 16
    })
  }, "Create workspace"))), step === 3 && /*#__PURE__*/React.createElement("div", {
    style: {
      ...card,
      textAlign: 'center',
      padding: '48px 28px'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check-circle",
    size: 48,
    color: "var(--hall-green)",
    style: {
      margin: '0 auto 16px'
    }
  }), /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-2xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      margin: 0,
      letterSpacing: 'var(--tracking-tight)'
    }
  }, name || 'Your venue', " is ready."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)',
      margin: '12px auto 0',
      maxWidth: 380,
      lineHeight: 1.5
    }
  }, "Your workspace is live with ", spaces.filter(s => s.n).length || 1, " space(s). Open the console and submit your first event request."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 8,
      justifyContent: 'center',
      marginTop: 12,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "green"
  }, "Free pilot active"), /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "Isolated & secure")), /*#__PURE__*/React.createElement("a", {
    href: "../backstage/index.html",
    style: {
      textDecoration: 'none',
      display: 'inline-block',
      marginTop: 24
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "lg",
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 18
    })
  }, "Open your console")))));
}
const inp = {
  width: '100%',
  height: 38,
  padding: '0 12px',
  fontFamily: 'var(--font-sans)',
  fontSize: 'var(--text-md)',
  color: 'var(--text-strong)',
  background: 'var(--surface-card)',
  border: '1px solid var(--border-default)',
  borderRadius: 'var(--radius-sm)',
  outline: 'none',
  boxSizing: 'border-box'
};
const addBtn = {
  display: 'inline-flex',
  alignItems: 'center',
  gap: 7,
  marginTop: 12,
  padding: '8px 12px',
  border: '1px dashed var(--border-strong)',
  background: 'transparent',
  borderRadius: 'var(--radius-sm)',
  color: 'var(--text-body)',
  fontFamily: 'var(--font-sans)',
  fontSize: 'var(--text-sm)',
  fontWeight: 600,
  cursor: 'pointer'
};
window.SignupFlow = SignupFlow;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/SignupFlow.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/WebChrome.jsx
try { (() => {
// WebChrome.jsx — shared marketing chrome: nav (multi-page), hero, page header, CTA, footer.
const {
  useState: useChromeState
} = React;
const CDS = window.PyramidBackstageDesignSystem_a16016;
const CC = window.WebUI.Container;
const PAGES = [{
  href: 'features.html',
  label: 'Features'
}, {
  href: 'venues.html',
  label: 'For venues'
}, {
  href: 'pricing.html',
  label: 'Pricing'
}, {
  href: 'contact.html',
  label: 'Contact'
}];
function SiteNav({
  current
}) {
  const {
    Button
  } = CDS;
  const [open, setOpen] = useChromeState(false);
  return /*#__PURE__*/React.createElement("header", {
    style: {
      position: 'sticky',
      top: 0,
      zIndex: 100,
      background: 'rgba(247,246,243,0.85)',
      backdropFilter: 'saturate(180%) blur(12px)',
      WebkitBackdropFilter: 'saturate(180%) blur(12px)',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement(CC, {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 20,
      height: 66
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: "index.html",
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      textDecoration: 'none'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/flowchestra-mark.svg",
    width: "28",
    height: "28",
    alt: "Flowchestra"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 'var(--text-lg)',
      color: 'var(--text-strong)',
      letterSpacing: 'var(--tracking-tight)'
    }
  }, "Flowchestra")), /*#__PURE__*/React.createElement("nav", {
    style: {
      display: 'flex',
      gap: 2,
      marginLeft: 18
    },
    className: "site-desktop-nav"
  }, PAGES.map(l => /*#__PURE__*/React.createElement("a", {
    key: l.href,
    href: l.href,
    style: {
      padding: '8px 12px',
      borderRadius: 'var(--radius-sm)',
      textDecoration: 'none',
      color: current === l.href ? 'var(--brand-600)' : 'var(--text-body)',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-md)',
      fontWeight: current === l.href ? 600 : 500
    },
    onMouseEnter: e => e.currentTarget.style.background = 'var(--surface-sunken)',
    onMouseLeave: e => e.currentTarget.style.background = 'transparent'
  }, l.label))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginLeft: 'auto',
      display: 'flex',
      alignItems: 'center',
      gap: 10
    },
    className: "site-desktop-nav"
  }, /*#__PURE__*/React.createElement("a", {
    href: "../backstage/index.html",
    style: {
      textDecoration: 'none'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "ghost",
    size: "sm"
  }, "Open console")), /*#__PURE__*/React.createElement("a", {
    href: "signup.html",
    style: {
      textDecoration: 'none'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "sm"
  }, "Start free"))), /*#__PURE__*/React.createElement("button", {
    className: "site-burger",
    onClick: () => setOpen(o => !o),
    "aria-label": "Menu",
    style: {
      marginLeft: 'auto',
      display: 'none',
      border: '1px solid var(--border-subtle)',
      background: 'var(--surface-card)',
      width: 40,
      height: 40,
      borderRadius: 'var(--radius-sm)',
      placeItems: 'center',
      cursor: 'pointer',
      color: 'var(--text-strong)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: open ? 'x' : 'menu',
    size: 20
  }))), open && /*#__PURE__*/React.createElement("div", {
    style: {
      borderTop: '1px solid var(--border-subtle)',
      background: 'var(--surface-card)',
      padding: '12px 24px 20px'
    }
  }, PAGES.map(l => /*#__PURE__*/React.createElement("a", {
    key: l.href,
    href: l.href,
    style: {
      display: 'block',
      padding: '12px 0',
      textDecoration: 'none',
      color: 'var(--text-strong)',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-lg)',
      fontWeight: 500,
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, l.label)), /*#__PURE__*/React.createElement("a", {
    href: "signup.html",
    style: {
      textDecoration: 'none'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    style: {
      marginTop: 16
    }
  }, "Start free"))));
}
window.SiteNav = SiteNav;

// Inner-page header (features/pricing/venues/contact)
function PageHeader({
  eyebrow,
  title,
  sub
}) {
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: 'var(--surface-canvas)',
      padding: '72px 0 56px',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement(CC, {
    style: {
      maxWidth: 820,
      textAlign: 'center'
    }
  }, eyebrow && /*#__PURE__*/React.createElement(window.WebUI.Eyebrow, {
    color: "var(--brand-600)"
  }, eyebrow), /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-5xl)',
      fontWeight: 700,
      lineHeight: 1.04,
      letterSpacing: '-0.03em',
      color: 'var(--text-strong)',
      margin: '16px 0 0',
      textWrap: 'balance'
    }
  }, title), sub && /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-xl)',
      lineHeight: 1.5,
      color: 'var(--text-body)',
      margin: '18px auto 0',
      maxWidth: 620,
      textWrap: 'pretty'
    }
  }, sub)));
}
window.PageHeader = PageHeader;
function Hero() {
  const {
    Button,
    ReadinessMeter,
    StatusPill,
    Badge
  } = CDS;
  return /*#__PURE__*/React.createElement("section", {
    id: "top",
    style: {
      background: 'var(--surface-canvas)',
      padding: '88px 0 96px',
      position: 'relative',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement(CC, {
    style: {
      display: 'grid',
      gridTemplateColumns: '1.05fr 0.95fr',
      gap: 56,
      alignItems: 'center'
    },
    className: "hero-grid"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: 8,
      padding: '6px 12px',
      borderRadius: 'var(--radius-pill)',
      background: 'var(--brand-soft)',
      border: '1px solid #ddd2fb',
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      fontWeight: 600,
      color: 'var(--brand-ink)',
      marginBottom: 22
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "layers",
    size: 14
  }), " Multi-tenant Event Operations OS"), /*#__PURE__*/React.createElement("h1", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-5xl)',
      fontWeight: 700,
      lineHeight: 1.02,
      letterSpacing: '-0.03em',
      color: 'var(--text-strong)',
      margin: 0,
      textWrap: 'balance'
    }
  }, "Every venue\u2019s back-of-house, orchestrated."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-xl)',
      lineHeight: 1.5,
      color: 'var(--text-body)',
      margin: '22px 0 0',
      maxWidth: 540,
      textWrap: 'pretty'
    }
  }, "Flowchestra turns any event request into an operational plan in minutes \u2014 AI intake, smart space matching, live asset tracking and automated operations. One platform for every venue you run."), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 12,
      marginTop: 32,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("a", {
    href: "contact.html",
    style: {
      textDecoration: 'none'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "lg",
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 18
    })
  }, "Book a demo")), /*#__PURE__*/React.createElement("a", {
    href: "features.html",
    style: {
      textDecoration: 'none'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: "secondary",
    size: "lg",
    iconLeft: /*#__PURE__*/React.createElement(Icon, {
      name: "sparkles",
      size: 18
    })
  }, "See the platform"))), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 24,
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      color: 'var(--text-muted)'
    }
  }, "Trusted by the Pyramid of Tirana \xB7 AADF Challenge 2026")), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'relative'
    },
    "data-tenant": "pyramid"
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-xl)',
      boxShadow: 'var(--shadow-lg)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      padding: '14px 18px',
      borderBottom: '1px solid var(--border-subtle)',
      background: 'var(--concrete-900)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 22,
      height: 22,
      borderRadius: 'var(--radius-xs)',
      background: 'var(--tenant-accent)',
      color: '#fff',
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 12
    }
  }, "P"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      color: '#fff'
    }
  }, "Pyramid of Tirana"), /*#__PURE__*/React.createElement("span", {
    style: {
      marginLeft: 'auto',
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--concrete-400)'
    }
  }, "Mission Control")), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 18
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4,1fr)',
      gap: 8,
      marginBottom: 16
    }
  }, [['Blue', 'reserved'], ['Orange', 'setup'], ['Green', 'pending'], ['Yellow', 'available']].map(([h, s]) => /*#__PURE__*/React.createElement("div", {
    key: h,
    style: {
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-sm)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: 6,
      background: `var(--hall-${h.toLowerCase()})`
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '8px 8px 10px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-xs)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, h), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 6
    }
  }, /*#__PURE__*/React.createElement(StatusPill, {
    status: s,
    size: "sm"
  })))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      background: 'var(--surface-canvas)',
      borderRadius: 'var(--radius-md)',
      padding: 14
    }
  }, /*#__PURE__*/React.createElement(ReadinessMeter, {
    value: 95,
    label: "Event ready",
    size: 72
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      flex: 1
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-md)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, "Startup Conference \u201926"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)',
      marginTop: 3
    }
  }, "Blue Hall \xB7 180 pax \xB7 \u20AC1,150"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 6,
      marginTop: 8
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "blue"
  }, "180 chairs"), /*#__PURE__*/React.createElement(Badge, {
    tone: "neutral"
  }, "3 mics")))))), /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      bottom: -18,
      left: -18,
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-md)',
      padding: '10px 14px',
      display: 'flex',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 30,
      height: 30,
      borderRadius: 'var(--radius-sm)',
      background: 'var(--status-conflict-soft)',
      color: 'var(--status-conflict)',
      display: 'grid',
      placeItems: 'center'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "alert-triangle",
    size: 16
  })), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      fontWeight: 700,
      color: 'var(--text-strong)'
    }
  }, "Conflict resolved"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-2xs)',
      color: 'var(--text-muted)'
    }
  }, "50 chairs \u2190 Orange Hall"))))));
}
window.Hero = Hero;
function TrustBar() {
  const items = [['1', 'platform'], ['∞', 'venues'], ['250+', 'assets / tenant'], ['8-state', 'workflow']];
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: 'var(--surface-card)',
      borderTop: '1px solid var(--border-subtle)',
      borderBottom: '1px solid var(--border-subtle)',
      padding: '28px 0'
    }
  }, /*#__PURE__*/React.createElement(CC, {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      flexWrap: 'wrap',
      gap: 24
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--text-muted)',
      fontWeight: 600,
      alignSelf: 'center'
    }
  }, "One operating system for every venue"), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 40,
      flexWrap: 'wrap'
    }
  }, items.map(([v, l]) => /*#__PURE__*/React.createElement("div", {
    key: l,
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 8
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-xl)',
      fontWeight: 700,
      color: 'var(--text-strong)'
    }
  }, v), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--text-muted)'
    }
  }, l))))));
}
window.TrustBar = TrustBar;
function CtaSection() {
  const {
    Button
  } = CDS;
  return /*#__PURE__*/React.createElement("section", {
    id: "cta",
    style: {
      background: 'var(--brand-600)',
      padding: '96px 0'
    }
  }, /*#__PURE__*/React.createElement(CC, {
    style: {
      textAlign: 'center',
      maxWidth: 760
    }
  }, /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-4xl)',
      fontWeight: 700,
      lineHeight: 1.1,
      color: '#fff',
      margin: 0,
      letterSpacing: 'var(--tracking-tight)',
      textWrap: 'balance'
    }
  }, "Turn operational complexity into seamless experiences."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-lg)',
      color: 'rgba(255,255,255,0.85)',
      margin: '18px 0 0'
    }
  }, "See Flowchestra run a real event request, end to end, in under five minutes."), /*#__PURE__*/React.createElement("form", {
    onSubmit: e => e.preventDefault(),
    style: {
      display: 'flex',
      gap: 10,
      justifyContent: 'center',
      marginTop: 30,
      flexWrap: 'wrap'
    }
  }, /*#__PURE__*/React.createElement("input", {
    type: "email",
    required: true,
    placeholder: "you@venue.com",
    style: {
      width: 300,
      maxWidth: '100%',
      height: 48,
      padding: '0 16px',
      borderRadius: 'var(--radius-sm)',
      border: 'none',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-md)',
      outline: 'none'
    }
  }), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    size: "lg",
    type: "submit",
    style: {
      background: 'var(--concrete-900)',
      borderColor: 'var(--concrete-900)'
    },
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 18
    })
  }, "Book a demo"))));
}
window.CtaSection = CtaSection;
function SiteFooter() {
  const cols = [['Product', [['Features', 'features.html'], ['For venues', 'venues.html'], ['Pricing', 'pricing.html'], ['Open console', '../backstage/index.html'], ['Mobile app', '../mobile/index.html']]], ['Company', [['About', 'venues.html'], ['AADF Challenge', 'index.html'], ['Book an event (demo)', 'book.html'], ['Contact', 'contact.html']]], ['Resources', [['Documentation', 'features.html'], ['Security', 'features.html'], ['Status', '#'], ['Privacy', '#']]]];
  return /*#__PURE__*/React.createElement("footer", {
    style: {
      background: 'var(--concrete-950)',
      color: 'var(--concrete-400)',
      paddingTop: 64
    }
  }, /*#__PURE__*/React.createElement(CC, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1.5fr 1fr 1fr 1fr',
      gap: 32,
      paddingBottom: 48
    },
    className: "footer-grid"
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      marginBottom: 14
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/flowchestra-mark.svg",
    width: "26",
    height: "26",
    alt: "",
    style: {
      filter: 'brightness(2.4)'
    }
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 'var(--text-lg)',
      color: '#fff'
    }
  }, "Flowchestra")), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-sm)',
      lineHeight: 1.6,
      maxWidth: 280,
      margin: 0
    }
  }, "The multi-tenant event-operations OS. Orchestrating the invisible work behind every event.")), cols.map(([title, links]) => /*#__PURE__*/React.createElement("div", {
    key: title
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-2xs)',
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)',
      color: 'var(--concrete-500)',
      fontWeight: 600,
      marginBottom: 14
    }
  }, title), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 10
    }
  }, links.map(([l, href]) => /*#__PURE__*/React.createElement("a", {
    key: l,
    href: href,
    style: {
      color: 'var(--concrete-300)',
      textDecoration: 'none',
      fontSize: 'var(--text-sm)'
    }
  }, l)))))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      borderRadius: 'var(--radius-sm)',
      overflow: 'hidden',
      marginBottom: 28
    }
  }, ['blue', 'orange', 'green', 'yellow'].map(c => /*#__PURE__*/React.createElement("div", {
    key: c,
    style: {
      flex: 1,
      height: 5,
      background: `var(--hall-${c})`
    }
  }))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 12,
      paddingBottom: 32,
      fontSize: 'var(--text-xs)',
      color: 'var(--concrete-500)',
      fontFamily: 'var(--font-mono)'
    }
  }, /*#__PURE__*/React.createElement("span", null, "\xA9 2026 Flowchestra \xB7 Tirana, Albania"), /*#__PURE__*/React.createElement("span", null, "flow + orchestra \u2014 orchestrating every event."))));
}
window.SiteFooter = SiteFooter;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/WebChrome.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/WebExtras.jsx
try { (() => {
// WebExtras.jsx — interactive demo, plans, FAQ.
const {
  useState
} = React;
const XDS = window.PyramidBackstageDesignSystem_a16016;
const {
  Container
} = window.WebUI;

// ---------------- Interactive "Ask Backstage" demo ----------------
function DemoSection() {
  const {
    Button,
    HallCard,
    StatusPill
  } = XDS;
  const [q, setQ] = useState('Can we host a startup conference for 220 people next Friday?');
  const [answered, setAnswered] = useState(true);
  const ask = () => {
    setAnswered(false);
    setTimeout(() => setAnswered(true), 700);
  };
  return /*#__PURE__*/React.createElement("section", {
    id: "demo",
    style: {
      background: 'var(--surface-card)',
      padding: '104px 0',
      borderTop: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement(Container, null, /*#__PURE__*/React.createElement(window.WebUI.SectionHead, {
    center: true,
    color: "var(--hall-blue)",
    eyebrow: "Copilot",
    title: "\u201CCan we make this happen?\u201D \u2014 answered instantly.",
    sub: "Flowchestra\u2019s copilot reads the whole operation in real time. Try the question every venue team asks."
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      maxWidth: 860,
      margin: '0 auto'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      gap: 10,
      alignItems: 'center',
      background: 'var(--surface-card)',
      border: '1px solid var(--border-default)',
      borderRadius: 'var(--radius-md)',
      padding: '8px 8px 8px 16px',
      boxShadow: 'var(--shadow-sm)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "sparkles",
    size: 20,
    color: "var(--hall-blue)"
  }), /*#__PURE__*/React.createElement("input", {
    value: q,
    onChange: e => setQ(e.target.value),
    onKeyDown: e => {
      if (e.key === 'Enter') ask();
    },
    style: {
      flex: 1,
      border: 'none',
      outline: 'none',
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-md)',
      color: 'var(--text-strong)',
      background: 'transparent'
    }
  }), /*#__PURE__*/React.createElement(Button, {
    variant: "accent",
    onClick: ask,
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 16
    })
  }, "Ask")), answered && /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 16,
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-md)',
      boxShadow: 'var(--shadow-md)',
      overflow: 'hidden'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '16px 20px',
      background: 'var(--status-available-soft)',
      borderBottom: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check-circle",
    size: 22,
    color: "var(--status-available)"
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-xl)',
      fontWeight: 700,
      color: 'var(--hall-green-ink)'
    }
  }, "Yes \u2014 Orange Hall can host this."), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)',
      marginTop: 2
    }
  }, "Blue Hall is booked Friday. Orange Hall fits 220 and is free."))), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 20,
      display: 'grid',
      gridTemplateColumns: '200px 1fr',
      gap: 20
    }
  }, /*#__PURE__*/React.createElement(HallCard, {
    hall: "Orange",
    capacity: 240,
    status: "available",
    match: 88,
    selected: true
  }), /*#__PURE__*/React.createElement("div", null, [['220 chairs', 'pending', '190 free · relocate 30 from Green Hall'], ['4 microphones', 'available', 'in AV cabinet'], ['1 projector + screen', 'available', 'ready']].map(([k, s, n]) => /*#__PURE__*/React.createElement("div", {
    key: k,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      marginBottom: 11
    }
  }, /*#__PURE__*/React.createElement(StatusPill, {
    status: s,
    size: "sm"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-md)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, k), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--text-muted)'
    }
  }, "\u2014 ", n))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 10,
      marginTop: 14,
      paddingTop: 14,
      borderTop: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-muted)',
      fontWeight: 600
    }
  }, "Estimated cost"), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-2xl)',
      fontWeight: 700,
      color: 'var(--text-strong)'
    }
  }, "\u20AC1,450"))))))));
}
window.DemoSection = DemoSection;

// ---------------- Plans ----------------
function PricingSection() {
  const {
    Button,
    Badge
  } = XDS;
  const tiers = [{
    name: 'Single Space',
    price: 'Free',
    period: 'pilot',
    desc: 'Run one space end-to-end. Perfect to prove the workflow.',
    feats: ['1 space', 'AI intake & matching', 'Asset inventory', 'Up to 3 staff'],
    cta: 'Start free',
    variant: 'secondary',
    href: 'signup.html'
  }, {
    name: 'Venue',
    price: '€390',
    period: '/ month',
    desc: 'All your spaces, shared inventory and conflict detection.',
    feats: ['Unlimited spaces + in-between areas', 'Live conflict detection', 'QR asset tracking', 'Auto proposals & PDF quotes', 'Unlimited staff'],
    cta: 'Start free trial',
    variant: 'accent',
    featured: true,
    href: 'signup.html'
  }, {
    name: 'Network',
    price: 'Custom',
    period: '',
    desc: 'For operators running multiple venues as one network.',
    feats: ['Everything in Venue', 'Multiple venues / tenants', 'Custom workflows & approvals', 'SSO & audit log', 'Priority support'],
    cta: 'Talk to us',
    variant: 'secondary',
    href: 'contact.html'
  }];
  return /*#__PURE__*/React.createElement("section", {
    id: "pricing",
    style: {
      background: 'var(--surface-canvas)',
      padding: '104px 0'
    }
  }, /*#__PURE__*/React.createElement(Container, null, /*#__PURE__*/React.createElement(window.WebUI.SectionHead, {
    center: true,
    color: "var(--hall-green)",
    eyebrow: "Plans",
    title: "Start with one space. Scale to a whole network.",
    sub: "Transparent plans that grow with your programming \u2014 no per-event fees, no lock-in."
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3,1fr)',
      gap: 20,
      alignItems: 'start'
    }
  }, tiers.map(t => /*#__PURE__*/React.createElement("div", {
    key: t.name,
    style: {
      background: 'var(--surface-card)',
      border: t.featured ? '2px solid var(--hall-blue)' : '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      padding: 28,
      boxShadow: t.featured ? 'var(--shadow-lg)' : 'var(--shadow-xs)',
      position: 'relative'
    }
  }, t.featured && /*#__PURE__*/React.createElement("div", {
    style: {
      position: 'absolute',
      top: -12,
      left: 28
    }
  }, /*#__PURE__*/React.createElement(Badge, {
    tone: "blue",
    solid: true
  }, "Most popular")), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-lg)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, t.name), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'baseline',
      gap: 6,
      margin: '12px 0 6px'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-4xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      letterSpacing: 'var(--tracking-tight)'
    }
  }, t.price), /*#__PURE__*/React.createElement("span", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-muted)'
    }
  }, t.period)), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)',
      lineHeight: 1.5,
      margin: '0 0 18px',
      minHeight: 40
    }
  }, t.desc), /*#__PURE__*/React.createElement("a", {
    href: t.href || 'contact.html',
    style: {
      textDecoration: 'none',
      display: 'block'
    }
  }, /*#__PURE__*/React.createElement(Button, {
    variant: t.variant,
    full: true
  }, t.cta)), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 20,
      display: 'flex',
      flexDirection: 'column',
      gap: 11
    }
  }, t.feats.map(f => /*#__PURE__*/React.createElement("div", {
    key: f,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 10,
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 16,
    color: "var(--hall-green)",
    strokeWidth: 2.2
  }), f))))))));
}
window.PricingSection = PricingSection;

// ---------------- FAQ ----------------
function FaqSection() {
  const qs = [{
    q: 'How does the AI understand an event request?',
    a: 'Staff or clients type a plain-language request. Backstage extracts the event type, attendee count, dates, duration, layout and equipment automatically — then matches it to a hall. No structured forms required.'
  }, {
    q: 'How are assets tracked?',
    a: 'Every chair, table, microphone, screen and projector is a tracked object with a QR sticker. Staff scan to move an asset between spaces, and the system updates location and availability in real time.'
  }, {
    q: 'What happens when there’s a conflict?',
    a: 'Backstage continuously checks for venue, equipment and staff conflicts. If 8 microphones are requested but only 6 are free, or a hall is double-booked, it flags the gap and suggests a fix — like relocating chairs from another hall.'
  }, {
    q: 'Is it usable by non-technical staff?',
    a: 'Yes. The copilot answers questions in plain language (“Can we host 220 people next Friday?”), and the mobile app lets floor staff scan, check tasks and read alerts without any training.'
  }, {
    q: 'Does it scale as the Pyramid grows?',
    a: 'The platform handles multiple simultaneous events, shared assets across venues and frequent last-minute changes — and the Multi-venue plan extends the same operating system to a network of cultural spaces.'
  }];
  const [open, setOpen] = useState(0);
  return /*#__PURE__*/React.createElement("section", {
    id: "faq",
    style: {
      background: 'var(--surface-card)',
      padding: '104px 0',
      borderTop: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement(Container, {
    style: {
      maxWidth: 820
    }
  }, /*#__PURE__*/React.createElement(window.WebUI.SectionHead, {
    center: true,
    color: "var(--hall-blue)",
    eyebrow: "FAQ",
    title: "Questions, answered."
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 12
    }
  }, qs.map((item, i) => {
    const isOpen = open === i;
    return /*#__PURE__*/React.createElement("div", {
      key: i,
      style: {
        border: '1px solid var(--border-subtle)',
        borderRadius: 'var(--radius-md)',
        overflow: 'hidden',
        background: isOpen ? 'var(--surface-canvas)' : 'var(--surface-card)'
      }
    }, /*#__PURE__*/React.createElement("button", {
      onClick: () => setOpen(isOpen ? -1 : i),
      style: {
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        gap: 16,
        padding: '18px 20px',
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        textAlign: 'left'
      }
    }, /*#__PURE__*/React.createElement("span", {
      style: {
        flex: 1,
        fontFamily: 'var(--font-display)',
        fontSize: 'var(--text-lg)',
        fontWeight: 600,
        color: 'var(--text-strong)'
      }
    }, item.q), /*#__PURE__*/React.createElement("span", {
      style: {
        color: 'var(--text-muted)',
        transform: isOpen ? 'rotate(180deg)' : 'none',
        transition: 'transform var(--dur-base) var(--ease-standard)'
      }
    }, /*#__PURE__*/React.createElement(Icon, {
      name: "chevron-down",
      size: 20
    }))), isOpen && /*#__PURE__*/React.createElement("div", {
      style: {
        padding: '0 20px 20px',
        fontSize: 'var(--text-md)',
        lineHeight: 1.6,
        color: 'var(--text-body)',
        textWrap: 'pretty'
      }
    }, item.a));
  }))));
}
window.FaqSection = FaqSection;

// ---------------- Multi-tenant explainer (venues page) ----------------
function TenancySection() {
  const tenants = [{
    initial: 'P',
    name: 'Pyramid of Tirana',
    detail: '4 halls · 250 assets',
    scope: 'pyramid'
  }, {
    initial: 'A',
    name: 'Amphitheatre Co.',
    detail: '1 stage · 120 assets',
    scope: 'amphitheatre'
  }, {
    initial: 'O',
    name: 'Opera House',
    detail: '3 venues · 900 assets',
    scope: 'opera'
  }];
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: 'var(--surface-canvas)',
      padding: '104px 0'
    }
  }, /*#__PURE__*/React.createElement(Container, null, /*#__PURE__*/React.createElement(window.WebUI.SectionHead, {
    center: true,
    color: "var(--brand-600)",
    eyebrow: "One platform, many venues",
    title: "Each venue gets its own secure workspace.",
    sub: "Isolated data, its own team and roles, its own spaces and branding \u2014 all on one platform. Switch between workspaces in a click; nothing ever crosses between tenants."
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3,1fr)',
      gap: 16
    }
  }, tenants.map(t => /*#__PURE__*/React.createElement("div", {
    key: t.scope,
    "data-tenant": t.scope,
    style: {
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      boxShadow: 'var(--shadow-xs)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: 6,
      background: 'var(--tenant-accent)'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: 22
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      marginBottom: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      width: 40,
      height: 40,
      borderRadius: 'var(--radius-md)',
      background: 'var(--tenant-accent)',
      color: '#fff',
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'var(--font-display)',
      fontWeight: 700,
      fontSize: 'var(--text-lg)'
    }
  }, t.initial), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-lg)',
      fontWeight: 600,
      color: 'var(--text-strong)'
    }
  }, t.name), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-xs)',
      color: 'var(--text-muted)'
    }
  }, t.detail))), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 9
    }
  }, ['Isolated data (row-level security)', 'Own team, roles & permissions', 'Own spaces & brand accent'].map(f => /*#__PURE__*/React.createElement("div", {
    key: f,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 9,
      fontSize: 'var(--text-sm)',
      color: 'var(--text-body)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 15,
    color: "var(--tenant-accent)",
    strokeWidth: 2.2
  }), f)))))))));
}
window.TenancySection = TenancySection;

// ---------------- Contact ----------------
function ContactSection() {
  const {
    Button,
    Input
  } = XDS;
  const [sent, setSent] = useState(false);
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: 'var(--surface-card)',
      padding: '80px 0'
    }
  }, /*#__PURE__*/React.createElement(Container, {
    style: {
      maxWidth: 980
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 48,
      alignItems: 'start'
    }
  }, /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(window.WebUI.Eyebrow, {
    color: "var(--brand-600)"
  }, "Get started"), /*#__PURE__*/React.createElement("h2", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-3xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      letterSpacing: 'var(--tracking-tight)',
      margin: '16px 0 0'
    }
  }, "Book a demo or start a free pilot."), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-lg)',
      lineHeight: 1.55,
      color: 'var(--text-body)',
      margin: '16px 0 24px',
      textWrap: 'pretty'
    }
  }, "Tell us about your venue and we\u2019ll show Flowchestra running a real event request, end to end."), [['mail', 'hello@flowchestra.com'], ['map-pin', 'Tirana, Albania'], ['message-square', 'Or open the live console demo']].map(([i, t]) => /*#__PURE__*/React.createElement("div", {
    key: t,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '10px 0',
      color: 'var(--text-body)',
      fontSize: 'var(--text-md)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: 'var(--brand-600)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: i,
    size: 18
  })), t))), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-canvas)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      padding: 24,
      boxShadow: 'var(--shadow-xs)'
    }
  }, sent ? /*#__PURE__*/React.createElement("div", {
    style: {
      textAlign: 'center',
      padding: '40px 12px'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check-circle",
    size: 40,
    color: "var(--hall-green)",
    style: {
      margin: '0 auto 14px'
    }
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-xl)',
      fontWeight: 700,
      color: 'var(--text-strong)'
    }
  }, "Thanks \u2014 we\u2019ll be in touch."), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)',
      marginTop: 6
    }
  }, "A Flowchestra specialist will reach out within one business day.")) : /*#__PURE__*/React.createElement("form", {
    onSubmit: e => {
      e.preventDefault();
      setSent(true);
    },
    style: {
      display: 'flex',
      flexDirection: 'column',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 16
    }
  }, /*#__PURE__*/React.createElement(Input, {
    label: "Your name",
    placeholder: "Elira Hoxha",
    required: true
  }), /*#__PURE__*/React.createElement(Input, {
    label: "Venue",
    placeholder: "Pyramid of Tirana",
    required: true
  })), /*#__PURE__*/React.createElement(Input, {
    label: "Work email",
    type: "email",
    placeholder: "you@venue.com",
    required: true
  }), /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-xs)',
      fontWeight: 600,
      color: 'var(--text-body)',
      marginBottom: 6
    }
  }, "How can we help?"), /*#__PURE__*/React.createElement("textarea", {
    rows: 3,
    placeholder: "We run ~40 events a year across 4 spaces\u2026",
    style: {
      width: '100%',
      border: '1px solid var(--border-default)',
      borderRadius: 'var(--radius-sm)',
      padding: 12,
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-md)',
      color: 'var(--text-strong)',
      resize: 'vertical',
      boxSizing: 'border-box',
      outline: 'none'
    }
  })), /*#__PURE__*/React.createElement(Button, {
    variant: "primary",
    full: true,
    type: "submit",
    iconRight: /*#__PURE__*/React.createElement(Icon, {
      name: "arrow-right",
      size: 16
    })
  }, "Request a demo"))))));
}
window.ContactSection = ContactSection;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/WebExtras.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/WebPages.jsx
try { (() => {
// WebPages.jsx — assembles the marketing pages from shared sections.
const {
  SiteNav,
  Hero,
  TrustBar,
  CtaSection,
  SiteFooter,
  PageHeader,
  ProblemSection,
  ModulesSection,
  HallsSection,
  HowSection,
  MetricsSection,
  QuoteSection,
  DemoSection,
  PricingSection,
  FaqSection,
  TenancySection,
  ContactSection
} = window;
function PageHome() {
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SiteNav, {
    current: "index.html"
  }), /*#__PURE__*/React.createElement(Hero, null), /*#__PURE__*/React.createElement(TrustBar, null), /*#__PURE__*/React.createElement(ProblemSection, null), /*#__PURE__*/React.createElement(ModulesSection, null), /*#__PURE__*/React.createElement(HallsSection, null), /*#__PURE__*/React.createElement(DemoSection, null), /*#__PURE__*/React.createElement(MetricsSection, null), /*#__PURE__*/React.createElement(QuoteSection, null), /*#__PURE__*/React.createElement(CtaSection, null), /*#__PURE__*/React.createElement(SiteFooter, null));
}
window.PageHome = PageHome;
function PageFeatures() {
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SiteNav, {
    current: "features.html"
  }), /*#__PURE__*/React.createElement(PageHeader, {
    eyebrow: "The platform",
    title: "Everything behind a great event, in one system.",
    sub: "AI intake, smart matching, live asset tracking and automated operations \u2014 composed from the same components your team already trusts."
  }), /*#__PURE__*/React.createElement(ModulesSection, null), /*#__PURE__*/React.createElement(HowSection, null), /*#__PURE__*/React.createElement(DemoSection, null), /*#__PURE__*/React.createElement(MetricsSection, null), /*#__PURE__*/React.createElement(CtaSection, null), /*#__PURE__*/React.createElement(SiteFooter, null));
}
window.PageFeatures = PageFeatures;
function PageVenues() {
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SiteNav, {
    current: "venues.html"
  }), /*#__PURE__*/React.createElement(PageHeader, {
    eyebrow: "For venues & networks",
    title: "One platform for every venue you run.",
    sub: "Each venue is a secure, isolated workspace with its own team, spaces and brand \u2014 managed from a single Flowchestra account."
  }), /*#__PURE__*/React.createElement(TenancySection, null), /*#__PURE__*/React.createElement(HallsSection, null), /*#__PURE__*/React.createElement(QuoteSection, null), /*#__PURE__*/React.createElement(MetricsSection, null), /*#__PURE__*/React.createElement(CtaSection, null), /*#__PURE__*/React.createElement(SiteFooter, null));
}
window.PageVenues = PageVenues;
function PagePricing() {
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SiteNav, {
    current: "pricing.html"
  }), /*#__PURE__*/React.createElement(PageHeader, {
    eyebrow: "Plans",
    title: "Pricing that scales with your programming.",
    sub: "Start free with one space. Move to Venue for your whole site. Go Network to run many venues as one."
  }), /*#__PURE__*/React.createElement(PricingSection, null), /*#__PURE__*/React.createElement(FaqSection, null), /*#__PURE__*/React.createElement(CtaSection, null), /*#__PURE__*/React.createElement(SiteFooter, null));
}
window.PagePricing = PagePricing;
function PageContact() {
  return /*#__PURE__*/React.createElement("div", null, /*#__PURE__*/React.createElement(SiteNav, {
    current: "contact.html"
  }), /*#__PURE__*/React.createElement(PageHeader, {
    eyebrow: "Contact",
    title: "Let\u2019s orchestrate your operations.",
    sub: "Book a demo or start a free pilot \u2014 we\u2019ll tailor it to your venue."
  }), /*#__PURE__*/React.createElement(ContactSection, null), /*#__PURE__*/React.createElement(SiteFooter, null));
}
window.PageContact = PageContact;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/WebPages.jsx", error: String((e && e.message) || e) }); }

// ui_kits/website/WebSections.jsx
try { (() => {
// WebSections.jsx — marketing site section library + shared layout helpers.
const WDS = window.PyramidBackstageDesignSystem_a16016;
const Container = ({
  children,
  style = {}
}) => /*#__PURE__*/React.createElement("div", {
  style: {
    width: '100%',
    maxWidth: 1140,
    margin: '0 auto',
    padding: '0 24px',
    boxSizing: 'border-box',
    ...style
  }
}, children);
const Eyebrow = ({
  children,
  color = 'var(--hall-blue)'
}) => /*#__PURE__*/React.createElement("div", {
  style: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: 8,
    fontFamily: 'var(--font-mono)',
    fontSize: 'var(--text-xs)',
    fontWeight: 600,
    textTransform: 'uppercase',
    letterSpacing: 'var(--tracking-label)',
    color
  }
}, /*#__PURE__*/React.createElement("span", {
  style: {
    width: 18,
    height: 2,
    background: color
  }
}), children);
const SectionHead = ({
  eyebrow,
  color,
  title,
  sub,
  center,
  light
}) => /*#__PURE__*/React.createElement("div", {
  style: {
    maxWidth: 720,
    margin: center ? '0 auto' : 0,
    textAlign: center ? 'center' : 'left',
    marginBottom: 48
  }
}, eyebrow && /*#__PURE__*/React.createElement(Eyebrow, {
  color: color
}, eyebrow), /*#__PURE__*/React.createElement("h2", {
  style: {
    fontFamily: 'var(--font-display)',
    fontSize: 'var(--text-4xl)',
    fontWeight: 700,
    letterSpacing: 'var(--tracking-tight)',
    lineHeight: 1.08,
    color: light ? '#fff' : 'var(--text-strong)',
    margin: '16px 0 0'
  }
}, title), sub && /*#__PURE__*/React.createElement("p", {
  style: {
    fontSize: 'var(--text-lg)',
    lineHeight: 1.55,
    color: light ? 'var(--concrete-300)' : 'var(--text-body)',
    margin: '16px 0 0',
    textWrap: 'pretty'
  }
}, sub));
window.WebUI = {
  Container,
  Eyebrow,
  SectionHead
};

// ---------------- Problem / Before-After ----------------
function ProblemSection() {
  const before = ['Scattered email threads', 'Excel spreadsheets', 'Endless phone calls', 'WhatsApp messages', 'Institutional memory', 'Double-booked halls'];
  const after = ['One request inbox', 'AI venue matching', 'Live asset inventory', 'Auto-generated quotes', 'Conflict detection', 'Shared task plans'];
  return /*#__PURE__*/React.createElement("section", {
    id: "problem",
    style: {
      background: 'var(--surface-card)',
      padding: '104px 0',
      borderTop: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement(Container, null, /*#__PURE__*/React.createElement(SectionHead, {
    center: true,
    color: "var(--status-conflict)",
    eyebrow: "The problem",
    title: "Coordination shouldn\u2019t take a hundred messages.",
    sub: "A request as simple as \u201Ca conference for 180 next month\u201D triggers hours of back-and-forth. Backstage replaces the fragmented tools with one source of truth."
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr auto 1fr',
      alignItems: 'center',
      gap: 24
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--surface-canvas)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      padding: 28
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-md)',
      fontWeight: 600,
      color: 'var(--status-conflict)',
      marginBottom: 18,
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)'
    }
  }, "Today"), before.map(b => /*#__PURE__*/React.createElement("div", {
    key: b,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '9px 0',
      color: 'var(--text-muted)',
      fontSize: 'var(--text-md)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "x",
    size: 16,
    color: "var(--status-conflict)"
  }), /*#__PURE__*/React.createElement("span", {
    style: {
      textDecoration: 'line-through',
      textDecorationColor: 'var(--concrete-300)'
    }
  }, b)))), /*#__PURE__*/React.createElement("div", {
    style: {
      width: 48,
      height: 48,
      borderRadius: 999,
      background: 'var(--concrete-900)',
      color: '#fff',
      display: 'grid',
      placeItems: 'center',
      boxShadow: 'var(--shadow-md)'
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "arrow-right",
    size: 22
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      background: 'var(--concrete-900)',
      borderRadius: 'var(--radius-lg)',
      padding: 28,
      color: '#fff'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-md)',
      fontWeight: 600,
      color: 'var(--hall-green)',
      marginBottom: 18,
      textTransform: 'uppercase',
      letterSpacing: 'var(--tracking-label)'
    }
  }, "With Backstage"), after.map(a => /*#__PURE__*/React.createElement("div", {
    key: a,
    style: {
      display: 'flex',
      alignItems: 'center',
      gap: 12,
      padding: '9px 0',
      color: '#fff',
      fontSize: 'var(--text-md)',
      fontWeight: 500
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: "check",
    size: 16,
    color: "var(--hall-green)",
    strokeWidth: 2.2
  }), a))))));
}
window.ProblemSection = ProblemSection;

// ---------------- Modules / Features ----------------
function ModulesSection() {
  const mods = [{
    icon: 'sparkles',
    color: 'var(--hall-blue)',
    soft: 'var(--hall-blue-soft)',
    title: 'AI Event Intake',
    body: 'Staff or clients describe an event in plain language. Backstage extracts type, attendees, dates, layout and equipment — no forms, no emails.'
  }, {
    icon: 'layers',
    color: 'var(--hall-orange)',
    soft: 'var(--hall-orange-soft)',
    title: 'Smart Space Matching',
    body: 'Every request is scored against your spaces for capacity, availability and equipment fit — with a confident recommendation and alternatives. Color-code spaces per venue.'
  }, {
    icon: 'qr-code',
    color: 'var(--hall-green)',
    soft: 'var(--hall-green-soft)',
    title: 'Asset Tracking',
    body: 'Every chair, mic, table and projector is a tracked object with a QR tag. Scan to move, see live availability, and never lose count again.'
  }, {
    icon: 'list-checks',
    color: 'var(--hall-yellow)',
    soft: 'var(--hall-yellow-soft)',
    title: 'Operations Planner',
    body: 'Approved events generate setup and teardown task lists across T-7, T-2, event day and post-event — assigned to the right teams automatically.'
  }];
  return /*#__PURE__*/React.createElement("section", {
    id: "features",
    style: {
      background: 'var(--surface-canvas)',
      padding: '104px 0'
    }
  }, /*#__PURE__*/React.createElement(Container, null, /*#__PURE__*/React.createElement(SectionHead, {
    color: "var(--hall-blue)",
    eyebrow: "The platform",
    title: "Four modules. One operating system.",
    sub: "Everything a venue needs to turn an inquiry into an event-ready plan \u2014 working together as a single source of truth, for one venue or a whole network."
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: 20
    }
  }, mods.map(m => /*#__PURE__*/React.createElement("div", {
    key: m.title,
    style: {
      background: 'var(--surface-card)',
      border: '1px solid var(--border-subtle)',
      borderRadius: 'var(--radius-lg)',
      padding: 28,
      boxShadow: 'var(--shadow-xs)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 48,
      height: 48,
      borderRadius: 'var(--radius-md)',
      background: m.soft,
      color: m.color,
      display: 'grid',
      placeItems: 'center',
      marginBottom: 18
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: m.icon,
    size: 24
  })), /*#__PURE__*/React.createElement("h3", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-xl)',
      fontWeight: 600,
      color: 'var(--text-strong)',
      margin: 0
    }
  }, m.title), /*#__PURE__*/React.createElement("p", {
    style: {
      fontSize: 'var(--text-md)',
      lineHeight: 1.55,
      color: 'var(--text-body)',
      margin: '10px 0 0',
      textWrap: 'pretty'
    }
  }, m.body))))));
}
window.ModulesSection = ModulesSection;

// ---------------- Halls showcase ----------------
function HallsSection() {
  const halls = [{
    name: 'Blue',
    color: 'var(--hall-blue)',
    cap: 220,
    tag: 'Conferences & summits'
  }, {
    name: 'Orange',
    color: 'var(--hall-orange)',
    cap: 160,
    tag: 'Exhibitions & launches'
  }, {
    name: 'Green',
    color: 'var(--hall-green)',
    cap: 120,
    tag: 'Workshops & community'
  }, {
    name: 'Yellow',
    color: 'var(--hall-yellow)',
    cap: 80,
    tag: 'Performances & salons'
  }];
  return /*#__PURE__*/React.createElement("section", {
    id: "halls",
    style: {
      background: 'var(--concrete-900)',
      padding: '104px 0'
    }
  }, /*#__PURE__*/React.createElement(Container, null, /*#__PURE__*/React.createElement(SectionHead, {
    light: true,
    color: "var(--hall-yellow)",
    eyebrow: "Multi-tenant",
    title: "Your spaces, your colors.",
    sub: "Every tenant defines its own spaces and assigns them a color. The Pyramid of Tirana maps the palette to its four halls \u2014 plus the entrances, corridors and gathering spaces events spill into."
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4, 1fr)',
      gap: 16
    }
  }, halls.map(h => /*#__PURE__*/React.createElement("div", {
    key: h.name,
    style: {
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      background: 'var(--concrete-800)',
      border: '1px solid var(--border-inverse)'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      height: 120,
      background: h.color,
      display: 'flex',
      alignItems: 'flex-end',
      padding: 16
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      color: 'rgba(255,255,255,0.9)',
      fontWeight: 600
    }
  }, "cap. ", h.cap)), /*#__PURE__*/React.createElement("div", {
    style: {
      padding: '18px 18px 22px'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-xl)',
      fontWeight: 700,
      color: '#fff'
    }
  }, h.name, " Hall"), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-sm)',
      color: 'var(--concrete-400)',
      marginTop: 4
    }
  }, h.tag)))))));
}
window.HallsSection = HallsSection;

// ---------------- How it works (workflow) ----------------
function HowSection() {
  const steps = ['Inquiry', 'Review', 'Proposal', 'Approved', 'Scheduled', 'Setup', 'Live', 'Completed'];
  return /*#__PURE__*/React.createElement("section", {
    id: "how",
    style: {
      background: 'var(--surface-card)',
      padding: '104px 0',
      borderTop: '1px solid var(--border-subtle)'
    }
  }, /*#__PURE__*/React.createElement(Container, null, /*#__PURE__*/React.createElement(SectionHead, {
    center: true,
    color: "var(--hall-orange)",
    eyebrow: "The workflow",
    title: "From inquiry to completed \u2014 one clear path.",
    sub: "Every event moves through the same transparent states, with a complete record of decisions, changes and approvals at each step."
  }), /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      gap: 0,
      justifyContent: 'center'
    }
  }, steps.map((s, i) => /*#__PURE__*/React.createElement(React.Fragment, {
    key: s
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 10
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      width: 44,
      height: 44,
      borderRadius: 999,
      background: i <= 3 ? 'var(--concrete-900)' : 'var(--surface-card)',
      border: '2px solid ' + (i <= 3 ? 'var(--concrete-900)' : 'var(--border-default)'),
      color: i <= 3 ? '#fff' : 'var(--text-muted)',
      display: 'grid',
      placeItems: 'center',
      fontFamily: 'var(--font-mono)',
      fontSize: 'var(--text-sm)',
      fontWeight: 600
    }
  }, i + 1), /*#__PURE__*/React.createElement("span", {
    style: {
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-sm)',
      fontWeight: 600,
      color: 'var(--text-body)'
    }
  }, s)), i < steps.length - 1 && /*#__PURE__*/React.createElement("div", {
    style: {
      flex: '1 1 18px',
      minWidth: 18,
      height: 2,
      background: 'var(--border-default)',
      margin: '0 4px',
      marginBottom: 26
    }
  }))))));
}
window.HowSection = HowSection;

// ---------------- Metrics ----------------
function MetricsSection() {
  const stats = [{
    v: '< 5 min',
    l: 'From request to a full proposal',
    i: 'clock',
    c: 'var(--hall-blue)'
  }, {
    v: '100%',
    l: 'Of assets tracked to a location',
    i: 'qr-code',
    c: 'var(--hall-green)'
  }, {
    v: 'Zero',
    l: 'Double-booked halls or equipment',
    i: 'shield',
    c: 'var(--hall-orange)'
  }, {
    v: 'One',
    l: 'Source of truth for every team',
    i: 'layers',
    c: 'var(--hall-yellow)'
  }];
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: 'var(--surface-canvas)',
      padding: '80px 0'
    }
  }, /*#__PURE__*/React.createElement(Container, null, /*#__PURE__*/React.createElement("div", {
    style: {
      display: 'grid',
      gridTemplateColumns: 'repeat(4,1fr)',
      gap: 20
    }
  }, stats.map(s => /*#__PURE__*/React.createElement("div", {
    key: s.l,
    style: {
      textAlign: 'left'
    }
  }, /*#__PURE__*/React.createElement("div", {
    style: {
      color: s.c,
      marginBottom: 12
    }
  }, /*#__PURE__*/React.createElement(Icon, {
    name: s.i,
    size: 24
  })), /*#__PURE__*/React.createElement("div", {
    style: {
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-4xl)',
      fontWeight: 700,
      color: 'var(--text-strong)',
      letterSpacing: 'var(--tracking-tight)'
    }
  }, s.v), /*#__PURE__*/React.createElement("div", {
    style: {
      fontSize: 'var(--text-md)',
      color: 'var(--text-body)',
      marginTop: 6,
      lineHeight: 1.4
    }
  }, s.l))))));
}
window.MetricsSection = MetricsSection;

// ---------------- CEO quote ----------------
function QuoteSection() {
  return /*#__PURE__*/React.createElement("section", {
    style: {
      background: 'var(--concrete-900)',
      padding: '104px 0'
    }
  }, /*#__PURE__*/React.createElement(Container, {
    style: {
      maxWidth: 880,
      textAlign: 'center'
    }
  }, /*#__PURE__*/React.createElement("img", {
    src: "../../assets/pyramid-mark.svg",
    width: "44",
    height: "44",
    alt: "",
    style: {
      marginBottom: 28
    }
  }), /*#__PURE__*/React.createElement("blockquote", {
    style: {
      margin: 0,
      fontFamily: 'var(--font-display)',
      fontSize: 'var(--text-3xl)',
      fontWeight: 500,
      lineHeight: 1.3,
      color: '#fff',
      letterSpacing: 'var(--tracking-tight)',
      textWrap: 'balance'
    }
  }, "\u201CThe Pyramid has transformed from a monument of the past into a platform for the future \u2014 yet behind every event, our teams still rely on emails and spreadsheets. We\u2019re looking for bold ideas that turn operational complexity into seamless experiences.\u201D"), /*#__PURE__*/React.createElement("div", {
    style: {
      marginTop: 28,
      fontFamily: 'var(--font-sans)',
      fontSize: 'var(--text-md)',
      color: 'var(--concrete-400)'
    }
  }, /*#__PURE__*/React.createElement("span", {
    style: {
      color: '#fff',
      fontWeight: 600
    }
  }, "Pyramid of Tirana"), " \xB7 Office of the CEO")));
}
window.QuoteSection = QuoteSection;
})(); } catch (e) { __ds_ns.__errors.push({ path: "ui_kits/website/WebSections.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Avatar = __ds_scope.Avatar;

__ds_ns.Badge = __ds_scope.Badge;

__ds_ns.Button = __ds_scope.Button;

__ds_ns.IconButton = __ds_scope.IconButton;

__ds_ns.AssetRow = __ds_scope.AssetRow;

__ds_ns.HallCard = __ds_scope.HallCard;

__ds_ns.StatCard = __ds_scope.StatCard;

__ds_ns.NotificationItem = __ds_scope.NotificationItem;

__ds_ns.ReadinessMeter = __ds_scope.ReadinessMeter;

__ds_ns.StatusPill = __ds_scope.StatusPill;

__ds_ns.Toast = __ds_scope.Toast;

__ds_ns.Input = __ds_scope.Input;

__ds_ns.Select = __ds_scope.Select;

})();
