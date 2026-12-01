export function trustedAppOrigins(env) {
  const urls = [env.BETTER_AUTH_URL];
  for (const host of [env.VERCEL_URL, env.VERCEL_BRANCH_URL, env.VERCEL_PROJECT_PRODUCTION_URL]) {
    if (host) urls.push("https://" + host);
  }
  return [...new Set(urls.flatMap(value => {
    if (!value) return [];
    try {
      const url = new URL(value);
      if (url.hostname.includes("*") || url.username || url.password) return [];
      if (url.protocol === "https:") return [url.origin];
      if (!env.VERCEL_URL && url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) return [url.origin];
    } catch { /* Skip invalid deployment configuration. */ }
    return [];
  }))];
}
