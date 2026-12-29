import { profile } from "@/content/profile";
import { SITE_URL } from "@/lib/site";

/** Lo primero de una hoja impresa: de quién es y dónde está en la web. */
export const Printed = ({ path }: { path: string }) => (
  <p className="only-print">
    <b>{profile.name}</b> {profile.email}. {new URL(path, SITE_URL).href.replace(/^https?:\/\//, "")}
  </p>
);
