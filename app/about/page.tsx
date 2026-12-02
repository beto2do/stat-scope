import Link from "next/link";

const cardClassName =
  "rounded-xl border border-palette-teal bg-palette-aqua p-6 shadow-sm";

export default function AboutPage() {
  return (
    <main className="flex flex-1 justify-center bg-palette-gray px-6 py-12 font-sans text-palette-navy">
      <div className="w-full max-w-4xl space-y-8">
        <header>
          <h1 className="text-3xl font-semibold tracking-tight">
            How the charts work
          </h1>
          <p className="mt-3 text-palette-navy/80">
            The app combines Data Commons observations with custom D3.js SVG
            charts and an embedded Data Commons web component.
          </p>
        </header>

        <section className={cardClassName}>
          <h2 className="text-xl font-semibold">
            1. Mexico population over time
          </h2>
          <p className="mt-3 text-palette-navy">
            The page requests the <code>Count_Person</code> variable for
            <code> country/MEX</code> from the Data Commons Observation API via
            the app&apos;s <code>/api</code> route. The route adds the API key
            from the server environment, so the key is not sent to the browser.
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-palette-navy">
            <li>
              The page reads observations from the response&apos;s variable,
              entity, and ordered-facet fields, converts values to numbers, and
              sorts them by date.
            </li>
            <li>
              The D3 line chart uses linear scales to position observations and
              React-rendered SVG for the line, points, date axis, and population
              axis.
            </li>
            <li>
              The page also shows the latest observation and has loading and
              error states.
            </li>
          </ul>
          <Link
            href="/stat-d3"
            className="mt-5 inline-block font-medium text-palette-navy hover:underline hover:decoration-palette-teal"
          >
            Open the Mexico chart
          </Link>
        </section>

        <section className={cardClassName}>
          <h2 className="text-xl font-semibold">
            2. USA and Mexico population comparison
          </h2>
          <p className="mt-3 text-palette-navy">
            This page sends one <code>POST</code> request for the latest
            <code> Count_Person_Female</code> and{" "}
            <code>Count_Person_Male</code> observations for{" "}
            <code>country/USA</code> and <code>country/MEX</code>, through the
            same server-side API route.
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-6 text-palette-navy">
            <li>
              The response parser selects the first available observation from
              each ordered facet and requires both measures for both countries.
            </li>
            <li>
              D3 band scales lay out countries and the Female/Male subgroups;
              a linear y scale starts at zero. React renders the grouped bars,
              legend, population axis, and value/date tooltips.
            </li>
          </ul>
          <Link
            href="/compare-two-places"
            className="mt-5 inline-block font-medium text-palette-navy hover:underline hover:decoration-palette-teal"
          >
            Open the comparison chart
          </Link>
        </section>

        <section className={cardClassName}>
          <h2 className="text-xl font-semibold">
            3. Data Commons web component
          </h2>
          <p className="mt-3 text-palette-navy">
            This page loads <code>datacommons.js</code> with Next.js&apos;s
            Script component and places a{" "}
            <code>&lt;datacommons-line&gt;</code> custom element in the page.
            Its header, place, and variable attributes configure a US
            population-over-time chart.
          </p>
          <p className="mt-3 text-palette-navy">
            Unlike the first two charts, this visualization is rendered and its
            data is managed by the Data Commons web component, rather than by
            the app&apos;s D3 chart components.
          </p>
          <Link
            href="/web-component"
            className="mt-5 inline-block font-medium text-palette-navy hover:underline hover:decoration-palette-teal"
          >
            Open the web component chart
          </Link>
        </section>
      </div>
    </main>
  );
}