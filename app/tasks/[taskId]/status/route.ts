import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonResponse, errorResponse } from "@/lib/http";
import { changeStatusSchema } from "@/lib/validation";
import {
  canTransition,
  ensureStatusCode,
  isRevert,
  labelToStatus,
  statusToLabel
} from "@/lib/statusRules";
import { toStatusHistoryEntry } from "@/lib/transformers";

type RouteContext = {
  params: { taskId: string };
};

export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const taskId = Number(params.taskId);
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { statusHistory: true }
  });
  if (!task) {
    return errorResponse("NOT_FOUND", "タスクが存在しません", 404);
  }

  const body = await req.json();
  const parsed = changeStatusSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(
      Object.entries(parsed.error.flatten().fieldErrors).map(([field, messages]) => [field, messages?.[0] ?? "invalid"])
    );
    return errorResponse("VALIDATION_ERROR", "入力内容を確認してください", 400, fieldErrors);
  }

  const { nextStatus, changedBy, note } = parsed.data;
  const currentStatus = ensureStatusCode(task.status);
  const currentLabel = statusToLabel(currentStatus);
  const nextStatusCode = labelToStatus(nextStatus);
  if (!canTransition(currentStatus, nextStatusCode)) {
    return errorResponse(
      "INVALID_STATUS_TRANSITION",
      `状態を ${currentLabel} から ${nextStatus} に変更できません`,
      409
    );
  }
  if (isRevert(currentStatus, nextStatusCode) && !note) {
    return errorResponse("NOTE_REQUIRED_ON_REVERT", "状態を戻す場合は理由を入力してください", 400);
  }

  const updated = await prisma.$transaction(async (tx) => {
    const updatedTask = await tx.task.update({
      where: { id: taskId },
      data: { status: nextStatusCode }
    });
    const history = await tx.taskStatusHistory.create({
      data: {
        taskId,
        status: nextStatusCode,
        changedBy,
        note
      }
    });
    const histories = await tx.taskStatusHistory.findMany({
      where: { taskId },
      orderBy: { changedAt: "asc" }
    });
    return { updatedTask, histories: histories.map(toStatusHistoryEntry), latest: history };
  });

  return jsonResponse({
    status: statusToLabel(ensureStatusCode(updated.updatedTask.status)),
    updatedAt: updated.updatedTask.updatedAt.toISOString(),
    statusHistory: updated.histories
  });
}
