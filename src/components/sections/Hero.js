// src/components/sections/Hero.js
"use client";

// Import 
import React from "react";
import { useLanguage } from "@/context/LanguageContext";
import { TextHoverEffect } from "@/components/ui/text-hover-effect";

// Export
export default function Hero() {

  const { language } = useLanguage();

  const heroText = {
    EN: {
      title: "Hi, I'm Reza Chairul",
      role: "Full-Stack & GIS Developer",
      desc: "I build modern web applications and geospatial platforms that transform complex data into interactive digital solutions.",
      projectBtn: "View My Projects",
      contactBtn: "Contact Me",
    },
    ID: {
      title: "Hai, saya Reza Chairul",
      role: "Full-Stack & GIS Developer",
      desc: "Saya membangun aplikasi web modern dan platform geospasial yang mengubah data kompleks menjadi solusi digital interaktif.",
      projectBtn: "Lihat Proyek Saya",
      contactBtn: "Hubungi Saya",
    }
  };

  const t = heroText[language];

  return (
    <section id="hero" className="relative min-h-screen flex flex-col justify-center items-center text-center px-6 overflow-hidden">

      {/* Background Text */}
      <div className="hidden md:flex absolute inset-0 items-center justify-center opacity-50">
        <div className="h-[40vh] w-full">
          <TextHoverEffect text="COBRADEV" />
        </div>
      </div>

      {/* Mobile Decorative Text */}
      <div
        className="md:hidden absolute left-[-320px] top-[40%] rotate-[-90deg] opacity-100 w-[800px]"
      >
        <TextHoverEffect text="COBRADEV" />
      </div>

      {/* Foreground Content */}
      <div className="relative z-10">
        <h1 className="text-5xl font-bold mb-4">
          {t.title}
        </h1>
        <h4 className="text-5xl font-bold mb-4">
          {t.role}
        </h4>

        <p className="text-lg text-muted max-w-2xl mx-auto">
          {t.desc}
        </p>

        {/* CTA Buttons */}
        <div className="flex justify-center gap-4 mt-10">

          {/* Primary Button */}
          <a
            href="#project"
            className="px-6 py-3 font-semibold rounded-full transition bg-accent text-on-accent hover:opacity-90"
          >
            {t.projectBtn}
          </a>

          {/* Secondary Button */}
          <a
            href="#contact"
            className="px-6 py-3 font-semibold rounded-full transition border border-accent text-accent hover:bg-accent/10"
          >
            {t.contactBtn}
          </a>

        </div>
      </div>
    </section>
  );
}