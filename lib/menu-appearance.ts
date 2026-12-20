import { z } from "zod";
import type { CSSProperties } from "react";
const hex = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, "Use uma cor no formato #RRGGBB.");
export const orderReceiptSchema = z.object({
  backgroundColor: hex.default("#ffffff"),
  accentColor: hex.default("#15783d"),
  fullScreen: z.boolean().default(true),
  soundEnabled: z.boolean().default(true),
  trackingEnabled: z.boolean().default(false),
});
export type OrderReceiptAppearance = z.output<typeof orderReceiptSchema>;
const defaultOrderReceipt = orderReceiptSchema.parse({});

const percent = z.number().int().min(0).max(100);
const blur = z.number().int().min(0).max(40);
const productWindow = z.object({
  radius: z.number().int().min(0).max(40).nullable().default(null),
  opacity: percent.nullable().default(null),
  photoFit: z.enum(["contain", "cover"]).default("contain"),
  photoColor: hex.nullable().default(null),
  borderColor: hex.nullable().default(null),
  borderWidth: z.number().int().min(0).max(8).default(1),
  photoOpacity: percent.default(100),
  backgroundColor: hex.nullable().default(null),
});

export const menuAppearanceSchema = z.object({
  receipt: orderReceiptSchema.optional(),
  layout: z.enum(["list", "photos", "gallery", "compact"]).default("list"),
  segment: z.string().max(50).optional(),
  productLayout: z.enum(["list", "grid", "gallery", "compact"]).optional(),
  productWindow: productWindow.default(productWindow.parse({})),
  headerLayout: z.enum(["cover", "compact", "plain", "side"]).default("cover"),
  headerAlign: z.enum(["left", "center"]).default("left"),
  logoSize: z.number().int().min(40).max(180).default(76),
  logoRadius: z.number().int().min(0).max(50).default(24),
  coverOverlay: percent.default(0),
  contentWidth: z.enum(["narrow", "normal", "wide"]).default("normal"),
  titleFont: z.enum(["inherit", "manrope", "bricolage", "classic"]).default("inherit"),
  titleScale: z.enum(["small", "balanced", "large"]).default("balanced"),
  priceColor: hex.optional(),
  mutedTextColor: hex.optional(),
  borderColor: hex.optional(),
  backgroundStyle: z.enum(["solid", "gradient", "image"]).default("solid"),
  backgroundSecondaryColor: hex.default("#e4f5e9"),
  backgroundOverlay: percent.default(80),
  iconAsset: z.object({ imageKey: z.string(), imageUrl: z.string() }).nullable().optional(),
  backgroundAsset: z.object({ imageKey: z.string(), imageUrl: z.string() }).nullable().optional(),
  surfaceOpacity: percent.default(100),
  surfaceBlur: blur.default(0),
  fieldOpacity: percent.default(100),
  modalBlur: blur.default(0),
  modalOpacity: percent.default(100),
  backdropOpacity: percent.default(65),
  categoryLayout: z.enum(["pills", "tabs", "tiles"]).default("pills"),
  categoryPosition: z.enum(["before-search", "after-search"]).default("after-search"),
  featuredPosition: z.enum(["top", "bottom"]).default("top"),
  stickyFilters: z.boolean().default(false),
  showFeatured: z.boolean().default(true),
  showDescriptions: z.boolean().default(true),
  quickAdd: z.boolean().default(false),
  productAction: z.enum(["inline", "full", "icon"]).default("inline"),
  imageRadius: z.number().int().min(0).max(40).default(12),
  cardShadow: z.enum(["none", "soft", "strong"]).default("none"),
  buttonShadow: z.boolean().default(false),
  cartLabel: z.string().max(28).default("Ver pedido"),
  cartPlacement: z.enum(["floating", "dock", "top"]).default("floating"),
  dockShortcuts: z.array(z.enum(["home", "categories", "search"])).max(3)
    .default(["home", "categories", "search"]),
  backgroundColor: hex.default("#f5f9f6"),
  surfaceColor: hex.default("#ffffff"),
  textColor: hex.default("#192e20"),
  buttonColor: hex.default("#078832"),
  buttonTextColor: hex.default("#ffffff"),
  coverColor: hex.default("#18d058"),
  fontFamily: z.enum(["modern", "rounded", "classic"]).default("modern"),
  fontSize: z.number().int().min(14).max(20).default(16),
  boldTitles: z.boolean().default(true),
  boldText: z.boolean().default(false),
  italicText: z.boolean().default(false),
  boldButtons: z.boolean().default(true),
  buttonRadius: z.number().int().min(0).max(30).default(12),
  cardRadius: z.number().int().min(0).max(24).default(12),
  buttonStyle: z.enum(["filled", "outline"]).default("filled"),
});
export type MenuAppearance = z.output<typeof menuAppearanceSchema>;
export const defaultAppearance = menuAppearanceSchema.parse({});
export function resolveAppearance(
  value: unknown,
  primaryColor?: string,
): MenuAppearance {
  const input =
    value && typeof value === "object" && !Array.isArray(value) ? value : {};
  // Older deployments saved productLayout. A single invalid field must
  // never reset the rest of a merchant's theme.
  const source: Record<string, unknown> = { ...input };
  if (!source.layout && source.productLayout)
    source.layout = source.productLayout === "grid" ? "photos" : source.productLayout;
  if (!source.buttonColor && primaryColor) source.buttonColor = primaryColor;
  const parsed = menuAppearanceSchema.safeParse(source);
  if (parsed.success) return parsed.data;
  const valid = Object.fromEntries(
    Object.entries(menuAppearanceSchema.shape).filter(([key, schema]) =>
      key in source && schema.safeParse(source[key]).success,
    ).map(([key]) => [key, source[key]]),
  );
  return menuAppearanceSchema.parse(valid);
}
export function contrastRatio(first: string, second: string) {
  function luminance(hex: string) {
    const rgb = [1, 3, 5]
      .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
      .map((n) => (n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4));
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
  }
  const a = luminance(first),
    b = luminance(second);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}
