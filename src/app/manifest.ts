import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Condo360 – Gestão condominial",
    short_name: "Condo360",
    description: "Chamados, encomendas e comunicados do seu condomínio.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#F2F5F6",
    theme_color: "#0F2F3A",
    lang: "pt-BR",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
