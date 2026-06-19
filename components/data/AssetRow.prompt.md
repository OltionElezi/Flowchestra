AssetRow — one row in the inventory table; shows the mono asset ID, name, current location, a StatusPill, and quantity. Stack rows inside a bordered card to build the asset list.

```jsx
<AssetRow id="MIC-012" name="Wireless microphone" location="Blue Hall" status="reserved" qty={4} />
```

Designed as a 5-column grid; wrap a header row with the same columns for alignment.
