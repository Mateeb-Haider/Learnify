"use client";
import React, { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { useGetAllCoursesByUserQuery } from "@/redux/features/courses/coursesApi";
import { useGetHeroDataQuery } from "@/redux/features/layout/layoutApi";
import Header from "../components/Header";
import Footer from "../components/Route/Footer";
import { CourseCard } from "../components/Landing/Catalog";

const LEVELS = ["All levels", "Beginner", "Intermediate", "Advanced"];
const SORTS: Record<string, { label: string; fn: (a: any, b: any) => number }> = {
  popular: { label: "Most popular", fn: (a, b) => (b.purchased || 0) - (a.purchased || 0) },
  rating: { label: "Highest rated", fn: (a, b) => (b.ratings || 0) - (a.ratings || 0) },
  newest: { label: "Newest", fn: (a, b) => +new Date(b.createdAt || 0) - +new Date(a.createdAt || 0) },
  low: { label: "Price: low to high", fn: (a, b) => a.price - b.price },
  high: { label: "Price: high to low", fn: (a, b) => b.price - a.price },
};

const Skeleton = () => (
  <div className="animate-pulse">
    <div className="aspect-[16/10] rounded-xl bg-black/5 dark:bg-white/5" />
    <div className="mt-4 h-3 w-1/3 rounded bg-black/5 dark:bg-white/5" />
    <div className="mt-3 h-4 w-4/5 rounded bg-black/5 dark:bg-white/5" />
    <div className="mt-2 h-4 w-2/3 rounded bg-black/5 dark:bg-white/5" />
  </div>
);

const Page = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSearch = searchParams?.get("title") || "";

  const { data, isLoading, isError } = useGetAllCoursesByUserQuery(undefined, {});
  const { data: categoriesData } = useGetHeroDataQuery("Categories", {});
  const [route, setRoute] = useState("Login");
  const [open, setOpen] = useState(false);

  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState(LEVELS[0]);
  const [priceFilter, setPriceFilter] = useState<"all" | "free" | "paid">("all");
  const [sort, setSort] = useState("popular");
  const [query, setQuery] = useState(urlSearch);

  // Keep the box in sync when the header/home search sends a new ?title=.
  useEffect(() => setQuery(urlSearch), [urlSearch]);

  const all: any[] = data?.courses || [];
  const categories: string[] = (categoriesData?.layout?.categories || []).map((c: any) => c.title);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return all
      .filter((c) => category === "All" || c.categories === category)
      .filter((c) => level === LEVELS[0] || c.level === level)
      .filter((c) => priceFilter === "all" || (priceFilter === "free" ? c.price === 0 : c.price > 0))
      .filter((c) => !term || `${c.name} ${c.tags} ${c.categories} ${c.description}`.toLowerCase().includes(term))
      .sort(SORTS[sort].fn);
  }, [all, category, level, priceFilter, query, sort]);

  const countFor = (cat: string) => (cat === "All" ? all.length : all.filter((c) => c.categories === cat).length);
  const hasFilters = category !== "All" || level !== LEVELS[0] || priceFilter !== "all" || query.trim() !== "";

  const reset = () => {
    setCategory("All");
    setLevel(LEVELS[0]);
    setPriceFilter("all");
    setQuery("");
    if (urlSearch) router.replace("/courses");
  };

  const selectCls =
    "rounded-lg border border-black/15 bg-white px-3 py-2 text-sm font-medium text-ink outline-none focus:border-ink dark:border-white/15 dark:bg-[#151A21] dark:text-white";

  return (
    <>
      <Header route={route} setRoute={setRoute} open={open} setOpen={setOpen} activeItem={1} />

      <main id="main" className="min-h-[70vh] bg-paper dark:bg-[#0E1116]">
        {/* Page heading + search */}
        <section className="border-b border-black/5 dark:border-white/5">
          <div className="mx-auto max-w-7xl px-5 pb-10 pt-12 lg:px-8 lg:pt-16">
            <h1 className="font-display text-4xl font-semibold tracking-[-0.02em] text-ink dark:text-white sm:text-5xl">
              All courses
            </h1>
            <p className="mt-3 max-w-2xl text-lg leading-8 text-ink-soft dark:text-gray-400">
              {all.length ? `${all.length} project-based courses` : "Project-based courses"} in code, data and design. Filter by
              topic, level or price.
            </p>

            <form
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                router.replace(query.trim() ? `/courses?title=${encodeURIComponent(query.trim())}` : "/courses");
              }}
              className="mt-8 flex max-w-xl items-center rounded-xl border border-black/15 bg-white transition focus-within:border-ink dark:border-white/15 dark:bg-[#151A21] dark:focus-within:border-white/60"
            >
              <label htmlFor="course-search" className="sr-only">
                Search courses
              </label>
              <Search className="ml-4 h-5 w-5 shrink-0 text-ink-muted" aria-hidden="true" />
              <input
                id="course-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by course, skill or tool"
                className="h-12 w-full bg-transparent px-3 text-base text-ink outline-none placeholder:text-ink-muted dark:text-white"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setQuery("");
                    if (urlSearch) router.replace("/courses");
                  }}
                  className="mr-2 rounded-md p-1.5 text-ink-muted hover:bg-black/5 hover:text-ink dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </form>
          </div>

          {/* Category tabs */}
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div role="tablist" aria-label="Course categories" className="no-scrollbar flex gap-6 overflow-x-auto">
              {["All", ...categories].map((t) => {
                const active = category === t;
                return (
                  <button
                    key={t}
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(t)}
                    className={`-mb-px shrink-0 border-b-2 pb-3 text-[15px] transition ${
                      active
                        ? "border-ink font-semibold text-ink dark:border-white dark:text-white"
                        : "border-transparent text-ink-soft hover:text-ink dark:text-gray-400 dark:hover:text-white"
                    }`}
                  >
                    {t} <span className="ml-1 text-xs font-normal text-ink-muted">{countFor(t)}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="bg-white dark:bg-[#11151B]">
          <div className="mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-14">
            {/* Toolbar */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-ink-soft dark:text-gray-400" aria-live="polite">
                {isLoading ? "Loading courses…" : `${filtered.length} ${filtered.length === 1 ? "course" : "courses"}`}
                {hasFilters && !isLoading && (
                  <button onClick={reset} className="ml-3 font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-300">
                    Clear filters
                  </button>
                )}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex rounded-lg border border-black/15 p-0.5 dark:border-white/15" role="group" aria-label="Price">
                  {(["all", "free", "paid"] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => setPriceFilter(p)}
                      aria-pressed={priceFilter === p}
                      className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize transition ${
                        priceFilter === p
                          ? "bg-ink text-white dark:bg-white dark:text-ink"
                          : "text-ink-soft hover:text-ink dark:text-gray-400 dark:hover:text-white"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
                <label className="sr-only" htmlFor="level">
                  Level
                </label>
                <select id="level" value={level} onChange={(e) => setLevel(e.target.value)} className={selectCls}>
                  {LEVELS.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
                <label className="sr-only" htmlFor="sort">
                  Sort by
                </label>
                <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)} className={selectCls}>
                  {Object.entries(SORTS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Results */}
            {isLoading ? (
              <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <Skeleton key={i} />
                ))}
              </div>
            ) : isError && all.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-dashed border-black/15 px-6 py-20 text-center dark:border-white/15">
                <p className="font-display text-2xl font-semibold text-ink dark:text-white">The course catalog is offline right now</p>
                <p className="mt-2 text-ink-soft dark:text-gray-400">We couldn&apos;t reach the course server. Please check back in a few minutes.</p>
              </div>
            ) : filtered.length === 0 ? (
              <div className="mt-10 rounded-2xl border border-dashed border-black/15 px-6 py-20 text-center dark:border-white/15">
                <p className="font-display text-2xl font-semibold text-ink dark:text-white">No courses match</p>
                <p className="mt-2 text-ink-soft dark:text-gray-400">
                  {query ? `Nothing found for “${query}”.` : "Try another category or level."}
                </p>
                <button
                  onClick={reset}
                  className="mt-6 rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 dark:bg-white dark:text-ink"
                >
                  Show all courses
                </button>
              </div>
            ) : (
              <div className="mt-10 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {filtered.map((c) => (
                  <CourseCard key={c._id} c={c} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};

export default Page;
