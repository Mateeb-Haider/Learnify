"use client";
import React, { FC, useState } from "react";
import Header from "../Header";
import Footer from "../Route/Footer";
import Hero from "./Hero";
import Catalog from "./Catalog";
import { Cta, Faq, HowItWorks, Reviews } from "./Sections";
import { useReveal } from "./hooks";
import { useGetAllCoursesByUserQuery } from "@/redux/features/courses/coursesApi";
import { useGetHeroDataQuery } from "@/redux/features/layout/layoutApi";

type Props = { initialCourses: any[]; initialCategories: string[]; initialFaq: any[] };

/**
 * The page arrives with server-fetched data (so search engines see real
 * courses), then RTK Query refreshes it in the browser.
 */
const Home: FC<Props> = ({ initialCourses, initialCategories, initialFaq }) => {
  const [open, setOpen] = useState(false);
  const [route, setRoute] = useState("Login");
  const revealRef = useReveal<HTMLElement>();

  const { data: courseData, isLoading, isError } = useGetAllCoursesByUserQuery({});
  const { data: categoryData } = useGetHeroDataQuery("Categories", {});
  const { data: faqData } = useGetHeroDataQuery("FAQ", {});

  const courses: any[] = courseData?.courses || initialCourses;
  const categories: string[] = categoryData?.layout?.categories?.map((c: any) => c.title) || initialCategories;
  const faq: any[] = faqData?.layout?.faq || initialFaq;
  // API down and no server-rendered data: show a clear message instead of endless skeletons.
  const unavailable = courses.length === 0 && isError;
  const freeCourse = courses.find((c) => c.price === 0);

  return (
    <>
      <Header open={open} setOpen={setOpen} activeItem={0} setRoute={setRoute} route={route} />
      <main id="main" ref={revealRef}>
        <Hero courses={courses} />
        <Catalog courses={courses} categories={categories} isLoading={isLoading} unavailable={unavailable} />
        <HowItWorks />
        <Reviews courses={courses} />
        <Faq faq={faq} />
        <Cta freeCourse={freeCourse} />
      </main>
      <Footer />
    </>
  );
};

export default Home;
