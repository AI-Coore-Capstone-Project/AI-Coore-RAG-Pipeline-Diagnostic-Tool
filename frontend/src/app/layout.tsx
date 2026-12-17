/**
 * Shared root layout for the application.
 *
 * Loads global styles and wraps all pages in the HTML document.
 *
 * @module
 */

import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

/** Default page title and description for the application. */
export const metadata: Metadata = {
  title: "RAG Diagnostic Lab",
  description: "Inspect RAG executions, telemetry, and diagnostic evidence.",
};

/**
 * Displays the HTML structure shared by all pages.
 *
 * @param props - Layout properties.
 * @param props.children - Page content displayed inside the body.
 * @returns The root HTML document containing the page content.
 */
export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className="h-full antialiased">
    <body className="min-h-full flex flex-col">{children}</body>
  </html>;
}