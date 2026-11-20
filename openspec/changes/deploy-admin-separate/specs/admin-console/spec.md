## ADDED Requirements

### Requirement: Production domain serves admin separately under /admin/
The production deployment on `chapyvoca.io.vn` SHALL assemble `app-classroom` at `/` and `app-admin` at `/admin/` into a separate publish directory (`dist-site/`) with zero `.map` files, `X-Robots-Tag: noindex, nofollow` on `/admin/*`, and Workbox `navigateFallbackDenylist` excluding `/admin` so the classroom service worker never intercepts admin routes.

#### Scenario: Site assembly isolates classroom and admin outputs
- **WHEN** `assembleSite` runs after building both apps
- **THEN** `dist-site/index.html` serves the classroom app, `dist-site/admin/index.html` serves the admin app, and no `.map` files exist anywhere in `dist-site/`

#### Scenario: Assembly refuses source maps
- **WHEN** either build output contains a `.map` file
- **THEN** `assembleSite` SHALL throw an error and refuse to publish

#### Scenario: Classroom service worker ignores /admin/
- **WHEN** a returning learner with the PWA service worker installed navigates to `/admin/`
- **THEN** `navigateFallbackDenylist` SHALL match `/admin` and `/admin/...` so the browser loads the separate admin app from the host
