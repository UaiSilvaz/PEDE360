"use client";
import SoundToggle from "./sound-toggle";
import { playCue } from "@/lib/interaction-sound";
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Search, ShoppingBag, Plus, Minus, House, LayoutGrid } from "lucide-react";
import { api, money } from "@/lib/client";
import { orderSchema, type OrderInput } from "@/lib/schemas/order";
import type { Store, CatalogProduct, OrderReceipt } from "@/lib/view-types";
import Modal from "./shared/modal";
import { normalizePhone } from "@/lib/phone";
import { menuStyle, resolveAppearance, resolveOrderReceipt } from "@/lib/menu-appearance";
import { prepareConfirmationSound } from "@/lib/confirmation-sound";
import { menuAttributes, MenuBackground } from "./menu-surface";
import OrderConfirmation from "./order-confirmation";
import DeliveryAddressFields from "./delivery-address-fields";
import { normalizePlace } from "@/lib/geography/text";
type CartItem = {
  key: string;
  product: CatalogProduct;
  quantity: number;
  optionIds: string[];
  notes: string;
};
type Quote = {
  subtotal: number;
  deliveryFee: number;
  discount: number;
  total: number;
};
function itemPrice(item: CartItem) {
  return (
    Number(item.product.price) +
    item.product.optionGroups
      .flatMap((g) => g.options)
      .filter((o) => item.optionIds.includes(o.id))
      .reduce((s, o) => s + Number(o.price), 0)
  );
}
const ProductCard = memo(function ProductCard({
  product, disabled, quick, onOpen, onAdd,
}: {
  product: CatalogProduct;
  disabled: boolean;
  quick: boolean;
  onOpen: (item: CatalogProduct) => void;
  onAdd: (item: CatalogProduct, options: string[], notes: string) => void;
}) {
  const hasOptions = product.optionGroups.length > 0;
  const notice = disabled ? "store-closed-notice" : undefined;
  return (
    <article className="menu-product-card">
      <div>
        <h3>
          <button type="button" className="menu-product-name" disabled={disabled}
            aria-haspopup="dialog" aria-describedby={notice} onClick={() => onOpen(product)}>
            {product.name}
          </button>
        </h3>
        <p>{product.description}</p>
        <strong>{money(product.price)}</strong>
        {hasOptions && <small>Personalize seu pedido</small>}
      </div>
      <div className="product-photo">
        {product.imageUrl ? (
          <img src={product.imageUrl} loading="lazy" decoding="async" alt={product.name} />
        ) : (
          <span className="image-placeholder" aria-hidden="true">M</span>
        )}
        <button type="button" className="product-add-label"
          aria-label={"Adicionar " + product.name} disabled={disabled}
          aria-describedby={notice} aria-haspopup={quick && !hasOptions ? undefined : "dialog"}
          title={disabled ? "Loja fechada: pedidos indisponíveis no momento" : undefined}
          onClick={() => quick && !hasOptions ? onAdd(product, [], "") : onOpen(product)}>
          <Plus size={13} aria-hidden="true" />
          <span>Adicionar</span>
        </button>
      </div>
    </article>
  );
});

