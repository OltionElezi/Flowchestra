StatCard — a single KPI tile for the dashboard (inventory counts, open requests, etc).

```jsx
<StatCard label="Available chairs" value={70} unit="of 250" delta="-180 reserved" accent="var(--hall-yellow)" />
```

Props: `label`, `value`, `unit`, `delta` (green if it starts with +), `accent` stripe color, `icon`.
