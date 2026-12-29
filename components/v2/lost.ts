import type { Metadata } from "next";
import { profile } from "@/content/profile";
import { v2 } from "@/content/v2";
import { hasLocale } from "@/lib/i18n";

/** El título de una dirección que no existe: el de su página, y el de una ficha, una nota o un puesto que no se encuentra. */
export const lost = (lang?: string): Metadata => ({ title: `${v2.notFound.title[hasLocale(lang) ? lang : "en"]}. ${profile.name}` });
