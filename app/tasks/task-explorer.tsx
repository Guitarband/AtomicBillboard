"use client";
import { BillboardSelect } from "../ui/billboard-select";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import type { Task } from "./data";
import { findTaskPath } from "./graph-layout";
import { SaveButton } from "../shortlist/controls";
import { selectionHref } from "../../lib/catalogue/selection";
import { branchLayout } from "./branch-layout";
import "./map.css";

const levelNames = { "High-level task": "Task", Subtask: "Subtask", "Atomic task": "Atomic step" };

function ViewIcon({ outline }: { outline?: boolean }) {
  return <svg width="17" height="17" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
    {outline ? <>
      <path d="M6 4h11M8 10h9M8 16h9M3 7v9h2M3 10h2" />
      <rect x="1.5" y="2.5" width="3" height="3" rx=".7" />
    </> : <>
      <path d="m5 9 8-5M5 11l8 5" />
      <rect x="1.5" y="7" width="6" height="6" rx="1.4" fill="currentColor" />
      <circle cx="15.5" cy="3.5" r="2.3" /><circle cx="15.5" cy="16.5" r="2.3" />
    </>}
  </svg>;
}

const compactScreen = "(max-width: 760px)";
function subscribeToWidth(onChange: () => void) {
  const media = window.matchMedia(compactScreen);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

type ExplorerProps = { tasks: Task[]; roleHref: string; initialNode?: string };
export function TaskExplorer({ tasks, roleHref, initialNode }: ExplorerProps) {
  if (!tasks.length) return <p className="catalogue-message">{initialNode ? "This selection is no longer available. " : ""}This role has no tasks yet.</p>;
  const subtasks = tasks.flatMap(task => task.children ?? []);
  const steps = subtasks.flatMap(subtask => subtask.children ?? []);
  const withControls = steps.filter(step => step.atomic?.controlQuality?.trim()).length;
  return <>
    <header className="index-heading">
      <h2>Task index</h2>
      <dl className="task-measures">{Object.entries({
        Tasks: tasks.length, Subtasks: subtasks.length, "Atomic steps": steps.length, "Steps with controls": withControls,
      }).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value.toLocaleString("en-US")}</dd></div>)}</dl>
    </header>
    <TaskWorkspace tasks={tasks} roleHref={roleHref} initialNode={initialNode} />
  </>;
}

