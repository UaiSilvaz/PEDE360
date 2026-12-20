import type { Metadata } from "next";
import OrderTracking from "@/components/order-tracking";

export const metadata: Metadata = {
  title: "Acompanhar pedido | PEDE360",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function Page({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  return <OrderTracking token={(await params).token} />;
}
