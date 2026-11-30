import type { Task } from "./data";

// Place each parent halfway between its first and last visible child.
export function branchLayout(root: Task, expanded: Set<string>) {
  const nodes: {task: Task; parentId: string | null; depth: number; x: number; y: number; radius: number}[] = [];
  let row = 0;
  function place(task: Task, parentId: string | null, depth: number): number {
    const children = expanded.has(task.id) ? task.children ?? [] : [];
    const centers = children.map(child => place(child, task.id, depth + 1));
    const y = centers.length ? (centers[0] + centers[centers.length-1]) / 2 : 66 + row++ * 109;
    nodes.push({task, parentId, depth, x: 125 + depth * 270, y, radius: 102});
    return y;
  }
  place(root,null,0);
  return nodes.reverse();
}
