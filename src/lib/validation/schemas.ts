import { z } from "zod";

export const registerSchema = z.object({
  firstName: z.string().min(2).max(80),
  lastName: z.string().min(2).max(80),
  email: z.string().email().max(180),
  phone: z.string().min(6).max(40).optional(),
  password: z.string().min(10).max(120)
});

export const passwordResetRequestSchema = z.object({
  email: z.string().email()
});

export const passwordResetConfirmSchema = z.object({
  token: z.string().min(32),
  password: z.string().min(10).max(120)
});

export const addressSchema = z.object({
  firstName: z.string().min(2).max(80),
  lastName: z.string().min(2).max(80),
  street: z.string().min(2).max(120),
  houseNumber: z.string().min(1).max(20),
  postalCode: z.string().min(4).max(12),
  city: z.string().min(2).max(80),
  floor: z.string().max(40).optional(),
  note: z.string().max(250).optional(),
  isDefault: z.boolean().optional()
});

export const orderItemSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().optional(),
  optionIds: z.array(z.string()).default([]),
  quantity: z.number().int().min(1).max(50),
  note: z.string().max(250).optional()
});

export const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1),
  fulfillmentType: z.enum(["DELIVERY", "PICKUP"]),
  paymentMethod: z.enum([
    "STRIPE_CARD",
    "STRIPE_APPLE_PAY",
    "STRIPE_GOOGLE_PAY",
    "PAYPAL",
    "CASH_ON_DELIVERY",
    "CASH_ON_PICKUP"
  ]),
  customer: z.object({
    firstName: z.string().min(2).max(80),
    lastName: z.string().min(2).max(80),
    email: z.string().email().max(180),
    phone: z.string().min(6).max(40)
  }),
  deliveryAddress: addressSchema.optional(),
  deliveryZoneId: z.string().optional(),
  couponCode: z.string().max(40).optional(),
  customerNote: z.string().max(500).optional(),
  requestedTime: z.string().datetime().optional()
});

export const orderStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"]),
  message: z.string().max(500).optional()
});

export const categorySchema = z.object({
  name: z.string().min(2).max(120),
  slug: z.string().min(2).max(140),
  description: z.string().max(500).optional(),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true)
});

export const productSchema = z.object({
  categoryId: z.string().min(1),
  sku: z.string().max(80).optional(),
  number: z.string().max(20).optional(),
  name: z.string().min(2).max(160),
  slug: z.string().min(2).max(180),
  description: z.string().max(1000).optional(),
  imageUrl: z.string().url().optional(),
  basePriceCents: z.number().int().min(0),
  taxRate: z.number().min(0).max(100).default(7),
  isActive: z.boolean().default(true),
  isPopular: z.boolean().default(false),
  isVegetarian: z.boolean().default(false),
  isSpicy: z.boolean().default(false),
  ageRestricted: z.boolean().default(false),
  allergens: z.array(z.string()).default([]),
  additives: z.array(z.string()).default([]),
  variants: z
    .array(
      z.object({
        name: z.string().min(1).max(80),
        priceCents: z.number().int().min(0),
        sortOrder: z.number().int().default(0),
        isDefault: z.boolean().default(false)
      })
    )
    .default([]),
  options: z
    .array(
      z.object({
        name: z.string().min(1).max(80),
        priceCents: z.number().int().min(0),
        sortOrder: z.number().int().default(0),
        isActive: z.boolean().default(true)
      })
    )
    .default([])
});

export const couponSchema = z.object({
  code: z.string().min(2).max(40),
  description: z.string().max(500).optional(),
  discountType: z.enum(["PERCENT", "FIXED_AMOUNT", "FREE_DELIVERY"]),
  discountValue: z.number().int().min(0),
  minimumOrderCents: z.number().int().min(0).default(0),
  maxDiscountCents: z.number().int().min(0).optional(),
  validFrom: z.string().datetime().optional(),
  validUntil: z.string().datetime().optional(),
  usageLimit: z.number().int().min(1).optional(),
  usageLimitPerCustomer: z.number().int().min(1).optional(),
  isActive: z.boolean().default(true)
});

export const deliveryZoneSchema = z.object({
  name: z.string().min(2).max(120),
  postalCodes: z.array(z.string().min(3).max(12)).min(1),
  minimumOrderCents: z.number().int().min(0),
  deliveryFeeCents: z.number().int().min(0),
  freeDeliveryFromCents: z.number().int().min(0).optional(),
  estimatedMinutesMin: z.number().int().min(0),
  estimatedMinutesMax: z.number().int().min(0),
  isActive: z.boolean().default(true)
});

export const openingHourSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  opensAt: z.string().regex(/^\d{2}:\d{2}$/),
  closesAt: z.string().regex(/^\d{2}:\d{2}$/),
  orderCutoffMinutes: z.number().int().min(0).max(180).default(15),
  isClosed: z.boolean().default(false)
});

export const paymentSettingsSchema = z.object({
  stripeEnabled: z.boolean().default(false),
  paypalEnabled: z.boolean().default(false),
  applePayEnabled: z.boolean().default(false),
  googlePayEnabled: z.boolean().default(false),
  cashOnDeliveryEnabled: z.boolean().default(true),
  cashOnPickupEnabled: z.boolean().default(true)
});

export const stripeIntentSchema = z.object({
  orderId: z.string().min(1)
});

export const paypalCreateOrderSchema = z.object({
  orderId: z.string().min(1)
});

export const paypalCaptureSchema = z.object({
  orderId: z.string().min(1),
  paypalOrderId: z.string().min(1)
});
