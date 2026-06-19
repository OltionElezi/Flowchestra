HallCard — venue tile for one of the Pyramid's four halls (Blue/Orange/Green/Yellow). Carries the hall's color stripe, capacity, status pill, and an optional AI match score bar. Composes StatusPill.

```jsx
<HallCard hall="Blue" capacity={220} status="available" match={92} selected />
```

Set `selected` to mark the recommended hall; pass `onClick` to make it selectable.
