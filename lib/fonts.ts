import { Chakra_Petch, IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";

/** Headings: Chakra Petch 600–700, the GitHub profile's display face. */
export const chakra = Chakra_Petch({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-chakra", display: "swap" });
/** Body copy: IBM Plex Sans, variable (one file for every weight). */
export const plexSans = IBM_Plex_Sans({ subsets: ["latin"], variable: "--font-plex-sans", display: "swap" });
/** Labels («fig. 01», eyebrows, chips, badges) and the terminal demo: IBM Plex Mono 400–500. Not preloaded: the fallback mono stands in for a moment. */
export const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap", preload: false });
