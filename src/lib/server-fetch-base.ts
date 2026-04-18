import { headers } from "next/headers";

/** Base URL for same-origin server-side fetch (e.g. Route Handlers). */
export async function getInternalApiBase(): Promise<string> {
  const h = await headers();
  const host = h.get("host") ?? "localhost:9002";
  const proto = h.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}
