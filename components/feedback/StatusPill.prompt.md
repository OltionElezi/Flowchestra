StatusPill — the operational state indicator (dot + label). Use it anywhere a venue, asset, or task shows state. This is the signature mission-control component.

```jsx
<StatusPill status="reserved" />
<StatusPill status="conflict" label="50 chairs short" size="sm" />
```

Statuses: `available` (green), `reserved` (blue), `pending` (yellow), `setup` (orange), `conflict` (red). Override copy with `label`.