function TaskWorkspace({ tasks, roleHref, initialNode }: ExplorerProps) {
  const [expanded, setExpanded] = useState(() => new Set<string>());
  const [selectedId, setSelectedId] = useState<string | null>(tasks[0].id);
  const compact = useSyncExternalStore(subscribeToWidth, () => window.matchMedia(compactScreen).matches, () => false);
  const [mode, setMode] = useState<"map" | "list">("map");
  const [zoom, setZoom] = useState(1);
  const [mobileDetail, setMobileDetail] = useState(false);
  const [positions, setPositions] = useState<Record<string, { x: number; y: number }>>({});
  const svg = useRef<SVGSVGElement>(null);
  const details = useRef<HTMLElement>(null);
  const panel = useRef<HTMLElement>(null);
  const focusDetails = useRef(false);
  const exits = useRef<Animation[]>([]);
  function cancelExit() {
    exits.current.forEach(animation => animation.cancel());
    exits.current = [];
  }
  useEffect(() => cancelExit, []);
  const drag = useRef<{ id: string; x: number; y: number; offsetX: number; offsetY: number; moved: boolean } | null>(null);
  const skipClick = useRef(false);
  const path = useMemo(() => selectedId === null ? [] : findTaskPath(tasks, selectedId), [tasks, selectedId]);
  const root = path[0] ?? tasks[0];
  const graph = useMemo(() => mode === "map" ? branchLayout(root, expanded) : [], [root, expanded, mode]);
  const frame = useMemo(() => {
    if (!graph.length) return { x: 480, y: 325, width: 960, height: 650 };
    const left = Math.min(...graph.map(node => node.x - node.radius));
    const right = Math.max(...graph.map(node => node.x + node.radius));
    const top = Math.min(...graph.map(node => node.y - 43));
    const bottom = Math.max(...graph.map(node => node.y + 43));
    return { x: (left + right) / 2, y: (top + bottom) / 2, width: right - left + 54, height: Math.max(240, bottom - top + 54) };
  }, [graph]);
  const width = frame.width, height = frame.height;

  const selected = path.at(-1);
  const parent = path[path.length - 2];
  useEffect(() => {
    details.current?.scrollTo({ top: 0 });
    if (focusDetails.current) {
      details.current?.focus();
      focusDetails.current = false;
    }
  }, [selectedId, mobileDetail]);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    let pendingFocus = 0;
    function restore() {
      cancelExit();
      cancelAnimationFrame(pendingFocus);
      const node = new URLSearchParams(window.location.search).get("node");
      const trail = node ? findTaskPath(tasks, node) : [];
      setMissing(!!node && !trail.length);
      setSelectedId(trail.at(-1)?.id ?? tasks[0].id);
      setExpanded(new Set(trail.length ? trail.map(item => item.id) : [tasks[0].id]));
      setMobileDetail(!!trail.length && window.matchMedia(compactScreen).matches);
      if (trail.length) pendingFocus = requestAnimationFrame(() => details.current?.querySelector("h2")?.focus());
    }
    restore();
    window.addEventListener("popstate", restore);
    return () => { cancelAnimationFrame(pendingFocus); window.removeEventListener("popstate", restore); };
  }, [tasks, initialNode]);
  function select(node: string | null) {
    cancelExit();
    const href = node ? selectionHref(roleHref, node) : roleHref;
    if (location.pathname + location.search !== href) history.pushState(null, "", href);
    setMissing(false);
    setSelectedId(node ?? tasks[0].id);
  }
  const coords = new Map(graph.map(node => [node.task.id, positions[node.task.id] ?? node]));

  function showDetails(task: Task) {
    focusDetails.current = compact || !!details.current?.contains(document.activeElement);
    select(task.id);
    if (compact) setMobileDetail(true);
  }

  function returnToTasks() {
    setMobileDetail(false);
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement | SVGElement>(
      '[aria-controls="task-details"][aria-pressed="true"]'
    )?.focus());
  }

  function toggle(task: Task) {
    if (!task.children?.length) {
      showDetails(task);
      return;
    }
    select(task.id);
    if (mode === "map" && expanded.has(task.id) && svg.current && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const depths = new Map<string, number>();
      function visit(parent: Task, depth: number) {
        for (const child of parent.children ?? []) {
          depths.set(child.id,depth);
          if (expanded.has(child.id)) visit(child,depth+1);
        }
      }
      visit(task,1);
      const deepest = Math.max(0,...depths.values());
      const animations: Animation[] = [];
      for (const element of svg.current.querySelectorAll<SVGElement>("[data-exit-node]")) {
        const depth = depths.get(element.dataset.exitNode!);
        if (depth === undefined) continue;
        animations.push(element.animate([{opacity:1},{opacity:0}], {
          duration:120, delay:(deepest-depth)*130, easing:"ease-in", fill:"forwards"
        }));
      }
      if (animations.length) {
        exits.current = animations;
        void Promise.all(animations.map(animation => animation.finished)).then(() => {
          if (exits.current !== animations) return;
          exits.current = [];
          setExpanded(previous => {const next=new Set(previous);next.delete(task.id);return next;});
          setPositions({});
        }).catch(() => { /* Another interaction cancelled the exit. */ });
        return;
      }
    }
    setExpanded(previous => {
      const next = new Set(previous);
      if (next.has(task.id)) next.delete(task.id);
      else next.add(task.id);
      return next;
    });
    setPositions({});
  }

  function chooseFromOutline(task: Task) {
    if (!task.children?.length) {
      showDetails(task);
      return;
    }
    select(task.id);
    setExpanded(previous => previous.has(task.id) ? previous : new Set([...previous, task.id]));
  }

  function openChild(parent: Task, child: Task) {
    setExpanded(previous => new Set([...previous, parent.id]));
    showDetails(child);
  }

  function reset() {
    setExpanded(new Set([tasks[0].id]));
    select(null);
    setPositions({});
    setZoom(1);
    setMobileDetail(false);
  }

  function canvasPoint(event: PointerEvent<SVGGElement>) {
    const matrix = svg.current?.getScreenCTM();
    if (!svg.current || !matrix) return;
    const p = svg.current.createSVGPoint();
    p.x = event.clientX;
    p.y = event.clientY;
    return p.matrixTransform(matrix.inverse());
  }

  function moveNode(event: PointerEvent<SVGGElement>, id: string, radius: number) {
    const current = drag.current;
    if (!current || current.id !== id) return;
    if (Math.hypot(event.clientX - current.x, event.clientY - current.y) > 4) current.moved = true;
    if (!current.moved) return;
    const point = canvasPoint(event);
    if (!point) return;
    setPositions(previous => ({ ...previous, [id]: {
      x: Math.max(frame.x - width / 2 + radius, Math.min(frame.x + width / 2 - radius, point.x + current.offsetX)),
      y: Math.max(frame.y - height / 2 + 42, Math.min(frame.y + height / 2 - 42, point.y + current.offsetY)),
    } }));
  }

  return <>{missing && <p role="status">This selection is no longer available. Showing the role task index.</p>}<div className="work-map" data-view={mode} data-mobile-detail={mobileDetail}>
    <section ref={panel} className="map-panel" aria-label="Role tasks">
      <div className="map-toolbar">
        <div className="view-switch" role="group" aria-label="Task view">
          <button type="button" aria-pressed={mode === "map"} onClick={() => setMode("map")}><ViewIcon />Map</button>
          <button type="button" aria-pressed={mode === "list"} onClick={() => {cancelExit();setMode("list");}}><ViewIcon outline />Outline</button>
        </div>
        <div className="map-actions">
          {mode === "map" && <>
            <button type="button" aria-label="Zoom out" disabled={zoom <= 0.8} onClick={() => setZoom(value => Math.max(0.8, +(value - 0.2).toFixed(1)))}>−</button>
            <span aria-label={`Zoom ${Math.round(zoom * 100)} percent`}>{Math.round(zoom * 100)}%</span>
            <button type="button" aria-label="Zoom in" disabled={zoom >= 1.6} onClick={() => setZoom(value => Math.min(1.6, +(value + 0.2).toFixed(1)))}>+</button>
          </>}
          <button className="reset-view" type="button" onClick={reset} aria-label="Reset view">Reset</button>
        </div>
      </div>
      {mode === "list" ? <div className="accessible-list">
        <TaskList items={tasks} expanded={expanded} selectedId={selectedId} onSelect={chooseFromOutline} onToggle={toggle} />
      </div> : <>
        <label className="branch-picker">Task branch<BillboardSelect value={root.id} onValueChange={next => {
          const task = tasks.find(item=>item.id === next)!;
          select(task.id); setExpanded(new Set([task.id])); setPositions({});setZoom(1);
        }}>{tasks.map((task,index)=><option key={task.id} value={task.id}>{index+1}. {task.title}</option>)}</BillboardSelect></label>
        <div className="map-canvas" key={root.id}>
          <svg ref={svg} style={{width:width*zoom,height:height*zoom}} viewBox={`${frame.x - width / 2} ${frame.y - height / 2} ${width} ${height}`} role="group" aria-label="Interactive task map">
            <g aria-hidden="true">{graph.map(node => {
              const parent = node.parentId && coords.get(node.parentId);
              const child = coords.get(node.task.id)!;
              return parent && <path key={node.task.id} data-exit-node={node.task.id} pathLength="1" fill="none" d={`M${parent.x+101} ${parent.y} C${(parent.x+child.x)/2} ${parent.y} ${(parent.x+child.x)/2} ${child.y} ${child.x-101} ${child.y}`}
                className={`task-connection${path.some(step => step.id === node.task.id) ? " on-path" : ""}`} />;
            })}</g>
            {graph.map(({ task, depth, radius }) => {
              const position = coords.get(task.id)!;
              const count = task.children?.length ?? 0;
              const active = task.id === selectedId;

              return <g key={task.id} data-exit-node={task.id} className={`task-node task-depth-${depth}${active ? " is-selected" : ""}`} transform={`translate(${position.x} ${position.y})`}
                role="button" tabIndex={0} aria-label={`${task.title}, ${levelNames[task.level]}`} aria-controls="task-details"
                aria-expanded={count ? expanded.has(task.id) : undefined} aria-pressed={active}
                onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); toggle(task); } }}
                onClick={() => { if (!skipClick.current) toggle(task); skipClick.current = false; }}
                onPointerDown={event => {
                  if (event.button !== 0) return;
                  const point = canvasPoint(event);
                  if (!point) return;
                  skipClick.current = false;
                  event.currentTarget.setPointerCapture(event.pointerId);
                  drag.current = {
                    id: task.id, x: event.clientX, y: event.clientY, moved: false,
                    offsetX: position.x - point.x, offsetY: position.y - point.y,
                  };
                }}
                onPointerMove={event => moveNode(event, task.id, radius)}
                onPointerUp={event => {
                  skipClick.current = drag.current?.moved ?? false;
                  drag.current = null;
                  if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
                }}
                onPointerCancel={() => { drag.current = null; }}>
                <title>{task.title}</title>
                <g className="node-face">
                  <rect className="node-ring" x="-105" y="-45" width="210" height="90" rx="8"/>
                  <rect className="node-shape" x="-101" y="-41" width="202" height="82" rx="5"/>
                  <foreignObject x="-92" y="-36" width="185" height="72"><div className="branch-label">
                    <small>{levelNames[task.level]}{count ? " · "+count+(expanded.has(task.id)?" −":" +") : ""}</small>
                    <strong>{task.title}</strong></div></foreignObject>
                </g>
              </g>;
            })}
          </svg>
        </div>
        <div className="map-footer"><div className="map-key">
          <span><i className="key-root" />Task</span>
          {graph.some(node => node.depth === 1) && <span><i className="key-sub" />Subtask</span>}
          {graph.some(node => node.depth === 2) && <span><i className="key-atomic" />Atomic step</span>}
        </div><p>Drag to arrange</p></div>
      </>}
      {selected && <button type="button" className="detail-jump" onClick={() => showDetails(selected)}>View selected details</button>}
    </section>
    <aside ref={details} id="task-details" className="task-details" tabIndex={-1} aria-label="Selected task details">
      {selected ? <>
      <button type="button" className="detail-back" onClick={returnToTasks}><span aria-hidden="true">‹ </span>Back to {mode === "list" ? "outline" : "map"}</button>
      <div className="detail-level"><span>{levelNames[selected.level]}</span></div>
      <h2 tabIndex={-1} aria-live="polite">{selected.title}</h2>
      {selected.atomic && <StepTools key={selected.id} href={selectionHref(roleHref, selected.id)}/>}
      <div className="detail-content" key={selected.id}>
      {parent && <button className="parent-task" type="button" onClick={() => showDetails(parent)} aria-label={`Back to ${parent.title}`}>
        <span aria-hidden="true">↰</span> {parent.title}
      </button>}
      {selected.children && <BranchEvidence task={selected}/>}
      {selected.children && <div className="detail-section">
        <h3>{selected.level === "High-level task" ? "Subtasks" : "Atomic steps"} <span>{selected.children.length}</span></h3>
        {selected.children.length ? <ol className="work-sequence" aria-label={selected.level === "Subtask" ? "Atomic steps" : "Subtasks"}>{selected.children.map((child, index) =>
          <li key={child.id}><button type="button" onClick={() => openChild(selected, child)}>
            <span className="work-position" aria-hidden="true">{index + 1}</span><strong>{child.title}</strong>
            {child.children && <small>{child.children.length} atomic {child.children.length === 1 ? "step" : "steps"}</small>}
          </button></li>
        )}</ol> : <p>No steps recorded.</p>}
      </div>}
      {selected && <Link className="related-work-link" href={"/insights/reuse?"+new URLSearchParams({
        same: selected.title, level: selected.level, exclude: new URLSearchParams(roleHref.split("?")[1]).get("role") || "",
        ...(new URLSearchParams(roleHref.split("?")[1]).has("sample") ? {sample:"1"} : {}),
      })}>Find other roles doing this work →</Link>}
      {selected.atomic && <AtomicDetails task={selected.atomic} />}
      </div>
      </> : <div className="task-prompt">
        <h2>Choose a task</h2>
        <p>Select a task in the {mode === "list" ? "outline" : "map"} to see how the work breaks down.</p>
      </div>}
    </aside>
  </div></>;
}

