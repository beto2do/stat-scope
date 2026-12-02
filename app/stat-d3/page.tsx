"use client";

import { useEffect, useState } from "react";
import LinePlot from "@/app/components/linePlot";

type PopulationObservation = {
  date: string;
  value: number;
};

type PageState =
  | { status: "loading" }
  | { status: "loaded"; observations: PopulationObservation[] }
  | { status: "error"; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getPopulationObservations(payload: unknown): PopulationObservation[] {
  const byVariableValue = isRecord(payload) ? payload.byVariable : undefined;
  const byVariable = isRecord(byVariableValue) ? byVariableValue : undefined;
  const variable = isRecord(byVariable?.Count_Person)
    ? byVariable.Count_Person
    : undefined;
  const byEntity = isRecord(variable?.byEntity) ? variable.byEntity : undefined;
  const mexico = isRecord(byEntity?.["country/MEX"])
    ? byEntity["country/MEX"]
    : undefined;
  const orderedFacets = mexico?.orderedFacets;

  if (!Array.isArray(orderedFacets)) {
    return [];
  }

  for (const facet of orderedFacets) {
    const rawObservations = isRecord(facet) ? facet.observations : undefined;
    if (!Array.isArray(rawObservations)) {
      continue;
    }

    const observations = rawObservations.flatMap((item): PopulationObservation[] => {
      const observation = isRecord(item) ? item : undefined;
      const date = observation?.date;
      const value = observation?.value;

      if (
        typeof date !== "string" ||
        (typeof value !== "number" && typeof value !== "string") ||
        (typeof value === "string" && value.trim() === "")
      ) {
        return [];
      }

      const numericValue = typeof value === "number" ? value : Number(value);
      return Number.isFinite(numericValue) ? [{ date, value: numericValue }] : [];
    });

    if (observations.length > 0) {
      return observations.sort((first, second) =>
        first.date.localeCompare(second.date),
      );
    }
  }

  return [];
}

const populationFormatter = new Intl.NumberFormat("en-US");

export default function StatD3() {
  const [pageState, setPageState] = useState<PageState>({ status: "loading" });

  useEffect(() => {
    let active = true;

    async function loadPopulation() {
      try {
        const response = await fetch("/api?endpoint=observation", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            variable: { dcids: ["Count_Person"] },
            entity: { dcids: ["country/MEX"] },
            select: ["entity", "variable", "date", "value", "facet"],
          }),
        });

        if (!response.ok) {
          throw new Error(`Data Commons request failed (HTTP ${response.status}).`);
        }

        const payload: unknown = await response.json();
        const observations = getPopulationObservations(payload);

        if (active) {
          setPageState({ status: "loaded", observations });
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

  const latestObservation =
    pageState.status === "loaded"
      ? pageState.observations[pageState.observations.length - 1]
      : undefined;

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 bg-palette-gray px-6 py-12 font-sans text-palette-navy">
      <header className="text-center">
        <h1 className="text-3xl font-semibold">Population of Mexico</h1>
        <p className="mt-2 text-sm text-palette-navy/75">
          Data Commons · Count_Person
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

      {pageState.status === "loaded" && !latestObservation && (
        <p>No population observations were returned for Mexico.</p>
      )}

      {pageState.status === "loaded" && latestObservation && (
        <section className="flex w-full max-w-3xl flex-col items-center gap-4">
          <div className="text-center">
            <p className="text-sm text-palette-navy/75">
              Latest reported population
            </p>
            <p className="text-4xl font-semibold tabular-nums">
              {populationFormatter.format(latestObservation.value)}
            </p>
            <p className="mt-1 text-sm text-palette-navy/75">
              {latestObservation.date}
            </p>
          </div>

          <div
            className="w-full overflow-x-auto"
          >
            <LinePlot
              ariaLabel="Mexico population over time"
              data={pageState.observations}
            />
          </div>
          <p className="text-sm text-palette-navy/75">
            Population trend from {pageState.observations[0].date} to{" "}
            {latestObservation.date}
          </p>
        </section>
      )}
    </main>
  );
}
