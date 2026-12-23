import CoursePlayer from "@/app/utils/CoursePlayer";
import React, { FC, useEffect, useMemo, useState } from "react";
import { Elements } from "@stripe/react-stripe-js";
import CheckOutForm from "../Payment/CheckOutForm";
import { IoClose } from "react-icons/io5";
import Link from "next/link";
import Image from "next/image";
import { useLoadUserQuery } from "@/redux/features/api/apiSlice";
import { format } from "timeago.js";
import toast from "react-hot-toast";
import { Award, BookOpen, Check, ChevronRight, Clock, Code2, Infinity as InfinityIcon, MessageCircle, PlayCircle, Star, Users } from "lucide-react";
import { courseMeta, formatPrice } from "../Landing/utils";

type Props = {
  data: any;
  clientSecret: string;
  stripePromise: any;
  setRoute: any;
  setOpen: any;
};

const Stars: FC<{ n: number; size?: string }> = ({ n, size = "h-4 w-4" }) => (
  <span className="flex gap-0.5" aria-label={`${n.toFixed(1)} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} aria-hidden="true" className={`${size} ${i <= Math.round(n) ? "fill-saffron text-saffron" : "text-black/15 dark:text-white/20"}`} />
    ))}
  </span>
);

/** Reviewer photo, or their initials when there's no photo (seeded and many real users have none). */
const Avatar: FC<{ name?: string; url?: string }> = ({ name = "?", url }) =>
  url ? (
    <Image src={url} alt="" width={44} height={44} className="h-11 w-11 rounded-full object-cover" />
  ) : (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-800 dark:bg-brand-900 dark:text-brand-200">
      {name
        .split(" ")
        .map((p) => p[0])
        .join("")
        .slice(0, 2)
        .toUpperCase()}
    </span>
  );

const CourseDetail = ({ data, clientSecret, stripePromise, setOpen: openAuthModel, setRoute }: Props) => {
  const { data: userData } = useLoadUserQuery(undefined, {});
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<any>();
  useEffect(() => setUser(userData?.user), [userData]);

  const m = courseMeta(data);
  const isPurchased = user && user?.courses?.find((item: any) => (item._id || item.courseId) === data._id);

  // Group lessons by section for the outline.
  const sections = useMemo(() => {
    const map = new Map<string, any[]>();
    (data?.courseData || []).forEach((l: any) => {
      const key = l.videoSection || "Lessons";
      map.set(key, [...(map.get(key) || []), l]);
    });
    return Array.from(map.entries());
  }, [data]);

  const handleOrder = () => {
    if (user) {
      if (!stripePromise || !clientSecret) return toast.error("Payments are not available right now. Please try again later.");
      setOpen(true);
    } else {
      setRoute("Login");
      toast.error("Please log in to buy the course");
      openAuthModel(true);
    }
  };

  const reviews: any[] = [...(data?.reviews || [])].reverse();

  return (
    <div className="bg-paper dark:bg-[#0E1116]">
      {/* Title band */}
      <section className="border-b border-black/5 dark:border-white/5">
        <div className="mx-auto max-w-7xl px-5 pb-10 pt-8 lg:px-8 lg:pb-14">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-ink-muted">
            <Link href="/courses" className="hover:text-ink dark:hover:text-white">
              Courses
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{data?.categories}</span>
          </nav>
          <div className="mt-6 max-w-3xl lg:max-w-[62%]">
            <p className="text-sm font-medium text-brand-700 dark:text-brand-300">{data?.level}</p>
            <h1 className="mt-2 font-display text-4xl font-semibold leading-[1.1] tracking-[-0.02em] text-ink dark:text-white sm:text-5xl">
              {data?.name}
            </h1>
            <p className="mt-4 text-lg leading-8 text-ink-soft dark:text-gray-400">{data?.description}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-soft dark:text-gray-400">
              <span className="flex items-center gap-2">
                <span className="font-semibold text-ink dark:text-white">{(data?.ratings || 0).toFixed(1)}</span>
                <Stars n={data?.ratings || 0} />
                <span>({m.reviews} reviews)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4" aria-hidden="true" /> {(data?.purchased || 0).toLocaleString()} learners
              </span>
              <span className="flex items-center gap-1.5">
                <BookOpen className="h-4 w-4" aria-hidden="true" /> {m.lessons} lessons
              </span>
              {m.hours > 0 && (
                <span className="flex items-center gap-1.5">
                  <Clock className="h-4 w-4" aria-hidden="true" /> {m.hours} hours
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-10 lg:grid-cols-[1fr_380px] lg:px-8 lg:py-14">
        {/* Purchase card: first on mobile, sticky sidebar on desktop */}
        <aside className="lg:order-2 lg:-mt-64">
          <div className="sticky top-24 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_24px_60px_-28px_rgba(20,24,31,0.35)] dark:border-white/10 dark:bg-[#151A21]">
            <div className="p-3">
              <CoursePlayer videoUrl={data?.demoUrl} title={data?.name} poster={data?.thumbnail?.url} />
            </div>
            <div className="px-6 pb-6 pt-3">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-4xl font-semibold text-ink dark:text-white">{formatPrice(data?.price)}</span>
                {m.discount > 0 && (
                  <>
                    <span className="text-lg text-ink-muted line-through">${data?.estimatedPrice}</span>
                    <span className="rounded-md bg-saffron-soft px-2 py-0.5 text-sm font-semibold text-ink">{m.discount}% off</span>
                  </>
                )}
              </div>

              {isPurchased ? (
                <Link
                  href={`/course-access/${data?._id}`}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-700"
                >
                  <PlayCircle className="h-4 w-4" /> Go to course
                </Link>
              ) : (
                <button
                  onClick={handleOrder}
                  className="mt-5 w-full rounded-lg bg-ink px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-700 dark:bg-white dark:text-ink dark:hover:bg-brand-100"
                >
                  {data?.price === 0 ? "Enroll for free" : `Buy now · $${data?.price}`}
                </button>
              )}

              <ul className="mt-6 space-y-3 text-sm text-ink-soft dark:text-gray-400">
                <li className="flex items-center gap-3"><Code2 className="h-4 w-4 text-brand-600" aria-hidden="true" /> Source code included</li>
                <li className="flex items-center gap-3"><InfinityIcon className="h-4 w-4 text-brand-600" aria-hidden="true" /> Lifetime access</li>
                <li className="flex items-center gap-3"><MessageCircle className="h-4 w-4 text-brand-600" aria-hidden="true" /> Q&amp;A support</li>
                <li className="flex items-center gap-3"><Award className="h-4 w-4 text-brand-600" aria-hidden="true" /> Certificate of completion</li>
              </ul>
            </div>
          </div>
        </aside>

        <div className="space-y-14 lg:order-1">
          {/* What you'll learn */}
          {data?.benefits?.length > 0 && (
            <section aria-labelledby="learn-title" className="rounded-2xl border border-black/10 bg-white p-6 dark:border-white/10 dark:bg-[#11151B] sm:p-8">
              <h2 id="learn-title" className="font-display text-2xl font-semibold text-ink dark:text-white">What you&apos;ll learn</h2>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {data.benefits.map((b: any, i: number) => (
                  <li key={i} className="flex gap-3 text-ink-soft dark:text-gray-300">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" aria-hidden="true" />
                    {b.title}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Outline */}
          {sections.length > 0 && (
            <section aria-labelledby="outline-title">
              <div className="flex items-end justify-between">
                <h2 id="outline-title" className="font-display text-2xl font-semibold text-ink dark:text-white">Course outline</h2>
                <span className="text-sm text-ink-muted">
                  {sections.length} {sections.length === 1 ? "section" : "sections"} · {m.lessons} lessons
                </span>
              </div>
              <div className="mt-5 divide-y divide-black/10 overflow-hidden rounded-2xl border border-black/10 bg-white dark:divide-white/10 dark:border-white/10 dark:bg-[#11151B]">
                {sections.map(([title, lessons], si) => (
                  <details key={title} open={si === 0} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 [&::-webkit-details-marker]:hidden">
                      <span className="flex items-center gap-3 font-semibold text-ink dark:text-white">
                        <ChevronRight className="h-4 w-4 text-ink-muted transition-transform group-open:rotate-90" aria-hidden="true" />
                        {title}
                      </span>
                      <span className="text-sm text-ink-muted">
                        {lessons.length} lessons · {lessons.reduce((s, l) => s + (Number(l.videoLength) || 0), 0)} min
                      </span>
                    </summary>
                    <ol className="border-t border-black/5 px-6 pb-3 dark:border-white/5">
                      {lessons.map((l: any, li: number) => (
                        <li key={li} className="flex items-center gap-3 py-2.5 pl-7 text-sm text-ink-soft dark:text-gray-400">
                          <PlayCircle className="h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
                          <span className="flex-1">{l.title}</span>
                          <span className="tabular-nums text-ink-muted">{l.videoLength} min</span>
                        </li>
                      ))}
                    </ol>
                  </details>
                ))}
              </div>
            </section>
          )}

          {/* Prerequisites */}
          {data?.prerequisites?.length > 0 && (
            <section aria-labelledby="req-title">
              <h2 id="req-title" className="font-display text-2xl font-semibold text-ink dark:text-white">Before you start</h2>
              <ul className="mt-4 space-y-2.5">
                {data.prerequisites.map((p: any, i: number) => (
                  <li key={i} className="flex gap-3 text-ink-soft dark:text-gray-300">
                    <span className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-saffron" aria-hidden="true" />
                    {p.title}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Reviews */}
          <section aria-labelledby="reviews-title">
            <h2 id="reviews-title" className="font-display text-2xl font-semibold text-ink dark:text-white">Learner reviews</h2>
            {reviews.length === 0 ? (
              <p className="mt-4 text-ink-soft dark:text-gray-400">No reviews yet. Be the first after you take the course.</p>
            ) : (
              <>
                <div className="mt-4 flex items-center gap-3">
                  <span className="font-display text-4xl font-semibold text-ink dark:text-white">{(data?.ratings || 0).toFixed(1)}</span>
                  <div>
                    <Stars n={data?.ratings || 0} />
                    <p className="mt-1 text-sm text-ink-muted">Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}</p>
                  </div>
                </div>
                <ul className="mt-6 divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10">
                  {reviews.map((r: any, i: number) => (
                    <li key={i} className="flex gap-4 py-6">
                      <Avatar name={r.user?.name} url={r.user?.avatar?.url} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                          <span className="font-semibold text-ink dark:text-white">{r.user?.name}</span>
                          <Stars n={r.rating} size="h-3.5 w-3.5" />
                          {r.createdAt && <span className="text-xs text-ink-muted">{format(r.createdAt)}</span>}
                        </div>
                        <p className="mt-2 leading-7 text-ink-soft dark:text-gray-300">{r.comment}</p>
                        {r.commentReplies?.map((rep: any, j: number) => (
                          <div key={j} className="mt-4 border-l-2 border-saffron pl-4">
                            <p className="text-sm font-semibold text-ink dark:text-white">{rep.user?.name} <span className="font-normal text-ink-muted">replied</span></p>
                            <p className="mt-1 text-sm text-ink-soft dark:text-gray-400">{rep.comment}</p>
                          </div>
                        ))}
                      </div>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </section>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Checkout">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-[#151A21]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold text-ink dark:text-white">Checkout</h2>
              <button onClick={() => setOpen(false)} aria-label="Close" className="rounded-md p-1 text-ink-muted hover:bg-black/5 hover:text-ink dark:hover:bg-white/10 dark:hover:text-white">
                <IoClose size={22} />
              </button>
            </div>
            <div className="mt-4 w-full">
              {stripePromise && clientSecret && (
                <Elements stripe={stripePromise} options={{ clientSecret }}>
                  <CheckOutForm setOpen={setOpen} data={data} user={user} />
                </Elements>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CourseDetail;
