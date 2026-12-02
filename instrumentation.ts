import type { Instrumentation } from "next";

export const onRequestError: Instrumentation.onRequestError = async (error, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs" || context.routeType !== "render") return;
  try {
    const logger = process.env.NEXT_RUNTIME === "nodejs" ? await import("./lib/error-log") : null;
    if (!logger) return;
    const headers = new Headers();
    for (const [key,value] of Object.entries(request.headers)) {
      if (value) headers.set(key, Array.isArray(value) ? value.join(", ") : value);
    }
    const cause = error instanceof Error ? error : new Error("Unknown server error");
    await logger.saveIncident({id:crypto.randomUUID(), source:"server", route:context.routePath,
      message:cause.name + ": " + cause.message, digest:"digest" in cause ? String(cause.digest) : undefined}, headers);
  } catch { console.error("Unable to persist server incident"); }
};
