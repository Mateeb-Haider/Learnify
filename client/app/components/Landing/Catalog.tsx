"use client";
import Image from "next/image";
import Link from "next/link";
import React, { FC, useMemo, useState } from "react";
import { ArrowRight, Star } from "lucide-react";
import { courseMeta, formatPrice } from "./utils";

type Props = { courses: any[]; categories: string[]; isLoading: boolean; unavailable?: boolean };

const SORTS: Record<string, { label: string; fn: (a: any, b: any) => number }> = {
  popular: { label: "Most popular", fn: (a, b) => (b.purchased || 0) - (a.purchased || 0) },
  rating: { label: "Highest rated", fn: (a, b) => (b.ratings || 0) - (a.ratings || 0) },
  price: { label: "Price: low to high", fn: (a, b) => a.price - b.price },
};

export const CourseCard: FC<{ c: any }> = ({ c }) => {
  const m = courseMeta(c);
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-paper-deep dark:bg-white/5">
        <Image
          src={c.thumbnail?.url}
          alt=""
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-[1.03]"
        />
        {c.price === 0 && (
          <span className="absolute left-3 top-3 rounded-md bg-brand-600 px-2 py-0.5 text-xs font-semibold text-white">Free</span>
        )}
      </div>
      <div className="flex flex-1 flex-col pt-4">
        <p className="text-xs text-ink-muted">
          {c.categories} · {c.level}
        </p>
        <h3 className="mt-1.5 text-[17px] font-semibold leading-snug text-ink dark:text-white">
          <Link href={`/course/${c._id}`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-saffron group-hover:decoration-2 group-hover:underline-offset-4">
            {c.name}
          </Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-ink-soft dark:text-gray-400">{c.description}</p>
        <div className="mt-3 flex items-center gap-1.5 text-sm">
          <span className="font-semibold text-ink dark:text-white">{(c.ratings || 0).toFixed(1)}</span>
          <span className="flex" aria-label={`Rated ${(c.ratings || 0).toFixed(1)} out of 5`}>
            {[1, 2, 3, 4, 5].map((i) => (
              <Star
                key={i}
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${i <= Math.round(c.ratings || 0) ? "fill-saffron text-saffron" : "text-black/15 dark:text-white/20"}`}
              />
            ))}
          </span>
          <span className="text-ink-muted">({m.reviews})</span>
        </div>
        <p className="mt-1 text-xs text-ink-muted">
          {m.lessons} lessons{m.hours > 0 && ` · ${m.hours} hours`} · {(c.purchased || 0).toLocaleString()} learners
        </p>
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-bold text-ink dark:text-white">{formatPrice(c.price)}</span>
          {m.discount > 0 && <span className="text-sm text-ink-muted line-through">${c.estimatedPrice}</span>}
        </div>
      </div>
    </article>
  );
};

const Skeleton = () => (
  <div className="animate-pulse">
    <div className="aspect-[16/10] rounded-xl bg-black/5 dark:bg-white/5" />
    <div className="mt-4 h-3 w-1/3 rounded bg-black/5 dark:bg-white/5" />
    <div className="mt-3 h-4 w-4/5 rounded bg-black/5 dark:bg-white/5" />
    <div className="mt-2 h-4 w-2/3 rounded bg-black/5 dark:bg-white/5" />
  </div>
);

const Catalog: FC<Props> = ({ courses, categories, isLoading, unavailable }) => {
  const [tab, setTab] = useState("All");
  const [sort, setSort] = useState("popular");

  const tabs = useMemo(() => {
    const names = categories.length ? categories : Array.from(new Set(courses.map((c) => c.categories)));
    return ["All", ...names.filter((n) => courses.some((c) => c.categories === n))];
  }, [categories, courses]);

  const list = useMemo(
    () => courses.filter((c) => tab === "All" || c.categories === tab).sort(SORTS[sort].fn).slice(0, 6),
    [courses, tab, sort],
  );

  return (
    <section id="courses" aria-labelledby="catalog-title" className="scroll-mt-20 bg-white py-20 dark:bg-[#11151B] lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <h2 id="catalog-title" className="font-display text-4xl font-semibold tracking-[-0.02em] text-ink dark:text-white sm:text-5xl">
              Pick a skill. Ship a project.
            </h2>
            <p className="mt-4 text-lg leading-8 text-ink-soft dark:text-gray-400">
              Every course is built around one real project, from a full-stack app to a deployed ML model.
            </p>
          </div>
          <label className="flex items-center gap-2 text-sm text-ink-soft dark:text-gray-400">
            Sort by
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-lg border border-black/15 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-ink dark:border-white/15 dark:bg-[#151A21] dark:text-white"
            >
              {Object.entries(SORTS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div role="tablist" aria-label="Course categories" className="no-scrollbar mt-10 flex gap-6 overflow-x-auto border-b border-black/10 dark:border-white/10">
          {tabs.map((t) => {
            const count = t === "All" ? courses.length : courses.filter((c) => c.categories === t).length;
            const active = tab === t;
            return (
              <button
                key={t}
                role="tab"
                aria-selected={active}
                onClick={() => setTab(t)}
                className={`-mb-px shrink-0 border-b-2 pb-3 text-[15px] transition ${
                  active
                    ? "border-ink font-semibold text-ink dark:border-white dark:text-white"
                    : "border-transparent text-ink-soft hover:text-ink dark:text-gray-400 dark:hover:text-white"
                }`}
              >
                {t} <span className="ml-1 text-xs font-normal text-ink-muted">{count}</span>
              </button>
            );
          })}
        </div>

        {unavailable ? (
          <div className="mt-10 rounded-2xl border border-dashed border-black/15 px-6 py-16 text-center dark:border-white/15">
            <p className="font-display text-2xl font-semibold text-ink dark:text-white">The course catalog is offline right now</p>
            <p className="mx-auto mt-2 max-w-md text-ink-soft dark:text-gray-400">
              We couldn&apos;t reach the course server. Please check back in a few minutes.
            </p>
          </div>
        ) : (
        <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {isLoading && courses.length === 0
            ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} />)
            : list.map((c) => <CourseCard key={c._id} c={c} />)}
        </div>
        )}

        <div className="mt-14 flex justify-center">
          <Link
            href="/courses"
            className="inline-flex items-center gap-2 rounded-lg border border-ink px-5 py-3 text-sm font-semibold text-ink transition hover:bg-ink hover:text-white dark:border-white dark:text-white dark:hover:bg-white dark:hover:text-ink"
          >
            See all {courses.length || ""} courses <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Catalog;
