"use client";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  ClipboardList,
  ExternalLink,
  MessageCircle,
  Plus,
  Settings,
} from "lucide-react";
import { can } from "@/lib/security/permissions";
import { useWorkspace } from "./workspace-context";
import { useResource } from "./shared/resource";
import ShareMenu from "./share-menu";
import Metrics from "./metrics";
import OrdersLive from "./orders-live";

type Setup = {
  hasProducts: boolean;
  hasPhone: boolean;
  hasIdentity: boolean;
};

function SetupGuide() {
  const { data } = useResource<Setup>("/api/setup", 15000);
  if (!data) return null;

  const pending = [
    { done: data.hasProducts, label: "Cadastrar produtos", href: "/cardapio" },
    {
      done: data.hasPhone,
      label: "Informar o WhatsApp da loja",
      href: "/configuracoes/integracoes/whatsapp",
    },
    {
      done: data.hasIdentity,
      label: "Adicionar a logo da loja",
      href: "/configuracoes?section=aparencia",
    },
  ].filter((step) => !step.done);
  if (pending.length === 0) return null;

  return (
    <section className="panel compact home-setup" aria-labelledby="home-setup-title">
      <h2 id="home-setup-title">Configurar minha loja</h2>
      <ul>
        {pending.map((step) => (
          <li key={step.href}>
            <Link href={step.href}>{step.label}</Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function HomeOverview() {
  const { user } = useWorkspace();
  const canManage = can(user.role, "settings");
  const menuUrl = "/loja/" + encodeURIComponent(user.merchant.slug);

  return (
    <div className="home-overview">
      <header className="home-header">
        <h1>Início</h1>
        <div className="inline-actions">
          {can(user.role, "orders.write") && (
            <Link className="primary-btn" href="/pdv">
              <Plus size={18} aria-hidden="true" />
              Nova venda
            </Link>
          )}
          <ShareMenu compact />
        </div>
      </header>
      <section className="panel home-orders" aria-labelledby="home-orders-title">
        <div className="section-heading">
          <div className="section-title-icon">
            <span className="soft-icon">
              <ClipboardList size={21} aria-hidden="true" />
            </span>
            <h2 id="home-orders-title">Pedidos em andamento</h2>
          </div>
          <Link href="/pedidos" className="text-link">
            Ver todos os pedidos
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
        <OrdersLive overview />
      </section>
      <section className="home-shortcuts" aria-labelledby="home-shortcuts-title">
        <h2 id="home-shortcuts-title">Minha loja</h2>
        <div className="inline-actions">
          {can(user.role, "catalog") && (
            <Link className="outline-btn" href="/cardapio">
              <BookOpen size={17} aria-hidden="true" />
              Editar cardápio
            </Link>
          )}
          <a className="outline-btn" href={menuUrl} target="_blank" rel="noreferrer">
            <ExternalLink size={17} aria-hidden="true" />
            Ver cardápio
          </a>
          {canManage && (
            <>
              <Link className="outline-btn" href="/configuracoes/integracoes/whatsapp">
                <MessageCircle size={17} aria-hidden="true" />
                Configurar WhatsApp
              </Link>
              <Link className="outline-btn" href="/configuracoes">
                <Settings size={17} aria-hidden="true" />
                Configurações da loja
              </Link>
            </>
          )}
        </div>
      </section>
      {canManage && <SetupGuide />}
      <section aria-labelledby="home-metrics-title">
        <div className="section-heading">
          <h2 id="home-metrics-title">Resumo de hoje</h2>
          {can(user.role, "finance") && (
            <Link href="/relatorios" className="text-link">
              Ver relatórios
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          )}
        </div>
        <Metrics />
      </section>
    </div>
  );
}
