export default function Section({ id, title, children }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24 px-4 sm:px-6 py-16 md:py-24">
      <div className="max-w-[1200px] mx-auto">
        <h2 id={`${id}-title`} className="mb-8 text-[clamp(1.5rem,1.2rem+1.5vw,2.25rem)] font-bold tracking-tight">
          {title}
        </h2>
        {children}
      </div>
    </section>
  );
}