function StepTools({ href }: { href: string }) {
  const [status, setStatus] = useState<"idle" | "copied" | "manual">("idle");
  return <div className="step-tools"><button className="link" onClick={async () => {
    try { await navigator.clipboard.writeText(new URL(href, location.origin).href); setStatus("copied"); }
    catch { setStatus("manual"); }
  }}>Copy step link</button><SaveButton href={href} kind="step"/>
    {status === "copied" && <span role="status">Link copied</span>}
    {status === "manual" && <input aria-label="Step link to copy" readOnly value={new URL(href, location.origin).href} onFocus={e=>e.target.select()}/>}
  </div>;
}

function BranchEvidence({ task }: {task: Task}) {
  const leaves = (task.children ?? []).flatMap(child=>child.atomic ? [child] : child.children ?? []);
  const results = [...new Set(leaves.map(leaf=>leaf.atomic?.workResult).filter(Boolean))];
  const controls = leaves.filter(leaf=>leaf.atomic?.controlQuality?.trim()).length;
  const evidence = leaves.filter(leaf=>leaf.atomic?.evidence?.trim()).length;
  if (!leaves.length) return null;
  return <div className="branch-evidence"><h3>Step coverage</h3><p>{leaves.length} atomic steps · {evidence} with evidence · {controls} with quality checks</p>
    {results.length>0 && <details><summary>Recorded work results ({results.length})</summary><ul>{results.map(text=><li key={text}>{text}</li>)}</ul></details>}</div>;
}

