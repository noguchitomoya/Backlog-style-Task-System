import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonResponse, errorResponse } from "@/lib/http";
import { assigneeUpdateSchema } from "@/lib/validation";

type RouteContext = {
  params: { assigneeId: string };
};

export async function PUT(req: NextRequest, { params }: RouteContext) {
  const assigneeId = Number(params.assigneeId);
  const body = await req.json();
  const parsed = assigneeUpdateSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(
      Object.entries(parsed.error.flatten().fieldErrors).map(([field, messages]) => [field, messages?.[0] ?? "invalid"])
    );
    return errorResponse("VALIDATION_ERROR", "入力内容を確認してください", 400, fieldErrors);
  }

  const existing = await prisma.assignee.findUnique({ where: { id: assigneeId } });
  if (!existing) {
    return errorResponse("NOT_FOUND", "担当者が存在しません", 404);
  }

  const updated = await prisma.assignee.update({
    where: { id: assigneeId },
    data: parsed.data
  });
  return jsonResponse(updated);
}
