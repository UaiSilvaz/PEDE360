"use client";
import { useState } from "react";
import { ArrowLeft, Bold, Check, Croissant, IceCreamCone, ImageIcon, Italic, LayoutPanelTop, LayoutTemplate,
  Layers, MousePointer2, Palette, RotateCcw, ScanLine, Shirt, ShoppingBag, Store, Type, Utensils, X, Beef, Coffee,
  ShoppingBasket, Pizza, Flower2, Sandwich } from "lucide-react";
import MenuDetailControls, { type BackgroundProps } from "./menu-detail-controls";
import MenuPreview, { type PreviewInfo, type PreviewMode } from "./menu-preview";
import { defaultAppearance, contrastRatio, type MenuAppearance } from "@/lib/menu-appearance";

const tabs = [
  ["Modelos", LayoutTemplate], ["Layout", LayoutPanelTop], ["Navegação", ShoppingBag],
  ["Cores", Palette], ["Texto", Type], ["Imagens", ImageIcon], ["Cartões", MousePointer2],
  ["Produto", ScanLine], ["Janelas", Layers],
] as const;
const presets: { name: string; style: Partial<MenuAppearance>; colors: Partial<MenuAppearance> }[] = [
  {
    name: "PEDE360",
    style: { layout: "list", fontFamily: "modern", fontSize: 16 },
    colors: {
      backgroundColor: "#f5f9f6",
      surfaceColor: "#ffffff",
      textColor: "#192e20",
      buttonColor: "#078832",
      buttonTextColor: "#ffffff",
      coverColor: "#18d058",
    },
  },
  {
    name: "Brasa",
    style: { layout: "list", fontFamily: "modern", fontSize: 18 },
    colors: {
      backgroundColor: "#fff7ef",
      surfaceColor: "#ffffff",
      textColor: "#402619",
      buttonColor: "#b94216",
      buttonTextColor: "#ffffff",
      coverColor: "#d76532",
    },
  },
  {
    name: "Noturno",
    style: { layout: "photos", fontFamily: "modern", fontSize: 16 },
    colors: {
      backgroundColor: "#121c18",
      surfaceColor: "#1d3026",
      textColor: "#eef8f1",
      buttonColor: "#4ee584",
      buttonTextColor: "#102d1b",
      coverColor: "#215936",
    },
  },
  {
    name: "Açaí",
    style: { layout: "photos", fontFamily: "rounded", fontSize: 18 },
    colors: {
      backgroundColor: "#f8f3fc",
      surfaceColor: "#ffffff",
      textColor: "#352047",
      buttonColor: "#7832a0",
      buttonTextColor: "#ffffff",
      coverColor: "#a65bc4",
    },
  },
  {
    name: "Sorveteria",
    style: { segment: "ice-cream", layout: "photos", fontFamily: "rounded", headerAlign: "center", logoSize: 120, logoRadius: 50, productAction: "full", cartPlacement: "dock" },
    colors: { backgroundColor: "#fff0f9", surfaceColor: "#ffffff", textColor: "#381d38", buttonColor: "#8c3168", buttonTextColor: "#ffffff", coverColor: "#d87da9" },
  },
  {
    name: "Açougue",
    style: { segment: "butcher", layout: "gallery", headerLayout: "compact", headerAlign: "center", cardShadow: "soft", stickyFilters: true, categoryLayout: "tabs" },
    colors: { backgroundColor: "#141414", surfaceColor: "#272222", textColor: "#ffffff", buttonColor: "#b91822", buttonTextColor: "#ffffff", coverColor: "#762b38" },
  },
  {
    name: "Cafeteria",
    style: { layout: "compact", fontFamily: "classic", headerLayout: "compact", categoryLayout: "tabs" },
    colors: { backgroundColor: "#fcf6ed", surfaceColor: "#fffdfa", textColor: "#382319", buttonColor: "#70432d", buttonTextColor: "#ffffff", coverColor: "#b98554" },
  },
  {
    name: "Letra grande",
    style: { layout: "list", fontFamily: "modern", fontSize: 20 },
    colors: {
      backgroundColor: "#f8faf8",
      surfaceColor: "#ffffff",
      textColor: "#141f19",
      buttonColor: "#075c2c",
      buttonTextColor: "#ffffff",
      coverColor: "#075c2c",
    },
  },
];
const colors: [
  keyof Pick<
    MenuAppearance,
    | "backgroundColor"
    | "surfaceColor"
    | "textColor"
    | "buttonColor"
    | "buttonTextColor"
    | "coverColor" | "priceColor" | "mutedTextColor" | "borderColor" | "backgroundSecondaryColor"
  >,
  string,
][] = [
  ["backgroundColor", "Cor do fundo"],
  ["surfaceColor", "Cor dos cartões"],
  ["textColor", "Cor do texto"],
  ["mutedTextColor", "Texto secundário"],
  ["borderColor", "Bordas"],
  ["priceColor", "Preços"],
  ["backgroundSecondaryColor", "Segunda cor do fundo"],
  ["buttonColor", "Cor dos botões"],
  ["buttonTextColor", "Texto dos botões"],
  ["coverColor", "Cor da capa"],
];