function AtomicDetails({ task }: { task: NonNullable<Task["atomic"]> }) {
  const overview = [["Work result", task.workResult], ["Human involvement", task.humanInvolvement], ["Automation potential (estimate)", task.automationPropensity]];
  const groups = [
    { label: "Evidence and controls", fields: [["Evidence", task.evidence], ["Quality checks", task.controlQuality], ["Risk if the step fails", task.riskIfFailed]] },
    { label: "Classification and source", fields: [["SFIA level (indicative)", task.sfiaLevel], ["Action type", task.actionType], ["Record basis", task.recordBasis], ["Validation status", task.validationStatus]] },
  ];
  function facts(fields: (string | null)[][]) {
    const recorded = fields.filter(([, value]) => value);
    return recorded.length ? <dl className="atomic-fields">{recorded.map(([label, value]) =>
      <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl> : null;
  }
  const summary = facts(overview);
  const sections = groups.filter(group => group.fields.some(([, value]) => value));
  if (!summary && !sections.length) return <p>No further details have been recorded for this step.</p>;
  return <>{summary}{sections.map(group => <details key={group.label} className="record-section">
    <summary>{group.label}</summary>{facts(group.fields)}
  </details>)}</>;
}

type ListProps = {
  items: Task[]; expanded: Set<string>; selectedId: string | null;
  onSelect: (task: Task) => void; onToggle: (task: Task) => void;
};

function TaskList({ items, expanded, selectedId, onSelect, onToggle }: ListProps) {
  return <ul>{items.map(task => <li key={task.id}>
    <div className="list-row">
      {!!task.children?.length && <button type="button" className="list-toggle" aria-label={`${expanded.has(task.id) ? "Collapse" : "Expand"} ${task.title}`}
        aria-expanded={expanded.has(task.id)} onClick={() => onToggle(task)}>{expanded.has(task.id) ? "−" : "+"}</button>}
      <button type="button" className="list-title" aria-controls="task-details" aria-pressed={selectedId === task.id} onClick={() => onSelect(task)}>{task.title}</button>
    </div>
    {task.children && expanded.has(task.id) && <TaskList items={task.children} expanded={expanded} selectedId={selectedId} onSelect={onSelect} onToggle={onToggle} />}
  </li>)}</ul>;
}
