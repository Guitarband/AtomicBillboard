import type { CatalogueAtomic, CatalogueRole } from "../../lib/catalogue/master.mjs";

export type Task = {
  id: string;
  sourceId: string;
  title: string;
  level: "High-level task" | "Subtask" | "Atomic task";
  children?: Task[];
  atomic?: Omit<CatalogueAtomic,"atomicId">;
};

// Each source ID is local to its parent. Encoding the whole path also preserves
// IDs containing punctuation and distinguishes task, subtask and atomic nodes.
export function roleTaskTree(role: CatalogueRole, reference: (value: string) => string = value => value): Task[] {
  return role.tasks.map(task => {
    const taskPath = [role.rolePackageId, task.taskId];
    return {
      id: reference(JSON.stringify(taskPath)), sourceId: reference(task.taskId), title: task.title, level: "High-level task",
      children: task.subtasks.map(subtask => {
        const subtaskPath = [...taskPath, subtask.subtaskId];
        return {
          id: reference(JSON.stringify(subtaskPath)), sourceId: reference(subtask.subtaskId), title: subtask.title, level: "Subtask",
          children: subtask.atomicTasks.map(atomic => ({
            id: reference(JSON.stringify([...subtaskPath, atomic.atomicId])), sourceId: reference(atomic.atomicId),
            title: atomic.title, level: "Atomic task", atomic: { title: atomic.title, workResult: atomic.workResult, evidence: atomic.evidence, humanInvolvement: atomic.humanInvolvement,
              controlQuality: atomic.controlQuality, riskIfFailed: atomic.riskIfFailed, automationPropensity: atomic.automationPropensity, sfiaLevel: atomic.sfiaLevel,
              actionType: atomic.actionType, recordBasis: atomic.recordBasis, validationStatus: atomic.validationStatus },
          })),
        };
      }),
    };
  });
}
