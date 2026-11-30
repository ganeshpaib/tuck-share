# tuck-share

The page that opens when someone shares a category from the **TuckMe** app
(save links from any app, find them when it counts).

- A shared link looks like `https://ganeshpaib.github.io/tuck-share/#<list>`.
  The whole list lives in the link after `#`. Browsers never send that part to
  any server, so GitHub never sees what was shared. This repo stores no saves.
- **Open in TuckMe** opens `tuck://share#<list>` in the app, where the places can
  be kept.
- With nothing after `#` (or `#get`, `#how`, its own sections: `SECTIONS` and
  `pageFor` in `share.js`, the same rule inline in `index.html`'s head),
  tuckme.app shows the landing page: `index.html`'s `#landing`, styled by
  `landing.css` and animated by `landing.js` (the phone playing through
  TuckMe, the How it works rows, the feature tabs, the logo's T dropping into
  its pocket, and Contact us showing the address with a Copy button). Each view
  loads only its own stylesheet (`share.css` or `landing.css`), since they
  share class names. The apps aren't out yet, so the App Store and Google Play
  buttons say "Coming soon" and link nowhere: make them links when the store
  pages exist. Instagram (top bar and footer) links to @tuckme.app. Shared lists
  say "TuckMe is coming soon" next to **Open in TuckMe**.
- `privacy/index.html` is the privacy policy at https://tuckme.app/privacy/
  (the URL the app stores ask for). Keep it true to the app: update it, and
  its date, before shipping anything that sends or looks up something new.
- `terms/index.html` is the terms of use at https://tuckme.app/terms/. Every
  page has a Privacy · Terms footer (on the home page, over the bottom of the
  screen), and the app's Settings opens both pages.
- Plain HTML, CSS and JavaScript; no build step, no tracking.

Tests (Node 18+): `npm test`. They decode a link made by the app's own encoder
(`test/fixture.json`, and `test/fixture_single.json` for one save shared on its own) and check that shared text is never turned into markup.
