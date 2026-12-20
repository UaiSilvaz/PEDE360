"use client";
import Link from "next/link";
import { ArrowLeft, ClipboardList } from "lucide-react";
import { statusLabels, type PublicOrderTracking } from "@/lib/view-types";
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
            <p className="order-tracking-identifier">Pedido #{order.code} · {order.store.name}</p>
            <div className="order-current-status" role="status" aria-atomic="true">
              <span>Status do pedido</span>
              <strong>
                {order.type === "PICKUP" && order.status === "READY"
                  ? "Pronto para retirada"
                  : trackingLabels[order.status] ?? order.status}
              </strong>
            </div>
            {request.error ? (
              <p role="status">Não foi possível atualizar agora. Vamos tentar novamente.</p>
            ) : (
              <p className="order-tracking-note">O status atualiza automaticamente.</p>
            )}
            <h2>Andamento</h2>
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
