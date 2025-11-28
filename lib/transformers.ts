import { Assignee, Task, TaskStatusHistory } from "@prisma/client";
import { TaskDetailDTO, TaskSummaryDTO, StatusHistoryEntryDTO } from "./types";
import { toDateString } from "./date";
import { ensureStatusCode, statusToLabel } from "./statusRules";

type TaskWithAssignee = Task & { assignee: Assignee };
type TaskWithRelations = TaskWithAssignee & { statusHistory: TaskStatusHistory[] };

export function toTaskSummary(task: TaskWithAssignee): TaskSummaryDTO {
  const statusCode = ensureStatusCode(task.status);
  return {
    id: task.id,
    title: task.title,
    dueDate: toDateString(task.dueDate),
    status: statusToLabel(statusCode),
    assignee: {
      id: task.assignee.id,
      displayName: task.assignee.displayName
    },
    updatedAt: task.updatedAt.toISOString()
  };
}

export function toStatusHistoryEntry(history: TaskStatusHistory): StatusHistoryEntryDTO {
  const statusCode = ensureStatusCode(history.status);
  return {
    id: history.id,
    status: statusToLabel(statusCode),
    changedAt: history.changedAt.toISOString(),
    changedBy: history.changedBy,
    note: history.note
  };
}

export function toTaskDetail(task: TaskWithRelations): TaskDetailDTO {
  const statusCode = ensureStatusCode(task.status);
  return {
    id: task.id,
    title: task.title,
    detail: task.detail,
    dueDate: toDateString(task.dueDate),
    status: statusToLabel(statusCode),
    assignee: {
      id: task.assignee.id,
      displayName: task.assignee.displayName,
      isActive: task.assignee.isActive
    },
    createdAt: task.createdAt.toISOString(),
    createdBy: task.createdBy,
    updatedAt: task.updatedAt.toISOString(),
    statusHistory: task.statusHistory
      .sort((a, b) => a.changedAt.getTime() - b.changedAt.getTime())
      .map(toStatusHistoryEntry)
  };
}
