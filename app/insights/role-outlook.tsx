"use client";
import { BillboardSelect } from "../ui/billboard-select";

import { useEffect, useState, type FormEvent } from "react";

type Observation = { date: string; assisted: number; total: number };
function valid(row: Observation) {
  return row && /^\d{4}-\d{2}-\d{2}$/.test(row.date) &&
    Number.isSafeInteger(row.total) && row.total > 0 &&
    Number.isSafeInteger(row.assisted) && row.assisted >= 0 && row.assisted <= row.total;
}

export function RoleOutlook({ storageKey, total, candidates, protectedCount }: {
  storageKey: string; total: number; candidates: number; protectedCount: number;
}) {
  const [history, setHistory] = useState<Observation[]>([]);
  const [coverage, setCoverage] = useState(50);
  const [years, setYears] = useState(3);
  const [message, setMessage] = useState("");
  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
      if (Array.isArray(stored)) setHistory(stored.filter(valid));
    } catch { setMessage("This browser could not load saved observations."); }
  }, [storageKey]);
  const now = new Date();
  const today = [now.getFullYear(), String(now.getMonth()+1).padStart(2,"0"), String(now.getDate()).padStart(2,"0")].join("-");
  function record(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const row = { date: String(form.get("date")), assisted: Number(form.get("assisted")), total: Number(form.get("total")) };
    if (!valid(row) || row.date > today) { setMessage("Use a past or current date and an assisted count within the recorded total."); return; }
    const next = [...history.filter(item => item.date !== row.date), row].sort((a,b) => a.date.localeCompare(b.date));
    try { localStorage.setItem(storageKey, JSON.stringify(next)); setHistory(next); setMessage("Observation saved on this device."); }
    catch { setMessage("This browser could not save the observation."); }
  }
  const projected = Math.round(candidates * coverage / 100);
  return <section className="role-outlook" aria-labelledby="outlook-title">
    <h2 id="outlook-title">AI integration over time</h2>
    <div className="outlook-columns">
      <section><h3>Observed adoption</h3>
        {history.length ? <table><caption>Your recorded observations</caption><thead><tr><th>Date</th><th>Assisted steps</th><th>Share</th></tr></thead>
          <tbody>{history.map(row => <tr key={row.date}><td>{row.date}</td><td>{row.assisted} / {row.total}</td><td>{Math.round(100*row.assisted/row.total)}%</td></tr>)}</tbody></table>
          : <p>No dated observations yet. The catalogue records suitability. Add a count from your team to track actual use.</p>}
        <details><summary>Record an observation</summary><form onSubmit={record}>
          <label>Observation date<input type="date" name="date" max={today} required/></label>
          <label>Steps reviewed<input type="number" name="total" min="1" defaultValue={total || undefined} required/></label>
          <label>Steps using AI<input type="number" name="assisted" min="0" required/></label>
          <p>Saved in this browser for this role. Entering the same date updates that observation.</p>
          <button>Save observation</button><p role="status">{message}</p>
        </form></details>
      </section>
      <section><h3>Future scenario</h3>
        <label>Planning horizon<BillboardSelect value={years} onValueChange={next => setYears(Number(next))}>{[1,3,5].map(y => <option key={y} value={y}>{y} {y === 1 ? "year" : "years"}</option>)}</BillboardSelect></label>
        <label>Candidate steps using AI by {now.getFullYear()+years}: {coverage}%<input type="range" min="0" max="100" step="5" value={coverage} onChange={e=>setCoverage(Number(e.target.value))}/></label>
        <p aria-live="polite"><strong>{projected} of {total} steps</strong> could use AI under this assumption, based on {candidates} assistance candidates. {protectedCount} steps retain a protected human responsibility.</p>
        <p>Each step counts equally. Estimating job replacement would also require evidence about hours, accountability and staffing decisions.</p>
      </section>
    </div>
  </section>;
}