const models: { id: string; name: string; description: string; icon: typeof Store;
  palette: string; style: Partial<MenuAppearance> }[] = [
  { id: "general", name: "Loja geral", description: "Lista versátil para qualquer catálogo.", icon: Store, palette: "PEDE360", style: {} },
  { id: "restaurant", name: "Restaurante", description: "Capa lateral, pratos em lista e atalhos no rodapé.", icon: Utensils, palette: "Brasa", style: { headerLayout: "side", cartPlacement: "dock" } },
  { id: "ice-cream", name: "Sorveteria e açaí", description: "Categorias em cartões, vitrine de sabores e barra com ícones.", icon: IceCreamCone, palette: "Sorveteria", style: { categoryLayout: "tiles", titleFont: "manrope" } },
  { id: "fashion", name: "Loja de roupas", description: "Galeria, abas de coleção e carrinho no topo.", icon: Shirt, palette: "Noturno", style: { layout: "gallery", categoryLayout: "tabs", cartPlacement: "top" } },
  { id: "butcher", name: "Açougue", description: "Cabeçalho baixo e lista de cortes com adição rápida.", icon: Beef, palette: "Açougue", style: { layout: "list", productAction: "icon", quickAdd: true } },
  { id: "bakery", name: "Padaria e confeitaria", description: "Capa lateral, títulos serifados e vitrine em grade.", icon: Croissant, palette: "Cafeteria", style: { layout: "photos", headerLayout: "side", titleFont: "classic" } },
  { id: "market", name: "Mercado e conveniência", description: "Lista compacta com busca fixa e atalhos.", icon: ShoppingBasket, palette: "PEDE360", style: { layout: "compact", stickyFilters: true, quickAdd: true, cartPlacement: "dock" } },
  { id: "cafe", name: "Cafeteria", description: "Lista compacta com tipografia clássica.", icon: Coffee, palette: "Cafeteria", style: {} },
  { id: "pizza", name: "Pizzaria", description: "Fotos grandes e espaço para escolher sabores.", icon: Pizza, palette: "Brasa", style: { layout: "gallery", productAction: "full", headerAlign: "center" } },
  { id: "burger", name: "Hamburgueria", description: "Grade escura com destaques e atalhos.", icon: Sandwich, palette: "Noturno", style: { cartPlacement: "dock", buttonRadius: 30 } },
  { id: "flowers", name: "Floricultura", description: "Fotos em grade sobre um degradê suave.", icon: Flower2, palette: "Açaí", style: { backgroundStyle: "gradient", titleFont: "classic", headerAlign: "center" } },
];

type Props = PreviewInfo & BackgroundProps & {
  disabled: boolean;
  onBack: () => void;
  value: MenuAppearance;
  onChange: (value: MenuAppearance) => void;
};

