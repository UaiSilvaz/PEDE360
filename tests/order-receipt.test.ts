import { test } from "node:test";
import assert from "node:assert/strict";
import { contrastRatio, resolveAppearance, resolveOrderReceipt, orderReceiptStyle } from "../lib/menu-appearance";
import { createOrderTrackingUrl, verifyOrderTrackingToken, orderTrackingDays } from "../lib/security/order-tracking";

test("cardápios antigos recebem a confirmação branca, verde e com som", () => {
  for (const appearance of [undefined, null, { layout: "photos", backgroundColor: "#212121" }]) {
    const receipt = resolveOrderReceipt(appearance);
    assert.equal(receipt.backgroundColor, "#ffffff");
    assert.equal(receipt.accentColor, "#15783d");
    assert.equal(receipt.fullScreen, true);
    assert.equal(receipt.soundEnabled, true);
    assert.equal(receipt.trackingEnabled, false);
  }
});

test("configurar o cardápio mantém a confirmação e protege a leitura das cores", () => {
  const menu = resolveAppearance({
    layout: "photos",
    receipt: { backgroundColor: "#777777", accentColor: "#777777", trackingEnabled: true },
  });
  const receipt = resolveOrderReceipt(menu);
  const style = orderReceiptStyle(receipt) as Record<string, string>;
  assert.equal(menu.layout, "photos");
  assert.equal(receipt.trackingEnabled, true);
  assert(contrastRatio(style["--receipt-bg"], style["--receipt-text"]) >= 4.5);
  assert(contrastRatio(style["--receipt-accent"], style["--receipt-accent-text"]) >= 4.5);
});

test("links de acompanhamento têm validade e dependem de uma chave do servidor", (t) => {
  t.mock.method(Date, "now", () => Date.UTC(2026, 11, 19));
  const saved = process.env.ORDER_TRACKING_SECRET;
  try {
    process.env.ORDER_TRACKING_SECRET = Buffer.alloc(32, 97).toString("base64");
    const id = "test-order-id-for-receipt";
    const today = new Date(Date.now());
    const url = createOrderTrackingUrl(id, today);
    assert(url);
    assert.equal(verifyOrderTrackingToken(url.split("/").at(-1)!), id);
    assert.equal(createOrderTrackingUrl(id, today), url);
    assert.equal(createOrderTrackingUrl(id, new Date(Date.now() - orderTrackingDays * 86_400_000)), null);
    assert.equal(verifyOrderTrackingToken("indisponivel"), null);
    process.env.ORDER_TRACKING_SECRET = "invalid";
    assert.equal(createOrderTrackingUrl(id, today), null);
    assert.equal(verifyOrderTrackingToken(url.split("/").at(-1)!), null);
  } finally {
    if (saved === undefined) delete process.env.ORDER_TRACKING_SECRET;
    else process.env.ORDER_TRACKING_SECRET = saved;
  }
});
