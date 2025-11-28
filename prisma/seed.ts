import { PrismaClient } from "@prisma/client";

const STATUS = {
  NOT_STARTED: "NOT_STARTED",
  IN_PROGRESS: "IN_PROGRESS",
  PROCESSED: "PROCESSED",
  COMPLETED: "COMPLETED"
} as const;

const prisma = new PrismaClient();

async function main() {
  await prisma.taskStatusHistory.deleteMany();
  await prisma.task.deleteMany();
  await prisma.assignee.deleteMany();

  await prisma.assignee.createMany({
    data: [
      { displayName: "佐藤 太郎" },
      { displayName: "鈴木 花子" },
      { displayName: "田中 一郎" }
    ]
  });

  const assignees = await prisma.assignee.findMany({
    where: { isActive: true },
    orderBy: { id: "asc" }
  });

  if (assignees.length < 2) return;
  const [taro, hanako] = assignees;

  const task1 = await prisma.task.upsert({
    where: { id: 1 },
    update: {},
    create: {
      title: "要件整理ミーティング議事録作成",
      detail: "会議メモをまとめて共有フォルダへ配置",
      dueDate: new Date("2025-12-01"),
      status: STATUS.NOT_STARTED,
      createdBy: "system",
      assigneeId: taro.id
    }
  });

  const task2 = await prisma.task.upsert({
    where: { id: 2 },
    update: {},
    create: {
      title: "UI モックレビュー",
      detail: "最新版 Figma をレビューして指摘をまとめる",
      dueDate: new Date("2025-11-30"),
      status: STATUS.IN_PROGRESS,
      createdBy: "system",
      assigneeId: hanako.id
    }
  });

  await prisma.taskStatusHistory.createMany({
    data: [
      { taskId: task1.id, status: STATUS.NOT_STARTED, changedBy: "system" },
      { taskId: task2.id, status: STATUS.NOT_STARTED, changedBy: "system" },
      { taskId: task2.id, status: STATUS.IN_PROGRESS, changedBy: "鈴木 花子" }
    ]
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
