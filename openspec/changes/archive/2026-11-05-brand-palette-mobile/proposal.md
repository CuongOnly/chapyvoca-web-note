## Why
Owner (2026-11-05): no plain white anywhere; colours must blend the logo's main colours; the site and the games must look good on phones and tablets.

## What Changes
- Five themes rebuilt from the logo palette (capybara brown #A85A24, teal #2B727B, honey #D5983C): tinted surfaces (cream / mint / latte / sage), WCAG contrast still tested.
- Page background: fixed three-colour radial blend; cards and the stage use tinted gradients with brand borders.
- Phones / tablets (portrait): stage becomes 3:4 (phone) or 1:1 (tablet); lesson overlays compact (scoreboard chips, judge bar, question card full-width); the game area leaves room for overlays so nothing covers the game.
- Games: wheel container query fixed (a container cannot query itself → inner .mw-body); portrait wheel hides the duplicate title; spotlight uses tall-grid columns and width-aware card text; spotlight light follows its card when the grid resizes.

## Impact
ui tokens + base.css, app-classroom classroom.css, games CSS + two small layout fixes. Standards: DESIGN-SYSTEM §2–3 (contrast tests), MOB-01..05, PERFORMANCE §4 (static gradients, no animated background).
