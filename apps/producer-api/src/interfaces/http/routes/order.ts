import { CreateOrderDto } from "@/application/use-cases/order/dto/create-order.dto";
import { z } from "zod";
import {
  OrderIdParamsDto,
  OrderListResponseDto,
  OrderResponseDto,
} from "@/application/use-cases/order/dto/order-response.dto";
import { UpdateOrderDto } from "@/application/use-cases/order/dto/update-order.dto";
import { OrderRepository } from "@/domain/repositories/order.repository";
import { FastifyInstance } from "fastify";
import { ZodTypeProvider } from "fastify-type-provider-zod";
import { OrderController } from "../controllers/order";
import { ErrorResponseSchema } from "../schemas/error.schema";

const TAG = "Orders";

export default async function orderRoutes(fastify: FastifyInstance) {
  const server = fastify.withTypeProvider<ZodTypeProvider>();
  const orderController = new OrderController(new OrderRepository());

  server.post(
    "/orders",
    {
      schema: {
        tags: [TAG],
        summary: "Create order",
        description: "Persists a new order, emitting a CDC event downstream.",
        body: CreateOrderDto,
        response: {
          201: OrderResponseDto,
        },
      },
    },
    async (req, reply) => {
      const order = await orderController.createOrder(req.body);
      return reply.status(201).send(order);
    },
  );

  server.get(
    "/orders",
    {
      schema: {
        tags: [TAG],
        summary: "List orders",
        response: {
          200: OrderListResponseDto,
        },
      },
    },
    async (_, reply) => {
      const orders = await orderController.listOrders();
      return reply.status(200).send(orders);
    },
  );

  server.put(
    "/orders/:id",
    {
      schema: {
        tags: [TAG],
        summary: "Update order",
        description: "Updates status or quantity of an existing order.",
        params: OrderIdParamsDto,
        body: UpdateOrderDto,
        response: {
          200: OrderResponseDto,
          404: ErrorResponseSchema,
        },
      },
    },
    async (req, reply) => {
      const order = await orderController.updateOrder(req.params.id, req.body);
      if (!order) return reply.status(404).send({ error: "not found" });
      return reply.status(200).send(order);
    },
  );

  server.delete(
    "/orders/:id",
    {
      schema: {
        tags: [TAG],
        summary: "Delete order",
        params: OrderIdParamsDto,
        response: {
          204: z.null().describe("Order deleted"),
          404: ErrorResponseSchema,
        },
      },
    },
    async (req, reply) => {
      const ok = await orderController.deleteOrder(req.params.id);
      if (!ok) return reply.status(404).send({ error: "not found" });
      return reply.status(204).send(null);
    },
  );
}
