import { legacyBackground } from "@/lib/services/store";
import { db } from "@/lib/db";
import { endpoint, ok, json } from "@/lib/api";
import { authorize } from "@/lib/security/auth";
import { merchantSchema } from "@/lib/schemas/catalog";
import { ownedImage, cleanupImage } from "@/lib/storage";
import { audit } from "@/lib/services/audit";
import { z } from "zod";
import { phoneSchema } from "@/lib/phone";
import { after } from "next/server";
import { deliveryRegion } from "@/lib/geography/catalog";
import { prepareDirectory } from "@/lib/geography/directory";
import { ApiError } from "@/lib/api";
import { resolveAppearance, resolveOrderReceipt } from "@/lib/menu-appearance";
import { orderTrackingAvailable } from "@/lib/security/order-tracking";
export const maxDuration = 300;
export const PATCH = endpoint(async (request) => {
  const user = await authorize(request, "settings");
  const input = z
    .object({ isOpen: z.boolean().optional(), phone: phoneSchema.optional() })
    .strict()
    .refine(
      (value) => Object.keys(value).length > 0,
      "Escolha o ajuste que deseja salvar.",
    )
    .parse(await json(request));
  const result = await db.$transaction(async (tx) => {
    const merchant = await tx.merchant.update({
      where: { id: user.merchantId },
      data: input,
    });
    await audit(
      tx,
      user.merchantId,
      user.id,
      "Merchant",
      merchant.id,
      "UPDATED",
      input,
    );
    return { isOpen: merchant.isOpen, phone: merchant.phone };
  });
  return ok(result);
});
export const GET = endpoint(async (request) => {
  const user = await authorize(request, "settings");
  return ok({ ...user.merchant, backgroundUrl: await legacyBackground(user.merchantId), orderTrackingAvailable: orderTrackingAvailable() });
});
export const PUT = endpoint(async (request) => {
  const user = await authorize(request, "settings");
  const input = merchantSchema.parse(await json(request));
  if (
    input.appearance?.receipt?.trackingEnabled &&
    !resolveOrderReceipt(user.merchant.appearance).trackingEnabled &&
    !orderTrackingAvailable()
  )
    throw new ApiError(
      400,
      "ORDER_TRACKING_CONFIG",
      "O rastreamento precisa ser configurado no servidor antes de ser ativado.",
    );
  let region = {};
  if (input.deliveryState || input.deliveryCityId) {
    try {
      region = deliveryRegion(
        input.deliveryState || "",
        input.deliveryCityId || "",
      );
    } catch {
      throw new ApiError(
        400,
        "CITY",
        "Selecione uma cidade válida do estado escolhido.",
      );
    }
  } else if (input.deliveryState === "" || input.deliveryCityId === "")
    region = { deliveryState: null, deliveryCityId: null, deliveryCity: null };
  // Preserve legacy metadata and uploaded assets. Optional palette overrides
  // omitted by the editor must be cleared when a new model is applied.
  const prior = user.merchant.appearance;
  const retained = prior && typeof prior === "object" && !Array.isArray(prior)
    ? Object.fromEntries(Object.entries(prior).filter(([key]) =>
        !["priceColor", "mutedTextColor", "borderColor"].includes(key)))
    : {};
  const icon = input.appearance?.iconAsset;
  if (icon) await ownedImage(user.merchantId, icon.imageKey, icon.imageUrl);
  const background = input.appearance?.backgroundAsset;
  if (background) await ownedImage(user.merchantId, background.imageKey, background.imageUrl);
  await ownedImage(user.merchantId, input.logoKey, input.logoUrl);
  await ownedImage(user.merchantId, input.coverKey, input.coverUrl);
  await ownedImage(user.merchantId, input.imageKey, input.imageUrl);
  const result = await db.$transaction(async (tx) => {
    const item = await tx.merchant.update({
      where: { id: user.merchantId },
      data: {
        ...input,
        ...region,
        appearance: input.appearance
          ? {
              ...retained,
              ...input.appearance,
              productLayout: input.appearance.layout === "photos" ? "grid" : input.appearance.layout,
              receipt: input.appearance.receipt ?? resolveOrderReceipt(user.merchant.appearance),
            }
          : undefined,
      },
    });
    await audit(tx, user.merchantId, user.id, "Merchant", item.id, "UPDATED");
    return item;
  });
  if (result.deliveryCityId)
    after(() => prepareDirectory(result.deliveryCityId!));
  for (const [oldKey, newKey] of [
    [resolveAppearance(user.merchant.appearance).iconAsset?.imageKey, icon?.imageKey],
    [resolveAppearance(user.merchant.appearance).backgroundAsset?.imageKey, background?.imageKey],
    [user.merchant.logoKey, input.logoKey],
    [user.merchant.coverKey, input.coverKey],
    [user.merchant.imageKey, input.imageKey],
  ])
    if (oldKey !== newKey) await cleanupImage(user.merchantId, oldKey);
  return ok(result);
});
