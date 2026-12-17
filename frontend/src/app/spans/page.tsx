/**
 * Span inspector page.
 *
 * Reads the execution ID from the URL and opens the span inspector.
 *
 * @module
 */

import SpanInspector from "@/features/traces/SpanInspector";

/**
 * Displays the span inspector for the selected execution.
 *
 * @param props - Page properties.
 * @param props.searchParams - URL parameters containing an optional execution ID.
 * @returns A promise resolving to the span inspector page.
 */
export default async function SpansPage({ searchParams }: {
  searchParams: Promise<{ execution_id?: string | string[] }>;
}) {
  const { execution_id } = await searchParams;
  const initialId = typeof execution_id === "string" ? execution_id : "";
  return <SpanInspector key={initialId} initialExecutionId={initialId} />;
}