export type StatusCode = "NOT_STARTED" | "IN_PROGRESS" | "PROCESSED" | "COMPLETED";
export type StatusLabel = "未対応" | "処理中" | "処理済み" | "完了";

export const STATUS_CODE_LIST: StatusCode[] = ["NOT_STARTED", "IN_PROGRESS", "PROCESSED", "COMPLETED"];
export const STATUS_LABEL_LIST: StatusLabel[] = ["未対応", "処理中", "処理済み", "完了"];

export const STATUS_LABELS: Record<StatusCode, StatusLabel> = {
  NOT_STARTED: "未対応",
  IN_PROGRESS: "処理中",
  PROCESSED: "処理済み",
  COMPLETED: "完了"
};

export const LABEL_TO_STATUS: Record<StatusLabel, StatusCode> = {
  未対応: "NOT_STARTED",
  処理中: "IN_PROGRESS",
  処理済み: "PROCESSED",
  完了: "COMPLETED"
};

const STATUS_ORDER: Record<StatusCode, number> = {
  NOT_STARTED: 0,
  IN_PROGRESS: 1,
  PROCESSED: 2,
  COMPLETED: 3
};

export function canTransition(current: StatusCode, next: StatusCode) {
  if (current === "IN_PROGRESS" && next === "COMPLETED") {
    return false;
  }
  const diff = STATUS_ORDER[next] - STATUS_ORDER[current];
  if (diff === 1) return true; // 正常前進
  if (diff <= -1) return true; // 戻し
  return false;
}

export function isRevert(current: StatusCode, next: StatusCode) {
  return STATUS_ORDER[next] < STATUS_ORDER[current];
}

export function statusCandidates(current: StatusCode): StatusCode[] {
  const order = STATUS_ORDER[current];
  return STATUS_CODE_LIST.filter((status) => {
    if (status === current) return false;
    if (current === "IN_PROGRESS" && status === "COMPLETED") return false;
    const diff = STATUS_ORDER[status] - order;
    return diff === 1 || diff <= -1;
  });
}

export function statusToLabel(status: StatusCode): StatusLabel {
  return STATUS_LABELS[status];
}

export function labelToStatus(label: StatusLabel): StatusCode {
  return LABEL_TO_STATUS[label];
}

export function labelCandidates(currentLabel: StatusLabel): StatusLabel[] {
  const current = labelToStatus(currentLabel);
  return statusCandidates(current).map(statusToLabel);
}

export function isStatusLabel(value: string): value is StatusLabel {
  return (STATUS_LABEL_LIST as readonly string[]).includes(value);
}

export function isRevertLabel(currentLabel: StatusLabel, nextLabel: StatusLabel) {
  return isRevert(labelToStatus(currentLabel), labelToStatus(nextLabel));
}

export function isStatusCode(value: string): value is StatusCode {
  return (STATUS_CODE_LIST as readonly string[]).includes(value);
}

export function ensureStatusCode(value: string): StatusCode {
  if (!isStatusCode(value)) {
    throw new Error(`Unknown status code: ${value}`);
  }
  return value;
}
