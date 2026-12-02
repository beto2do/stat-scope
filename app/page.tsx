import Link from "next/link";

const pages = [
  {
    href: "/stat-d3",
    title: "Mexico population trend",
    description: "Explore Mexico's reported population over time.",
    action: "View trend",
  },
  {
    href: "/compare-two-places",
    title: "USA vs. Mexico",
    description: "Compare the latest population by sex for both countries.",
    action: "Compare populations",
  },
  {
    href: "/web-component",
    title: "Data Commons line chart",
    description: "View an embedded US population visualization.",
    action: "Open visualization",
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 items-center justify-center bg-palette-gray px-6 py-16 font-sans text-palette-navy">
      <div className="w-full max-w-5xl">
        <header className="mb-10 text-center">
          <h1 className="text-4xl font-semibold tracking-tight">
            Data Commons Explorer
          </h1>
          <p className="mt-3 text-lg text-palette-navy/75">
            Choose a visualization to explore population data.
          </p>
        </header>

        <section
          aria-label="Available visualizations"
          className="grid gap-5 md:grid-cols-3"
        >
          {pages.map((page) => (
            <Link
              key={page.href}
              href={page.href}
              className="group flex min-h-56 flex-col rounded-xl border border-palette-teal bg-palette-aqua p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-palette-teal"
            >
              <svg
                aria-hidden="true"
                className="h-6 w-6 text-palette-teal"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M3 3v18h18M8 16v-4m4 4V8m4 8v-6m4 6V5"
                />
              </svg>
              <h2 className="mt-4 text-xl font-semibold">{page.title}</h2>
              <p className="mt-2 flex-1 text-sm leading-6 text-palette-navy/80">
                {page.description}
              </p>
              <span className="mt-5 inline-flex w-fit items-center gap-2 rounded-md border border-palette-teal bg-palette-gray px-4 py-2 font-medium text-palette-navy transition-colors group-hover:bg-palette-navy group-hover:text-palette-gray">
                {page.action}
              </span>
            </Link>
          ))}
        </section>
      </div>
    </main>
  );
}
