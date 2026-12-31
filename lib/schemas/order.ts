import { z } from "zod";
export const orderSchema = z
  .object({
    idempotencyKey: z.uuid(),
    type: z.enum(["DELIVERY", "PICKUP", "TABLE", "SCHEDULED"]),
    conversationId: z.string().optional(),
    name: z
      .string()
      .trim()
      .min(2, "Informe seu nome com pelo menos 2 caracteres.")
      .max(120, "O nome pode ter até 120 caracteres."),
    phone: z
      .string()
      .regex(
        /^\+?[1-9]\d{9,14}$/,
        "Informe seu telefone com DDD, como (17) 99999-9999.",
      ),
    cpf: z
      .string()
      .regex(/^(?:\d{11})?$/, "Informe os 11 números do CPF.")
      .optional(),
    street: z.string().max(180).default(""),
    cityId: z
      .string()
      .regex(/^\d{7}$/)
      .or(z.literal(""))
      .default(""),
    city: z.string().trim().max(120).default(""),
    state: z
      .string()
      .regex(/^[A-Z]{2}$/)
      .or(z.literal(""))
      .default(""),
    number: z.string().max(20).default(""),
    complement: z.string().max(100).default(""),
    neighborhood: z.string().max(100).default(""),
    reference: z.string().max(180).default(""),
    deliveryZoneId: z.string().optional(),
    deliveryLocation: z.object({latitude:z.number().min(-90).max(90),longitude:z.number().min(-180).max(180)}).strict().optional(),
    tableNumber: z.string().max(20).optional(),
    scheduledAt: z.iso.datetime().optional(),
    paymentMethod: z.enum([
      "Pix",
      "Dinheiro",
      "Crédito",
      "Débito",
      "Vale-refeição",
    ]),
    cashChangeFor: z.number().min(0).max(100000).optional(),
    coupon: z.string().trim().max(40).default(""),
    notes: z.string().max(1000).default(""),
    whatsappConsent: z.boolean().default(false),
    items: z
      .array(
        z
          .object({
            productId: z.string(),
            quantity: z.number().int().min(1).max(99),
            optionIds: z.array(z.string()).max(100).default([]),
            notes: z.string().max(500).default(""),
          })
          .strict(),
      )
      .min(1)
      .max(100),
  })
  .strict()
  .superRefine((o, ctx) => {
    if (
      o.type === "DELIVERY" &&
      (!o.street.trim() ||
        !o.number.trim() ||
        !o.neighborhood.trim() ||
        !o.deliveryZoneId)
    )
      ctx.addIssue({
        code: "custom",
        path: ["deliveryZoneId"],
        message: "Preencha o endereço e selecione a região de entrega.",
      });
    if (o.type === "TABLE" && !o.tableNumber)
      ctx.addIssue({ code: "custom", path: ["tableNumber"], message: "Informe a mesa." });
    if (
      o.type === "SCHEDULED" &&
      (!o.scheduledAt || new Date(o.scheduledAt) <= new Date())
    )
      ctx.addIssue({
        code: "custom",
        path: ["scheduledAt"],
        message: "Escolha uma data futura para retirada.",
      });
  });
export type OrderInput = z.infer<typeof orderSchema>;
