import { defaultAppearance, type MenuAppearance } from "@/lib/menu-appearance";
import type { ImageValue } from "@/lib/view-types";
import ImageUpload from "./shared/image-upload";

export type BackgroundProps = {
  images: React.ReactNode;
  onIconChange: (image: ImageValue) => void;
  backgroundUrl?: string | null;
  onBackgroundChange: (image: ImageValue) => void;
  onBusyChange: (busy: boolean) => void;
};

type Props = BackgroundProps & {
  section: string;
  value: MenuAppearance;
  onChange: (value: MenuAppearance) => void;
};

export default function MenuDetailControls({
  section, images, onIconChange, value, onChange, backgroundUrl, onBackgroundChange, onBusyChange,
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
  if (section === "Layout") return (
    <fieldset>
      <legend>Organização da loja</legend>
      <div className="appearance-form-grid">
        {select("headerLayout", "Formato do cabeçalho", { cover: "Capa", side: "Capa lateral", compact: "Compacto", plain: "Sem capa" })}
        {select("headerAlign", "Alinhamento do cabeçalho", { left: "À esquerda", center: "Centralizado" })}
        <label>Formato da vitrine
          <select value={value.layout} onChange={(e) => update({ layout: e.target.value as MenuAppearance["layout"] })}>
            <option value="list">Lista</option>
            <option value="photos">Grade</option>
            <option value="gallery">Galeria</option>
            <option value="compact">Lista compacta</option>
          </select>
        </label>
        {select("productAction", "Botão nos produtos", { inline: "Sobre a foto", full: "Largura total", icon: "Só o símbolo" })}
        {select("categoryLayout", "Formato das categorias", { pills: "Botões", tabs: "Abas", tiles: "Cartões" })}
        {select("categoryPosition", "Posição das categorias", { "before-search": "Antes da busca", "after-search": "Depois da busca" })}
        {select("contentWidth", "Largura do cardápio", { narrow: "Estreita", normal: "Normal", wide: "Ampla" })}
        {select("featuredPosition", "Posição dos destaques", { top: "No início", bottom: "No final" })}
        {slider("logoRadius", "Formato do logo", 50)}
        {slider("logoSize", "Tamanho do logo", 180, 40)}
      </div>
      <div className="appearance-toggles">
        {toggle("stickyFilters", "Manter busca e categorias visíveis ao rolar")}
        {toggle("showFeatured", "Exibir produtos em destaque")}
        {toggle("showDescriptions", "Mostrar descrições na lista")}
      </div>
    </fieldset>
  );
  if (section === "Navegação") return <fieldset>
        <legend>Carrinho e navegação</legend>
        <div className="appearance-form-grid">
          {select("cartPlacement", "Onde fica o carrinho", { top: "No topo", floating: "Carrinho flutuante", dock: "Barra inferior" })}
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
</fieldset>;
  if (section === "Imagens") return (
    <fieldset>
      <legend>Fundo e capa</legend>
      {images}
      <ImageUpload label="Fundo do cardápio" folder="covers" aspectRatio="16 / 9"
        value={value.backgroundAsset === undefined ? { imageUrl: backgroundUrl ?? null, imageKey: null } : value.backgroundAsset ?? undefined}
        onChange={onBackgroundChange} onBusyChange={onBusyChange} />
      <ImageUpload label="Ícone da empresa" folder="logos"
        value={value.iconAsset ?? undefined} onChange={onIconChange} onBusyChange={onBusyChange} />
      <div className="appearance-form-grid">
        {select("backgroundStyle", "Estilo do fundo", { solid: "Cor única", gradient: "Degradê", image: "Imagem" })}
        {slider("backgroundOverlay", "Escurecer imagem")}
        {slider("coverOverlay", "Escurecer capa")}
      </div>
    </fieldset>
  );
  if (section === "Cores") return (
    <div className="appearance-form-grid">
      {slider("surfaceOpacity", "Opacidade dos cartões")}
      {slider("surfaceBlur", "Efeito de vidro", 40)}
    </div>
  );
  if (section === "Texto") return (
    <div className="appearance-form-grid">
      {select("titleFont", "Fonte dos títulos", { inherit: "Do cardápio", manrope: "Manrope", bricolage: "Bricolage", classic: "Clássica" })}
      {select("titleScale", "Tamanho dos títulos", { small: "Pequeno", balanced: "Médio", large: "Grande" })}
    </div>
  );
  if (section === "Cartões") return (
    <>
      <div className="appearance-form-grid">
        {slider("imageRadius", "Formato das fotos", 40)}
        {select("cardShadow", "Sombra dos cartões", { none: "Sem sombra", soft: "Suave", strong: "Forte" })}
      </div>
      <div className="appearance-toggles">{toggle("buttonShadow", "Sombra colorida nos botões")}</div>
    </>
  );
  if (section === "Produto") return <fieldset>
        <legend>Janela do produto</legend>
        <div className="appearance-form-grid">
          <label>Margem da foto
            <select value={panel.photoFit} onChange={(e) => changePanel({ photoFit: e.target.value as typeof panel.photoFit })}>
              <option value="contain">Com margem</option>
              <option value="cover">Sem margem</option>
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

      <button type="button" className="outline-btn" onClick={() => update({ productWindow: defaultAppearance.productWindow })}>
        Restaurar visual do produto
      </button>
    </fieldset>;
  if (section === "Janelas") return (
    <fieldset>
      <legend>Janelas e formulários</legend>
      <div className="appearance-form-grid">
        {slider("modalOpacity", "Opacidade da janela")}
        {slider("modalBlur", "Desfoque da janela", 40)}
        {slider("fieldOpacity", "Opacidade dos campos")}
        {slider("backdropOpacity", "Escurecer atrás da janela")}
      </div>
    </fieldset>
  );
  return null;
}
