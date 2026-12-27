import { profile } from "@/content/profile";
import { v2 } from "@/content/v2";
import { CV_URL, versionPath } from "@/lib/site";

/** No recibe el idioma (Next no se lo pasa a este archivo), así que lo dice en los dos. */
export default function NotFound() {
  const n = v2.notFound;
  return (
    <main className="lost">
      <p className="hd-name">{profile.name}</p>
      <h1>{n.title.en}</h1>
      <p lang="es">{n.title.es}</p>
      <div className="acts">
        <a href={versionPath("v2", "en")} className="btn">
          {n.home.en}
        </a>
        <a href={versionPath("v2", "es")} className="btn-2" lang="es">
          {n.home.es}
        </a>
        <a href={CV_URL} download className="btn-2">
          {v2.nav.cv.en}
        </a>
      </div>
    </main>
  );
}