export function resolveOrderReceipt(appearance: unknown): OrderReceiptAppearance {
  const receipt =
    appearance && typeof appearance === "object" && "receipt" in appearance
      ? appearance.receipt
      : undefined;
  const parsed = orderReceiptSchema.safeParse(receipt ?? {});
  return parsed.success ? parsed.data : { ...defaultOrderReceipt };
}

function foregroundFor(background: string) {
  if (contrastRatio("#111a15", background) >= 4.5) return "#111a15";
  return contrastRatio("#ffffff", background) >= 4.5 ? "#ffffff" : "#000000";
}

export function orderReceiptStyle(appearance: OrderReceiptAppearance): CSSProperties {
  const { backgroundColor, accentColor } = appearance;
  const textColor = foregroundFor(backgroundColor);
  const accent =
    contrastRatio(accentColor, backgroundColor) >= 3 ? accentColor : textColor;
  return {
    "--receipt-bg": backgroundColor,
    "--receipt-tint": mixColor(accent, 0.075, backgroundColor),
    "--receipt-text": textColor,
    "--receipt-accent": accent,
    "--receipt-accent-text": foregroundFor(accent),
  } as CSSProperties;
}

function mixColor(first: string, firstWeight: number, second: string) {
  const channels = [1, 3, 5].map((index) => {
    const start = parseInt(first.slice(index, index + 2), 16);
    const end = parseInt(second.slice(index, index + 2), 16);
    return Math.round(start * firstWeight + end * (1 - firstWeight))
      .toString(16)
      .padStart(2, "0");
  });
  return "#" + channels.join("");
}

