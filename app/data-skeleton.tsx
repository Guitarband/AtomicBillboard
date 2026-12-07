export function DataSkeleton({label,split=false}:{label:string;split?:boolean}) {
  return <div role="status" aria-label={label} className={"data-skeleton"+(split?" skeleton-split":"")}>
    {(split?[0,1]:[0]).map(i=><div key={i} aria-hidden="true"><i/><i/><i/></div>)}
  </div>;
}
