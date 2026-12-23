import Home from "./components/Landing/Home";
import JsonLd from "./components/Brand/JsonLd";
import { fetchCourses, fetchLayout, site } from "./lib/site";

export const revalidate = 600;

export default async function Page() {
  const [courses, categoryLayout, faqLayout] = await Promise.all([
    fetchCourses(),
    fetchLayout("Categories"),
    fetchLayout("FAQ"),
  ]);
  const categories: string[] = (categoryLayout?.categories || []).map((c: any) => c.title);
  const faq: any[] = faqLayout?.faq || [];

  const structuredData: any[] = [
    {
      "@context": "https://schema.org",
      "@type": "EducationalOrganization",
      name: site.name,
      url: site.url,
      logo: `${site.url}/icon.svg`,
      email: site.email,
      description: site.description,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: site.name,
      url: site.url,
      potentialAction: {
        "@type": "SearchAction",
        target: { "@type": "EntryPoint", urlTemplate: `${site.url}/courses?title={search_term_string}` },
        "query-input": "required name=search_term_string",
      },
    },
  ];

  if (courses.length) {
    structuredData.push({
      "@context": "https://schema.org",
      "@type": "ItemList",
      itemListElement: courses.map((c: any, i: number) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `${site.url}/course/${c._id}`,
        name: c.name,
      })),
    });
  }
  if (faq.length) {
    structuredData.push({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faq.map((f: any) => ({
        "@type": "Question",
        name: f.question,
        acceptedAnswer: { "@type": "Answer", text: f.answer },
      })),
    });
  }

  return (
    <>
      <JsonLd data={structuredData} />
      <Home initialCourses={courses} initialCategories={categories} initialFaq={faq} />
    </>
  );
}
