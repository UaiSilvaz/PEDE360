import { chromium, firefox, webkit } from "@playwright/test";
import { PrismaClient } from "@prisma/client";
import { randomBytes } from "node:crypto";
import { mkdir } from "node:fs/promises";
import assert from "node:assert/strict";
const base = process.env.APP_URL || "http://localhost:3000";
const slug = "browser-" + randomBytes(5).toString("hex");
const password = randomBytes(24).toString("hex");
const db = new PrismaClient();
const channel = process.env.PEDE360_BROWSER_CHANNEL || "msedge";
const engine = { webkit, firefox }[channel] ?? chromium;
const browser = await engine.launch({
  ...(engine === chromium && { channel }),
  headless: process.env.PEDE360_HEADED !== "1",
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
const page = await context.newPage();
const errors = [];
page.setDefaultTimeout(20000);
page.setDefaultNavigationTimeout(20000);
page.on("framenavigated", (frame) => {
  if (frame === page.mainFrame())
    console.log("Browser route: " + new URL(frame.url()).pathname);
});
page.on("pageerror", (e) => {
  console.log("Panel error", new URL(page.url()).pathname, e.message);
  errors.push(e.message);
});
try {
  await page.goto(base + "/cadastro");
  await page.getByLabel("Estado atendido", { exact: true }).selectOption("SP");
  await page.waitForFunction(
    () => !!document.querySelector('option[value="3500204"]'),
  );
  await page
    .getByLabel("Cidade atendida", { exact: true })
    .selectOption("3500204");
  await page
    .getByLabel("WhatsApp da loja", { exact: true })
    .fill("5511999999999");
  await page.getByLabel("Seu nome").fill("Gestor de teste");
  await page.getByLabel("Nome do estabelecimento").fill("Cozinha de teste");
  await page.getByLabel("Endereço do cardápio", { exact: true }).fill(slug);
  await page.getByLabel("E-mail", { exact: true }).fill("browser@example.test");
  await page.getByLabel("Senha", { exact: true }).fill(password);
  await page
    .getByRole("button", { name: "Criar estabelecimento", exact: true })
    .click();
  await page.waitForURL(base + "/configuracoes/integracoes/whatsapp");
  // Let the redirected panel finish checking the session before navigating.
  await page.getByRole("button", { name: "Salvar meu WhatsApp" }).waitFor();
  await page.goto(base + "/painel");
  await page
    .getByRole("heading", { name: "Início", exact: true })
    .waitFor();
  await mkdir(".local/screenshots", { recursive: true });
  await page.getByRole("link", { name: "Cadastrar produtos", exact: true }).waitFor();
  await page.waitForFunction(() => !document.querySelector(".skeleton-stack"));
  await page.screenshot({
    path: ".local/screenshots/home-desktop.png",
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Abrir loja para pedidos" })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Pausar pedidos da loja" })
    .first()
    .waitFor();
  await page
    .getByRole("button", { name: "Compartilhar cardápio" })
    .first()
    .click();
  assert.equal(
    await page.getByLabel("Link do seu cardápio").inputValue(),
    base + "/loja/" + slug,
  );
  if (engine === chromium) {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.getByRole("button", { name: "Copiar link" }).click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), base + "/loja/" + slug);
  }
  await page.getByRole("button", { name: "Fechar", exact: true }).click();
  await page.goto(base + "/configuracoes/integracoes/whatsapp");
  await page
    .getByLabel("WhatsApp da loja", { exact: true })
    .fill("(11) 99999-9999");
  await page.getByRole("button", { name: "Salvar meu WhatsApp" }).click();
  await page.getByText("WhatsApp da loja salvo!", { exact: true }).waitFor();
  assert.equal(
    await page
      .getByRole("link", { name: "Conferir meu número no WhatsApp" })
      .getAttribute("href"),
    "https://wa.me/5511999999999",
  );
  assert(
    await page.locator(".advanced-settings").evaluate((details) => details.open),
    "a conexão oficial fica visível enquanto a loja estiver desconectada",
  );
  await page.screenshot({
    path: ".local/screenshots/whatsapp-desktop.png",
    fullPage: true,
  });
  await page.goto(base + "/configuracoes?section=aparencia");
  await page
    .getByRole("heading", { name: "Personalizar meu cardápio", exact: true })
    .waitFor();
  await page.getByRole("button", { name: /^Sorveteria e açaí/ }).click();
  const toolbar = page.getByRole("navigation", { name: "Personalização" });
  for (const section of ["Texto", "Imagens", "Cartões", "Navegação", "Produto", "Janelas", "Layout"]) {
    await toolbar.getByRole("button", { name: section, exact: true }).click();
    await page.locator(".studio-panel-head").getByText(section, { exact: true }).waitFor();
  }
  await page.getByRole("button", { name: "Computador", exact: true }).click();
  await page.locator(".studio-toolbar select").selectOption("0.5");
  await page.getByRole("button", { name: "Celular", exact: true }).click();
  await page.locator(".studio-toolbar select").selectOption("fit");
  await page.locator(".studio-menu").waitFor();
  for (const width of [320, 360, 390, 412, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      "editor excedeu a tela em " + width);
  }
  for (const layout of ["list", "compact", "gallery", "photos"]) {
    await page.getByLabel("Formato da vitrine").selectOption(layout);
    assert.equal(await page.locator(".studio-menu").getAttribute("data-menu-layout"), layout);
  }
  await toolbar.getByRole("button", { name: "Cores" }).click();
  await page.getByLabel("Preços", { exact: true }).fill("#753064");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await page.getByText("Configurações salvas.", { exact: true }).waitFor();
  await page.reload();
  await toolbar.getByRole("button", { name: "Cores" }).click();
  assert.equal(await page.getByLabel("Preços", { exact: true }).inputValue(), "#753064");
  await page.goto(base + "/configuracoes");
  await page
    .getByLabel("WhatsApp da loja", { exact: true })
    .fill("(11) 99999-9999");
  await page.getByLabel("Endereço para retirada").fill("Rua das Flores, 123");
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await page.getByText("Configurações salvas.", { exact: true }).waitFor();
  await page.screenshot({
    path: ".local/screenshots/settings-desktop.png",
    fullPage: true,
  });
  await page.goto(base + "/configuracoes?section=confirmacao");
  const trackingToggle = page.getByLabel("Permitir que o cliente acompanhe o pedido");
  assert(!(await trackingToggle.isChecked()), "rastreamento deve começar desativado");
  assert(await page.getByLabel("Mostrar confirmação em tela cheia").isChecked());
  assert(await page.getByLabel("Tocar som quando o pedido for recebido").isChecked());
  await trackingToggle.check();
  await page.getByLabel("Fundo da confirmação").fill("#fff8ec");
  await page.getByLabel("Cor do símbolo e do botão").fill("#005ca0");
  await page.getByRole("button", { name: "Testar confirmação" }).click();
  const preview = page.getByRole("dialog", { name: /Pedido de exemplo/ });
  await preview.getByText("#27").waitFor();
  assert.equal(await preview.locator("a").count(), 0);
  await preview.getByRole("button", { name: "Fechar prévia" }).click();
  await page.getByRole("button", { name: "Salvar alterações" }).click();
  await page.getByText("Configurações salvas.", { exact: true }).waitFor();

  await page.goto(base + "/cardapio");
  await page
    .getByRole("button", { name: "Nova categoria", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByLabel("Nome", { exact: true })
    .fill("Lanches");
  await page.getByRole("button", { name: "Salvar categoria" }).click();
  await page.getByRole("dialog").waitFor({ state: "hidden" });
  await page.getByRole("button", { name: "Novo produto", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Nome", { exact: true }).fill("Burger da casa");
  await dialog.getByLabel("Preço (R$)").fill("25");
  await dialog
    .getByLabel("Descrição", { exact: true })
    .fill("Hambúrguer com queijo e molho da casa.");
  await dialog.getByRole("button", { name: "Salvar produto" }).click();
  await dialog.waitFor({ state: "hidden" });
  await page
    .getByRole("heading", { name: "Burger da casa", exact: true })
    .waitFor();
  await mkdir(".local/screenshots", { recursive: true });
  await page.screenshot({
    path: ".local/screenshots/catalog-desktop.png",
    fullPage: true,
  });
  const publicContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: engine !== firefox,
    hasTouch: true,
  });
  const shop = await publicContext.newPage();
  await shop.addInitScript(() => {
    if (!window.AudioContext) return;
    const create = AudioContext.prototype.createOscillator;
    AudioContext.prototype.createOscillator = function () {
      const data = document.documentElement.dataset;
      data.tones = String(Number(data.tones || 0) + 1);
      return create.call(this);
    };
  });
  shop.on("pageerror", (e) => errors.push(e.message));
  await shop.goto(base + "/loja/" + slug);
  await shop.locator(".store-product-list strong").first().waitFor();
  for (const colorScheme of ["dark", "light"]) {
    await shop.emulateMedia({ colorScheme });
    assert.equal(await shop.locator(".store-product-list strong").first().evaluate(
      el => getComputedStyle(el).color), "rgb(117, 48, 100)");
    assert.equal(await shop.locator(".custom-menu").evaluate(
      el => getComputedStyle(el).backgroundColor), "rgb(255, 240, 249)");
  }
  for (const width of [320, 360, 375, 390, 412, 430]) {
    await shop.setViewportSize({ width, height: 844 });
    assert(await shop.evaluate(() =>
      document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ), `cardápio tem rolagem horizontal em ${width}px`);
  }
  await shop.setViewportSize({ width: 390, height: 844 });
  const card = shop.locator(".menu-product-card").first();
  const productModal = shop.getByRole("dialog", { name: "Burger da casa", exact: true });
  await shop.getByRole("button", { name: "Silenciar sons" }).click();
  await shop.reload();
  await shop.getByRole("button", { name: "Ativar sons" }).waitFor();
  await card.scrollIntoViewIfNeeded();
  // Real pointer, not a synthetic click on the title. Hit padding, description, price and photo.
  for (const target of ["padding", "p", "strong", ".product-photo"]) {
    const bounds = await (target === "padding" ? card : card.locator(target)).boundingBox();
    assert(bounds);
    const x = bounds.x + (target === "padding" ? 10 : bounds.width / 2);
    const y = bounds.y + (target === "padding" ? 8 : target === ".product-photo" ? 14 : bounds.height / 2);
    await shop.mouse.click(x, y);
    await productModal.waitFor();
    await productModal.getByRole("button", { name: "Fechar", exact: true }).click();
    await productModal.waitFor({ state: "hidden" });
  }
  const title = card.getByRole("button", { name: "Burger da casa", exact: true });
  await title.press("Enter");
  await productModal.waitFor();
  await shop.keyboard.press("Escape");
  await productModal.waitFor({ state: "hidden" });
  assert.equal(await shop.evaluate(() => Number(document.documentElement.dataset.tones || 0)), 0);
  assert.equal(await shop.getByRole("button", { name: /Ver pedido/ }).count(), 0);
  await shop.getByRole("button", { name: "Ativar sons" }).click();
  await shop.waitForFunction(() => Number(document.documentElement.dataset.tones) >= 2);
  await page
    .getByRole("button", { name: "Pausar pedidos da loja" })
    .first()
    .click();
  await page.getByRole("button", { name: "Sim, pausar pedidos" }).click();
  await page
    .getByRole("button", { name: "Abrir loja para pedidos" })
    .first()
    .waitFor();
  await shop.reload();
  assert(
    await shop
      .getByRole("button", { name: "Adicionar Burger da casa", exact: true })
      .isDisabled(),
  );
  await shop.locator("#store-closed-notice").waitFor();
  assert(await shop.locator(".menu-product-name").first().isDisabled());
  await page
    .getByRole("button", { name: "Abrir loja para pedidos" })
    .first()
    .click();
  await page
    .getByRole("button", { name: "Pausar pedidos da loja" })
    .first()
    .waitFor();
  await shop.reload();
  await shop
    .getByRole("button", { name: "Adicionar Burger da casa", exact: true })
    .click();
  await shop.getByRole("button", { name: /Adicionar ·/ }).click();
  await shop.getByRole("button", { name: /Ver pedido/ }).click();
  await shop
    .getByRole("button", { name: "Continuar para identificação" })
    .click();
  await shop.getByRole("button", { name: "Continuar", exact: true }).click();
  await shop.getByText("Informe seu nome com pelo menos 2 caracteres.").waitFor();
  await shop.getByText("Informe seu telefone com DDD, como (17) 99999-9999.").waitFor();
  await shop.getByLabel("Nome", { exact: true }).fill("Cliente mobile");
  await shop
    .getByLabel("Telefone / WhatsApp", { exact: true })
    .fill("(11) 98888-7777");
  await shop.getByRole("button", { name: "Continuar", exact: true }).click();
  await shop.getByRole("button", { name: "Continuar", exact: true }).click();
  await shop
    .getByRole("button", { name: "Revisar pedido", exact: true })
    .click();
  await shop.getByRole("heading", { name: "Confira seu pedido" }).waitFor();
  await shop.screenshot({
    path: ".local/screenshots/checkout-mobile.png",
    fullPage: true,
  });
  await shop.evaluate(() => { document.documentElement.dataset.tones = "0"; });
  await shop
    .getByRole("button", { name: "Confirmar pedido", exact: true })
    .click();
  const receipt = shop.getByRole("dialog", { name: "Pedido recebido" });
  await receipt.waitFor();
  await shop.waitForFunction(() => Number(document.documentElement.dataset.tones) === 3);
  assert(await receipt.evaluate((dialog) => dialog.classList.contains("receipt-fullscreen")));
  assert.equal(await receipt.evaluate((dialog) => getComputedStyle(dialog).backgroundColor), "rgb(255, 248, 236)");
  const trackingHref = await receipt.getByRole("link", { name: "Acompanhar pedido" }).getAttribute("href");
  assert(trackingHref?.startsWith("/acompanhar/"));
  const tracking = await publicContext.newPage();
  tracking.on("pageerror", (e) => errors.push(e.message));
  await tracking.goto(base + trackingHref);
  await tracking.getByRole("status").filter({ hasText: "Recebido pela loja" }).waitFor();
  assert.equal(await tracking.getByText("Cliente mobile", { exact: true }).count(), 0);
  for (const width of [320, 360, 390, 430]) {
    await tracking.setViewportSize({ width, height: 844 });
    assert(await tracking.evaluate(() =>
      document.documentElement.scrollWidth <= document.documentElement.clientWidth,
    ), `rastreamento tem rolagem horizontal em ${width}px`);
  }
  assert(
    await shop
      .getByRole("link", { name: "Enviar pedido pelo WhatsApp" })
      .getAttribute("href"),
  );
  await page.bringToFront();
  await page.goto(base + "/pedidos");
  await page.getByText("Cliente mobile", { exact: true }).click();
  const controls = page.getByRole("group", { name: "Atualizar pedido" });
  assert.equal(await controls.getByRole("button").count(), 3);
  await controls.getByRole("button", { name: "Recebido", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByText("Confirmado", { exact: true })
    .first()
    .waitFor();
  await tracking.getByRole("status").filter({ hasText: "Confirmado" }).waitFor({ timeout: 25000 });
  const message = await page.getByRole("link", { name: "Enviar confirmação pelo WhatsApp" }).getAttribute("href");
  assert.match(new URL(message).searchParams.get("text"), /PEDIDO ACEITO/);
  await controls.getByRole("button", { name: "Em preparo" }).click();
  await controls.getByRole("button", { name: "Pronto para retirada" }).click();
  await tracking.getByRole("status").filter({ hasText: "Pronto para retirada" }).waitFor({ timeout: 25000 });
  await page.screenshot({
    path: ".local/screenshots/order-desktop.png",
    fullPage: true,
  });
  await page.getByRole("button", { name: "Fechar", exact: true }).click();
  for (const route of [
    "/whatsapp",
    "/configuracoes/integracoes/whatsapp",
    "/clientes",
    "/caixa",
    "/mesas",
    "/marketing",
    "/equipe",
    "/perfil",
    "/relatorios",
    "/entregas",
    "/pdv",
  ]) {
    await page.goto(base + route);
    await page.locator("h1").waitFor();
    await page.waitForFunction(
      () => !document.querySelector(".skeleton-stack"),
    );
  }
  await shop.bringToFront();
  await receipt.getByRole("button", { name: "Voltar ao cardápio", exact: true }).click();
  await receipt.waitFor({ state: "hidden" });
  assert.equal(await shop.getByRole("button", { name: /Ver pedido/ }).count(), 0);
  await tracking.close();
  await shop.screenshot({
    path: ".local/screenshots/store-mobile.png",
    fullPage: true,
  });
  const overflow = await shop.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  assert(!overflow, "Public menu must fit mobile width");
  await page.bringToFront();
  await page.setViewportSize({ width: 390, height: 844 });
  for (const route of [
    "/painel",
    "/configuracoes",
    "/configuracoes/integracoes/whatsapp",
  ]) {
    await page.goto(base + route);
    await page.locator("h1").waitFor();
    await page.waitForFunction(
      () => !document.querySelector(".skeleton-stack"),
    );
    await page.screenshot({
      path:
        ".local/screenshots/" +
        (route === "/painel"
          ? "home"
          : route.endsWith("whatsapp")
            ? "whatsapp"
            : "settings") +
        "-mobile.png",
      fullPage: true,
    });
    assert(
      !(await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth,
      )),
      "Admin must fit mobile: " + route,
    );
  }
  await page.getByRole("button", { name: "Abrir menu", exact: true }).click();
  await page.getByRole("link", { name: "Início", exact: true }).click();
  await page
    .getByRole("heading", { name: "Início", exact: true })
    .waitFor();
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.getByRole("button", { name: "Alternar tema" }).click();
  assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
  await page.waitForFunction(() => !document.querySelector(".skeleton-stack"));
  await page.screenshot({
    path: ".local/screenshots/home-dark.png",
    fullPage: true,
  });
  assert.equal(errors.length, 0, errors.join("\n"));
  console.log(
    "Browser flow passed: cadastro → configuração → categoria → produto → checkout mobile → painel → status. Rotas administrativas e responsividade verificadas.",
  );
  await publicContext.close();
} finally {
  await context.close();
  await browser.close();
  await db.merchant.deleteMany({ where: { slug } });
  await db.$disconnect();
}
