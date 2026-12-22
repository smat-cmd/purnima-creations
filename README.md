# Purnima Creations

Website for Purnima Creations: handmade, made-to-order home décor and gifts by Neha Mathur, Jaipur.

Live site: https://smat-cmd.github.io/purnima-creations/

## Editing

- **Products, categories, inspirations and contact number:** `data.js`
- **Page text:** `index.html`
- **Look and colours:** `styles.css`
- **Logo files:** `logo/` (print, web, white, black and profile-picture versions)
- **Photos:** `images/p<number>.jpg` (each product in `data.js` points to one by its `img` number)

Changes pushed to the `main` branch go live within a minute or two.

## Enquiries and workshops

- Visitors add pieces to an enquiry list and send it. With `enquiryUrl` empty in `data.js`, enquiries go by WhatsApp. Once it's filled in, they are also saved to a private file. The setup steps are in the private `purnima-enquiries` repository. Never put customer details or a GitHub token in this repository, because it is public.
- Workshop activities, Army units and photo captions are in `WORKSHOPS` at the top of `data.js`. The photos are in `images/workshops`.
