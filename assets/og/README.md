# Social card fonts

WOFF files used only on the server, by `app/[lang]/opengraph-image.tsx`
(the card renderer cannot read the WOFF2 files `next/font` serves to the page):
the site's display face, Chakra Petch (600, 700), its body face, IBM Plex Sans
(400, 500), and its label face, IBM Plex Mono (400) — the GitHub profile's
faces. Latin subset, from Fontsource (`@fontsource/chakra-petch`,
`@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-mono`), all under the SIL
Open Font License 1.1 (https://openfontlicense.org).
