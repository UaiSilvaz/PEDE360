"use client";
import { useEffect, useRef, useState } from "react";
import { Monitor, Smartphone } from "lucide-react";
import { money } from "@/lib/client";
import { type MenuAppearance, menuStyle } from "@/lib/menu-appearance";
import type { Store } from "@/lib/view-types";
import { useResource } from "./shared/resource";
import Storefront from "./storefront";

export type PreviewInfo = {
  slug: string;
  name: string;
  description?: string;
  logoUrl?: string | null;
  coverUrl?: string | null;
  backgroundUrl?: string | null;
};
export type PreviewMode = "Cardápio" | "Produto" | "Carrinho";

export default function MenuPreview({ value, info, mode, onMode }: {
  value: MenuAppearance;
  info: PreviewInfo;
  mode: PreviewMode;
  onMode: (mode: PreviewMode) => void;
}) {
  const { data, error, refresh } = useResource<Store>("/api/store/" + encodeURIComponent(info.slug));
  const [desktop, setDesktop] = useState(false);
  const [zoom, setZoom] = useState("fit");
  const board = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(0.6);
  const width = desktop ? 1280 : 390;
  const height = desktop ? 800 : 780;
  const scale = zoom === "fit" ? fit : Number(zoom);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const rect = entry.contentRect;
      setFit(Math.max(0.1, Math.min(1, rect.width / width, rect.height / height)));
    });
    if (board.current) observer.observe(board.current);
    return () => observer.disconnect();
  }, [width, height]);
  const product = data?.products[0] ?? {
    id: "sample", name: "Burger da casa", description: "Queijo e molho da casa",
    imageUrl: "/landing/burger.jpg", price: 29.9, featured: true, active: true,
    categoryId: null, optionGroups: [],
  };
  const price = money(product.price);
  return (
    <aside className="studio-preview" aria-label="Prévia do cardápio">
      <div className="studio-toolbar">
        <button type="button" aria-pressed={!desktop} onClick={() => setDesktop(false)}><Smartphone size={16} /> Celular</button>
        <button type="button" aria-pressed={desktop} onClick={() => setDesktop(true)}><Monitor size={16} /> Computador</button>
        <label>Zoom
          <select value={zoom} onChange={(e) => setZoom(e.target.value)}>
            <option value="fit">Ajustar</option>
            {[0.4, 0.5, 0.75, 1, 1.25].map((n) => <option key={n} value={n}>{n * 100}%</option>)}
          </select>
        </label>
      </div>
      <div className="studio-toolbar">
        {(["Cardápio", "Produto", "Carrinho"] as const).map((item) =>
          <button type="button" key={item} aria-pressed={mode === item} onClick={() => onMode(item)}>{item}</button>)}
        <small>{width} × {height}</small>
      </div>
      <div className="studio-board" ref={board}>
        <div style={{ width: width * scale, height: height * scale, overflow: "hidden", margin: "auto" }}>
          <div className={desktop ? "studio-screen" : "studio-screen phone"}
            style={{ width, height, transform: "scale(" + scale + ")", ...menuStyle(value) }}>
            {data && <div className="studio-scroll">
              <div inert>
                <Storefront preview store={{ ...data, logoUrl: info.logoUrl ?? null, coverUrl: info.coverUrl ?? null,
                  backgroundUrl: info.backgroundUrl, name: info.name || "Sua loja",
                  description: info.description ?? null, appearance: value, isOpen: true,
                  products: data.products.length ? data.products : [product] }} />
              </div>
            </div>}
            {!data && (error ? <button type="button" onClick={() => void refresh()}>Recarregar prévia</button> : <p>Carregando prévia…</p>)}
            {mode !== "Cardápio" && (
              <div className="custom-menu studio-dialog">
                <div className={mode === "Produto" ? "modal product-window" : "modal"}>
                  <h3>{mode === "Produto" ? product.name : "Seu carrinho"}</h3>
                  {mode === "Produto" ? (
                    <>
                      {product.imageUrl && <img src={product.imageUrl} className="product-detail-image" alt="" />}
                      <p>{product.description}</p>
                      <label>Observações do item<textarea readOnly /></label>
                    </>
                  ) : <p>1 × {product.name}</p>}
                  <div className="primary-btn">{mode === "Produto" ? "Adicionar" : "Continuar"} · {price}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </aside>
  );
}
