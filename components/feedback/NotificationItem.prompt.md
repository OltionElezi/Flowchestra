NotificationItem — a row in the notification center/dropdown. Color-coded by `kind` (maps to status tokens), with an unread dot and timestamp.

```jsx
<NotificationItem kind="conflict" icon={<AlertIcon/>} title="Chair shortage" body="Balkan Design Week needs 140, 70 free." time="2m" unread />
```

Stack rows inside a bordered panel. Use the matching status icon for each kind.
