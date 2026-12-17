/**
 * API route that forwards GET and POST requests to the backend gateway.
 *
 * @module
 */

import { proxyBackend } from "@/lib/backend";

/**
 * Reads the URL path segments and passes the request to the backend gateway.
 *
 * @param request - Incoming HTTP request.
 * @param context - Route context.
 * @param context.params - Promise containing the URL path segments.
 * @returns A promise resolving to the gateway response.
 */
async function handle(request: Request, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  return proxyBackend(request, path);
}

export { handle as GET, handle as POST };