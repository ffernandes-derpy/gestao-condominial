import Link from "next/link";
import { obterContexto, ehPortaria } from "@/lib/contexto";
import Selo from "@/components/Selo";
import Icone from "@/components/Icone";
import { STATUS_ENCOMENDA, dataHora, localUnidade } from "@/lib/formato";

export default async function Encomendas({ searchParams }: { searchParams: Promise<{ filtro?: string }> }) {
  const { filtro = "aguardando" } = await searchParams;
  const { supabase, perfil } = await obterContexto();
  const portaria = ehPortaria(perfil.papel);

  let consulta = supabase
    .from("correspondencias")
    .select("id, codigo, destinatario, descricao, status, recebido_em, retirado_em, unidades(numero, blocos(nome))")
    .order("recebido_em", { ascending: false })
    .limit(100);
  if (filtro !== "todas") consulta = consulta.eq("status", filtro === "retiradas" ? "retirada" : "aguardando");
  const { data } = await consulta;

  const abas = [
    { id: "aguardando", rotulo: "Aguardando" },
    { id: "retiradas", rotulo: "Retiradas" },
    { id: "todas", rotulo: "Todas" },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="titulo-pagina">Encomendas</h1>
        {portaria && (
          <div className="flex gap-2">
            <Link href="/encomendas/retirar" className="btn-sec"><Icone nome="qr" className="h-4 w-4" />Registrar retirada</Link>
            <Link href="/encomendas/nova" className="btn-primario"><Icone nome="mais" className="h-4 w-4" />Nova encomenda</Link>
          </div>
        )}
      </div>
      <div className="flex gap-2">
        {abas.map((a) => (
          <Link key={a.id} href={`/encomendas?filtro=${a.id}`}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${filtro === a.id ? "bg-tinta text-white" : "bg-white text-slate-600 border border-linha hover:bg-fundo"}`}>
            {a.rotulo}
          </Link>
        ))}
      </div>
      <div className="cartao divide-y divide-linha">
        {(data ?? []).length === 0 && <p className="px-5 py-8 text-center text-slate-500">Nenhuma encomenda nesta lista.</p>}
        {(data ?? []).map((e: any) => (
          <Link key={e.id} href={`/encomendas/${e.id}`} className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-fundo">
            <div className="min-w-0">
              <p className="truncate font-semibold text-tinta">{e.descricao || "Encomenda"}{e.destinatario ? ` para ${e.destinatario}` : ""}</p>
              <p className="text-xs text-slate-500">{localUnidade(e.unidades)}, recebida em {dataHora(e.recebido_em)}</p>
            </div>
            <Selo info={STATUS_ENCOMENDA[e.status]} />
          </Link>
        ))}
      </div>
    </div>
  );
}
