/**
 * Seeds Learnify with sample courses and landing-page layout data.
 * Safe to re-run: existing courses (matched by name) and layouts (by type) are left as they are.
 *
 *   npm run seed
 */
import mongoose from "mongoose";
import CourseModel from "../models/course.model";
import LayoutModel from "../models/layout.model";
import { cacheDel, redis } from "../utils/redis";
require("dotenv").config();

const img = (id: string) => ({
  public_id: `seed/${id}`,
  url: `https://images.unsplash.com/photo-${id}?w=800&q=80`,
});

const lessons = (section: string, titles: string[]) =>
  titles.map((title, i) => ({
    title,
    description: `${title}: a focused, hands-on lesson in the "${section}" section.`,
    videoUrl: "",
    videoSection: section,
    videoLength: 8 + ((i * 7) % 15),
    videoPlayer: "vdocipher",
    links: [{ title: "Lesson resources", url: "https://developer.mozilla.org" }],
    suggestion: "",
    questions: [],
  }));

const review = (name: string, rating: number, comment: string) => ({
  user: { name, avatar: { url: "" } },
  rating,
  comment,
  commentReplies: [],
});

const courses = [
  {
    name: "Full-Stack MERN Bootcamp",
    description:
      "Build and ship production-ready apps with MongoDB, Express, React and Node.js. Covers REST APIs, authentication, payments, caching with Redis and deployment.",
    categories: "Web Development",
    price: 49,
    estimatedPrice: 129,
    thumbnail: img("1555066931-4365d14bab8c"),
    tags: "mern,react,node,mongodb,express",
    level: "Intermediate",
    benefits: ["Ship a full-stack app end to end", "Design clean REST APIs", "Add auth, payments and caching"],
    prerequisites: ["Basic JavaScript", "Comfort with the terminal"],
    sections: [
      ["Foundations", ["Project setup", "Express routing", "MongoDB modeling"]],
      ["Frontend", ["React components", "State with Redux Toolkit", "Forms and validation"]],
      ["Production", ["JWT auth", "Redis caching", "Deploying to the cloud"]],
    ],
    reviews: [review("Ayesha K.", 5, "Finally understood how all the pieces fit together."), review("Daniel R.", 5, "The caching chapter alone was worth it.")],
    purchased: 1840,
  },
  {
    name: "Next.js 14 Masterclass",
    description:
      "Master the App Router, Server Components, streaming, server actions and edge rendering while building a modern SaaS dashboard.",
    categories: "Web Development",
    price: 39,
    estimatedPrice: 99,
    thumbnail: img("1498050108023-c5249f4df085"),
    tags: "nextjs,react,typescript,ssr",
    level: "Intermediate",
    benefits: ["Understand server vs client components", "Build fast, SEO-friendly pages", "Deploy on Vercel"],
    prerequisites: ["React basics"],
    sections: [
      ["App Router", ["Layouts and routing", "Server Components", "Data fetching"]],
      ["Advanced", ["Server Actions", "Streaming and Suspense", "Edge middleware"]],
    ],
    reviews: [review("Hamza T.", 5, "Clear explanations of a confusing topic."), review("Lena M.", 4, "Great pace and real examples.")],
    purchased: 1230,
  },
  {
    name: "Python for Data Science",
    description:
      "Go from zero to analysis with Python, NumPy, Pandas and Matplotlib. Clean messy data, explore it and tell stories with charts.",
    categories: "Data Science",
    price: 0,
    estimatedPrice: 59,
    thumbnail: img("1526379095098-d400fd0bf935"),
    tags: "python,pandas,numpy,data",
    level: "Beginner",
    benefits: ["Write idiomatic Python", "Wrangle data with Pandas", "Visualize insights"],
    prerequisites: ["No prior experience needed"],
    sections: [
      ["Python Basics", ["Variables and types", "Functions", "Working with files"]],
      ["Data Analysis", ["NumPy arrays", "Pandas DataFrames", "Plotting with Matplotlib"]],
    ],
    reviews: [review("Sara N.", 5, "Perfect first course in data."), review("Omar F.", 4, "Loved the hands-on notebooks.")],
    purchased: 3120,
  },
  {
    name: "Machine Learning A–Z",
    description:
      "Learn supervised and unsupervised learning, model evaluation and feature engineering with scikit-learn, then deploy a model as an API.",
    categories: "Artificial Intelligence",
    price: 59,
    estimatedPrice: 149,
    thumbnail: img("1677442136019-21780ecad995"),
    tags: "machine learning,scikit-learn,ai",
    level: "Intermediate",
    benefits: ["Train and evaluate models", "Avoid overfitting", "Serve models in production"],
    prerequisites: ["Python basics", "High-school math"],
    sections: [
      ["Supervised Learning", ["Linear regression", "Classification", "Decision trees and forests"]],
      ["Beyond", ["Clustering", "Model evaluation", "Deploying a model API"]],
    ],
    reviews: [review("Bilal A.", 5, "Theory and practice balanced perfectly."), review("Grace L.", 5, "The deployment module is gold.")],
    purchased: 2210,
  },
  {
    name: "Building AI Apps with LLMs",
    description:
      "Design prompts, build retrieval-augmented generation (RAG) pipelines, use tool calling and ship AI agents with a clean web UI.",
    categories: "Artificial Intelligence",
    price: 69,
    estimatedPrice: 179,
    thumbnail: img("1531482615713-2afd69097998"),
    tags: "llm,ai,rag,agents",
    level: "Advanced",
    benefits: ["Write reliable prompts", "Build RAG over your own data", "Ship tool-using agents"],
    prerequisites: ["JavaScript or Python", "Basic API experience"],
    sections: [
      ["Foundations", ["How LLMs work", "Prompt design", "Structured outputs"]],
      ["Building", ["Embeddings and vector search", "RAG pipelines", "Agents and tool calling"]],
    ],
    reviews: [review("Fatima Z.", 5, "Exactly what I needed to build my startup MVP.")],
    purchased: 980,
  },
  {
    name: "UI/UX Design Fundamentals",
    description:
      "Learn user research, wireframing, visual hierarchy, typography and prototyping in Figma while redesigning a real product.",
    categories: "Design",
    price: 29,
    estimatedPrice: 79,
    thumbnail: img("1561070791-2526d30994b5"),
    tags: "ui,ux,figma,design",
    level: "Beginner",
    benefits: ["Run quick user research", "Design clean interfaces", "Prototype in Figma"],
    prerequisites: ["None"],
    sections: [
      ["Research", ["Understanding users", "Personas and journeys"]],
      ["Design", ["Layout and hierarchy", "Color and typography", "Interactive prototypes"]],
    ],
    reviews: [review("Zara H.", 5, "My portfolio looks completely different now.")],
    purchased: 1475,
  },
  {
    name: "DevOps with Docker & Kubernetes",
    description:
      "Containerize apps with Docker, orchestrate them with Kubernetes and automate delivery with CI/CD pipelines on GitHub Actions.",
    categories: "DevOps",
    price: 54,
    estimatedPrice: 139,
    thumbnail: img("1558494949-ef010cbdcc31"),
    tags: "docker,kubernetes,ci/cd,devops",
    level: "Intermediate",
    benefits: ["Write production Dockerfiles", "Deploy to Kubernetes", "Automate CI/CD"],
    prerequisites: ["Linux command line"],
    sections: [
      ["Containers", ["Docker images", "Compose for local dev"]],
      ["Orchestration", ["Kubernetes objects", "Scaling and health checks", "GitHub Actions pipelines"]],
    ],
    reviews: [review("Usman S.", 4, "Dense but incredibly practical.")],
    purchased: 860,
  },
  {
    name: "Cybersecurity Essentials",
    description:
      "Understand common attacks, secure web applications against the OWASP Top 10 and build a security-first mindset.",
    categories: "Cybersecurity",
    price: 44,
    estimatedPrice: 109,
    thumbnail: img("1563986768609-322da13575f3"),
    tags: "security,owasp,web security",
    level: "Beginner",
    benefits: ["Spot common vulnerabilities", "Harden web apps", "Think like a defender"],
    prerequisites: ["Basic web development"],
    sections: [
      ["Threats", ["The attacker mindset", "OWASP Top 10"]],
      ["Defense", ["Authentication done right", "Input validation", "Secure deployment"]],
    ],
    reviews: [review("Noah P.", 5, "Eye-opening and well structured.")],
    purchased: 640,
  },
  {
    name: "Data Analytics with SQL",
    description:
      "Query, join and aggregate real business data with SQL, then build dashboards that answer questions stakeholders actually ask.",
    categories: "Data Science",
    price: 34,
    estimatedPrice: 89,
    thumbnail: img("1551288049-bebda4e38f71"),
    tags: "sql,analytics,dashboards",
    level: "Beginner",
    benefits: ["Write confident SQL", "Model business metrics", "Build dashboards"],
    prerequisites: ["None"],
    sections: [
      ["SQL", ["SELECT and filtering", "Joins", "Window functions"]],
      ["Analytics", ["Defining KPIs", "Building dashboards"]],
    ],
    reviews: [review("Hira M.", 5, "Landed my first analyst role after this.")],
    purchased: 1990,
  },
  {
    name: "TypeScript Deep Dive",
    description:
      "Go beyond the basics: generics, conditional and mapped types, type-safe APIs and patterns that scale across large codebases.",
    categories: "Web Development",
    price: 24,
    estimatedPrice: 69,
    thumbnail: img("1461749280684-dccba630e2f6"),
    tags: "typescript,javascript",
    level: "Advanced",
    benefits: ["Master generics", "Model domains with types", "Refactor fearlessly"],
    prerequisites: ["JavaScript"],
    sections: [
      ["Types", ["Unions and narrowing", "Generics", "Mapped and conditional types"]],
      ["Patterns", ["Type-safe APIs", "Large codebase patterns"]],
    ],
    reviews: [review("Ali R.", 5, "Changed how I write code every day.")],
    purchased: 1120,
  },
];

