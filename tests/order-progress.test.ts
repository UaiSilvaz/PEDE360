import test from "node:test";
import assert from "node:assert/strict";
import { orderSteps, progressIndex } from "../lib/order-progress";
import { acceptanceMessage } from "../lib/whatsapp/order-update";

test("pedido aceito inclui total e destino de acordo com a modalidade", () => {
  const order = { code: 27, total: "68.41", address: "Rua das Flores, 20", customer: { name: "Ana Silva" } };
  const message = acceptanceMessage({ ...order, type: "DELIVERY" });
  for (const text of ["PEDIDO ACEITO", "27", "*Ana*", "68,41", order.address]) assert(message.includes(text));
  const pickup = acceptanceMessage({ ...order, type: "PICKUP" });
  assert(pickup.includes("Retirada"));
  assert(!pickup.includes(order.address));
});
test("etapas respeitam entrega e retirada", () => {
  assert.equal(orderSteps("DELIVERY")[2].status, "DELIVERING");
  assert.equal(orderSteps("PICKUP")[2].status, "READY");
  assert.equal(progressIndex("DELIVERY", "READY"), 1);
  assert.equal(progressIndex("PICKUP", "READY"), 2);
  assert.equal(progressIndex("PICKUP", "CANCELED"), -1);
});
