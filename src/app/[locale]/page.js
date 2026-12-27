import { redirect } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import Footer from "@/components/layout/Footer";
import Header from "@/components/layout/Header";
import About from "@/components/sections/About";
import Contact from "@/components/sections/Contact";
import Experience from "@/components/sections/Experience";
import Hero from "@/components/sections/Hero";
import Playground from "@/components/sections/Playground";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";

const isMaintenance = false; // Ganti ke true untuk mode maintenance

export default async function HomePage({ params }) {
  const { locale } = await params;
  setRequestLocale(locale);
  if (isMaintenance) redirect(`/${locale}/maintenance`);

  return (
    <>
      <Header />
      <main id="main">
        <Hero />
        <About />
        <Projects />
        <Skills />
        <Experience />
        <Playground />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
