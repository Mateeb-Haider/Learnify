"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { FC, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, Search, Star } from "lucide-react";
import { courseMeta, formatPrice, totals } from "./utils";

type Props = { courses: any[] };

const POPULAR = ["React", "Python", "LLM", "Docker", "Figma", "SQL"];

const Hero: FC<Props> = ({ courses }) => {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [focused, setFocused] = useState(false);
  const [highlight, setHighlight] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const t = useMemo(() => totals(courses), [courses]);

  const matches = useMemo(() => {
    const term = q.trim().toLowerCase();
    if (!term) return [];
    return courses
      .filter((c) => `${c.name} ${c.tags} ${c.categories}`.toLowerCase().includes(term))
      .slice(0, 5);
  }, [q, courses]);

  // Feature the best-rated course (ties broken by popularity).
  const featured = useMemo(
    () => [...courses].sort((a, b) => (b.ratings || 0) - (a.ratings || 0) || (b.purchased || 0) - (a.purchased || 0))[0],
    [courses],
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const pick = matches[highlight];
    if (pick && q.trim()) return router.push(`/course/${pick._id}`);
    router.push(q.trim() ? `/courses?title=${encodeURIComponent(q.trim())}` : "/courses");
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") return setQ("");
    if (!matches.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setHighlight((h) => (h + 1) % matches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setHighlight((h) => (h - 1 + matches.length) % matches.length);
    }
  };

  const showList = focused && q.trim().length > 0;

  return (
    <section className="relative border-b border-black/5 bg-paper dark:border-white/5 dark:bg-[#0E1116]">
      <div className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-16 pt-12 lg:grid-cols-[1.08fr_0.92fr] lg:px-8 lg:pb-24 lg:pt-20">
        <div>
          <p className="text-sm font-medium text-brand-700 dark:text-brand-300">Project-based courses in code, data and design</p>
          <h1 className="mt-4 font-display text-[2.6rem] font-semibold leading-[1.05] tracking-[-0.025em] text-ink dark:text-white sm:text-6xl lg:text-[4.1rem]">
            Learn the skill by <span className="marker whitespace-nowrap">building</span> the real thing.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-8 text-ink-soft dark:text-gray-400">
            Short, focused courses where every lesson ends in working code you keep. Start free, go at your own pace, and
            finish with a project you can show.
          </p>

          <form onSubmit={submit} role="search" className="relative mt-8 max-w-xl">
            <label htmlFor="hero-search" className="sr-only">
              Search courses
            </label>
            <div className="flex items-center rounded-xl border border-black/15 bg-white transition focus-within:border-ink dark:border-white/15 dark:bg-[#151A21] dark:focus-within:border-white/60">
              <Search className="ml-4 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
              <input
                id="hero-search"
                ref={inputRef}
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  setHighlight(0);
                }}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 150)}
                onKeyDown={onKey}
                placeholder="What do you want to learn?"
                autoComplete="off"
                role="combobox"
                aria-expanded={showList}
                aria-controls="hero-search-list"
                className="h-14 w-full bg-transparent px-3 text-base text-ink outline-none placeholder:text-ink-muted dark:text-white"
              />
              <button
                type="submit"
                className="mr-1.5 h-11 shrink-0 rounded-lg bg-ink px-5 text-sm font-semibold text-white transition hover:bg-brand-700 dark:bg-white dark:text-ink dark:hover:bg-brand-100"
              >
                Search
              </button>
            </div>

            {showList && (
              <ul
                id="hero-search-list"
                role="listbox"
                className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-black/10 bg-white shadow-xl dark:border-white/10 dark:bg-[#151A21]"
              >
                {matches.length === 0 ? (
                  <li className="px-4 py-3 text-sm text-ink-muted">No course matches “{q}”. Press Enter to search the catalog.</li>
                ) : (
                  matches.map((c, i) => (
                    <li key={c._id} role="option" aria-selected={i === highlight}>
                      <Link
                        href={`/course/${c._id}`}
                        onMouseEnter={() => setHighlight(i)}
                        className={`flex items-center gap-3 px-4 py-2.5 ${i === highlight ? "bg-paper-deep dark:bg-white/5" : ""}`}
                      >
                        <Image src={c.thumbnail?.url} alt="" width={48} height={32} className="h-8 w-12 rounded object-cover" />
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-ink dark:text-white">{c.name}</span>
                          <span className="block text-xs text-ink-muted">
                            {c.categories} · {c.level}
                          </span>
                        </span>
                        <span className="text-sm font-semibold text-ink dark:text-white">{formatPrice(c.price)}</span>
                      </Link>
                    </li>
                  ))
                )}
              </ul>
            )}
          </form>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-ink-muted">Popular:</span>
            {POPULAR.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => {
                  setQ(p);
                  setHighlight(0);
                  inputRef.current?.focus();
                }}
                className="rounded-full border border-black/10 px-3 py-1 text-ink-soft transition hover:border-ink hover:text-ink dark:border-white/15 dark:text-gray-300 dark:hover:border-white dark:hover:text-white"
              >
                {p}
              </button>
            ))}
          </div>

          {t.count > 0 && (
            <dl className="mt-12 grid max-w-xl grid-cols-3 divide-x divide-black/10 border-t border-black/10 pt-6 dark:divide-white/10 dark:border-white/10">
              <div className="pr-4">
                <dt className="text-xs text-ink-muted">Learners</dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-ink dark:text-white">{t.learners.toLocaleString()}</dd>
              </div>
              <div className="px-4">
                <dt className="text-xs text-ink-muted">Courses · lessons</dt>
                <dd className="mt-1 font-display text-2xl font-semibold text-ink dark:text-white">
                  {t.count} · {t.lessons}
                </dd>
              </div>
              <div className="pl-4">
                <dt className="text-xs text-ink-muted">Average rating</dt>
                <dd className="mt-1 flex items-center gap-1.5 font-display text-2xl font-semibold text-ink dark:text-white">
                  {t.rating.toFixed(1)}
                  <Star className="h-4 w-4 fill-saffron text-saffron" aria-hidden="true" />
                </dd>
              </div>
            </dl>
          )}
        </div>

        {featured ? <FeaturedCourse c={featured} /> : <TopicsCard />}
      </div>
    </section>
  );
};

