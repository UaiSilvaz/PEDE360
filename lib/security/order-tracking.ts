import { createHmac, hkdfSync, timingSafeEqual } from "node:crypto";

export const orderTrackingDays = 7;
const secondsPerDay = 86_400;
const tokenPattern = /^v1\.[A-Za-z0-9_-]{12,64}\.[0-9]{1,12}\.[A-Za-z0-9_-]{43}$/;

function trackingKey() {
  const encoded = process.env.ORDER_TRACKING_SECRET || process.env.ENCRYPTION_KEY;
  if (!encoded) return null;
  const secret = Buffer.from(encoded, "base64");
  if (secret.length !== 32) return null;
  return Buffer.from(hkdfSync("sha256", secret, "", "pede360/order-tracking/v1", 32));
}

export function orderTrackingAvailable() {
  return trackingKey() !== null;
}

function signature(payload: string, key: Buffer) {
  return createHmac("sha256", key).update(payload).digest("base64url");
}

export function createOrderTrackingUrl(id: string, createdAt: Date) {
  const key = trackingKey();
  if (!key) return null;
  const expiration =
    Math.floor(createdAt.getTime() / 1_000) + orderTrackingDays * secondsPerDay;
  if (expiration <= Math.floor(Date.now() / 1_000)) return null;
  const payload = `v1.${id}.${expiration}`;
  return `/acompanhar/${payload}.${signature(payload, key)}`;
}

export function verifyOrderTrackingToken(token: string) {
  if (!tokenPattern.test(token)) return null;
  const [version, id, expiration, tag] = token.split(".");
  const key = trackingKey();
  if (!key || Number(expiration) <= Math.floor(Date.now() / 1_000)) return null;
  const expected = signature(`${version}.${id}.${expiration}`, key);
  return timingSafeEqual(Buffer.from(tag), Buffer.from(expected)) ? id : null;
}
