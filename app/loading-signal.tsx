export function LoadingSignal({ label }: { label: string }) {
  return <span className="loading-signal" role="status"><i aria-hidden="true"/>{label}</span>;
}
