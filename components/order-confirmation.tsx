"use client";
import Link from "next/link";
import { Check, ChevronRight, MessageCircle } from "lucide-react";
import { money } from "@/lib/client";
import { typeLabels, type OrderReceipt } from "@/lib/view-types";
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
  preview = false,
  onClose,
}: {
  receipt: OrderReceipt;
  appearance: OrderReceiptAppearance;
  shopName: string;
  preview?: boolean;
  onClose: () => void;
}) {
  return (
    <Modal
      title={preview ? "Prévia · Pedido de exemplo" : "Pedido recebido"}
      className={appearance.fullScreen ? "receipt-dialog receipt-fullscreen" : "receipt-dialog"}
      style={orderReceiptStyle(appearance)}
      onClose={onClose}
    >
      <div className="receipt-content">
        <div className="receipt-summary" role="status">
          <OrderSuccessMark />
          <p className="receipt-order-number">Tudo certo!</p>
          <p><strong>{shopName}</strong> recebeu seu pedido.</p>
        </div>
        <dl className="receipt-total">
          <div><dt>Pedido</dt><dd>#{receipt.code}</dd></div>
          <div><dt>Modalidade</dt><dd>{typeLabels[receipt.type]}</dd></div>
          <div><dt>Pagamento escolhido</dt><dd>{receipt.paymentMethod}</dd></div>
          <div><dt>Total do pedido</dt><dd>{money(receipt.total)}</dd></div>
        </dl>
        <div className="receipt-actions">
          {preview && appearance.trackingEnabled && (
            <button type="button" className="receipt-button receipt-primary" disabled>
              Acompanhar pedido <ChevronRight size={18} aria-hidden="true" />
            </button>
          )}
          {preview && <button type="button" className="receipt-button" disabled>
            <MessageCircle size={18} aria-hidden="true" /> Enviar pedido pelo WhatsApp
          </button>}
          {!preview && receipt.trackingUrl && (
            <Link href={receipt.trackingUrl} prefetch={false} className="receipt-button receipt-primary">
              Acompanhar pedido
              <ChevronRight size={18} aria-hidden="true" />
            </Link>
          )}
          {!preview && receipt.whatsappUrl && (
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
            className={(preview ? appearance.trackingEnabled : receipt.trackingUrl) ? "receipt-button" : "receipt-button receipt-primary"}
            onClick={onClose}
          >
            {preview ? "Fechar prévia" : "Voltar ao cardápio"}
          </button>
        </div>
      </div>
    </Modal>
  );
}
