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
        <h2 className="text-lg md:text-xl font-medium font-mono mb-8 tracking-widest bg-gradient-to-r from-purple-400 via-fuchsia-500 to-purple-700 text-transparent bg-clip-text drop-shadow-[0_0_25px_rgba(168,85,247,0.8)]">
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
                    ? "bg-purple-100 dark:bg-purple-600/20 border-purple-500 text-purple-700 dark:text-purple-800 shadow-[0_0_12px_rgba(168,85,247,0.35)] dark:shadow-[0_0_15px_rgba(168,85,247,0.5)]"
                    : "border-gray-300 dark:border-purple-500/20 hover:text-purple-600 dark:hover:text-purple-800"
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
    <div className="bg-[var(--card-bg)] border border-gray-200 dark:border-purple-500/20 rounded-xl p-5 flex items-center gap-2">
      <Icon size={18} className="text-purple-800 dark:text-purple-400" aria-hidden="true" />
      {tech.name}
    </div>
  );
}