const TOPICS = ["Web Development", "AI & LLMs", "Data Science", "UI/UX Design", "DevOps", "Cybersecurity"];

/** Shown in place of the featured course when no course data is available. */
const TopicsCard: FC = () => (
  <div className="relative mx-auto hidden w-full max-w-md lg:block lg:max-w-none">
    <div className="absolute -right-4 -top-4 h-full w-full rounded-2xl bg-saffron dark:bg-brand-800" aria-hidden="true" />
    <div className="relative rounded-2xl border border-black/10 bg-white p-8 dark:border-white/10 dark:bg-[#151A21]">
      <p className="text-xs font-medium uppercase tracking-[0.1em] text-ink-muted">What you can learn</p>
      <ul className="mt-4 divide-y divide-black/5 dark:divide-white/5">
        {TOPICS.map((t, i) => (
          <li key={t} className="flex items-center justify-between py-3.5">
            <span className="font-display text-xl font-semibold text-ink dark:text-white">{t}</span>
            <span className="text-sm tabular-nums text-ink-muted">0{i + 1}</span>
          </li>
        ))}
      </ul>
    </div>
  </div>
);

/** The top course, shown like a product screenshot. Ticking lessons updates the progress bar. */
const FeaturedCourse: FC<{ c: any }> = ({ c }) => {
  const m = courseMeta(c);
  const [done, setDone] = useState(2);
  const lessons: any[] = (c.courseData || []).slice(0, 4);

  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div className="absolute -right-4 -top-4 h-full w-full rounded-2xl bg-saffron dark:bg-brand-800" aria-hidden="true" />

      <article className="relative overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_24px_60px_-24px_rgba(20,24,31,0.35)] dark:border-white/10 dark:bg-[#151A21]">
        <Link href={`/course/${c._id}`} className="block" tabIndex={-1} aria-hidden="true">
          <div className="relative aspect-[16/9]">
            <Image src={c.thumbnail?.url} alt="" fill priority sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
            <span className="absolute left-4 top-4 rounded-md bg-white px-2 py-1 text-xs font-semibold text-ink">Featured course</span>
          </div>
        </Link>
        <div className="p-6">
          <p className="text-xs font-medium uppercase tracking-[0.1em] text-ink-muted">
            {c.categories} · {c.level}
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold leading-tight text-ink dark:text-white">
            <Link href={`/course/${c._id}`} className="hover:underline hover:decoration-saffron hover:decoration-2 hover:underline-offset-4">
              {c.name}
            </Link>
          </h2>

          {lessons.length > 0 && (
            <div className="mt-5">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Course outline</span>
                <span>
                  {done}/{lessons.length} done
                </span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                <div
                  className="h-full rounded-full bg-brand-600 transition-all duration-500"
                  style={{ width: `${(done / lessons.length) * 100}%` }}
                />
              </div>
              <ol className="mt-3 divide-y divide-black/5 dark:divide-white/5">
                {lessons.map((l, i) => {
                  const isDone = i < done;
                  return (
                    <li key={i}>
                      <button
                        type="button"
                        onClick={() => setDone(isDone ? i : i + 1)}
                        className="flex w-full items-center gap-3 py-2.5 text-left text-sm"
                        aria-pressed={isDone}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition ${
                            isDone ? "border-brand-600 bg-brand-600 text-white" : "border-black/20 dark:border-white/25"
                          }`}
                        >
                          {isDone && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                        <span className={`flex-1 truncate ${isDone ? "text-ink-muted line-through decoration-black/20" : "text-ink dark:text-gray-200"}`}>
                          {l.title}
                        </span>
                        <span className="text-xs tabular-nums text-ink-muted">{l.videoLength}m</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          )}

          <div className="mt-5 flex items-center justify-between border-t border-black/5 pt-5 dark:border-white/5">
            <div className="text-sm text-ink-soft dark:text-gray-400">
              <span className="font-semibold text-ink dark:text-white">{(c.ratings || 0).toFixed(1)}</span>
              <Star className="mx-1 -mt-0.5 inline h-3.5 w-3.5 fill-saffron text-saffron" aria-hidden="true" />({m.reviews}) · {m.lessons} lessons · {m.hours}h
            </div>
            <Link
              href={`/course/${c._id}`}
              className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-300"
            >
              View course <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </article>
    </div>
  );
};

export default Hero;
