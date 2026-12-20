"use client";
import { playCue } from "@/lib/interaction-sound";
import { useEffect, useRef, useState } from "react";
import { useResource, ResourceState } from "./shared/resource";
import { api, money } from "@/lib/client";
import { toast } from "sonner";
import { statusLabels, typeLabels, type OrderView } from "@/lib/view-types";
import { whatsappLink } from "@/lib/whatsapp/link";
import Modal from "./shared/modal";
import CourierPicker from "./courier-picker";
import { useWorkspace } from "./workspace-context";
import { can, canChangeOrderStatus } from "@/lib/security/permissions";
import { orderSteps } from "@/lib/order-progress";
import { acceptanceMessage } from "@/lib/whatsapp/order-update";
export default function OrdersLive({
  overview = false,
}: {
  overview?: boolean;
}) {
  const { user } = useWorkspace();
  const r = useResource<OrderView[]>(
    overview ? "/api/orders?view=active" : "/api/orders",
    5000,
  );
  const known = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!r.data) return;
    const previous = known.current;
    if (previous && r.data.some((order) => order.status === "RECEIVED" && !previous.has(order.id)))
      playCue("incoming");
    known.current = new Set(r.data.map((order) => order.id));
  }, [r.data]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("");
  const [type, setType] = useState("");
  const [selectedId, setSelectedId] = useState<string>();
  const [busy, setBusy] = useState(false);
  const selected = r.data?.find((o) => o.id === selectedId);
  const active = selected && !["FINISHED", "CANCELED"].includes(selected.status);
  const acceptanceUrl = selected?.customer && selected.status === "CONFIRMED" && can(user.role, "whatsapp")
    ? whatsappLink(selected.customer.phone, acceptanceMessage(selected)) : null;
  async function update(order: OrderView, status: string) {
    if (
      status === "CANCELED" &&
      !confirm("Cancelar pedido #" + order.code + "?")
    )
      return;
    setBusy(true);
    try {
      await api("/api/orders", {
        method: "PATCH",
        body: JSON.stringify({ id: order.id, status }),
      });
      playCue(status === "CANCELED" ? "remove" : "status");
      await r.refresh();
      toast.success("Status atualizado.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (r.loading || r.error) return <ResourceState {...r} retry={r.refresh} />;
  const orders = r.data || [];
  const list = overview
    ? orders
    : orders.filter(
        (o) =>
          (!status || o.status === status) &&
          (!type || o.type === type) &&
          (String(o.code) + " " + o.customer?.name + " " + o.customer?.phone)
            .toLowerCase()
            .includes(query.toLowerCase()),
      );
  return (
    <>
      {!overview && (
        <div className="orders-filters">
          <input
            aria-label="Buscar pedido"
            placeholder="Pedido, cliente ou telefone"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <select
            aria-label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">Todos os status</option>
            {Object.entries(statusLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
          <select
            aria-label="Modalidade"
            value={type}
            onChange={(e) => setType(e.target.value)}
          >
            <option value="">Todas as modalidades</option>
            {Object.entries(typeLabels).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      )}
      <div className="live-orders">
        {list.map((order) => (
          <button
            className="live-order"
            key={order.id}
            onClick={() => setSelectedId(order.id)}
          >
            <span>
              <b>#{order.code}</b>
              <small>{new Date(order.createdAt).toLocaleString("pt-BR")}</small>
            </span>
            <span>
              <b>{order.customer?.name || "Cliente"}</b>
              <small>{typeLabels[order.type]}</small>
            </span>
            <span
              className={
                "badge badge-" +
                (order.status === "CANCELED"
                  ? "red"
                  : order.status === "FINISHED"
                    ? "gray"
                    : "green")
              }
            >
              {statusLabels[order.status]}
            </span>
            <strong>{money(order.total)}</strong>
          </button>
        ))}
      </div>
      {!list.length && (
        <div className="empty-state">
          <h3>{overview ? "Nenhum pedido em andamento" : "Nenhum pedido encontrado"}</h3>
          <p>{overview ? "Os pedidos novos aparecem aqui." : "Tente mudar os filtros da busca."}</p>
        </div>
      )}
      {selected && (
        <Modal
          title={"Pedido #" + selected.code}
          onClose={() => setSelectedId(undefined)}
        >
          <div className="stack">
            <div>
              <h3>{selected.customer?.name}</h3>
              <p>{selected.customer?.phone}</p>
              <p>
                {typeLabels[selected.type]}{" "}
                {selected.tableNumber && "· Mesa " + selected.tableNumber}
              </p>
              <p>{selected.address}</p>
              <span className="badge badge-green">
                {statusLabels[selected.status]}
              </span>
            </div>
            {active && (
              <div className="order-controls" role="group" aria-label="Atualizar pedido">
                {orderSteps(selected.type).map(({ status, label }, index) => {
                  const permitted = canChangeOrderStatus(user.role, status);
                  const next = [
                    selected.status === "RECEIVED",
                    selected.status === "CONFIRMED",
                    selected.status === "READY" && selected.type === "DELIVERY" ||
                      selected.status === "PREPARING" && canChangeOrderStatus(user.role, "READY"),
                  ][index];
                  return (
                    <button key={status} disabled={!permitted || !next || busy}
                      aria-current={selected.status === status ? "step" : undefined}
                      onClick={() => void update(selected, status)}>
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
            {acceptanceUrl && (
              <a href={acceptanceUrl} target="_blank" rel="noreferrer" className="outline-btn">
                Enviar confirmação pelo WhatsApp
              </a>
            )}
            {selected.items.map((i) => (
              <div key={i.id}>
                <div className="line-item">
                  <b>
                    {i.quantity}x {i.name}
                  </b>
                  <strong>{money(i.total)}</strong>
                </div>
                <small>
                  {i.options
                    .map((o) => o.name + " (" + money(o.price) + ")")
                    .join(", ")}
                </small>
                {i.notes && <p>{i.notes}</p>}
              </div>
            ))}
            <div className="totals">
              <div>
                <span>Entrega</span>
                <b>{money(selected.deliveryFee)}</b>
              </div>
              <div>
                <span>Desconto</span>
                <b>{money(selected.discount)}</b>
              </div>
              <div className="grand">
                <span>Total</span>
                <b>{money(selected.total)}</b>
              </div>
            </div>
            <p>Pagamento: {selected.paymentMethod} · a receber / conferir</p>
            {selected.notes && <p>Observações: {selected.notes}</p>}
            {can(user.role, "dispatch") && selected.type === "DELIVERY" &&
              !["FINISHED", "CANCELED"].includes(selected.status) && (
                <CourierPicker
                  orderId={selected.id}
                  current={selected.courier?.id}
                  onSaved={() => void r.refresh()}
                />
              )}
            <h3>Histórico do pedido</h3>
            <ol className="timeline">
              {selected.events.map((e) => (
                <li key={e.id}>
                  {statusLabels[e.status]}
                  <small>{new Date(e.createdAt).toLocaleString("pt-BR")}</small>
                </li>
              ))}
            </ol>
            <div className="inline-actions">
              {selected.customer &&
                whatsappLink(
                  selected.customer.phone,
                  "Olá! Sobre seu pedido #" + selected.code,
                ) && (
                  <a
                    className="outline-btn"
                    href={whatsappLink(
                      selected.customer.phone,
                      "Olá! Sobre seu pedido #" + selected.code,
                    )!}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Conversar no WhatsApp
                  </a>
                )}
              {selected.status === "PREPARING" && selected.type === "DELIVERY" &&
                canChangeOrderStatus(user.role, "READY") && (
                  <button className="outline-btn" disabled={busy} onClick={() => void update(selected, "READY")}>
                    Pronto para despacho
                  </button>
                )}
              {["READY", "DELIVERING"].includes(selected.status) && canChangeOrderStatus(user.role, "FINISHED") && (
                <button className="primary-btn" disabled={busy} onClick={() => void update(selected, "FINISHED")}>
                  Finalizar pedido
                </button>
              )}
              {canChangeOrderStatus(user.role, "CANCELED") &&
                !["FINISHED", "CANCELED"].includes(selected.status) && (
                <button
                  className="danger-btn"
                  disabled={busy}
                  onClick={() => void update(selected, "CANCELED")}
                >
                  Cancelar pedido
                </button>
              )}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
