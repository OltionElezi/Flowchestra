Button — the primary action control; use for any clickable command (submit a request, approve, reserve assets).

```jsx
<Button variant="accent" size="md" onClick={book}>Generate proposal</Button>
<Button variant="secondary" iconLeft={<PlusIcon/>}>Add asset</Button>
```

Variants: `primary` (solid ink, default), `accent` (hall-blue CTA), `secondary` (outline), `ghost` (bare), `danger` (red). Sizes `sm | md | lg`. Pass `iconLeft`/`iconRight` as icon nodes, `full` to stretch.
