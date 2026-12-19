"use client";
import Link from "next/link";
import { Check, ChevronRight, MessageCircle } from "lucide-react";
import { money } from "@/lib/client";
import type { OrderReceipt } from "@/lib/view-types";
import {
  orderReceiptStyle,
  type OrderReceiptAppearance,
} from "@/lib/menu-appearance";
import Modal from "./shared/modal";

export function OrderSuccessMark() {
  return (
    <span className="receipt-success-mark" aria-hidden="true">
      <Check size={38} strokeWidth={2.6} />
    </span>
  );
}

export default function OrderConfirmation({
  receipt,
  appearance,
  shopName,
  onClose,
}: {
  receipt: OrderReceipt;
  appearance: OrderReceiptAppearance;
  shopName: string;
  onClose: () => void;
}) {
  return (
    <Modal
      title="Pedido recebido"
      className={appearance.fullScreen ? "receipt-dialog receipt-fullscreen" : "receipt-dialog"}
      style={orderReceiptStyle(appearance)}
      onClose={onClose}
    >
      <div className="receipt-content">
        <div className="receipt-summary" role="status">
          <OrderSuccessMark />
          <p className="receipt-order-number">Pedido #{receipt.code}</p>
          <p><strong>{shopName}</strong> recebeu o seu pedido.</p>
        </div>
        <dl className="receipt-total">
          <dt>Total do pedido</dt>
          <dd>{money(receipt.total)}</dd>
        </dl>
        <p className="receipt-payment">O pagamento segue a forma escolhida no pedido.</p>
        <div className="receipt-actions">
          {receipt.trackingUrl && (
            <Link href={receipt.trackingUrl} prefetch={false} className="receipt-button receipt-primary">
              Acompanhar pedido
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          )}
          {receipt.whatsappUrl && (
            <a
              className="receipt-button"
              href={receipt.whatsappUrl}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={18} aria-hidden="true" />
              Enviar pedido pelo WhatsApp
            </a>
          )}
          <button
            type="button"
            className={receipt.trackingUrl ? "receipt-button" : "receipt-button receipt-primary"}
            onClick={onClose}
          >
            Voltar ao cardápio
          </button>
        </div>
      </div>
    </Modal>
  );
}
