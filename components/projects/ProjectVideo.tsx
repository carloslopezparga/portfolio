"use client";

import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { usePrefs } from "@/lib/prefs";

const noop = () => () => {};

/** The visitor asked the browser to save data (Chrome's Data Saver, a metered connection). */
function savesData() {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return c?.saveData === true;
}

function PlayIcon({ playing }: { playing: boolean }) {
  return playing ? (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden>
      <rect x="3.5" y="2.5" width="3" height="11" rx="1" />
      <rect x="9.5" y="2.5" width="3" height="11" rx="1" />
    </svg>
  ) : (
    <svg viewBox="0 0 16 16" className="size-3.5" fill="currentColor" aria-hidden>
      <path d="M4.5 2.8v10.4a.8.8 0 0 0 1.2.7l8.6-5.2a.8.8 0 0 0 0-1.4L5.7 2.1a.8.8 0 0 0-1.2.7Z" />
    </svg>
  );
}

/**
 * A short, muted, looping clip with its poster. On desktop it plays by itself while it is on screen and pauses when it
 * leaves; with reduced motion, on touch screens (only the hero moves there) or with data saving on, it stays on its
 * poster until the play button is pressed. Nothing is downloaded but the poster until the clip is about to play.
 * The button pauses and resumes it, and a pause by hand is kept until the next press. `playToken` changes when the
 * visitor picks another clip: it plays at once, unless motion is reduced. The clip has no sound and no words of its
 * own, so the caption that describes it (`describedBy`) stands in for subtitles.
 */
export function AmbientVideo({
  src,
  poster,
  sizes,
  labels,
  describedBy,
  playToken = 0,
  fit = "cover",
}: {
  src: string;
  poster: string;
  sizes: string;
  labels: { play: string; pause: string };
  describedBy?: string;
  playToken?: number;
  fit?: "cover" | "contain";
}) {
  const { reduced, touch } = usePrefs();
  const saveData = useSyncExternalStore(noop, savesData, () => false);
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(false);
  const [seen, setSeen] = useState(false);
  const [wants, setWants] = useState<"auto" | "play" | "pause">("auto");
  const [playing, setPlaying] = useState(false);
  const [shown, setShown] = useState(false);

  // another clip was picked: its poster until it plays, and it plays unless motion is reduced
  const clip = `${src}|${playToken}`;
  const [last, setLast] = useState(clip);
  if (clip !== last) {
    setLast(clip);
    setShown(false);
    setPlaying(false);
    if (!reduced) setWants("play");
  }

  useEffect(() => {
    const el = box.current!;
    const nearIO = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: "40% 0px" });
    const seenIO = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    nearIO.observe(el);
    seenIO.observe(el);
    return () => {
      nearIO.disconnect();
      seenIO.disconnect();
    };
  }, []);

  // whether this visitor gets clips that play by themselves; the video is only in the page once it is near the screen
  // (on the server and in the first paint it never is) or once it was asked for
  const auto = !reduced && !touch && !saveData;
  const run = wants === "play" || (wants === "auto" && auto);
  const mounted = wants === "play" || (auto && near);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (run && seen) v.play().catch(() => setPlaying(false));
    else v.pause();
  }, [run, seen, mounted, src]);

  const toggle = () => setWants(playing ? "pause" : "play");

  return (
    <div ref={box} className="pj-video" data-fit={fit}>
      <Image src={poster} alt="" fill sizes={sizes} className="pj-video-poster" />
      {mounted ? (
        <video
          key={src}
          ref={video}
          src={src}
          muted
          loop
          playsInline
          preload={run ? "auto" : "metadata"}
          tabIndex={-1}
          aria-hidden
          data-shown={shown ? "" : undefined}
          onPlaying={() => {
            setPlaying(true);
            setShown(true);
          }}
          onPause={() => setPlaying(false)}
        />
      ) : null}
      <button type="button" className="pj-play" onClick={toggle} aria-describedby={describedBy}>
        <PlayIcon playing={playing} />
        <span className="sr-only">{playing ? labels.pause : labels.play}</span>
      </button>
    </div>
  );
}

/**
 * A film with sound, hosted on the project's own site: only its poster until the visitor asks for it, then the
 * browser's own player (its controls, keyboard and captions), focused. It pauses when it scrolls out of view and
 * waits there for the visitor; nothing of it is downloaded before the press.
 */
export function FilmPlayer({
  src,
  poster,
  title,
  duration,
  sizes,
  labels,
  describedBy,
  onStart,
}: {
  src: string;
  poster: string;
  title: string;
  duration: string;
  sizes: string;
  labels: { watch: string };
  describedBy?: string;
  onStart?: () => void;
}) {
  const [on, setOn] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (!on) return;
    const v = video.current!;
    v.focus({ preventScroll: true });
    const io = new IntersectionObserver(([e]) => !e.isIntersecting && v.pause(), { threshold: 0.2 });
    io.observe(box.current!);
    return () => io.disconnect();
  }, [on]);

  return (
    <div ref={box} className="pj-video" data-fit={on ? "contain" : "cover"} data-film={on ? "" : undefined}>
      {on ? (
        // (the film's Spanish subtitles are part of the picture: there is no caption track to add)
        <video ref={video} src={src} poster={poster} controls autoPlay playsInline preload="metadata" aria-label={title} aria-describedby={describedBy} />
      ) : (
        <>
          <Image src={poster} alt="" fill sizes={sizes} className="pj-video-poster" />
          <button
            type="button"
            className="pj-watch"
            aria-describedby={describedBy}
            onClick={() => {
              setOn(true);
              onStart?.();
            }}
          >
            <span className="pj-watch-dot" aria-hidden>
              <PlayIcon playing={false} />
            </span>
            <span>
              {labels.watch}
              <span className="tabular text-muted"> · {duration}</span>
            </span>
          </button>
        </>
      )}
    </div>
  );
}
