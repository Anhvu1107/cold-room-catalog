# Cold Room Catalog

A responsive Vietnamese product catalog for Vũ Đạt, built with semantic HTML, CSS and vanilla JavaScript. Visitors can compare insulated doors, browse parts, zoom into details and draft an enquiry with their measurements.

[Live portfolio demo](https://anhvu1107.github.io/cold-room-catalog/) · [Example product page](https://anhvu1107.github.io/cold-room-catalog/cua-kho-lanh-inox-430.html)

![Desktop catalog with product filters](docs/desktop.png)

## Design and engineering

- Six directly addressable HTML pages work on static hosting, including distinct URLs for the two stainless steel grades.
- The gallery supports touch, drag, keyboard navigation and zoom. The product filters announce the result count.
- The enquiry dialog keeps the selected product and grade in the URL, restores keyboard focus and builds a message locally. A manual fallback is available if clipboard access is denied.
- The site uses local WebP assets and a self-hosted Inter font. No account, backend or payment processing is required.

## Run locally

Open `index.html` in a browser. For a local server, run `python -m http.server 8080 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8080/).

## Checks

Check the catalog on both a phone and a desktop. Filter for doors, select the 430 model, and confirm that the message preview keeps the 430 grade. Open each product image and use Escape to close the viewer. The [mobile preview](docs/mobile.png) shows the narrow-screen layout.

This repository contains the deployable site. Original workshop photographs, editing files and internal build archives are excluded. Business contact links are real. Use the message preview for testing and avoid sending test enquiries.
