# Work Order Schedule Timeline

Angular 17+ application for the Naologic Frontend Engineer technical test. An interactive timeline that displays work orders across work centers with create/edit functionality.

## Run the application

```bash
npm install
npm start
```

Or `ng serve`. Open [http://localhost:4200](http://localhost:4200).

## Setup

- **Node:** 18.x or 20.x
- **Angular:** 17+
- No environment variables required.

## What's implemented

- **Timeline grid** with Day / Week / Month zoom (timescale dropdown). Timeline **fits viewport width** (no horizontal scroll).
- **Work center rows** (left column fixed; timeline fills the remaining width).
- **Work order bars** in a **two-row layout**: title on top, status badge (Open, In Progress, Complete, Blocked) below; colors per spec. Minimum width so short bars stay readable.
- **Current day indicator** (red vertical line).
- **Double-click** empty timeline row → opens Create panel with start/end date pre-filled from click position. Single click on empty area closes the actions menu.
- **Three-dot menu** on each bar (all statuses) → Edit / Delete. Menu closes on outside click.
- **Create/Edit slide-out panel** (right) with:
  - Work Order Name (required)
  - Status (dropdown, default Open)
  - Start Date / End Date (required; end must be after start)
  - Overlap validation: error shown if the range overlaps another order on the same work center
- **Sample data:** 5 work centers, 8 work orders, all 4 statuses, multiple non-overlapping orders on one center
- **Circular Std** font (Naologic design)
- **Reactive Forms** (FormGroup, Validators) for the panel

## Tech stack

- Angular 17 (standalone components)
- TypeScript (strict)
- SCSS
- Reactive Forms
- Native `<select>` and `<input type="date">` for the panel (ng-select and ngb-datepicker can be added for full spec match)

## Project structure

- `src/app/models/` – Work order and work center types
- `src/app/data/sample-data.ts` – Initial work centers and work orders
- `src/app/services/` – `TimelineDataService` (CRUD, overlap check), `TimelineViewService` (date range, positioning)
- `src/app/components/timeline/` – Main timeline grid, header, rows, bars, today line
- `src/app/components/work-order-panel/` – Create/Edit panel with form and validation

## Approach

1. **Date positioning:** Visible range is computed from zoom (e.g. ±2 weeks for Day). Bar left/width are derived from start/end dates as a fraction of that range. Timeline total width is set to the container width so the scale fits the viewport (no horizontal scroll).
2. **Overlap:** Before create/update, we check that no other order on the same work center has a range that intersects the new range (excluding the order being edited).
3. **Double-click to create:** Double-click position is converted to a date in the visible range; that date and date+7 days pre-fill the Create panel.

## Loom demo

Record a 5–10 minute Loom showing: app run, zoom levels, creating an order (click + form), editing and deleting via the three-dot menu, and an overlap error when dates conflict on the same work center.

## License

Private – Naologic technical test.
