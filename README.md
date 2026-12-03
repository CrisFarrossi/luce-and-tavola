# Luce & Tavola (portfolio concept)

Single-page website for a **fictional** Italian restaurant in Charleston, SC. Static HTML/CSS/JS with no build step and no dependencies.

Live: https://crisfarrossi.github.io/luce-and-tavola/

- `index.html`: the site (hero, introduction, interactive menu with dish details, our story, chef's specialties, gallery with lightbox, reservation request form, FAQ, contact and hours, footer)
- `js/menu-data.js`: **the whole menu** (courses, dishes, descriptions, pairings, prices, photos). Edit this one file to change the menu.
- `js/config.js`: opening hours, reservation rules (slot length, last seating, max party size, booking window) and contact placeholders
- `js/main.js`: all interactions; `css/styles.css`; `fonts/` (Cormorant Garamond, Manrope, SIL OFL); `images/` (WebP)
- `about-this-project.html`: designer page with contact details
- `case-study/index.html`: bilingual (EN/PT) case study with mockups generated from real screenshots
- `credits.html`: photo credits and licenses (CC0, CC BY, CC BY-SA) and font licenses

## Run locally
Open `index.html` in a browser, or run `python -m http.server` in this folder and go to http://localhost:8000.

## Demo limitations
- The reservation form validates everything in the browser but **sends nothing**. To make it live, post the form data to a booking system or form service in the submit handler in `js/main.js`, then remove the demo notices in `index.html`.
- Phone (555 range), email (example.com), address, hours, menu and prices are placeholders; contact details are intentionally not linked.
