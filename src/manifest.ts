import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/dashboard",
    name: "Condo360 – Gestão condominial",
    short_name: "Condo360",
    description: "Chamados, encomendas e comunicados do seu condomínio.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F2F5F6",
    theme_color: "#0F2F3A",
    lang: "pt-BR",
    categories: ["productivity", "lifestyle"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Abrir chamado", short_name: "Chamado", url: "/chamados/novo", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "Encomendas", short_name: "Encomendas", url: "/encomendas", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
      { name: "Comunicados", short_name: "Avisos", url: "/comunicados", icons: [{ src: "/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
