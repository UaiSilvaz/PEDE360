"use client";
import MenuDetailControls, { type BackgroundProps } from "./menu-detail-controls";
import { MenuBackground, menuAttributes } from "./menu-surface";
import {
  Bold,
  Italic,
  RotateCcw,
  Palette,
  Type,
  MousePointer2,
} from "lucide-react";
import {
  defaultAppearance,
  contrastRatio,
  menuStyle,
  type MenuAppearance,
} from "@/lib/menu-appearance";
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
    | "coverColor"
  >,
  string,
][] = [
  ["backgroundColor", "Cor do fundo"],
  ["surfaceColor", "Cor dos cartões"],
  ["textColor", "Cor do texto"],
  ["buttonColor", "Cor dos botões"],
  ["buttonTextColor", "Texto dos botões"],
  ["coverColor", "Cor da capa"],
];
export default function MenuAppearanceEditor({
  value,
  onChange,
  name,
  description,
  logoUrl,
  coverUrl,
  ...background
}: BackgroundProps & {
  value: MenuAppearance;
  onChange: (value: MenuAppearance) => void;
  name: string;
  description?: string;
  logoUrl?: string | null;
  coverUrl?: string | null;
}) {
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
      <div className="appearance-heading">
        <div>
          <h3>Personalizar meu cardápio</h3>
          <p>Ajuste as cores e o estilo. Veja o resultado antes de salvar.</p>
        </div>
        <button
          type="button"
          className="outline-btn"
          onClick={() => onChange({ ...defaultAppearance, receipt: value.receipt })}
        >
          <RotateCcw size={15} /> Restaurar padrão
        </button>
      </div>
      <div className="appearance-layout">
        <div className="appearance-controls">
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
                  onClick={() => onChange({ ...defaultAppearance, ...preset.colors, ...preset.style, receipt: value.receipt, backgroundAsset: value.backgroundAsset })}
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
            <div className="appearance-color-grid">
              {colors.map(([key, label]) => (
                <label key={key}>
                  <span>{label}</span>
                  <span className="color-picker-field">
                    <input
                      type="color"
                      aria-label={label}
                      value={value[key]}
                      onChange={(event) => field(key, event.target.value)}
                    />
                    <code>{value[key].toUpperCase()}</code>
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
          <fieldset>
            <legend>
              <MousePointer2 size={18} /> Layout e botões
            </legend>
            <div className="appearance-form-grid">
              <label>
                Como mostrar os produtos
                <select
                  value={value.layout}
                  onChange={(e) => field("layout", e.target.value as MenuAppearance["layout"])}
                >
                  <option value="list">Lista com nome e preço em destaque</option>
                  <option value="photos">Grade com fotos em destaque</option>
                  <option value="gallery">Galeria panorâmica</option>
                  <option value="compact">Lista compacta sem fotos</option>
                </select>
              </label>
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
          <MenuDetailControls value={value} onChange={onChange} {...background} />
        </div>
        <aside className="appearance-preview">
          <div className="appearance-preview-label">
            <span>PRÉVIA AO VIVO</span>
            <small>Suas alterações aparecem aqui.</small>
          </div>
          <div
            className="storefront custom-menu menu-preview"
            {...menuAttributes(value)}
            style={menuStyle(value)}
            aria-label="Prévia do cardápio"
          >
            <MenuBackground value={value} backgroundUrl={background.backgroundUrl} />
            <div className="store-cover">
              {coverUrl && <img src={coverUrl} alt="Capa da sua loja" />}
            </div>
            <div className="store-profile">
              <div className="store-logo">
                {logoUrl ? (
                  <img src={logoUrl} alt="Logo da sua loja" />
                ) : (
                  <img src="/brand/PEDE360.png" alt="PEDE360" />
                )}
              </div>
              <div>
                <h1>{name || "Sua loja"}</h1>
                <p>{description || "Seu sabor favorito, do seu jeito."}</p>
                <div className="store-meta">
                  <span className="open-pill">Aberto agora</span>
                  <span>30–45 min</span>
                </div>
              </div>
            </div>
            <div className="menu-filters">
            <div className="store-search">Buscar no cardápio</div>
            <div className="store-cats">
              <span className="menu-preview-category">Todos</span>
              <span>Lanches</span>
              <span>Bebidas</span>
            </div>
            </div>
            <main className="store-products">
              <section>
                <h2>Escolhas da casa</h2>
                <div className="store-product-list">
                  <article>
                    <div>
                      <h3>Burger da casa</h3>
                      <p>Hambúrguer artesanal, queijo e molho especial.</p>
                      <strong>R$ 29,90</strong>
                    </div>
                    <div className="product-photo">
                      <img src="/landing/burger.jpg" alt="Exemplo de produto" />
                      <i className="product-add-label">+ <span>Adicionar</span></i>
                    </div>
                  </article>
                  <article>
                    <div>
                      <h3>Pizza especial</h3>
                      <p>Massa fina, queijo e manjericão fresco.</p>
                      <strong>R$ 49,90</strong>
                    </div>
                    <div className="product-photo">
                      <img src="/landing/pizza.jpg" alt="Exemplo de pizza" />
                      <i className="product-add-label">+ <span>Adicionar</span></i>
                    </div>
                  </article>
                </div>
              </section>
            </main>
            <div className="menu-preview-action" aria-hidden="true">
              <span>{value.cartLabel}</span>
              <strong>R$ 29,90</strong>
            </div>
          </div>
          <details className="product-window-preview">
            <summary>Prévia da janela do produto</summary>
            <div className="custom-menu" style={menuStyle(value)}>
              <div className="modal product-window">
                <h3>Burger da casa</h3>
                <img className="product-detail-image" src="/landing/burger.jpg" alt="Exemplo de produto" />
                <p>Hambúrguer artesanal, queijo e molho especial.</p>
                <span className="primary-btn">Adicionar · R$ 29,90</span>
              </div>
            </div>
          </details>
          <small className="appearance-hint">
            Produtos ilustrativos. As fotos e os produtos da sua loja serão
            mantidos.
          </small>
        </aside>
      </div>
    </section>
  );
}
