"use client";
import Link from "next/link";
import React, { FC, useMemo, useState } from "react";
import { ArrowRight, Plus, Star } from "lucide-react";

/* ---------------- How it works ---------------- */

const STEPS = [
  { t: "Choose a project", d: "Each course is built around one thing you will make: an app, a model, a pipeline or a design system." },
  { t: "Learn in short lessons", d: "Lessons are 10 to 30 minutes. Watch, pause and code along with the same files the instructor uses." },
  { t: "Get unstuck fast", d: "Ask a question under any lesson. Instructors and other learners reply in the thread." },
  { t: "Finish and show it", d: "Complete the project, earn a certificate, and keep lifetime access to every update." },
];

export const HowItWorks: FC = () => (
  <section aria-labelledby="how-title" className="border-y border-black/5 bg-paper py-20 dark:border-white/5 dark:bg-[#0E1116] lg:py-28">
    <div className="mx-auto max-w-7xl px-5 lg:px-8">
      <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="reveal">
          <h2 id="how-title" className="font-display text-4xl font-semibold tracking-[-0.02em] text-ink dark:text-white sm:text-5xl">
            How a Learnify course works
          </h2>
          <p className="mt-4 max-w-md text-lg leading-8 text-ink-soft dark:text-gray-400">
            No hour-long lectures. You learn a concept, use it straight away, and see the project grow lesson by lesson.
          </p>
        </div>
        <ol className="grid gap-x-10 gap-y-10 sm:grid-cols-2">
          {STEPS.map((s, i) => (
            <li key={s.t} className="reveal border-t-2 border-ink pt-5 dark:border-white" style={{ transitionDelay: `${i * 80}ms` }}>
              <span className="font-display text-sm font-semibold text-brand-700 dark:text-brand-300">0{i + 1}</span>
              <h3 className="mt-2 text-xl font-semibold text-ink dark:text-white">{s.t}</h3>
              <p className="mt-2 leading-7 text-ink-soft dark:text-gray-400">{s.d}</p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  </section>
);

/* ---------------- Learner reviews ---------------- */

export const Reviews: FC<{ courses: any[] }> = ({ courses }) => {
  const all = useMemo(
    () =>
      courses
        .flatMap((c) => (c.reviews || []).map((r: any) => ({ ...r, course: c.name, courseId: c._id })))
        .filter((r) => r.comment && r.comment.length > 20),
    [courses],
  );
  const [shown, setShown] = useState(3);
  if (all.length === 0) return null;

  const [lead, ...rest] = all;

  return (
    <section aria-labelledby="reviews-title" className="bg-white py-20 dark:bg-[#11151B] lg:py-28">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <h2 id="reviews-title" className="reveal font-display text-4xl font-semibold tracking-[-0.02em] text-ink dark:text-white sm:text-5xl">
          What learners say
        </h2>

        <div className="mt-12 grid gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          {/* Lead quote, set large */}
          <figure className="reveal">
            <Stars n={lead.rating} />
            <blockquote className="mt-5 font-display text-3xl font-medium leading-snug tracking-[-0.01em] text-ink dark:text-white sm:text-4xl">
              “{lead.comment}”
            </blockquote>
            <figcaption className="mt-6 text-sm text-ink-soft dark:text-gray-400">
              <span className="font-semibold text-ink dark:text-white">{lead.user?.name}</span> on{" "}
              <Link href={`/course/${lead.courseId}`} className="underline decoration-saffron decoration-2 underline-offset-4 hover:text-ink dark:hover:text-white">
                {lead.course}
              </Link>
            </figcaption>
          </figure>

          <div>
            <ul className="divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10">
              {rest.slice(0, shown).map((r, i) => (
                <li key={i} className="py-6">
                  <figure>
                    <Stars n={r.rating} small />
                    <blockquote className="mt-2 leading-7 text-ink dark:text-gray-200">“{r.comment}”</blockquote>
                    <figcaption className="mt-2 text-sm text-ink-muted">
                      {r.user?.name} ·{" "}
                      <Link href={`/course/${r.courseId}`} className="hover:text-ink hover:underline dark:hover:text-white">
                        {r.course}
                      </Link>
                    </figcaption>
                  </figure>
                </li>
              ))}
            </ul>
            {shown < rest.length && (
              <button
                type="button"
                onClick={() => setShown((s) => s + 3)}
                className="mt-6 text-sm font-semibold text-brand-700 hover:text-brand-800 dark:text-brand-300"
              >
                Show more reviews ({rest.length - shown})
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const Stars: FC<{ n: number; small?: boolean }> = ({ n, small }) => (
  <span className="flex gap-0.5" aria-label={`${n} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <Star
        key={i}
        aria-hidden="true"
        className={`${small ? "h-3.5 w-3.5" : "h-5 w-5"} ${i <= n ? "fill-saffron text-saffron" : "text-black/15 dark:text-white/20"}`}
      />
    ))}
  </span>
);

/* ---------------- FAQ ---------------- */

export const Faq: FC<{ faq: any[] }> = ({ faq }) => {
  if (!faq.length) return null;
  return (
    <section aria-labelledby="faq-title" className="border-t border-black/5 bg-paper py-20 dark:border-white/5 dark:bg-[#0E1116] lg:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[0.8fr_1.2fr] lg:px-8">
        <div>
          <h2 id="faq-title" className="font-display text-4xl font-semibold tracking-[-0.02em] text-ink dark:text-white sm:text-5xl">
            Questions, answered
          </h2>
          <p className="mt-4 max-w-sm text-lg leading-8 text-ink-soft dark:text-gray-400">
            Can&apos;t find what you need?{" "}
            <a href="mailto:support@learnify.com" className="font-medium text-ink underline decoration-saffron decoration-2 underline-offset-4 dark:text-white">
              Email us
            </a>{" "}
            and a person will reply.
          </p>
        </div>
        <div className="divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10">
          {faq.map((f: any, i: number) => (
            // Native <details> keeps answers in the HTML (good for search) and works without JS.
            <details key={f._id || i} className="group py-1" open={i === 0}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-left text-lg font-medium text-ink marker:hidden dark:text-white [&::-webkit-details-marker]:hidden">
                {f.question}
                <Plus className="h-5 w-5 shrink-0 text-ink-muted transition-transform duration-200 group-open:rotate-45" aria-hidden="true" />
              </summary>
              <p className="pb-6 pr-10 leading-7 text-ink-soft dark:text-gray-400">{f.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ---------------- Closing call to action ---------------- */

export const Cta: FC<{ freeCourse?: any }> = ({ freeCourse }) => (
  <section className="bg-white px-5 py-20 dark:bg-[#11151B] lg:px-8 lg:py-24">
    <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 rounded-2xl bg-ink px-8 py-12 text-white sm:px-12 lg:flex-row lg:items-center lg:justify-between lg:py-16 dark:bg-brand-900">
      <div className="max-w-2xl">
        <h2 className="font-display text-4xl font-semibold tracking-[-0.02em] sm:text-5xl">
          Start with a free course <span className="text-saffron">today.</span>
        </h2>
        <p className="mt-4 text-lg leading-8 text-white/70">
          {freeCourse
            ? `${freeCourse.name} is free, with every lesson and the full project included.`
            : "Create an account and try a full course before you pay for anything."}
        </p>
      </div>
      <div className="flex flex-wrap gap-3">
        <Link
          href={freeCourse ? `/course/${freeCourse._id}` : "/courses"}
          className="inline-flex items-center gap-2 rounded-lg bg-saffron px-5 py-3 text-sm font-semibold text-ink transition hover:bg-[#f5c262]"
        >
          {freeCourse ? "Start the free course" : "Browse courses"} <ArrowRight className="h-4 w-4" />
        </Link>
        <Link href="/courses" className="inline-flex items-center rounded-lg border border-white/30 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
          View all courses
        </Link>
      </div>
    </div>
  </section>
);
