"use client";
import { Volume2 } from "lucide-react";
import { orderReceiptStyle, type OrderReceiptAppearance } from "@/lib/menu-appearance";
import { prepareConfirmationSound } from "@/lib/confirmation-sound";
import { useState } from "react";
import OrderConfirmation, { OrderSuccessMark } from "./order-confirmation";

export default function OrderReceiptSettings({
  value,
  onChange,
  trackingAvailable,
  shopName,
}: {
  value: OrderReceiptAppearance;
  onChange: (value: OrderReceiptAppearance) => void;
  shopName: string;
  trackingAvailable: boolean;
}) {
  const [preview, setPreview] = useState(false);
  return (
    <div className="stack receipt-settings">
      <label className="check-label">
        <input
          type="checkbox"
          checked={value.fullScreen}
          onChange={(e) => onChange({ ...value, fullScreen: e.target.checked })}
        />
        Mostrar confirmação em tela cheia
      </label>
      <div className="inline-actions">
        <label className="check-label">
          <input
            type="checkbox"
            checked={value.soundEnabled}
            onChange={(e) => onChange({ ...value, soundEnabled: e.target.checked })}
          />
          Tocar som quando o pedido for recebido
        </label>
        <button
          className="outline-btn"
          type="button"
          disabled={!value.soundEnabled}
          onClick={() => void prepareConfirmationSound(true)?.(true)}
        >
          <Volume2 size={17} aria-hidden="true" />
          Ouvir som
        </button>
      </div>
      <label className="check-label">
        <input
          type="checkbox"
          checked={value.trackingEnabled}
          disabled={!trackingAvailable && !value.trackingEnabled}
          onChange={(e) => onChange({ ...value, trackingEnabled: e.target.checked })}
        />
        Permitir que o cliente acompanhe o pedido
      </label>
      <p className="field-hint">
        {trackingAvailable
          ? "O acompanhamento aparece depois que o pedido é recebido. O link vale por 7 dias."
          : "O servidor precisa de uma chave para gerar links de acompanhamento."}
      </p>
      <div className="form-grid">
        <label>
          Fundo da confirmação
          <input
            type="color"
            value={value.backgroundColor}
            onChange={(e) => onChange({ ...value, backgroundColor: e.target.value })}
          />
        </label>
        <label>
          Cor do símbolo e do botão
          <input
            type="color"
            value={value.accentColor}
            onChange={(e) => onChange({ ...value, accentColor: e.target.value })}
          />
        </label>
      </div>
      <div className="receipt-settings-preview" style={orderReceiptStyle(value)}>
        <OrderSuccessMark />
        <strong>Pedido recebido</strong>
        <button type="button" className="receipt-button receipt-primary" onClick={() => {
          setPreview(true);
          void prepareConfirmationSound(value.soundEnabled)?.(true);
        }}>Testar confirmação</button>
      </div>
      {preview && <OrderConfirmation preview shopName={shopName} appearance={value}
        receipt={{ type: "DELIVERY", code: 27, paymentMethod: "Pix", total: 25.98 }}
        onClose={() => setPreview(false)} />}
    </div>
  );
}
