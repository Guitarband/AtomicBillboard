import { DataSkeleton } from "./data-skeleton";
export default function Loading() {
  return <main className="loading-shell"><DataSkeleton label="Loading page content" split/></main>;
}
