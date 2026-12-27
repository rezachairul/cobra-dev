// app/home/page.js

import React from 'react';

import Navbar from '@/components/layout/Header';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Tech from '@/components/sections/Skills';
import Project from '@/components/sections/Projects';
import Journey from '@/components/sections/Experience';
import Contact from '@/components/sections/Contact';
import Footer from '@/components/layout/Footer';

export const metadata = {
  title: "Home",
};

export default function MainPage() {
  return (
    <>
      <Navbar />
      <Hero />
      <About />
      <Project />
      <Tech />
      <Journey />
      <Contact />
      <Footer />
    </>
  );
}