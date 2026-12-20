export function orderSteps(type: string) {
  const delivery = type === "DELIVERY";
  return [
    { status: "CONFIRMED", label: "Recebido" },
    { status: "PREPARING", label: "Em preparo" },
    { status: delivery ? "DELIVERING" : "READY",
      label: delivery ? "Saiu para entrega" : type === "TABLE" ? "Pronto para servir" : "Pronto para retirada" },
  ];
}

export function progressIndex(type: string, status: string) {
  if (status === "RECEIVED" || status === "CONFIRMED") return 0;
  if (status === "PREPARING" || (type === "DELIVERY" && status === "READY")) return 1;
  if (status === "CANCELED") return -1;
  return 2;
}
