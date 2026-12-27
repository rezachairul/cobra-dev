// src/components/sections/Contact.js

"use client";

// Import
import { useLanguage } from "@/context/LanguageContext";
import {
  IconMail,
  IconBrandGithub,
  IconBrandLinkedin,
  IconBrandInstagram,
  IconMessageCircle,
} from "@tabler/icons-react";


// Export
export default function Contact() {
  const { language } = useLanguage();

  const contactText = {
    EN: {
      title: "Contact",
      heading: "Let's Build Something Great Together",
      desc: "I'm always open to collaboration, project discussions, or just sharing ideas about technology and software development.",
      button: "Contact Me",
    },
    ID: {
      title: "Kontak",
      heading: "Mari Bangun Sesuatu yang Hebat Bersama",
      desc: "Saya selalu terbuka untuk kolaborasi, diskusi proyek, atau sekadar berbagi ide tentang teknologi dan pengembangan software.",
      button: "Hubungi Saya",
    }
  };
  const t = contactText[language];

  return (
    <section id="contact" className="py-28 px-6 max-w-5xl mx-auto text-center" >
      {/* Title */}
      <h2 className="text-lg md:text-xl font-medium font-mono mb-8 tracking-widest text-accent">
        {t.title}
      </h2>

      {/* Headline */}
      <h3 className="text-3xl md:text-4xl font-bold mb-4">
        {t.heading}
      </h3>

      {/* Description */}
      <p className="text-muted max-w-xl mx-auto mb-10">
        {t.desc}
      </p>

      {/* Main CTA Button */}
      <div className="flex justify-center mb-10">
        <a
          href="mailto:rezachairul6@gmail.com"
          className="flex items-center gap-2 px-6 py-3 rounded-xl font-mono border border-border bg-white text-accent hover:scale-105 hover:bg-accent/10 hover:!text-white transition-all duration-300"
        >
          <IconMessageCircle size={20} />
          {t.button}
        </a>
      </div>

      {/* Social Icons */}
      <div className="flex justify-center gap-6">
        <a
          href="mailto:rezachairul6@gmail.com"
          className="p-3 rounded-xl border border-border text-muted hover:text-accent hover:bg-accent/10 hover:scale-110 transition-all duration-300"
        >
          <IconMail size={20} />
        </a>

        <a
          href="https://github.com/rezachairul"
          target="_blank"
          className="p-3 rounded-xl border border-border text-muted hover:text-accent hover:bg-accent/10 hover:scale-110 transition-all duration-300"
        >
          <IconBrandGithub size={20} />
        </a>

        <a
          href="https://www.linkedin.com/in/reza-chairul6/"
          target="_blank"
          className="p-3 rounded-xl border border-border text-muted hover:text-accent hover:bg-accent/10 hover:scale-110 transition-all duration-300"
        >
          <IconBrandLinkedin size={20} />
        </a>

        <a
          href="https://www.instagram.com/rezachairul6/"
          target="_blank"
          className="p-3 rounded-xl border border-border text-muted hover:text-accent hover:bg-accent/10 hover:scale-110 transition-all duration-300"
        >
          <IconBrandInstagram size={20} />
        </a>
      </div>
    </section>
  );
}