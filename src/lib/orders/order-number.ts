import { prisma } from "@/lib/db/prisma";

export async function generateOrderNumber() {
  const today = new Date();
  const datePart = today.toISOString().slice(0, 10).replaceAll("-", "");
  const count = await prisma.order.count({
    where: {
      createdAt: {
        gte: new Date(today.getFullYear(), today.getMonth(), today.getDate())
      }
    }
  });

  return `MIRA-${datePart}-${String(count + 1).padStart(4, "0")}`;
}