export default function MenuAppearanceEditor(props: Props) {
  const { value, onChange, onBack, disabled } = props;
  const [section, setSection] = useState<string>("Modelos");
  const [mode, setMode] = useState<PreviewMode>("Cardápio");
  function choose(tab: string) {
    setSection(tab);
    setMode(tab === "Produto" ? "Produto" : tab === "Janelas" ? "Carrinho" : "Cardápio");
  }
  function apply(model?: typeof models[number]) {
    const theme = presets.find((item) => item.name === model?.palette);
    onChange({
      ...defaultAppearance, ...theme?.style, ...theme?.colors, ...model?.style,
      segment: model?.id ?? "general", receipt: value.receipt,
      backgroundAsset: value.backgroundAsset, iconAsset: value.iconAsset,
    });
  }
  function field<K extends keyof MenuAppearance>(
    key: K,
    next: MenuAppearance[K],
  ) {
    onChange({ ...value, [key]: next });
  }
  const textContrast = Math.min(
    contrastRatio(value.textColor, value.surfaceColor),
    contrastRatio(value.textColor, value.backgroundColor),
  );
  const buttonContrast = contrastRatio(
    value.buttonStyle === "outline" ? value.buttonColor : value.buttonTextColor,
    value.buttonStyle === "outline" ? value.surfaceColor : value.buttonColor,
  );

  return (
    <section className="menu-appearance-editor">
      <header className="appearance-heading">
        <div>
          <button className="studio-back" type="button" onClick={onBack}><ArrowLeft size={14} /> Configurações</button>
          <h2>Personalizar meu cardápio</h2>
        </div>
        <button type="button" className="outline-btn" onClick={() => apply()}>
          <RotateCcw size={15} /> Restaurar padrão
        </button>
        <button className="primary-btn" disabled={disabled}>Salvar alterações</button>
      </header>
      <div className="studio-layout" data-open={!!section}>
        <nav className="studio-tabs" aria-label="Personalização">
          {tabs.map(([label, Icon]) => (
            <button key={label} type="button" aria-pressed={section === label}
              onClick={() => choose(label)}><Icon size={20} />{label}</button>
          ))}
        </nav>
        {section && (
          <div className="studio-panel">
            <div className="studio-panel-head">
              <strong>{section}</strong>
              <button type="button" onClick={() => setSection("")} aria-label="Fechar painel"><X size={16} /></button>
            </div>
            <div className="appearance-controls" key={section}>
              {section === "Modelos" && (
                <fieldset>
                  <legend>Modelos por tipo de comércio</legend>
                  <p className="appearance-hint">O modelo aplica layout, cores e fontes. Depois, você pode ajustar cada detalhe e salvar.</p>
                  {models.map((model) => {
                    const active = (value.segment ?? "general") === model.id;
                    const Icon = model.icon;
                    return <button key={model.id} type="button" className="studio-model"
                      style={active ? { borderColor: value.buttonColor, backgroundColor: value.buttonColor + "10" } : undefined}
                      aria-pressed={active} onClick={() => apply(model)}>
                      <Icon size={20} />
                      <span><strong>{model.name}</strong><small>{model.description}</small></span>
                      {active && <Check size={15} />}
                    </button>;
                  })}
                </fieldset>
              )}
              {section === "Cores" && (
          <fieldset>
            <legend>
              <Palette size={18} /> Cores da sua marca
            </legend>
            <span className="appearance-hint">
              Comece com uma combinação ou escolha cada cor.
            </span>
            <div className="appearance-presets">
              {presets.map((preset) => (
                <button
                  type="button"
                  key={preset.name}
                  aria-label={`Aplicar tema ${preset.name}`}
                  onClick={() => onChange({
                    ...value, ...preset.colors,
                    ...(preset.name === "Letra grande" ? preset.style : {}),
                    priceColor: preset.colors.textColor, mutedTextColor: preset.colors.textColor,
                    borderColor: preset.colors.buttonColor,
                  })}
                >
                  <span className="preset-swatches" aria-hidden="true">
                    {[
                      preset.colors.coverColor,
                      preset.colors.buttonColor,
                      preset.colors.backgroundColor,
                    ].map((color, index) => (
                      <i key={index} style={{ backgroundColor: color }} />
                    ))}
                  </span>
                  {preset.name}
                </button>
              ))}
            </div>
            <div className="studio-finishes">
              {([["Sólido", 100, 0], ["Vidro", 82, 14], ["Transparente", 45, 0]] as const).map(([label, opacity, blur]) =>
                <button type="button" key={label} onClick={() => onChange({ ...value, surfaceOpacity: opacity, surfaceBlur: blur })}>{label}</button>)}
            </div>
            <div className="appearance-color-grid">
              {colors.map(([key, label]) => (
                <label key={key}>
                  <span>{label}</span>
                  <span className="color-picker-field">
                    <input
                      type="color"
                      aria-label={label}
                      value={value[key] ?? value.textColor}
                      onChange={(event) => field(key, event.target.value)}
                    />
                    <code>{(value[key] ?? value.textColor).toUpperCase()}</code>
                  </span>
                </label>
              ))}
            </div>
            {(textContrast < 4.5 || buttonContrast < 4.5) && (
              <p className="appearance-contrast" role="status">
                {textContrast < 4.5 && "Aumente o contraste entre o texto e o fundo do cardápio. "}
                {buttonContrast < 4.5 && "Aumente o contraste entre o texto e o fundo dos botões."}
              </p>
            )}
          </fieldset>
              )}
              {section === "Texto" && (
          <fieldset>
            <legend>
              <Type size={18} /> Textos e fontes
            </legend>
            <div className="appearance-form-grid">
              <label>
                Fonte do cardápio
                <select
                  value={value.fontFamily}
                  onChange={(e) =>
                    field(
                      "fontFamily",
                      e.target.value as MenuAppearance["fontFamily"],
                    )
                  }
                >
                  <option value="modern">Moderna</option>
                  <option value="rounded">Arredondada</option>
                  <option value="classic">Clássica</option>
                </select>
              </label>
              <label>
                Tamanho do texto
                <select
                  value={value.fontSize}
                  onChange={(e) => field("fontSize", Number(e.target.value))}
                >
                  {[14, 16, 18, 20].map((size) => (
                    <option key={size} value={size}>
                      {size} px{size === 16 ? " · padrão" : ""}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="appearance-toggles">
              {(
                [
                  ["boldTitles", "Títulos em negrito"],
                  ["boldText", "Descrições em negrito"],
                  ["boldButtons", "Botões em negrito"],
                ] as const
              ).map(([key, label]) => (
                <label key={key}>
                  <input
                    type="checkbox"
                    checked={value[key]}
                    onChange={(e) => field(key, e.target.checked)}
                  />
                  <Bold size={15} />
                  {label}
                </label>
              ))}
              <label>
                <input
                  type="checkbox"
                  checked={value.italicText}
                  onChange={(e) => field("italicText", e.target.checked)}
                />
                <Italic size={15} />
                Descrições em itálico
              </label>
            </div>
          </fieldset>
              )}
              {section === "Cartões" && (
          <fieldset>
            <legend>
              <MousePointer2 size={18} /> Botões e cartões
            </legend>
            <div className="appearance-form-grid">
              <label>
                Estilo dos botões
                <select
                  value={value.buttonStyle}
                  onChange={(e) =>
                    field(
                      "buttonStyle",
                      e.target.value as MenuAppearance["buttonStyle"],
                    )
                  }
                >
                  <option value="filled">Preenchidos</option>
                  <option value="outline">Com contorno</option>
                </select>
              </label>
              <label>
                Formato dos botões
                <select
                  value={value.buttonRadius}
                  onChange={(e) =>
                    field("buttonRadius", Number(e.target.value))
                  }
                >
                  <option value={0}>Reto</option>
                  <option value={12}>Suave</option>
                  <option value={30}>Arredondado</option>
                </select>
              </label>
              <label>
                Formato dos cartões
                <select
                  value={value.cardRadius}
                  onChange={(e) => field("cardRadius", Number(e.target.value))}
                >
                  <option value={0}>Reto</option>
                  <option value={12}>Suave</option>
                  <option value={24}>Arredondado</option>
                </select>
              </label>
            </div>
          </fieldset>
              )}
              <MenuDetailControls {...props} section={section} />
            </div>
          </div>
        )}
        <MenuPreview value={value} info={props} mode={mode} onMode={setMode} />
      </div>
    </section>
  );
}
