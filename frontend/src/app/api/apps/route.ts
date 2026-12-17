/**
 * API routes for listing and registering applications.
 *
 * Forwards requests through the server-side backend gateway.
 *
 * @module
 */

import { proxyBackend } from "@/lib/backend";

/**
 * Forwards a request to list registered applications.
 *
 * @param request - Incoming GET request.
 * @returns A promise resolving to the gateway response.
 */
export function GET(request: Request) {
  return proxyBackend(request, ["apps"]);
}

/**
 * Forwards a request to register an application.
 *
 * @param request - Incoming POST request containing registration data.
 * @returns A promise resolving to the gateway response.
 */
export function POST(request: Request) {
  return proxyBackend(request, ["apps"]);
}