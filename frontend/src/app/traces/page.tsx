/**
 * Provides the trace explorer route and reads initial filters
 * from URL query parameters.
 *
 * @module
 */

import TraceExplorer from "@/features/traces/TraceExplorer";

/**
 * Loads URL parameters and passes string-valued filters to the explorer.
 * Ignores parameters containing arrays or undefined values.
 *
 * @param props - Route properties.
 * @param props.searchParams - Promise containing URL query parameters.
 * @returns A promise resolving to the trace explorer component.
 */
export default async function TracesPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = Object.fromEntries(
    Object.entries(params).filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  );
  return <TraceExplorer key={JSON.stringify(filters)} initialFilters={filters} />;
}