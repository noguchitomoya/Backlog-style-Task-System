import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { jsonResponse, errorResponse } from "@/lib/http";
import { assigneeCreateSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const includeInactive = searchParams.get("includeInactive") === "true";
  const assignees = await prisma.assignee.findMany({
    where: includeInactive ? {} : { isActive: true },
    orderBy: { id: "asc" }
  });
  return jsonResponse(assignees);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = assigneeCreateSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(
      Object.entries(parsed.error.flatten().fieldErrors).map(([field, messages]) => [field, messages?.[0] ?? "invalid"])
    );
    return errorResponse("VALIDATION_ERROR", "入力内容を確認してください", 400, fieldErrors);
  }
  const created = await prisma.assignee.create({
    data: parsed.data
  });
  return jsonResponse(created, { status: 201 });
}
