import Image from "next/image";
import { profile } from "@/content/profile";
import { photoSrc } from "@/lib/assets";

/** El retrato: public/photos/carlos.(jpg|png|webp). Mientras no esté no sale nada, y con subir el archivo basta. */
export function Portrait({ sizes }: { sizes: string }) {
  const src = photoSrc("carlos");
  return src ? <Image className="portrait" src={src} alt={profile.name} width={480} height={600} sizes={sizes} /> : null;
}
