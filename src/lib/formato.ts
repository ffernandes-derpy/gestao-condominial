export const dataHora = (d?: string | null) =>
  d ? new Date(d).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" }) : "—";

export const dataCurta = (d?: string | null) =>
  d ? new Date(d).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", timeZone: "America/Sao_Paulo" }) : "—";

export const localUnidade = (u: any) =>
  u ? `Bloco ${u.blocos?.nome ?? "?"}, unidade ${u.numero}` : "Área comum";

export const STATUS_CHAMADO: Record<string, { rotulo: string; classe: string }> = {
  aberto: { rotulo: "Aberto", classe: "bg-ambar-claro text-ambar" },
  alocado: { rotulo: "Técnico alocado", classe: "bg-sky-100 text-sky-800" },
  em_andamento: { rotulo: "Em andamento", classe: "bg-marca-claro text-marca-escuro" },
  concluido: { rotulo: "Concluído", classe: "bg-emerald-100 text-emerald-800" },
  cancelado: { rotulo: "Cancelado", classe: "bg-slate-200 text-slate-600" },
};

export const STATUS_ENCOMENDA: Record<string, { rotulo: string; classe: string }> = {
  aguardando: { rotulo: "Aguardando retirada", classe: "bg-ambar-claro text-ambar" },
  retirada: { rotulo: "Retirada", classe: "bg-emerald-100 text-emerald-800" },
};

export const CATEGORIAS: Record<string, string> = {
  manutencao: "Manutenção",
  seguranca: "Segurança",
  limpeza: "Limpeza",
  barulho: "Barulho",
  infraestrutura: "Infraestrutura",
  administracao: "Administração",
  sugestao: "Sugestão",
};

export const PAPEIS: Record<string, string> = {
  admin: "Administrador",
  sindico: "Síndico",
  morador: "Morador",
  portaria: "Portaria",
  tecnico: "Técnico",
};

/** Reduz a foto no navegador antes do envio (economiza espaço e dados móveis). */
export async function reduzirImagem(arquivo: File, maximo = 1600): Promise<Blob> {
  const bitmap = await createImageBitmap(arquivo);
  const escala = Math.min(1, maximo / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * escala);
  canvas.height = Math.round(bitmap.height * escala);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return await new Promise<Blob>((ok, erro) =>
    canvas.toBlob((b) => (b ? ok(b) : erro(new Error("Falha ao processar a foto"))), "image/jpeg", 0.82)
  );
}
