/** Site-wide constants used for metadata, sitemap and structured data. */

const fromEnv =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  (process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`) ||
  "http://localhost:3000";

export const site = {
  name: "Learnify",
  url: fromEnv.replace(/\/$/, ""),
  title: "Learnify — Project-based courses in code, data and design",
  description:
    "Learn web development, AI, data science, UI/UX design, DevOps and cybersecurity by building real projects. Practical courses with lifetime access and certificates.",
  keywords: [
    "online courses",
    "learn to code",
    "web development course",
    "MERN stack",
    "Next.js course",
    "machine learning course",
    "AI course",
    "LLM apps",
    "data science",
    "Python",
    "UI/UX design",
    "DevOps",
    "Docker",
    "Kubernetes",
    "cybersecurity",
    "SQL",
    "TypeScript",
    "Learnify",
  ],
  locale: "en_US",
  email: "support@learnify.com",
};

// On the server, call the backend directly (skips the /api proxy hop and works during builds).
const API = process.env.API_PROXY_TARGET ? `${process.env.API_PROXY_TARGET.replace(/\/$/, "")}/` : process.env.NEXT_PUBLIC_SERVER_URI || "";

/** Server-side fetch of the public course list. Never throws: SEO helpers must not break a page. */
export async function fetchCourses(): Promise<any[]> {
  if (!API) return [];
  try {
    const res = await fetch(`${API}get-all-courses`, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return [];
    const json = await res.json();
    return json?.courses || [];
  } catch {
    return [];
  }
}

export async function fetchCourse(id: string): Promise<any | null> {
  if (!API || !/^[a-f0-9]{24}$/i.test(id)) return null;
  try {
    const res = await fetch(`${API}get-course/${id}`, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.course || null;
  } catch {
    return null;
  }
}

export async function fetchLayout(type: "Banner" | "Categories" | "FAQ"): Promise<any | null> {
  if (!API) return null;
  try {
    const res = await fetch(`${API}get-layout/${type}`, {
      next: { revalidate: 600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json?.layout || null;
  } catch {
    return null;
  }
}
