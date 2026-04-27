import { z } from "zod";

export const OrderResponseDto = z
  .object({
    id: z.number().int(),
    customer: z.string(),
    product: z.string(),
    quantity: z.number().int(),
    priceCents: z.number().int(),
    status: z.string(),
    createdAt: z.coerce.date(),
    updatedAt: z.coerce.date(),
  })
  .describe("Order resource");

export const OrderListResponseDto = z
  .array(OrderResponseDto)
  .describe("Collection of orders");

export const OrderIdParamsDto = z.object({
  id: z.coerce.number().int().positive(),
});

export type OrderResponseDto = z.infer<typeof OrderResponseDto>;
export type OrderIdParamsDto = z.infer<typeof OrderIdParamsDto>;
