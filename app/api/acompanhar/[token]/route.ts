import { db } from "@/lib/db";
import { ApiError, fail, ok } from "@/lib/api";
import { resolveOrderReceipt } from "@/lib/menu-appearance";
import { verifyOrderTrackingToken } from "@/lib/security/order-tracking";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  let response: Response;
  try {
    const id = verifyOrderTrackingToken((await params).token);
    const order = id
      ? await db.order.findUnique({
          where: { id },
          select: {
            code: true,
            status: true,
            type: true,
            merchant: { select: { name: true, slug: true, appearance: true } },
            events: {
              orderBy: { createdAt: "asc" },
              select: { status: true, createdAt: true },
            },
          },
        })
      : null;
    if (!order || !resolveOrderReceipt(order.merchant.appearance).trackingEnabled) {
      throw new ApiError(404, "TRACKING_UNAVAILABLE", "Este link de acompanhamento está indisponível.");
    }
    response = ok({
      code: order.code,
      status: order.status,
      type: order.type,
      store: { name: order.merchant.name, slug: order.merchant.slug },
      events: order.events,
    });
  } catch (error) {
    response = fail(error);
  }
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}
