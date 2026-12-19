# MORABU HANSHIN Industry website design sample

A design sample of the MORABU HANSHIN Industry Co., Ltd. website, made by Silver Fox Production ATL, Inc.
This is NOT the official site. Official site: https://morabu.com/

- Pages (Japanese at the root, English under `/en/`): Home, Dispatch, System Development, Placement, Company Outline, Contact
- Style: Corporate (D05), navy and green, fixed navigation, card tap to expand with swipe, drag, arrow and key support
- Pure static HTML, CSS and JS. No build step is needed to publish.
- `noindex` is set on every page and `robots.txt` blocks crawlers, because this is a proposal sample.

## Structure

- `index.html`, `dispatch/`, `develop/`, `introduction/`, `company/outline/`, `contact/` : Japanese pages
- `en/...` : the same pages in English
- `assets/style.css`, `assets/app.js` : shared styles and card component (versioned with `?v=` in each page)
- `assets/img/` : WebP photos and the logo, taken from the existing site

## Updating

Edit the files, change the `?v=` number on the CSS and JS links in every page so browsers fetch the latest files, then commit to `main`. GitHub Pages redeploys automatically.

## Notes

- The contact page has no form. Phone, fax and address are shown, and inquiries go to the official site.
- Website designed by Silver Fox Production ATL, Inc.
