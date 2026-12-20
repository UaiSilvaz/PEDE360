"use client";
import Link from "next/link";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { orderSteps, progressIndex } from "@/lib/order-progress";
import { money } from "@/lib/client";
import { whatsappLink } from "@/lib/whatsapp/link";
import { statusLabels, typeLabels, type PublicOrderTracking } from "@/lib/view-types";
import { ResourceState, useResource } from "./shared/resource";

const trackingLabels: Record<string, string> = {
  ...statusLabels,
  RECEIVED: "Recebido pela loja",
};

const trackingTime = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "America/Sao_Paulo",
});

export default function OrderTracking({ token }: { token: string }) {
  const request = useResource<PublicOrderTracking>(
    "/api/acompanhar/" + encodeURIComponent(token),
    15000,
  );
  const order = request.data;
  const contact = order?.store.phone && whatsappLink(order.store.phone, "Olá! Gostaria de acompanhar o pedido #" + order.code + ".");
  const unavailable = request.error?.status === 404;
  return (
    <main className="order-tracking-page">
      <div className="order-tracking-card">
        <div className="order-tracking-heading">
          <ClipboardList size={26} aria-hidden="true" />
          <h1>Acompanhar pedido</h1>
        </div>
        {unavailable ? (
          <p role="status">Este link de acompanhamento está indisponível.</p>
        ) : !order ? (
          <ResourceState {...request} retry={request.refresh} />
        ) : (
          <>
            <div className="order-tracking-identifier">
              {order.store.logoUrl && <img src={order.store.logoUrl} width={48} height={48} alt="" />}
              <div><strong>{order.store.name}</strong><br />Pedido #{order.code}</div>
            </div>
            <div className="order-current-status" role="status" aria-atomic="true">
              <span>Status do pedido</span>
              <strong>
                {["PICKUP", "SCHEDULED"].includes(order.type) && order.status === "READY"
                  ? "Pronto para retirada"
                  : trackingLabels[order.status] ?? order.status}
              </strong>
            </div>
            {order.status !== "CANCELED" && (
              <ol className="tracking-steps" aria-label="Etapas do pedido">
                {orderSteps(order.type).map((step, index) => {
                  const current = progressIndex(order.type, order.status);
                  return (
                    <li key={step.status} data-reached={index <= current}
                      aria-current={index === current && order.status !== "FINISHED" ? "step" : undefined}>
                      {step.label}
                    </li>
                  );
                })}
              </ol>
            )}
            {request.error ? (
              <p role="status">Não foi possível atualizar agora. Vamos tentar novamente.</p>
            ) : (
              !["FINISHED", "CANCELED"].includes(order.status) &&
              <p className="order-tracking-note">Atualização automática</p>
            )}
            <ul className="tracking-items">
              {order.items.map((item, index) => <li key={index}>{item.quantity} × {item.name}</li>)}
            </ul>
            <div className="tracking-total">
              <span>{typeLabels[order.type]} · {order.paymentMethod}</span>
              <strong>{money(order.total)}</strong>
            </div>
            <details>
              <summary>Ver histórico</summary>
            <ol className="order-status-history">
              {order.events.map((event, index) => (
                <li key={event.status + event.createdAt + index}>
                  <span>{trackingLabels[event.status] ?? event.status}</span>
                  <time dateTime={event.createdAt}>
                    {trackingTime.format(new Date(event.createdAt))}
                  </time>
                </li>
              ))}
            </ol>
            </details>
            {contact && (
              <a className="tracking-contact" target="_blank" rel="noreferrer" href={contact}>
                Falar com a loja pelo WhatsApp
              </a>
            )}
            <Link className="order-tracking-back" href={"/loja/" + encodeURIComponent(order.store.slug)}>
              <ArrowLeft size={17} aria-hidden="true" />
              Voltar ao cardápio
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
