import { createHash } from "node:crypto";

// Public bookmarks identify catalogue records without exposing worksheet keys.
export function bookmark(value: string) {
  return "ref-" + createHash("sha256").update(value).digest("hex").slice(0,24);
}
export function canonicalRef(value: string) {
  return /^ref-[a-f0-9]{24}$/.test(value) ? value : bookmark(value);
}
