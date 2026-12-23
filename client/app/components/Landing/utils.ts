/** Small derived numbers shown on cards and in the hero. */
export const courseMeta = (c: any) => {
  const lessons = c?.courseData?.length || 0;
  const minutes = (c?.courseData || []).reduce((s: number, l: any) => s + (Number(l.videoLength) || 0), 0);
  const hours = Math.round(minutes / 6) / 10;
  const reviews = c?.reviews?.length || 0;
  const discount = c?.price > 0 && c?.estimatedPrice > c?.price ? Math.round((1 - c.price / c.estimatedPrice) * 100) : 0;
  return { lessons, hours, reviews, discount };
};

export const totals = (courses: any[]) => {
  const learners = courses.reduce((s, c) => s + (c.purchased || 0), 0);
  const lessons = courses.reduce((s, c) => s + (c.courseData?.length || 0), 0);
  const reviews = courses.reduce((s, c) => s + (c.reviews?.length || 0), 0);
  const rated = courses.filter((c) => c.ratings > 0);
  const rating = rated.length ? rated.reduce((s, c) => s + c.ratings, 0) / rated.length : 0;
  return { learners, lessons, reviews, rating, count: courses.length };
};

export const formatPrice = (p: number) => (p === 0 ? "Free" : `$${p}`);
