import test from "node:test";
import assert from "node:assert/strict";
import { menuAppearanceSchema, resolveAppearance, contrastRatio, menuStyle } from "../lib/menu-appearance";
test("menu appearance rejects CSS injection and unsupported fonts", () => {
  for (const backgroundColor of ["red", "#fff", "url(javascript:alert(1))", "#ffffff;display:none"]) assert(!menuAppearanceSchema.safeParse({backgroundColor}).success);
  assert(!menuAppearanceSchema.safeParse({fontFamily:"external-font"}).success);
});
test("menu appearance constrains sizes and formatting types", () => {
  assert(!menuAppearanceSchema.safeParse({fontSize:80}).success);
  assert(!menuAppearanceSchema.safeParse({cardRadius:-1}).success);
  assert(!menuAppearanceSchema.safeParse({boldTitles:"true"}).success);
});
test("existing menus keep safe defaults and their existing primary color", () => {
  const legacy=resolveAppearance(null,"#abcdef");assert.equal(legacy.buttonColor,"#abcdef");assert.equal(legacy.fontSize,16);
  const partial=resolveAppearance({backgroundColor:"#112233"});assert.equal(partial.backgroundColor,"#112233");assert.equal(partial.surfaceColor,"#ffffff");
  assert.equal(contrastRatio("#000000","#ffffff"),21);assert.equal(contrastRatio("#ffffff","#ffffff"),1);
});

test("existing menus use the list and photo layout is opt-in", () => {
  assert.equal(resolveAppearance(null).layout, "list");
  assert.equal(resolveAppearance({ layout: "photos" }).layout, "photos");
  assert(!menuAppearanceSchema.safeParse({ layout: "unknown" }).success);
});

test("menu colors resolve to hex values for browser compatibility", () => {
  const style = menuStyle({
    surfaceColor: "#ffffff",
    textColor: "#666666",
    coverColor: "#ffffff",
  }) as Record<string, unknown>;
  assert.equal(style["--muted"], "#666666");
  assert.equal(style["--menu-cover-shade"], "#a6a6a6");
  assert.match(String(style["--border"]), /^#[a-f0-9]{6}$/);
});

test("layouts antigos e janelas personalizadas sobrevivem a um campo obsoleto", () => {
  const theme = resolveAppearance({
    productLayout: "grid", productWindow: { radius: 11, opacity: 60 },
    headerAlign: "center", titleFont: "unknown", priceColor: "#83265e",
  });
  assert.equal(theme.layout, "photos");
  assert.equal(theme.productWindow.radius, 11);
  assert.equal(theme.headerAlign, "center");
  assert.equal(theme.priceColor, "#83265e");
  assert.equal(theme.titleFont, "inherit");
});
