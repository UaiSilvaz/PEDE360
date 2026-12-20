import type { MenuAppearance } from "@/lib/menu-appearance";
import type { ImageValue } from "@/lib/view-types";
import ImageUpload from "./shared/image-upload";

export type BackgroundProps = {
  backgroundUrl?: string | null;
  onBackgroundChange: (image: ImageValue) => void;
  onBusyChange: (busy: boolean) => void;
};

type Props = BackgroundProps & {
  value: MenuAppearance;
  onChange: (value: MenuAppearance) => void;
};

export default function MenuDetailControls({
  value, onChange, backgroundUrl, onBackgroundChange, onBusyChange,
}: Props) {
  const panel = value.productWindow;
  function update(patch: Partial<MenuAppearance>) {
    onChange({ ...value, ...patch });
  }
  function changePanel(patch: Partial<typeof panel>) {
    update({ productWindow: { ...panel, ...patch } });
  }
  function select(key: keyof MenuAppearance, title: string, options: Record<string, string>) {
    return (
      <label>{title}
        <select value={String(value[key])} onChange={(e) => update({ [key]: e.target.value })}>
          {Object.entries(options).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select>
      </label>
    );
  }
  function slider(key: keyof MenuAppearance, title: string, max = 100, min = 0) {
    return (
      <label>{title} · {Number(value[key])}{max === 100 || key === "logoRadius" ? "%" : " px"}
        <input type="range" min={min} max={max} value={Number(value[key])}
          onChange={(e) => update({ [key]: Number(e.target.value) })} />
      </label>
    );
  }
  function toggle(key: "showFeatured" | "showDescriptions" | "quickAdd" | "stickyFilters" | "buttonShadow", label: string) {
    return <label><input type="checkbox" checked={value[key]}
      onChange={(e) => update({ [key]: e.target.checked })} />{label}</label>;
  }
  return (
    <>
      <fieldset>
        <legend>Cabeçalho e fundo</legend>
        <div className="appearance-form-grid">
          {select("headerLayout", "Capa", { cover: "Completa", compact: "Compacta", plain: "Sem capa" })}
          {select("headerAlign", "Alinhamento", { left: "À esquerda", center: "Centralizado" })}
          {slider("logoSize", "Tamanho do logo", 180, 40)}
          {slider("logoRadius", "Curva do logo", 50)}
          {slider("coverOverlay", "Escurecer capa")}
          {select("contentWidth", "Largura", { narrow: "Estreita", normal: "Normal", wide: "Ampla" })}
          {select("backgroundStyle", "Fundo", { solid: "Cor única", gradient: "Degradê", image: "Imagem" })}
          {value.backgroundStyle === "gradient" && <label>Segunda cor
            <input type="color" value={value.backgroundSecondaryColor}
              onChange={(e) => update({ backgroundSecondaryColor: e.target.value })} />
          </label>}
          {value.backgroundStyle === "image" && slider("backgroundOverlay", "Cor sobre a imagem")}
        </div>
        {value.backgroundStyle === "image" && <ImageUpload
          label="Imagem de fundo" folder="covers" aspectRatio="16 / 9"
          value={value.backgroundAsset ?? { imageUrl: backgroundUrl ?? null, imageKey: null }}
          onChange={onBackgroundChange} onBusyChange={onBusyChange}
        />}
      </fieldset>
      <fieldset>
        <legend>Títulos, preços e cartões</legend>
        <div className="appearance-form-grid">
          {select("titleFont", "Fonte dos títulos", { inherit: "Do cardápio", manrope: "Manrope", bricolage: "Bricolage", classic: "Clássica" })}
          {select("titleScale", "Tamanho dos títulos", { small: "Pequeno", balanced: "Médio", large: "Grande" })}
          {([["priceColor", "Preços"], ["mutedTextColor", "Descrições"], ["borderColor", "Bordas"]] as const).map(([key, label]) =>
            <label key={key}>{label}
              <input type="color" value={value[key] ?? value.textColor}
                onChange={(e) => update({ [key]: e.target.value })} />
            </label>)}
          {select("cardShadow", "Sombra", { none: "Sem sombra", soft: "Suave", strong: "Forte" })}
          {slider("surfaceOpacity", "Opacidade dos cartões")}
          {slider("surfaceBlur", "Desfoque do fundo", 40)}
          {slider("fieldOpacity", "Opacidade dos campos")}
          {slider("imageRadius", "Cantos das imagens", 40)}
        </div>
        <div className="appearance-toggles">
          {toggle("buttonShadow", "Sombra nos botões")}
          {toggle("showDescriptions", "Mostrar descrições na lista")}
        </div>
      </fieldset>
      <fieldset>
        <legend>Categorias e destaques</legend>
        <div className="appearance-form-grid">
          {select("categoryLayout", "Categorias", { pills: "Botões", tabs: "Abas", tiles: "Blocos" })}
          {select("categoryPosition", "Posição", { "before-search": "Antes da busca", "after-search": "Depois da busca" })}
          {select("featuredPosition", "Destaques", { top: "No início", bottom: "No final" })}
        </div>
        <div className="appearance-toggles">
          {toggle("showFeatured", "Mostrar escolhas da casa")}
          {toggle("stickyFilters", "Fixar busca e categorias no topo")}
        </div>
      </fieldset>
      <fieldset>
        <legend>Janela do produto</legend>
        <div className="appearance-form-grid">
          {slider("modalOpacity", "Opacidade das janelas")}
          {slider("modalBlur", "Desfoque atrás da janela", 40)}
          {slider("backdropOpacity", "Escurecer o fundo")}
          <label>Encaixe da foto
            <select value={panel.photoFit} onChange={(e) => changePanel({ photoFit: e.target.value as typeof panel.photoFit })}>
              <option value="contain">Foto inteira</option>
              <option value="cover">Preencher</option>
            </select>
          </label>
          {([["backgroundColor", "Fundo"], ["photoColor", "Atrás da foto"], ["borderColor", "Contorno"]] as const).map(([key, label]) =>
            <label key={key}>{label}
              <input type="color" value={panel[key] ?? value.surfaceColor}
                onChange={(e) => changePanel({ [key]: e.target.value })} />
            </label>)}
          {([["radius", "Cantos", 40, value.cardRadius], ["opacity", "Opacidade", 100, value.modalOpacity],
            ["photoOpacity", "Foto", 100, 100], ["borderWidth", "Borda", 8, 1]] as const).map(([key, label, max, fallback]) =>
            <label key={key}>{label} · {panel[key] ?? fallback}{max === 100 ? "%" : " px"}
              <input type="range" min={0} max={max} value={panel[key] ?? fallback}
                onChange={(e) => changePanel({ [key]: Number(e.target.value) })} />
            </label>)}
        </div>
      </fieldset>
      <fieldset>
        <legend>Compra e carrinho</legend>
        <div className="appearance-form-grid">
          {select("productAction", "Botão de adicionar", { inline: "Sobre a foto", full: "Largura total", icon: "Só o símbolo" })}
          {select("cartPlacement", "Navegação", { floating: "Carrinho flutuante", dock: "Barra inferior" })}
          <label>Texto do carrinho
            <input value={value.cartLabel} maxLength={28} required
              onChange={(e) => update({ cartLabel: e.target.value })} />
          </label>
        </div>
        <div className="appearance-toggles">
          {toggle("quickAdd", "Adicionar com um toque quando não houver opções")}
          {value.cartPlacement === "dock" && (["home", "categories", "search"] as const).map((key) => (
            <label key={key}><input type="checkbox" checked={value.dockShortcuts.includes(key)}
              onChange={(e) => update({ dockShortcuts: e.target.checked ? [...value.dockShortcuts, key]
                : value.dockShortcuts.filter((id) => id !== key) })} />
              Atalho para {{ home: "início", categories: "categorias", search: "busca" }[key]}
            </label>
          ))}
        </div>
      </fieldset>
    </>
  );
}
