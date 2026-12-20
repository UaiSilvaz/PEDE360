import type { MenuAppearance } from "@/lib/menu-appearance";

export function menuAttributes(value: MenuAppearance) {
  return {
    "data-menu-layout": value.layout,
    "data-header": value.headerLayout,
    "data-align": value.headerAlign,
    "data-category": value.categoryLayout,
    "data-category-position": value.categoryPosition,
    "data-action": value.productAction,
    "data-cart": value.cartPlacement,
    "data-descriptions": value.showDescriptions,
    "data-background": value.backgroundStyle,
  };
}

export function MenuBackground({ value, backgroundUrl }: {
  value: MenuAppearance;
  backgroundUrl?: string | null;
}) {
  const url = value.backgroundAsset?.imageUrl ?? backgroundUrl;
  if (value.backgroundStyle !== "image" || !url) return null;
  return <div className="menu-background" aria-hidden="true"><img src={url} alt="" /></div>;
}
