"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { storyChapters } from "@/lib/home";
import { clamp01, useScrollVars } from "@/hooks/useScrollVars";
import { cn } from "@/lib/utils";
import { StoryStations } from "./StoryStations";
import { StoryWorkbench } from "./StoryWorkbench";

const COUNT = storyChapters.length;
const PLAY_MS = 2400;
/** The page needs this much scroll room before scroll drives the story. */
const SCROLL_ROOM = 40;
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";

function prefersReduced(): boolean {
  return (
    typeof window.matchMedia === "function" &&
    window.matchMedia(REDUCED_QUERY).matches
  );
}

/** Ease-in-out quad. */
function ease(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

/**
 * "Follow one feature from a spec to production": five chapters beside a
 * sticky panel (stations, conveyor, workbench, play button). Scrolling sets
 * `--c0`…`--c4` on the workbench and `--belt` on the conveyor through refs;
 * only the active chapter index is React state.
 *
 * DOM order is chapters, then the panel, at every width. At 900 px and
 * below the panel is shown first with CSS `order`; the chapters hold no
 * focusable content, so focus order (stations, then play) is unchanged and
 * the reading order stays text first, controls second.
 */
export function StorySection() {
  const [active, setActive] = useState(0);
  const [running, setRunning] = useState<number | null>(null);
  const [status, setStatus] = useState("");

  const chapterRefs = useRef<(HTMLLIElement | null)[]>([]);
  const workbenchRef = useRef<HTMLDivElement>(null);
  const beltRef = useRef<HTMLDivElement>(null);

  const activeRef = useRef(0);
  const runningRef = useRef<number | null>(null);
  const scrollingRef = useRef(false);
  /** Chapters currently playing, with their start times. */
  const playingRef = useRef(new Map<number, number>());
  /** Belt position and target when there is no scroll room. */
  const beltAnim = useRef({ current: 0, target: 0 });
  const frameRef = useRef(0);

  const setC = useCallback((index: number, value: number) => {
    workbenchRef.current?.style.setProperty(`--c${index}`, value.toFixed(3));
  }, []);
  const setBelt = useCallback((value: number) => {
    beltRef.current?.style.setProperty("--belt", value.toFixed(4));
  }, []);

  const changeActive = useCallback((index: number) => {
    if (index === activeRef.current) return;
    activeRef.current = index;
    setActive(index);
    if (runningRef.current === null) setStatus("");
  }, []);

  useScrollVars(({ reduced, viewportHeight }) => {
    const root = document.documentElement;
    const scrolling = root.scrollHeight - viewportHeight > SCROLL_ROOM;
    scrollingRef.current = scrolling;
    const playing = playingRef.current;

    if (!scrolling) {
      for (let i = 0; i < COUNT; i++) if (!playing.has(i)) setC(i, 1);
      return;
    }

    const mid = viewportHeight * (window.innerWidth <= 900 ? 0.82 : 0.5);
    let next = 0;
    let sum = 0;
    chapterRefs.current.forEach((el, i) => {
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.top <= mid) next = i;
      const p = clamp01((mid - rect.top) / (rect.height * 0.8));
      sum += p;
      if (!playing.has(i)) setC(i, reduced ? 1 : p);
    });
    const belt = reduced ? next / (COUNT - 1) : clamp01((sum - 0.5) / (COUNT - 1));
    beltAnim.current = { current: belt, target: belt };
    setBelt(belt);
    changeActive(next);
  });

  /** One rAF loop for playing stages and, without scroll room, the belt. */
  const kick = useCallback(() => {
    if (frameRef.current) return;
    const step = (now: number) => {
      frameRef.current = 0;
      let busy = false;
      const playing = playingRef.current;
      playing.forEach((start, i) => {
        const t = Math.min(1, (now - start) / PLAY_MS);
        setC(i, ease(t));
        if (t >= 1) {
          playing.delete(i);
          if (runningRef.current === i) {
            runningRef.current = null;
            setRunning(null);
          }
          setStatus(storyChapters[i].doneMessage);
        } else {
          busy = true;
        }
      });
      if (!scrollingRef.current) {
        const belt = beltAnim.current;
        belt.current +=(belt.target - belt.current) * 0.08;
        if (Math.abs(belt.target - belt.current) > 0.001) busy = true;
        else belt.current = belt.target;
        setBelt(belt.current);
      }
      if (busy) frameRef.current = window.requestAnimationFrame(step);
    };
    frameRef.current = window.requestAnimationFrame(step);
  }, [setBelt, setC]);

  useEffect(
    () => () => {
      if (frameRef.current) window.cancelAnimationFrame(frameRef.current);
      frameRef.current = 0;
      playingRef.current.clear();
    },
    []
  );

  const play = useCallback(
    (index: number) => {
      if (prefersReduced()) {
        playingRef.current.delete(index);
        setC(index, 1);
        if (runningRef.current === index) runningRef.current = null;
        setRunning(runningRef.current);
        setStatus(storyChapters[index].doneMessage);
        return;
      }
      playingRef.current.set(index, performance.now());
      setC(index, 0);
      runningRef.current = index;
      setRunning(index);
      setStatus("Running…");
      kick();
    },
    [kick, setC]
  );

  const pick = useCallback(
    (index: number) => {
      const el = chapterRefs.current[index];
      const reduced = prefersReduced();
      if (!scrollingRef.current || !el) {
        activeRef.current = index;
        setActive(index);
        setStatus("");
        const belt = beltAnim.current;
        belt.target = index / (COUNT - 1);
        if (reduced) {
          belt.current = belt.target;
          setBelt(belt.current);
        } else {
          kick();
        }
        play(index);
        return;
      }
      const rect = el.getBoundingClientRect();
      const target = window.innerHeight * 0.5 - rect.height * 0.8;
      window.scrollBy({
        top: rect.top - target,
        behavior: reduced ? "auto" : "smooth",
      });
    },
    [kick, play, setBelt]
  );

  const chapter = storyChapters[active];

  return (
    <section id="story" aria-labelledby="story-title" className="story">
      <div className="story-inner">
        <div className="story-head">
          <span className="story-eyebrow">From idea to shipped</span>
          <h2 id="story-title" className="story-title">
            Follow one feature from a spec to production
          </h2>
          <p className="story-intro">
            Take a typical feature: live order tracking for an online store.
            Scroll, or pick a stage, to watch it get specced, designed, built,
            reviewed and shipped.
          </p>
        </div>

        <div className="story-row">
          <ol className="story-list">
            {storyChapters.map((item, i) => (
              <li
                key={item.short}
                ref={(el) => {
                  chapterRefs.current[i] = el;
                }}
                className={cn("chap", i === active && "is-active")}
              >
                <span className="chap-label">
                  Stage 0{i + 1} · {item.short}
                </span>
                <h3 className="chap-title">{item.title}</h3>
                <p className="chap-body">{item.body}</p>
                <div className="chap-gets">
                  <span className="chap-gets-label">You get</span>
                  <ul className="chap-chips">
                    {item.gets.map((get) => (
                      <li key={get} className="chap-chip">
                        <span className="chap-chip-dot" aria-hidden="true" />
                        {get}
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>

          <div className="story-col">
            <div className="story-panel">
              <StoryStations active={active} onPick={pick} beltRef={beltRef} />
              <StoryWorkbench active={active} workbenchRef={workbenchRef} />
              <div className="story-play">
                <button
                  type="button"
                  className="story-play-btn"
                  onClick={() => play(activeRef.current)}
                >
                  <svg
                    aria-hidden="true"
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path d="M6 4l14 8-14 8z" />
                  </svg>
                  {running === active ? "Running…" : chapter.playLabel}
                </button>
                <p role="status" className="story-status">
                  {status}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
