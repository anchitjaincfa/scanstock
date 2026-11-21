# ScanStock MVP

Frontline staff report a low supply in under ten seconds by scanning a shelf label. Managers get one inbox to approve, order, and receive requests.

## P0
- Opaque QR token resolves one active stock point.
- Staff accept a default quantity, set urgency, optionally add a note, and submit.
- Repeats attach to one unresolved request.
- Managers transition requested → approved → ordered → received, or dismiss.
- Transitions are guarded, atomic, and audited.
- Admins manage locations, items, suppliers, stock points, and labels.

## Acceptance
Submit paper towels in three taps, see it in the inbox, approve/order/receive it, inspect history, and print a label at phone and desktop widths. Never claim a supplier was contacted.

## Later
Vendor APIs, payments, POs, budgets, notifications, barcode counts, prediction, and native apps.
