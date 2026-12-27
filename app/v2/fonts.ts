import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import localFont from "next/font/local";

/** Titulares: Big Shoulders Display, nacida de la rotulación industrial de Chicago. La misma de los vídeos de MotionForge y del rótulo 3D. */
export const display = localFont({
  src: "../../assets/fonts/BigShouldersDisplay-latin.woff2",
  variable: "--f-display",
  weight: "100 900",
  display: "swap",
  adjustFontFallback: false,
  fallback: ["Arial Narrow", "Haettenschweiler", "Impact", "sans-serif"],
});
/** Texto: IBM Plex Sans, como el perfil de GitHub y la v1. */
export const sans = IBM_Plex_Sans({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
/** Datos y albarán: IBM Plex Mono. */
export const mono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--f-mono", display: "swap", preload: false });
