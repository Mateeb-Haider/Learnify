import type { Metadata } from "next";
import { fetchCourse, site } from "../../lib/site";
import JsonLd from "../../components/Brand/JsonLd";

type Props = { params: { id: string }; children: React.ReactNode };

const clip = (s: string, n = 158) => (s && s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s || "");

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const course = await fetchCourse(params.id);
  if (!course) return { title: "Course", robots: { index: false } };

  const description = clip(course.description);
  const image = course.thumbnail?.url;
  const url = `/course/${params.id}`;
  return {
    title: course.name,
    description,
    keywords: String(course.tags || "").split(",").map((t: string) => t.trim()).filter(Boolean),
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      title: course.name,
      description,
      url,
      images: image ? [{ url: image, alt: course.name }] : undefined,
    },
    twitter: { card: "summary_large_image", title: course.name, description, images: image ? [image] : undefined },
  };
}

export default async function Layout({ params, children }: Props) {
  const course = await fetchCourse(params.id);
  const url = `${site.url}/course/${params.id}`;
  const reviews: any[] = course?.reviews || [];

  return (
    <>
      {course && (
        <JsonLd
          data={[
            {
              "@context": "https://schema.org",
              "@type": "Course",
              name: course.name,
              description: course.description,
              url,
              image: course.thumbnail?.url,
              inLanguage: "en",
              educationalLevel: course.level,
              keywords: course.tags,
              provider: { "@type": "Organization", name: site.name, sameAs: site.url },
              offers: {
                "@type": "Offer",
                category: course.price > 0 ? "Paid" : "Free",
                price: course.price,
                priceCurrency: "USD",
                availability: "https://schema.org/InStock",
                url,
              },
              hasCourseInstance: {
                "@type": "CourseInstance",
                courseMode: "Online",
                courseWorkload: `PT${Math.max(1, Math.round((course.courseData || []).reduce((s: number, l: any) => s + (l.videoLength || 0), 0) / 60))}H`,
              },
              ...(reviews.length > 0 && {
                aggregateRating: {
                  "@type": "AggregateRating",
                  ratingValue: Number((course.ratings || 0).toFixed(1)),
                  reviewCount: reviews.length,
                  bestRating: 5,
                },
              }),
            },
            {
              "@context": "https://schema.org",
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: site.url },
                { "@type": "ListItem", position: 2, name: "Courses", item: `${site.url}/courses` },
                { "@type": "ListItem", position: 3, name: course.name, item: url },
              ],
            },
          ]}
        />
      )}
      {children}
    </>
  );
}
