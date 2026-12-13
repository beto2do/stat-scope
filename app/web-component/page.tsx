import Script from "next/script";

export default function DataCommonsWebComponentPage() {
  return (
    <>
      <Script
        src="https://datacommons.org/datacommons.js"
        strategy="afterInteractive"
      />
      <main className="flex flex-1 flex-col items-center justify-center bg-palette-gray px-6 py-12">
        <div className="w-full max-w-3xl">
          <datacommons-line
            id="us-population-chart"
            header="US Population Over Time"
            place="country/USA"
            variables="Count_Person"
            colors="var(--palette-teal)"
          ></datacommons-line>
        </div>
      </main>
    </>
  );
}