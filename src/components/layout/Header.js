"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { FiMenu, FiX } from "react-icons/fi";
import LangSwitch from "./LangSwitch";
import ThemeToggle from "./ThemeToggle";
import { iconButton } from "@/components/ui/styles";

const links = ["about", "projects", "skills", "experience", "contact"];

export default function Header() {
  const t = useTranslations("header");
  const nav = useTranslations("nav");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const items = links.map((key) => (
    <li key={key}>
      <a
        href={`#${key}`}
        onClick={() => setOpen(false)}
        className="flex min-h-11 min-w-11 items-center px-3 text-muted hover:text-accent transition"
      >
        {nav(key)}
      </a>
    </li>
  ));

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-16 focus:rounded-lg focus:bg-surface focus:p-3">
        {t("skip")}
      </a>
      <nav aria-label={nav("label")} className="mx-auto max-w-5xl rounded-3xl border border-border bg-bg/85 backdrop-blur-md">
        <div className="flex items-center justify-between gap-2 px-3 py-1.5">
          <a href="#top" aria-label={t("home")} className="flex min-h-11 items-center gap-2">
            <Image src="/images/logo-cobradev.svg" alt="" width={32} height={32} unoptimized />
            <span className="font-bold tracking-wider">
              COBRA<span className="text-muted">DEV</span>
            </span>
          </a>

          <ul className="hidden lg:flex text-sm">{items}</ul>

          <div className="flex items-center gap-1">
            <LangSwitch label={t("switchLanguage")} />
            <ThemeToggle label={t("theme")} />
            <button
              type="button"
              className={`${iconButton} lg:hidden`}
              aria-label={open ? t("closeMenu") : t("menu")}
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen(!open)}
            >
              {open ? <FiX className="size-6" aria-hidden="true" /> : <FiMenu className="size-6" aria-hidden="true" />}
            </button>
          </div>
        </div>

        <ul id="mobile-menu" className={`${open ? "flex" : "hidden"} lg:hidden flex-col border-t border-border p-2`}>
          {items}
        </ul>
      </nav>
    </header>
  );
}
