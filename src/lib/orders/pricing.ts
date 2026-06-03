import type { Coupon, DeliveryZone, Prisma, Product, ProductOption, ProductVariant } from "@prisma/client";
import { prisma } from "@/lib/db/prisma";
import type { createOrderSchema } from "@/lib/validation/schemas";
import type { z } from "zod";

type OrderInput = z.infer<typeof createOrderSchema>;

type ProductWithRelations = Product & {
  variants: ProductVariant[];
  options: ProductOption[];
};

export type PricedOrderItem = {
  product: ProductWithRelations;
  variant: ProductVariant | null;
  options: ProductOption[];
  quantity: number;
  unitPriceCents: number;
  totalPriceCents: number;
  note?: string;
};

export type PricedOrder = {
  items: PricedOrderItem[];
  subtotalCents: number;
  discountCents: number;
  deliveryFeeCents: number;
  taxCents: number;
  totalCents: number;
  coupon: Coupon | null;
  deliveryZone: DeliveryZone | null;
};

function calculateDiscount(coupon: Coupon | null, subtotalCents: number, deliveryFeeCents: number) {
  if (!coupon || !coupon.isActive || subtotalCents < coupon.minimumOrderCents) {
    return 0;
  }

  const now = new Date();
  if (coupon.validFrom && coupon.validFrom > now) return 0;
  if (coupon.validUntil && coupon.validUntil < now) return 0;

  if (coupon.discountType === "FREE_DELIVERY") {
    return deliveryFeeCents;
  }

  if (coupon.discountType === "PERCENT") {
    const discount = Math.round((subtotalCents * coupon.discountValue) / 100);
    return coupon.maxDiscountCents ? Math.min(discount, coupon.maxDiscountCents) : discount;
  }

  return Math.min(coupon.discountValue, subtotalCents);
}

export async function priceOrder(input: OrderInput): Promise<PricedOrder> {
  const productIds = input.items.map((item) => item.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true },
    include: { variants: true, options: true }
  });

  const productMap = new Map(products.map((product) => [product.id, product]));

  const items = input.items.map((item) => {
    const product = productMap.get(item.productId);
    if (!product) {
      throw new Error("Ein Produkt ist nicht verfügbar.");
    }

    const variant = item.variantId
      ? product.variants.find((entry) => entry.id === item.variantId) ?? null
      : product.variants.find((entry) => entry.isDefault) ?? null;

    const selectedOptions = product.options.filter(
      (option) => item.optionIds.includes(option.id) && option.isActive
    );
    if (selectedOptions.length !== item.optionIds.length) {
      throw new Error("Eine gewählte Option ist nicht verfügbar.");
    }

    const unitPriceCents =
      (variant?.priceCents ?? product.basePriceCents) +
      selectedOptions.reduce((sum, option) => sum + option.priceCents, 0);

    return {
      product,
      variant,
      options: selectedOptions,
      quantity: item.quantity,
      unitPriceCents,
      totalPriceCents: unitPriceCents * item.quantity,
      note: item.note
    };
  });

  const subtotalCents = items.reduce((sum, item) => sum + item.totalPriceCents, 0);

  const deliveryZone =
    input.fulfillmentType === "DELIVERY" && input.deliveryZoneId
      ? await prisma.deliveryZone.findFirst({ where: { id: input.deliveryZoneId, isActive: true } })
      : null;

  if (input.fulfillmentType === "DELIVERY") {
    if (!deliveryZone) {
      throw new Error("Bitte wählen Sie eine gültige Lieferzone.");
    }

    if (subtotalCents < deliveryZone.minimumOrderCents) {
      throw new Error("Der Mindestbestellwert für diese Lieferzone wurde noch nicht erreicht.");
    }
  }

  const deliveryFeeCents =
    input.fulfillmentType === "DELIVERY" && deliveryZone
      ? deliveryZone.freeDeliveryFromCents && subtotalCents >= deliveryZone.freeDeliveryFromCents
        ? 0
        : deliveryZone.deliveryFeeCents
      : 0;

  const coupon = input.couponCode
    ? await prisma.coupon.findUnique({ where: { code: input.couponCode.toUpperCase().trim() } })
    : null;
  const discountCents = calculateDiscount(coupon, subtotalCents, deliveryFeeCents);
  const totalCents = Math.max(0, subtotalCents + deliveryFeeCents - discountCents);
  const taxCents = Math.round((totalCents * 7) / 107);

  return {
    items,
    subtotalCents,
    discountCents,
    deliveryFeeCents,
    taxCents,
    totalCents,
    coupon,
    deliveryZone
  };
}

export function toOrderItemCreateInput(item: PricedOrderItem): Prisma.OrderItemCreateWithoutOrderInput {
  return {
    product: { connect: { id: item.product.id } },
    productName: item.product.name,
    productSlug: item.product.slug,
    variantName: item.variant?.name,
    quantity: item.quantity,
    unitPriceCents: item.unitPriceCents,
    totalPriceCents: item.totalPriceCents,
    selectedOptions: item.options.map((option) => ({
      id: option.id,
      name: option.name,
      priceCents: option.priceCents
    })),
    note: item.note
  };
}
