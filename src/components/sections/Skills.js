// src/components/sections/Skills.js

"use client";
// Import 
import { useState } from "react";

import { useLanguage } from "@/context/LanguageContext";

import {
  FaReact,
  FaHtml5,
  FaCss3Alt,
  FaBootstrap,
  FaFigma,
  FaPhp,
  FaLaravel,
  FaGitAlt,
  FaDocker,
} from "react-icons/fa";

import {
  SiTailwindcss,
  SiJavascript,
  SiMysql,
  SiPostgresql,
  SiSqlite,
  SiLatex,
  SiFlutter,
  SiQgis,
  SiLeaflet,
} from "react-icons/si";

// Export
export default function Tech() {
  const [activeTab, setActiveTab] = useState(0);

  const { language } = useLanguage();

  const sectionText = {
    EN: "Tech",
    ID: "Kemampuan Teknologi"
  };

  const techGroups = [
    {
      title: "Frontend",
      items: [
        { name: "HTML5", icon: FaHtml5 },
        { name: "CSS3", icon: FaCss3Alt },
        { name: "React", icon: FaReact },
        { name: "JavaScript", icon: SiJavascript },
        { name: "Tailwind CSS", icon: SiTailwindcss },
        { name: "Bootstrap", icon: FaBootstrap },
        { name: "Figma", icon: FaFigma },
      ]
    },
    {
      title: "Backend",
      items: [
        { name: "PHP", icon: FaPhp },
        { name: "Laravel", icon: FaLaravel },
      ]
    },
    {
      title: "Mobile",
      items: [
        { name: "Flutter", icon: SiFlutter },
      ]
    },
    {
      title: "GIS",
      items: [
        { name: "QGis", icon: SiQgis },
        { name: "Leaflet JS", icon: SiLeaflet },
      ]
    },
    {
      title: "Database",
      items: [
        { name: "MySQL", icon: SiMysql },
        { name: "SQLite", icon: SiSqlite },
        { name: "PostgreSQL", icon: SiPostgresql },
      ]
    },
    {
      title: "Tools & Workflow",
      items: [        
        { name: "Git", icon: FaGitAlt },
        { name: "Docker", icon: FaDocker },
        { name: "LaTeX", icon: SiLatex },
      ]
    }
  ];

  return (
    <section id="tech" className="py-20 px-6">
      <div className="max-w-5xl mx-auto">
        
        {/* Title */}
        <h2 className="text-lg md:text-xl font-medium font-mono mb-8 tracking-widest text-accent">
          {sectionText[language]}
        </h2>

        {/* Tabs */}
        <div className="flex flex-wrap gap-3 mb-10">
          {techGroups.map((group, index) => (
            <button
              key={index}
              onClick={() => setActiveTab(index)}
              className={`
                px-4 py-2 rounded-lg text-sm font-mono
                border transition-all duration-300
                ${
                  activeTab === index
                    ? "bg-accent border-accent text-on-accent"
                    : "border-border hover:text-accent"
                }
              `}
            >
              {group.title}
            </button>
          ))}
        </div>

        {/* Animated Content */}
        <div className="relative overflow-hidden">
          <div
            key={activeTab}
            className="animate-slide"
          >
            <div className="grid md:grid-cols-3 gap-5">
              {techGroups[activeTab].items.map((tech, index) => {
                const Icon = tech.icon;
                return (
                  <TechCard
                    key={index}
                    tech={tech}
                    Icon={Icon}
                  />
                );
              })}
            </div>
          </div>
        </div>
        
      </div>
    </section>
  );
}
function TechCard({ tech, Icon }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-5 flex items-center gap-2">
      <Icon size={18} className="text-accent" aria-hidden="true" />
      {tech.name}
    </div>
  );
}
