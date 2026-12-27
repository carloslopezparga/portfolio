import { IBM_Plex_Sans } from "next/font/google";

/** Una sola familia, la del texto de la v1: IBM Plex Sans. La jerarquía sale del tamaño y del peso (300 en titulares, 400 en texto, 600 en datos). */
export const sans = IBM_Plex_Sans({ subsets: ["latin"], variable: "--f-sans", display: "swap" });
