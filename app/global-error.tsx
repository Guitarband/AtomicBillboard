"use client";
import ErrorPage from "./error";

export default function GlobalError(props: { error: Error & {digest?: string} }) {
  return <html lang="en"><body><ErrorPage {...props}/></body></html>;
}
