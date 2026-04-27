import { Order } from "@/domain/entities/order.entity";
import { db } from "@/infrastructure/db";
import { ordersTable } from "@/infrastructure/db/schema";
import { desc, eq } from "drizzle-orm";

export class OrderRepository {
  async create(order: Omit<Order, "id">): Promise<Order> {
    const [created] = await db.insert(ordersTable).values(order).returning();
    return created;
  }

  async findById(id: number): Promise<Order | null> {
    const rows = await db
      .select()
      .from(ordersTable)
      .where(eq(ordersTable.id, id))
      .limit(1);
    return rows[0] ?? null;
  }

  async findAll(): Promise<Order[]> {
    return db.select().from(ordersTable).orderBy(desc(ordersTable.id)).limit(100);
  }

  async update(
    id: number,
    patch: Partial<Pick<Order, "status" | "quantity">>,
  ): Promise<Order | null> {
    const [updated] = await db
      .update(ordersTable)
      .set({ ...patch, updatedAt: new Date() })
      .where(eq(ordersTable.id, id))
      .returning();
    return updated ?? null;
  }

  async delete(id: number): Promise<boolean> {
    const deleted = await db
      .delete(ordersTable)
      .where(eq(ordersTable.id, id))
      .returning({ id: ordersTable.id });
    return deleted.length > 0;
  }
}