const banner = {
  type: "Banner",
  banner: {
    image: img("1522071820081-009f0129c71c"),
    title: "Learn the skills that build your future",
    subTitle:
      "Project-based courses in web development, AI, data and design — taught by engineers who ship real products.",
  },
};

const categories = {
  type: "Categories",
  categories: [
    "Web Development",
    "Artificial Intelligence",
    "Data Science",
    "Design",
    "DevOps",
    "Cybersecurity",
  ].map((title) => ({ title })),
};

const faq = {
  type: "FAQ",
  faq: [
    { question: "Do I get lifetime access to a course?", answer: "Yes. Once you enroll, the course and all of its future updates are yours to keep." },
    { question: "Are there free courses?", answer: "Yes. Some courses are completely free so you can try Learnify before you buy." },
    { question: "Do I get a certificate?", answer: "Every paid course includes a certificate of completion you can share on LinkedIn." },
    { question: "Can I ask questions during a course?", answer: "Each lesson has a Q&A thread where instructors and other learners reply." },
    { question: "What if a course is not right for me?", answer: "Contact support within 14 days of purchase and we will help you out." },
  ],
};

const run = async () => {
  const uri = process.env.DB_URI || process.env.MONGODB_URI;
  if (!uri) throw new Error("DB_URI (or MONGODB_URI) is not set");
  await mongoose.connect(uri);
  console.log(`Connected to ${mongoose.connection.host}/${mongoose.connection.name}`);

  let added = 0;
  for (const c of courses) {
    if (await CourseModel.exists({ name: c.name })) continue;
    const { sections, benefits, prerequisites, reviews, ...rest } = c;
    const ratings = reviews.reduce((s, r) => s + r.rating, 0) / reviews.length;
    await CourseModel.create({
      ...rest,
      demoUrl: "demo-coming-soon",
      benefits: benefits.map((title) => ({ title })),
      prerequisites: prerequisites.map((title) => ({ title })),
      courseData: sections.flatMap(([section, titles]) => lessons(section as string, titles as string[])),
      reviews,
      ratings,
    });
    added++;
  }
  console.log(`Courses: ${added} added, ${courses.length - added} already present`);

  for (const layout of [banner, categories, faq]) {
    if (await LayoutModel.exists({ type: layout.type })) {
      console.log(`Layout ${layout.type}: already present`);
    } else {
      await LayoutModel.create(layout);
      console.log(`Layout ${layout.type}: added`);
    }
  }

  await cacheDel("allCourses");
  await mongoose.disconnect();
  redis.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