function ProductChoices({
  product,
  onAdd,
}: {
  product: CatalogProduct;
  onAdd: (optionIds: string[], notes: string) => void;
}) {
  const photos = [...new Set([product.imageUrl, ...(product.images ?? []).map((image) => image.url)].filter((url): url is string => !!url))];
  const [photo, setPhoto] = useState(0);
  const [ids, setIds] = useState<string[]>([]);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  return (
    <div className="stack">
      {photos.length > 0 && (
        <img
          className="product-detail-image"
          src={photos[photo]}
          alt={product.name}
        />
      )}
      {photos.length > 1 && (
        <div className="product-thumbnails">
          {photos.map((url, index) => (
            <button key={url} type="button" aria-pressed={photo === index}
              aria-label={"Foto " + (index + 1)} onClick={() => setPhoto(index)}>
              <img src={url} alt="" width={48} height={48} />
            </button>
          ))}
        </div>
      )}
      <p>{product.description}</p>
      {product.optionGroups.map((g) => (
        <fieldset className="option-editor" key={g.id}>
          <legend>
            {g.name} · {g.required ? "obrigatório" : "opcional"} ·{" "}
            {Math.max(g.min, g.required ? 1 : 0)} a {g.max}
          </legend>
          {g.options.map((o) => (
            <label className="option-choice" key={o.id}>
              <input
                type="checkbox"
                checked={ids.includes(o.id)}
                onChange={(e) => {
                  setError("");
                  if (!e.target.checked)
                    setIds(ids.filter((id) => id !== o.id));
                  else if (g.max === 1)
                    setIds([
                      ...ids.filter(
                        (id) => !g.options.some((x) => x.id === id),
                      ),
                      o.id,
                    ]);
                  else if (
                    g.options.filter((x) => ids.includes(x.id)).length < g.max
                  )
                    setIds([...ids, o.id]);
                  else setError("Escolha no máximo " + g.max + " em " + g.name);
                }}
              />
              <span>{o.name}</span>
              <strong>+ {money(o.price)}</strong>
            </label>
          ))}
        </fieldset>
      ))}
      <label>
        Observações do item
        <textarea
          maxLength={500}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Como você prefere este item?"
        />
      </label>
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <button
        className="primary-btn full"
        onClick={() => {
          for (const g of product.optionGroups) {
            const n = g.options.filter((o) => ids.includes(o.id)).length;
            if (n < Math.max(g.min, g.required ? 1 : 0) || n > g.max) {
              setError("Confira suas escolhas em " + g.name);
              return;
            }
          }
          onAdd(ids, notes);
        }}
      >
        Adicionar ·{" "}
        {money(
          Number(product.price) +
            product.optionGroups
              .flatMap((g) => g.options)
              .filter((o) => ids.includes(o.id))
              .reduce((s, o) => s + Number(o.price), 0),
        )}
      </button>
    </div>
  );
}
function Checkout({
  items,
  store,
  admin,
  conversationId,
  onConfirmed,
  onSubmittingChange,
}: {
  items: CartItem[];
  store: Store;
  admin: boolean;
  conversationId?: string;
  onConfirmed: (receipt: OrderReceipt) => void;
  onSubmittingChange: (submitting: boolean) => void;
}) {
  const [step, setStep] = useState(1);
  const [review, setReview] = useState<{ input: OrderInput; quote: Quote }>();
  const confirming = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    trigger,
    control,
    setValue,
    formState: { errors },
  } = useForm<z.input<typeof orderSchema>, unknown, OrderInput>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      idempotencyKey: crypto.randomUUID(),
      type: "PICKUP",
      deliveryZoneId:
        store.deliveryZones.length === 1 ? store.deliveryZones[0].id : "",
      paymentMethod: store.paymentMethods[0] as OrderInput["paymentMethod"],
      name: "",
      phone: "",
      street: "",
      cityId: store.deliveryCityId || "",
      city: store.deliveryCity || "",
      state: store.deliveryState || "",
      number: "",
      neighborhood: "",
      complement: "",
      reference: "",
      notes: "",
      coupon: "",
      whatsappConsent: false,
      conversationId,
      items: items.map((i) => ({
        productId: i.product.id,
        quantity: i.quantity,
        optionIds: i.optionIds,
        notes: i.notes,
      })),
    },
  });
  const type = useWatch({ control, name: "type" });
  const payment = useWatch({ control, name: "paymentMethod" });
  const cityId = useWatch({ control, name: "cityId" }) || "";
  const city = useWatch({ control, name: "city" }) || "";
  const state = useWatch({ control, name: "state" }) || "";
  const neighborhood = useWatch({ control, name: "neighborhood" }) || "";
  const street = useWatch({ control, name: "street" }) || "";
  useEffect(() => {
    const match = store.deliveryZones.find(
      (zone) => normalizePlace(zone.name) === normalizePlace(neighborhood),
    );
    if (match) setValue("deliveryZoneId", match.id);
  }, [neighborhood, store.deliveryZones, setValue]);
  const endpoint = admin
    ? "/api/orders"
    : "/api/store/" + store.slug + "/orders";
  const quote = handleSubmit(async (input) => {
    setBusy(true);
    setError("");
    try {
      const quote = await api<Quote>(endpoint + "?quote=true", {
        method: "POST",
        body: JSON.stringify(input),
      });
      setReview({ input, quote });
      setStep(4);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  });
  async function confirmOrder() {
    if (!review || busy || confirming.current) return;
    confirming.current = true;
    setBusy(true);
    setError("");
    onSubmittingChange(true);
    const completeSound = prepareConfirmationSound(
      !admin && resolveOrderReceipt(store.appearance).soundEnabled,
    );
    try {
      const receipt = await api<OrderReceipt>(endpoint, {
        method: "POST",
        body: JSON.stringify(review.input),
      });
      onConfirmed(receipt);
      void completeSound?.(true);
    } catch (e) {
      void completeSound?.(false);
      setError((e as Error).message);
    } finally {
      confirming.current = false;
      onSubmittingChange(false);
      setBusy(false);
    }
  }
  return (
    <form
      className="stack"
      noValidate={step === 1}
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          step === 1 &&
          !(await trigger(["name", "phone", "cpf"], { shouldFocus: true }))
        ) {
          return;
        }
        if (step === 3) void quote();
        else if (step === 4) void confirmOrder();
        else setStep(step + 1);
      }}
    >
      <div className="checkout-steps">
        {["Identificação", "Entrega ou retirada", "Pagamento", "Revisão"].map(
          (name, i) => (
            <span className={step === i + 1 ? "active" : ""} key={name}>
              {i + 1}. {name}
            </span>
          ),
        )}
      </div>
      <div className="form-grid" hidden={step !== 1}>
        <label>
          Nome
          <input
            required
            autoComplete="name"
            aria-label="Nome"
            aria-invalid={!!errors.name}
            aria-describedby={errors.name ? "checkout-name-error" : undefined}
            {...register("name")}
          />
          {errors.name && <span id="checkout-name-error" className="field-error" role="alert">{errors.name.message}</span>}
        </label>
        <label>
          Telefone / WhatsApp
          <input
            required
            type="tel"
            autoComplete="tel"
            placeholder="(17) 99999-9999"
            aria-label="Telefone / WhatsApp"
            aria-invalid={!!errors.phone}
            aria-describedby={errors.phone ? "checkout-phone-error" : undefined}
            {...register("phone", { setValueAs: normalizePhone })}
          />
          {errors.phone && <span id="checkout-phone-error" className="field-error" role="alert">{errors.phone.message}</span>}
        </label>
        <label>
          CPF (opcional)
          <input
            inputMode="numeric"
            maxLength={14}
            aria-label="CPF (opcional)"
            aria-invalid={!!errors.cpf}
            aria-describedby={errors.cpf ? "checkout-cpf-error" : undefined}
            {...register("cpf", { setValueAs: (value: string) => value.replace(/\D/g, "") })}
          />
          {errors.cpf && <span id="checkout-cpf-error" className="field-error" role="alert">{errors.cpf.message}</span>}
        </label>
        <label className="span-2 check-label">
          <input type="checkbox" {...register("whatsappConsent")} /> Quero
          receber atualizações deste pedido pelo WhatsApp.
        </label>
      </div>
      <div className="form-grid" hidden={step !== 2}>
        <label>
          Como receber
          <select aria-label="Como receber" {...register("type")}>
            <option value="PICKUP">Retirada</option>
            <option value="DELIVERY">Entrega</option>
            {admin && (
              <>
                <option value="TABLE">Mesa</option>
                <option value="SCHEDULED">Retirada agendada</option>
              </>
            )}
          </select>
        </label>
        {type === "DELIVERY" && (
          <>
            <label>
              Taxa de entrega
              <select
                aria-label="Taxa de entrega"
                {...register("deliveryZoneId")}
              >
                <option value="">Selecione</option>
                {store.deliveryZones.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.name} · {money(z.fee)}
                  </option>
                ))}
              </select>
            </label>
            <DeliveryAddressFields
              store={store}
              value={{ cityId, city, state, neighborhood, street }}
              onChange={(values) => {
                for (const key of [
                  "cityId",
                  "city",
                  "state",
                  "neighborhood",
                  "street",
                ] as const)
                  if (values[key] !== undefined)
                    setValue(key, values[key], { shouldDirty: true });
              }}
            />
            <label>
              Número
              <input {...register("number")} />
            </label>
            <label>
              Complemento
              <input {...register("complement")} />
            </label>
            <label>
              Referência
              <input {...register("reference")} />
            </label>
          </>
        )}
        {type === "TABLE" && (
          <label>
            Mesa
            <input {...register("tableNumber")} />
          </label>
        )}
        {type === "SCHEDULED" && (
          <label>
            Retirada em
            <input
              type="datetime-local"
              {...register("scheduledAt", {
                setValueAs: (v) => (v ? new Date(v).toISOString() : undefined),
              })}
            />
          </label>
        )}
        {type === "PICKUP" && (
          <p>{store.address || "Retirada no estabelecimento."}</p>
        )}
      </div>
      <div className="form-grid" hidden={step !== 3}>
        <label>
          Forma de pagamento
          <select {...register("paymentMethod")}>
            {store.paymentMethods.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </select>
        </label>
        {payment === "Dinheiro" && (
          <label>
            Troco para (opcional)
            <input
              type="number"
              min="0"
              step=".01"
              {...register("cashChangeFor", {
                setValueAs: (v) => (v === "" ? undefined : Number(v)),
              })}
            />
          </label>
        )}
        <label>
          Cupom
          <input {...register("coupon")} />
        </label>
        <label className="span-2">
          Observações
          <textarea {...register("notes")} />
        </label>
        <p className="muted span-2">
          Pagamento na entrega ou retirada. Esta etapa não cobra cartão nem gera
          Pix.
        </p>
      </div>
      {step === 4 && review && (
        <div>
          <h3>Confira seu pedido</h3>
          {items.map((i) => (
            <p key={i.key}>
              {i.quantity}x {i.product.name} ·{" "}
              {money(itemPrice(i) * i.quantity)}
            </p>
          ))}
          <p>
            {review.input.name} · {review.input.phone}
          </p>
          <p>
            {review.input.type === "DELIVERY"
              ? review.input.street +
                ", " +
                review.input.number +
                " — " +
                review.input.neighborhood +
                (review.input.city
                  ? " — " + review.input.city + "/" + review.input.state
                  : "")
              : "Retirada / atendimento no estabelecimento"}
          </p>
          <p>Pagamento: {review.input.paymentMethod}</p>
          <div className="totals">
            <div>
              <span>Subtotal</span>
              <b>{money(review.quote.subtotal)}</b>
            </div>
            <div>
              <span>Entrega</span>
              <b>{money(review.quote.deliveryFee)}</b>
            </div>
            <div>
              <span>Desconto</span>
              <b>{money(review.quote.discount)}</b>
            </div>
            <div className="grand">
              <span>Total</span>
              <b>{money(review.quote.total)}</b>
            </div>
          </div>
        </div>
      )}
      {step !== 1 && Object.keys(errors).length > 0 && (
        <p className="field-error" role="alert">
          {Object.values(errors)
            .map((e) => e?.message)
            .filter(Boolean)
            .join(" · ") || "Confira os dados nas etapas anteriores."}
        </p>
      )}
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      <div className="inline-actions">
        {step > 1 && (
          <button
            className="outline-btn"
            type="button"
            disabled={busy}
            onClick={() => {
              setStep(step - 1);
              setReview(undefined);
              setError("");
            }}
          >
            Voltar
          </button>
        )}
        <button className="primary-btn" disabled={busy}>
          {busy
            ? "Aguarde…"
            : step === 4
              ? "Confirmar pedido"
              : step === 3
                ? "Revisar pedido"
                : "Continuar"}
        </button>
      </div>
    </form>
  );
}
export default function Storefront({
  store,
  admin = false,
  conversationId,
  preview = false,
}: {
  store: Store;
  preview?: boolean;
  admin?: boolean;
  conversationId?: string;
}) {
  const [category, setCategory] = useState("");
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selected, setSelected] = useState<CatalogProduct>();
  const [cartOpen, setCartOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [checkoutSubmitting, setCheckoutSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<OrderReceipt>();
  const menuAppearance = useMemo(() => resolveAppearance(store.appearance, store.primaryColor),
    [store.appearance, store.primaryColor]);
  const style = useMemo(() => admin ? undefined : menuStyle(menuAppearance), [admin, menuAppearance]);
  const dock = !admin && menuAppearance.cartPlacement === "dock" && menuAppearance.dockShortcuts.length > 0;
  const searchInput = useRef<HTMLInputElement>(null);
  const filters = useRef<HTMLDivElement>(null);
  const iceCream = !admin && menuAppearance.segment === "ice-cream";
  const list = useMemo(() => {
    if (!category && !query) return store.products;
    const term = query.toLowerCase();
    return store.products.filter((p) =>
      (!category || p.categoryId === category) &&
      (!term || (p.name + " " + (p.description ?? "")).toLowerCase().includes(term)));
  }, [store.products, category, query]);
  const count = cart.reduce((n, i) => n + i.quantity, 0);
  const total = cart.reduce((n, i) => n + itemPrice(i) * i.quantity, 0);
  const openProduct = useCallback((product: CatalogProduct) => {
    playCue("open");
    setSelected(product);
  }, []);
  const add = useCallback((product: CatalogProduct, optionIds: string[], notes: string) => {
    playCue("add");
    const key = JSON.stringify([product.id, [...optionIds].sort(), notes]);
    setCart((items) => {
      const existing = items.find((i) => i.key === key);
      return existing
        ? items.map((i) =>
            i.key === key
              ? { ...i, quantity: Math.min(99, i.quantity + 1) }
              : i,
          )
        : [...items, { key, product, optionIds, notes, quantity: 1 }];
    });
    setSelected(undefined);
    toast.success("Item adicionado.");
  }, []);
  function quantity(key: string, delta: number) {
    playCue(delta > 0 ? "add" : "remove");
    setCart((items) =>
      items
        .map((i) =>
          i.key === key
            ? { ...i, quantity: Math.min(99, i.quantity + delta) }
            : i,
        )
        .filter((i) => i.quantity > 0),
    );
  }
  return (
    <div
      className={admin ? "pos-store" : preview ? "storefront custom-menu studio-menu menu-preview" : "storefront custom-menu"}
      {...(!admin && menuAttributes(menuAppearance))}
      data-placement={admin ? undefined : menuAppearance.cartPlacement}
      data-segment={admin ? undefined : menuAppearance.segment}
      style={style}
    >
      {!admin && (
        <>
          <MenuBackground value={menuAppearance} backgroundUrl={store.backgroundUrl} />
          <div className="store-cover">
            {store.coverUrl && (
              <img src={store.coverUrl} alt={"Capa de " + store.name} />
            )}
            {!store.coverUrl && <span className="store-cover-label">PEDE360</span>}
          </div>
          <section className="store-profile">
            <div className="store-logo">
              {store.logoUrl ? (
                <img src={store.logoUrl} alt={"Logo de " + store.name} />
              ) : (
                <img src="/brand/PEDE360.png" alt="PEDE360" />
              )}
            </div>
            <div>
              <h1>{store.name}</h1>
              <p>{store.description}</p>
              <div className="store-meta">
                <span className={store.isOpen ? "open-pill" : "closed-pill"}>
                  {store.isOpen ? "Aberto agora" : "Fechado"}
                </span>
                <span>{store.estimatedTime}</span>
                <span>Entrega mín. {money(store.deliveryMinimum || 0)}</span>
              </div>
            </div>
          </section>
          {!store.isOpen && (
            <div
              id="store-closed-notice"
              className="store-closed-notice"
              role="status"
            >
              <strong>Loja fechada no momento</strong>
              <p>
                Você pode consultar o cardápio. Os botões de adicionar serão
                liberados quando a loja abrir para pedidos.
              </p>
            </div>
          )}
        </>
      )}
      <div ref={filters} className={!admin && menuAppearance.stickyFilters ? "menu-filters sticky" : "menu-filters"}>
      <div className="store-search">
        <Search size={18} />
        <input
          ref={searchInput}
          aria-label="Buscar no cardápio"
          placeholder={iceCream ? "Buscar sabores, açaí ou sobremesas" : "Encontre seu próximo favorito"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        {!admin && <SoundToggle />}
      </div>
      <div className="store-cats">
        <button
          className={!category ? "active" : ""}
          onClick={() => setCategory("")}
        >
          Todos
        </button>
        {store.categories.map((c) => (
          <button
            key={c.id}
            className={category === c.id ? "active" : ""}
            onClick={() => setCategory(c.id)}
          >
            {c.imageUrl && (
              <img src={c.imageUrl} loading="lazy" decoding="async" alt="" width={22} height={22} />
            )}{" "}
            {c.name}
          </button>
        ))}
      </div>
      </div>
      <main className="store-products" data-featured={admin ? "top" : menuAppearance.featuredPosition}>
        {(admin || menuAppearance.showFeatured) && !category && !query && store.products.some((p) => p.featured) && (
          <section className="menu-featured">
            <h2>{iceCream ? "Sabores em destaque" : "Escolhas da casa"}</h2>
            <div className="featured-scroll">
              {store.products
                .filter((p) => p.featured)
                .map((p) => (
                  <button
                    className="featured-card"
                    key={p.id}
                    disabled={!store.isOpen && !admin}
                    title={
                      !store.isOpen && !admin
                        ? "Loja fechada: pedidos indisponíveis no momento"
                        : undefined
                    }
                    aria-describedby={
                      !store.isOpen && !admin
                        ? "store-closed-notice"
                        : undefined
                    }
                    onClick={() => openProduct(p)}
                  >
                    {p.imageUrl ? (
                      <img src={p.imageUrl} alt={p.name} loading="lazy" decoding="async" />
                    ) : (
                      <span className="image-placeholder">PEDE360</span>
                    )}
                    <b>{p.name}</b>
                    <strong>{money(p.price)}</strong>
                  </button>
                ))}
            </div>
          </section>
        )}
        <section>
          <h2>
            {category
              ? store.categories.find((c) => c.id === category)?.name
              : "Produtos"}
          </h2>
          <div className="store-product-list">
            {list.map((p) => (
              <ProductCard key={p.id} product={p} disabled={!admin && !store.isOpen}
                quick={!admin && menuAppearance.quickAdd} onOpen={openProduct} onAdd={add} />
            ))}
          </div>
          {!list.length && (
            <p className="empty-state">Nenhum produto encontrado.</p>
          )}
        </section>
      </main>
      {dock && (
        <nav className="menu-dock" aria-label="Atalhos do cardápio">
          {menuAppearance.dockShortcuts.map((key) => (
            <button type="button" key={key} onClick={() => {
              if (key === "home") {
                setCategory("");
                setQuery("");
                window.scrollTo(0, 0);
              } else {
                filters.current?.scrollIntoView({ block: "start" });
                if (key === "search") searchInput.current?.focus();
                else filters.current?.querySelector("button")?.focus({ preventScroll: true });
              }
            }}>
              {key === "home" ? <House size={18} /> : key === "search" ? <Search size={18} /> : <LayoutGrid size={18} />}
              {{ home: "Início", categories: "Categorias", search: "Buscar" }[key]}
            </button>
          ))}
        </nav>
      )}
      {preview && (
        <div className={dock ? "floating-cart above-dock" : "floating-cart"}>
          <ShoppingBag size={18} /> {menuAppearance.cartLabel || "Ver pedido"} <strong>{money(store.products[0]?.price ?? 0)}</strong>
        </div>
      )}
      {count > 0 && (
        <button
          className={dock ? "floating-cart above-dock" : "floating-cart"}
          onClick={() => {
            setCheckout(false);
            playCue("open");
            setCartOpen(true);
          }}
        >
          <span>
            <ShoppingBag size={18} />
            <b>{count} itens</b>
          </span>
          <strong>{money(total)} · {admin ? "Ver pedido" : menuAppearance.cartLabel.trim() || "Ver pedido"}</strong>
        </button>
      )}
      {selected && (
        <Modal className="product-window" title={selected.name} onClose={() => setSelected(undefined)}>
          <ProductChoices
            product={selected}
            onAdd={(ids, notes) => add(selected, ids, notes)}
          />
        </Modal>
      )}
      {cartOpen && (
        <Modal
          title={checkout ? "Finalizar pedido" : "Seu carrinho"}
          dismissible={!checkoutSubmitting}
          onClose={() => {
            setCartOpen(false);
            setCheckout(false);
          }}
        >
          {checkout ? (
            <Checkout
              store={store}
              admin={admin}
              conversationId={conversationId}
              items={cart}
              onConfirmed={(order) => {
                setCart([]);
                setCartOpen(false);
                setCheckout(false);
                setReceipt(order);
              }}
              onSubmittingChange={setCheckoutSubmitting}
            />
          ) : (
            <div className="stack">
              {cart.map((i) => (
                <div className="cart-line" key={i.key}>
                  <div>
                    <b>{i.product.name}</b>
                    <small>
                      {i.product.optionGroups
                        .flatMap((g) => g.options)
                        .filter((o) => i.optionIds.includes(o.id))
                        .map((o) => o.name)
                        .join(", ")}
                    </small>
                    <small>{i.notes}</small>
                    <strong>{money(itemPrice(i) * i.quantity)}</strong>
                  </div>
                  <div className="qty">
                    <button
                      aria-label="Diminuir quantidade"
                      onClick={() => quantity(i.key, -1)}
                    >
                      <Minus size={14} />
                    </button>
                    <span>{i.quantity}</span>
                    <button
                      aria-label="Aumentar quantidade"
                      onClick={() => quantity(i.key, 1)}
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              ))}
              {!cart.length && <p>Carrinho vazio.</p>}
              <div className="grand">
                <span>Subtotal</span>
                <b>{money(total)}</b>
              </div>
              <button
                className="primary-btn"
                disabled={!cart.length}
                onClick={() => { playCue("open"); setCheckout(true); }}
              >
                Continuar para identificação
              </button>
            </div>
          )}
        </Modal>
      )}
      {receipt && (
        <OrderConfirmation
          receipt={receipt}
          appearance={resolveOrderReceipt(store.appearance)}
          shopName={store.name}
          onClose={() => setReceipt(undefined)}
        />
      )}
    </div>
  );
}
