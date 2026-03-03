# AI Prompts Used

This file documents prompts used with AI assistants during the implementation (as suggested in the technical test).

## 1. Project setup and scope

- **Prompt (concept):** "Create an Angular 17+ app for the Naologic Work Order Schedule Timeline: standalone components, SCSS, timeline with Day/Week/Month zoom, work order bars with status, create/edit panel with reactive forms and overlap validation."
- **Use:** Scoping the app and choosing Angular 17, standalone components, and core features.

## 2. Data model and sample data

- **Prompt (concept):** "Define WorkCenterDocument and WorkOrderDocument with docId, docType, data per the Naologic spec; add sample data with 5 work centers and 8 work orders, all 4 statuses, and one work center with multiple non-overlapping orders."
- **Use:** Aligning models and sample data with the spec.

## 3. Timeline positioning

- **Prompt (concept):** "Given a visible date range and zoom (day/week/month), compute bar left and width in pixels from work order start/end dates, and convert a click x position back to a date for click-to-create."
- **Use:** Implementing TimelineViewService and bar layout.

## 4. Overlap validation

- **Prompt (concept):** "Check if a date range [start, end] overlaps any existing work order on the same work center (excluding a given docId for edit)."
- **Use:** Implementing `hasOverlap` in TimelineDataService and using it in the panel submit.

## 5. Styling and design

- **Prompt (concept):** "Style the timeline and panel to match a clean ERP UI: Circular Std font, status colors Open=blue, In Progress=purple, Complete=green, Blocked=orange/yellow, fixed left column, scrollable timeline, red today line."
- **Use:** Choosing colors and layout for timeline and panel.

---

All implementation details (file structure, component APIs, form validation, and exact styles) were then filled in to match the written spec and the Sketch design reference.
