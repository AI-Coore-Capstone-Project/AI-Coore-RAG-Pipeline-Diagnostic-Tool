/**
 * Diagnostic accuracy page.
 *
 * Sets the page title and displays the accuracy dashboard.
 *
 * @module
 */

import type { Metadata } from "next";
import AccuracyPage from "@/features/accuracy/AccuracyPage";

/** Browser title for the diagnostic accuracy page. */
export const metadata: Metadata = { title: "Diagnostic Accuracy | RAG Diagnostic Lab" };

/**
 * Displays the diagnostic accuracy dashboard.
 *
 * @returns The accuracy page component.
 */
export default function Page() {
  return <AccuracyPage />;
}