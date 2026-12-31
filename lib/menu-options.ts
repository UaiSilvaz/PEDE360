export const pricingModes = ["SUM", "MAX", "AVERAGE", "REMOVE"] as const;
export type PricingMode = (typeof pricingModes)[number];
type Price = number | string | { toString(): string };
type Option = { id: string; name: string; price: Price; active: boolean };
type Group = { id: string; name: string; min: number; max: number; required: boolean; pricingMode?: string; allowRepeat?: boolean; options: Option[] };
export const cents = (value: Price) => Math.round(Number(value.toString()) * 100);
export function optionSelection(groups: Group[], ids: string[], partial = false) {
  const known = new Set(groups.flatMap(g => g.options.filter(o => o.active).map(o => o.id)));
  if (ids.some(id => !known.has(id))) throw new Error("Opção inválida ou indisponível.");
  const result: { name: string; price: number }[] = [];
  for (const group of groups) {
    const byId = new Map(group.options.filter(o => o.active).map(o => [o.id, o]));
    const selected = ids.flatMap(id => { const option = byId.get(id); return option ? [option] : []; });
    const mode = group.pricingMode || "SUM";
    if ((!group.allowRepeat || mode === "REMOVE") && new Set(selected.map(o => o.id)).size !== selected.length)
      throw new Error("Opções repetidas em " + group.name + ".");
    if (selected.length > group.max || (!partial && selected.length < Math.max(group.min, group.required ? 1 : 0)))
      throw new Error("Confira suas escolhas em " + group.name + ".");
    const prices = selected.map(o => cents(o.price));
    if (mode === "REMOVE") result.push(...selected.map(o => ({ name: "Sem " + o.name, price: 0 })));
    else if (mode === "MAX" && selected.length) {
      const index = prices.indexOf(Math.max(...prices));
      result.push(...selected.map((o, i) => ({ name: o.name, price: i === index ? prices[i] : 0 })));
    } else if (mode === "AVERAGE" && selected.length) {
      const total = Math.round(prices.reduce((a,b) => a+b,0) / selected.length);
      let allocated = 0;
      result.push(...selected.map((o, i) => {
        const price = i === selected.length - 1 ? total - allocated : Math.floor(prices[i] / selected.length);
        allocated += price;
        return { name: o.name, price };
      }));
    } else result.push(...selected.map((o, i) => ({ name: o.name, price: prices[i] })));
  }
  return result;
}
export function menuUnitPrice(product: {price: Price; optionGroups: Group[]}, ids: string[]) {
  return (cents(product.price) + optionSelection(product.optionGroups, ids, true).reduce((sum, o) => sum + o.price, 0)) / 100;
}
