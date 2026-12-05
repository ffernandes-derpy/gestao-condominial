import Link from "next/link";
import { obterContexto } from "@/lib/contexto";
import Selo from "@/components/Selo";
import Icone from "@/components/Icone";
import { STATUS_CHAMADO, CATEGORIAS, dataCurta, localUnidade } from "@/lib/formato";

export default async function Chamados({ searchParams }: { searchParams: Promise<{ filtro?: string }> }) {
  const { filtro = "abertos" } = await searchParams;
  const { supabase, perfil } = await obterContexto();

  let consulta = supabase
    .from("chamados")
    .select("id, protocolo, titulo, status, categoria, criado_em, unidades(numero, blocos(nome))")
    .order("criado_em", { ascending: false })
    .limit(100);
  if (filtro === "abertos") consulta = consulta.in("status", ["aberto", "alocado", "em_andamento"]);
  if (filtro === "concluidos") consulta = consulta.in("status", ["concluido", "cancelado"]);
  const { data } = await consulta;

  const abas = [
    { id: "abertos", rotulo: "Em aberto" },
    { id: "concluidos", rotulo: "Encerrados" },
    { id: "todos", rotulo: "Todos" },
  ];
  const podeAbrir = perfil.papel !== "tecnico" && perfil.papel !== "portaria";

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <h1 className="titulo-pagina">Chamados</h1>
        {podeAbrir && <Link href="/chamados/novo" className="btn-primario"><Icone nome="mais" className="h-4 w-4" />Abrir chamado</Link>}
      </div>
      <div className="flex gap-2" role="tablist">
        {abas.map((a) => (
          <Link key={a.id} href={`/chamados?filtro=${a.id}`}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${filtro === a.id ? "bg-tinta text-white" : "bg-white text-slate-600 border border-linha hover:bg-fundo"}`}>
            {a.rotulo}
          </Link>
        ))}
      </div>
      <div className="cartao divide-y divide-linha">
        {(data ?? []).length === 0 && <p className="px-5 py-8 text-center text-slate-500">Nenhum chamado nesta lista.</p>}
        {(data ?? []).map((c: any) => (
          <Link key={c.id} href={`/chamados/${c.id}`} className="flex items-center justify-between gap-3 px-5 py-4 hover:bg-fundo">
            <div className="min-w-0">
              <p className="truncate font-semibold text-tinta">#{c.protocolo} {c.titulo}</p>
              <p className="text-xs text-slate-500">{CATEGORIAS[c.categoria]}, {localUnidade(c.unidades)}, aberto em {dataCurta(c.criado_em)}</p>
            </div>
            <Selo info={STATUS_CHAMADO[c.status]} />
          </Link>
        ))}
      </div>
    </div>
  );
}
