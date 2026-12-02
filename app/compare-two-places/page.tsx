"use client";

import { useEffect, useState } from "react";
import BarPlot, {
  type CountryPopulation,
  type PopulationObservation,
} from "@/app/components/barPlot";

type PageState =
  | { status: "loading" }
  | { status: "loaded"; comparisons: CountryPopulation[] }
  | { status: "error"; message: string };

const countries = [
  { dcid: "country/USA", label: "USA" },
  { dcid: "country/MEX", label: "Mexico" },
] as const;

const variables = [
  { dcid: "Count_Person_Female", key: "female" },
  { dcid: "Count_Person_Male", key: "male" },
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getLatestObservation(
  payload: unknown,
  variableDcid: string,
  placeDcid: string,
): PopulationObservation | undefined {
  const byVariableValue = isRecord(payload) ? payload.byVariable : undefined;
  const byVariable = isRecord(byVariableValue) ? byVariableValue : undefined;
  const variable = isRecord(byVariable?.[variableDcid])
    ? byVariable[variableDcid]
    : undefined;
  const byEntity = isRecord(variable?.byEntity) ? variable.byEntity : undefined;
  const place = isRecord(byEntity?.[placeDcid])
    ? byEntity[placeDcid]
    : undefined;
  const orderedFacets = place?.orderedFacets;

  if (!Array.isArray(orderedFacets)) {
    return undefined;
  }

  for (const facet of orderedFacets) {
    const observations = isRecord(facet) ? facet.observations : undefined;
    if (!Array.isArray(observations)) {
      continue;
    }

    for (const item of observations) {
      if (!isRecord(item)) {
        continue;
      }

      const { date, value } = item;
      if (
        typeof date !== "string" ||
        (typeof value !== "number" && typeof value !== "string") ||
        (typeof value === "string" && value.trim() === "")
      ) {
        continue;
      }

      const numericValue = typeof value === "number" ? value : Number(value);
      if (Number.isFinite(numericValue)) {
        return { date, value: numericValue };
      }
    }
  }

  return undefined;
}

function getComparisons(payload: unknown): CountryPopulation[] {
  const comparisons: CountryPopulation[] = [];

  for (const country of countries) {
    const observations = Object.fromEntries(
      variables.map((variable) => [
        variable.key,
        getLatestObservation(payload, variable.dcid, country.dcid),
      ]),
    );
    const female = observations.female;
    const male = observations.male;

    if (!female || !male) {
      return [];
    }

    comparisons.push({ place: country.label, female, male });
  }

  return comparisons;
}

export default function CompareTwoPlaces() {
  const [pageState, setPageState] = useState<PageState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function loadPopulation() {
      try {
        const response = await fetch("/api?endpoint=observation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            date: "LATEST",
            variable: {
              dcids: variables.map((variable) => variable.dcid),
            },
            entity: {
              dcids: countries.map((country) => country.dcid),
            },
            select: ["entity", "variable", "date", "value", "facet"],
          }),
        });

        if (!response.ok) {
          throw new Error(`Data Commons request failed (HTTP ${response.status}).`);
        }

        const payload: unknown = await response.json();
        const comparisons = getComparisons(payload);

        if (active) {
          setPageState({ status: "loaded", comparisons });
        }
      } catch (error) {
        if (active) {
          setPageState({
            status: "error",
            message:
              error instanceof Error
                ? error.message
                : "An unexpected error occurred while loading population data.",
          });
        }
      }
    }

    void loadPopulation();

    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-palette-gray px-6 py-12 font-sans text-palette-navy">
      <header className="text-center">
        <h1 className="text-3xl font-semibold">USA and Mexico Population</h1>
        <p className="mt-2 text-sm text-palette-navy/75">
          Latest reported population by sex · Data Commons
        </p>
      </header>

      {pageState.status === "loading" && (
        <p role="status">Loading population data…</p>
      )}

      {pageState.status === "error" && (
        <p role="alert" className="text-red-700">
          {pageState.message}
        </p>
      )}

      {pageState.status === "loaded" && pageState.comparisons.length === 0 && (
        <p>No complete latest population data was returned for both countries.</p>
      )}

      {pageState.status === "loaded" && pageState.comparisons.length > 0 && (
        <div className="w-full overflow-x-auto">
          <BarPlot
            ariaLabel="Grouped bar chart comparing latest female and male population estimates in the USA and Mexico"
            data={pageState.comparisons}
          />
        </div>
      )}
    </main>
  );
}