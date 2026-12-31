import { ApiError } from "@/lib/api";
import { cents, optionSelection } from "@/lib/menu-options";
export { cents } from "@/lib/menu-options";
type ProductPrice = { id: string; name: string; active: boolean; price: number | string | { toString(): string }; optionGroups: Parameters<typeof optionSelection>[0] };
export function priceItem(product: ProductPrice, quantity: number, optionIds: string[]) {
  if (!product.active) throw new ApiError(400, "UNAVAILABLE_PRODUCT", "Produto indisponível: " + product.name);
  let selected: ReturnType<typeof optionSelection>;
  try { selected = optionSelection(product.optionGroups, optionIds); }
  catch (e) { throw new ApiError(400, "OPTIONS", e instanceof Error ? e.message : "Opções inválidas."); }
  const unit = cents(product.price) + selected.reduce((sum, o) => sum + o.price, 0);
  return { productId: product.id, name: product.name, quantity, unitPrice: unit / 100, total: unit * quantity / 100,
    options: { create: selected.map(o => ({ name: o.name, price: o.price / 100 })) } };
}
