import { StatusLabel } from "./statusRules";

export interface AssigneeDTO {
  id: number;
  displayName: string;
  isActive: boolean;
}

export interface TaskSummaryDTO {
  id: number;
  title: string;
  dueDate: string;
  status: StatusLabel;
  assignee: Pick<AssigneeDTO, "id" | "displayName">;
  updatedAt: string;
}

export interface StatusHistoryEntryDTO {
  id: number;
  status: StatusLabel;
  changedAt: string;
  changedBy: string;
  note?: string | null;
}

export interface TaskDetailDTO {
  id: number;
  title: string;
  detail?: string | null;
  dueDate: string;
  status: StatusLabel;
  assignee: AssigneeDTO;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  statusHistory: StatusHistoryEntryDTO[];
}
