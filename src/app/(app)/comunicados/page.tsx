import Link from "next/link";
import { obterContexto, ehGestor } from "@/lib/contexto";
import Icone from "@/components/Icone";
import { dataHora } from "@/lib/formato";

export default async function Comunicados() {
  const { supabase, perfil } = await obterContexto();
  const gestor = ehGestor(perfil.papel);

  const [{ data }, { data: lidos }] = await Promise.all([
    supabase
      .from("comunicados")
      .select("id, titulo, conteudo, fixado, publicado_em, blocos(nome), comunicados_leituras(count)")
      .order("fixado", { ascending: false })
      .order("publicado_em", { ascending: false })
      .limit(50),
    supabase.from("comunicados_leituras").select("comunicado_id").eq("perfil_id", perfil.id),
  ]);
  const jaLi = new Set((lidos ?? []).map((l: any) => l.comunicado_id));

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="titulo-pagina">Comunicados</h1>
        {gestor && <Link href="/comunicados/novo" className="btn-primario"><Icone nome="mais" className="h-4 w-4" />Novo comunicado</Link>}
      </div>
      <div className="space-y-3">
        {(data ?? []).length === 0 && <p className="cartao px-5 py-8 text-center text-slate-500">Nenhum comunicado publicado ainda.</p>}
        {(data ?? []).map((c: any) => (
          <Link key={c.id} href={`/comunicados/${c.id}`} className="cartao block p-5 transition-colors hover:border-marca">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-bold text-tinta">{c.fixado ? "Fixado: " : ""}{c.titulo}</h2>
              {!gestor && !jaLi.has(c.id) && <span className="rounded-full bg-ambar px-2 py-0.5 text-xs font-bold text-white">Novo</span>}
            </div>
            <p className="mt-1 line-clamp-2 text-sm text-slate-600">{c.conteudo}</p>
            <p className="mt-3 text-xs text-slate-500">
              {dataHora(c.publicado_em)}{c.blocos?.nome ? `, só para o bloco ${c.blocos.nome}` : ""}
              {gestor ? `, ${c.comunicados_leituras?.[0]?.count ?? 0} leituras` : ""}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
