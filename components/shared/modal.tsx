"use client";
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
export default function Modal({
  title,
  children,
  onClose,
  className = "",
  style,
  dismissible = true,
}: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  className?: string;
  style?: CSSProperties;
  dismissible?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={["modal", className].filter(Boolean).join(" ")}
      style={style}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(e) => {
        if (dismissible && e.target === e.currentTarget) onClose();
      }}
    >
      <div className="drawer-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" aria-label="Fechar" disabled={!dismissible} onClick={onClose}>
          ×
        </button>
      </div>
      {children}
    </dialog>
  );
}
