import { CreateOrder } from "@/application/use-cases/order/create-order";
import { DeleteOrder } from "@/application/use-cases/order/delete-order";
import { CreateOrderDto } from "@/application/use-cases/order/dto/create-order.dto";
import { UpdateOrderDto } from "@/application/use-cases/order/dto/update-order.dto";
import { ListOrders } from "@/application/use-cases/order/list-orders";
import { UpdateOrder } from "@/application/use-cases/order/update-order";
import { OrderRepository } from "@/domain/repositories/order.repository";

export class OrderController {
  constructor(private readonly orderRepository: OrderRepository) {}

  async createOrder(data: CreateOrderDto) {
    return new CreateOrder(this.orderRepository).execute({
      ...data,
      status: "pending",
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  async listOrders() {
    return new ListOrders(this.orderRepository).execute();
  }

  async updateOrder(id: number, patch: UpdateOrderDto) {
    return new UpdateOrder(this.orderRepository).execute(id, patch);
  }

  async deleteOrder(id: number) {
    return new DeleteOrder(this.orderRepository).execute(id);
  }
}
