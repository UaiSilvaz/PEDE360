import { money } from "@/lib/client";

type OrderNotice = {
  code: number;
  type: string;
  total: number | string;
  address: string | null;
  customer: { name: string } | null;
};

function plain(value: string) {
  return value.replace(/[*_~`\r\n]+/g, " ").trim();
}

export function acceptanceMessage(order: OrderNotice) {
  const name = plain(order.customer?.name ?? "").split(/\s+/)[0];
  const location = {
    DELIVERY: order.address ? "🛵 *Entrega em " + plain(order.address) + ".*" : "🛵 Entrega no endereço informado.",
    PICKUP: "🛍️ *Retirada na loja.*",
    TABLE: "🍽️ *O pedido será servido na mesa.*",
    SCHEDULED: "📅 *Retirada no horário agendado.*",
  }[order.type];
  return [
    "🟢 *PEDIDO ACEITO* 🟢",
    "Pedido nº *" + order.code + "*",
    "Olá" + (name ? ", *" + name + "*" : "") + "! Recebemos seu pedido e vamos preparar tudo com muito carinho! 🥰",
    "💰 O valor do seu pedido é de *" + money(order.total) + "*.",
    location,
    "Obrigado pela preferência! Qualquer dúvida, estamos à disposição. ❤️",
  ].filter(Boolean).join("\n\n");
}