export function menuStyle(
  value: unknown,
  primaryColor?: string,
): CSSProperties {
  const a = resolveAppearance(value, primaryColor);
  const fonts = {
    modern: 'var(--font-manrope, "Segoe UI"), sans-serif',
    rounded: 'var(--font-nunito, "Trebuchet MS"), sans-serif',
    classic: 'Georgia, "Times New Roman", serif',
  };
  const panel = a.productWindow;
  const opacity = (color: string, percent: number) =>
    color + Math.round(255 * percent / 100).toString(16).padStart(2, "0");
  const titleFonts = {
    inherit: fonts[a.fontFamily],
    manrope: fonts.modern,
    bricolage: 'var(--font-bricolage, "Trebuchet MS"), sans-serif',
    classic: fonts.classic,
  };
  const muted = a.mutedTextColor ?? mixColor(a.textColor, 0.72, a.surfaceColor);
  return {
    "--bg": a.backgroundColor,
    "--panel": a.surfaceColor,
    "--text": a.textColor,
    "--muted": contrastRatio(muted, a.surfaceColor) >= 4.5 ? muted : a.textColor,
    "--border": a.borderColor ?? mixColor(a.textColor, 0.14, a.surfaceColor),
    "--green": a.buttonColor,
    "--green-dark": a.buttonColor,
    "--green-soft": mixColor(a.buttonColor, 0.12, a.surfaceColor),
    "--menu-width": { narrow: "560px", normal: "720px", wide: "1080px" }[a.contentWidth],
    "--menu-title-font": titleFonts[a.titleFont],
    "--menu-title-scale": { small: "0.95", balanced: "1", large: "1.2" }[a.titleScale],
    "--menu-price": a.priceColor ?? a.textColor,
    "--menu-logo": a.logoSize + "px",
    "--menu-logo-radius": a.logoRadius + "%",
    "--menu-image-radius": a.imageRadius + "px",
    "--menu-overlay": opacity("#000000", a.coverOverlay),
    "--menu-surface": opacity(a.surfaceColor, a.surfaceOpacity),
    "--menu-blur": a.surfaceBlur + "px",
    "--menu-field": opacity(a.surfaceColor, a.fieldOpacity),
    "--menu-modal": opacity(a.surfaceColor, a.modalOpacity),
    "--menu-modal-blur": a.modalBlur + "px",
    "--menu-backdrop": opacity("#000000", a.backdropOpacity),
    "--menu-shadow": { none: "none", soft: "0 4px 16px #0001", strong: "0 8px 25px #0003" }[a.cardShadow],
    "--menu-button-shadow": a.buttonShadow ? "0 4px 14px #0003" : "none",
    "--menu-product-bg": opacity(panel.backgroundColor ?? a.surfaceColor, panel.opacity ?? a.modalOpacity),
    "--menu-product-radius": (panel.radius ?? a.cardRadius) + "px",
    "--menu-product-border": panel.borderWidth + "px solid " + (panel.borderColor ?? a.borderColor ?? "var(--border)"),
    "--menu-product-fit": panel.photoFit,
    "--menu-product-photo": panel.photoColor ? opacity(panel.photoColor, panel.photoOpacity) : "transparent",
    "--menu-backdrop-color": opacity(a.backgroundColor, a.backgroundOverlay),
    "--menu-secondary": a.backgroundSecondaryColor,
    "--menu-cover": a.coverColor,
    "--menu-cover-shade": mixColor(a.coverColor, 0.65, "#000000"),
    "--menu-font": fonts[a.fontFamily],
    "--menu-size": `${a.fontSize}px`,
    "--menu-title-weight": a.boldTitles ? 750 : 500,
    "--menu-text-weight": a.boldText ? 700 : 400,
    "--menu-text-style": a.italicText ? "italic" : "normal",
    "--menu-button-weight": a.boldButtons ? 700 : 400,
    "--menu-button-radius": `${a.buttonRadius}px`,
    "--menu-card-radius": `${a.cardRadius}px`,
    "--menu-action-bg":
      a.buttonStyle === "outline" ? a.surfaceColor : a.buttonColor,
    "--menu-action-text":
      a.buttonStyle === "outline" ? a.buttonColor : a.buttonTextColor,
  } as CSSProperties;
}
