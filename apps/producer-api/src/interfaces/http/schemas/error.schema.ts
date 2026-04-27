import { z } from "zod";

export const ErrorResponseSchema = z
  .object({
    error: z.string(),
  })
  .describe("Standard error response");

export const ValidationErrorResponseSchema = z
  .object({
    statusCode: z.number().int(),
    error: z.string(),
    message: z.string(),
  })
  .describe("Request validation error");
