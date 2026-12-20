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

export const menuAppearanceSchema = z.object({
  receipt: orderReceiptSchema.optional(),
  layout: z.enum(["list", "photos"]).default("list"),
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
  const result = menuAppearanceSchema.safeParse({
    ...(primaryColor && /^#[0-9a-f]{6}$/i.test(primaryColor)
      ? { buttonColor: primaryColor }
      : {}),
    ...input,
  });
  return result.success ? result.data : { ...defaultAppearance };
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
    modern: 'Inter, "Segoe UI", sans-serif',
    rounded: '"Trebuchet MS", sans-serif',
    classic: 'Georgia, "Times New Roman", serif',
  };
  const muted = mixColor(a.textColor, 0.72, a.surfaceColor);
  return {
    "--bg": a.backgroundColor,
    "--panel": a.surfaceColor,
    "--text": a.textColor,
    "--muted": contrastRatio(muted, a.surfaceColor) >= 4.5 ? muted : a.textColor,
    "--border": mixColor(a.textColor, 0.14, a.surfaceColor),
    "--green": a.buttonColor,
    "--green-dark": a.buttonColor,
    "--green-soft": mixColor(a.buttonColor, 0.12, a.surfaceColor),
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
