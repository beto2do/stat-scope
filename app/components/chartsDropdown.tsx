"use client";

import Link from "next/link";
import { useRef } from "react";

export default function ChartsDropdown() {
  const detailsRef = useRef<HTMLDetailsElement>(null);

  function closeDropdown() {
    if (detailsRef.current) {
      detailsRef.current.open = false;
    }
  }

  return (
    <details ref={detailsRef} className="group relative">
      <summary className="flex cursor-pointer list-none items-center gap-1 hover:text-palette-aqua focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-palette-aqua">
        Charts
        <svg
          aria-hidden="true"
          className="h-3 w-3 transition-transform group-open:rotate-180"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth="2"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="m6 9 6 6 6-6"
          />
        </svg>
      </summary>
      <div className="absolute left-0 z-10 mt-2 flex min-w-48 flex-col rounded-lg border border-palette-teal bg-palette-navy p-2 shadow-lg">
        <Link
          href="/stat-d3"
          onClick={closeDropdown}
          className="rounded px-3 py-2 hover:bg-palette-teal hover:text-palette-gray"
        >
          Mexico trend
        </Link>
        <Link
          href="/compare-two-places"
          onClick={closeDropdown}
          className="rounded px-3 py-2 hover:bg-palette-teal hover:text-palette-gray"
        >
          USA vs. Mexico
        </Link>
        <Link
          href="/web-component"
          onClick={closeDropdown}
          className="rounded px-3 py-2 hover:bg-palette-teal hover:text-palette-gray"
        >
          Web component
        </Link>
      </div>
    </details>
  );
}
