import Link from "next/link";
import { obterContexto, ehGestor, ehPortaria } from "@/lib/contexto";
import Selo from "@/components/Selo";
import Icone from "@/components/Icone";
import { STATUS_CHAMADO, dataCurta, localUnidade } from "@/lib/formato";

function Indicador({ rotulo, valor, href, destaque }: { rotulo: string; valor: number; href: string; destaque?: boolean }) {
  return (
    <Link href={href} className={`cartao block p-5 transition-colors hover:border-marca ${destaque && valor > 0 ? "border-ambar bg-ambar-claro" : ""}`}>
      <p className="text-3xl font-bold text-tinta">{valor}</p>
      <p className="mt-1 text-sm font-semibold text-slate-600">{rotulo}</p>
    </Link>
  );
}

function Bloco({ titulo, href, children }: { titulo: string; href: string; children: React.ReactNode }) {
  return (
    <section className="cartao">
      <div className="flex items-center justify-between border-b border-linha px-5 py-3">
        <h2 className="font-bold text-tinta">{titulo}</h2>
        <Link href={href} className="text-sm font-semibold text-marca hover:underline">Ver todos</Link>
      </div>
      <div className="divide-y divide-linha">{children}</div>
    </section>
  );
}

const Vazio = ({ texto }: { texto: string }) => <p className="px-5 py-6 text-sm text-slate-500">{texto}</p>;

export default async function Dashboard() {
  const { supabase, perfil } = await obterContexto();
  const papel = perfil.papel as string;
  const gestor = ehGestor(papel);

  const [chamados, comunicados, encomendas, resumo] = await Promise.all([
    papel === "portaria"
      ? Promise.resolve({ data: [] as any[] })
      : supabase.from("chamados").select("id, protocolo, titulo, status, criado_em, unidades(numero, blocos(nome))")
          .in("status", ["aberto", "alocado", "em_andamento"]).order("criado_em", { ascending: false }).limit(5),
    supabase.from("comunicados").select("id, titulo, publicado_em, fixado").order("fixado", { ascending: false }).order("publicado_em", { ascending: false }).limit(3),
    papel === "tecnico"
      ? Promise.resolve({ data: [] as any[] })
      : supabase.from("correspondencias").select("id, codigo, destinatario, descricao, recebido_em, unidades(numero, blocos(nome))")
          .eq("status", "aguardando").order("recebido_em", { ascending: false }).limit(5),
    gestor ? supabase.rpc("dashboard_resumo") : Promise.resolve({ data: null as any }),
  ]);
  const r: any = resumo.data ?? {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="titulo-pagina">Olá{perfil.nome ? `, ${perfil.nome.split(" ")[0]}` : ""}</h1>
        <p className="text-slate-600">Resumo do que precisa da sua atenção.</p>
      </div>

      {gestor && (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <Indicador rotulo="Cadastros para aprovar" valor={r.cadastros_pendentes ?? 0} href="/moradores" destaque />
          <Indicador rotulo="Chamados em aberto" valor={r.chamados_abertos ?? 0} href="/chamados?filtro=abertos" destaque />
          <Indicador rotulo="Encomendas aguardando" valor={r.encomendas_aguardando ?? 0} href="/encomendas" />
          <Indicador rotulo="Chamados concluídos (30 dias)" valor={r.chamados_concluidos_30d ?? 0} href="/chamados?filtro=concluidos" />
          <Indicador rotulo="Moradores ativos" valor={r.moradores_aprovados ?? 0} href="/moradores" />
          <Indicador rotulo="Unidades" valor={r.unidades ?? 0} href="/condominio" />
        </div>
      )}

      <div className="flex flex-wrap gap-3">
        {papel !== "tecnico" && papel !== "portaria" && (
          <Link href="/chamados/novo" className="btn-primario"><Icone nome="mais" className="h-4 w-4" />Abrir chamado</Link>
        )}
        {ehPortaria(papel) && (
          <>
            <Link href="/encomendas/nova" className="btn-primario"><Icone nome="mais" className="h-4 w-4" />Registrar encomenda</Link>
            <Link href="/encomendas/retirar" className="btn-sec"><Icone nome="qr" className="h-4 w-4" />Registrar retirada</Link>
          </>
        )}
        {gestor && <Link href="/comunicados/novo" className="btn-sec"><Icone nome="avisos" className="h-4 w-4" />Novo comunicado</Link>}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {papel !== "portaria" && (
          <Bloco titulo={papel === "tecnico" ? "Chamados atribuídos a mim" : "Chamados em aberto"} href="/chamados?filtro=abertos">
            {(chamados.data ?? []).length === 0 && <Vazio texto="Nenhum chamado em aberto." />}
            {(chamados.data ?? []).map((c: any) => (
              <Link key={c.id} href={`/chamados/${c.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-fundo">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-tinta">#{c.protocolo} {c.titulo}</p>
                  <p className="text-xs text-slate-500">{localUnidade(c.unidades)}, {dataCurta(c.criado_em)}</p>
                </div>
                <Selo info={STATUS_CHAMADO[c.status]} />
              </Link>
            ))}
          </Bloco>
        )}
        {papel !== "tecnico" && (
          <Bloco titulo="Encomendas aguardando retirada" href="/encomendas">
            {(encomendas.data ?? []).length === 0 && <Vazio texto="Nenhuma encomenda aguardando." />}
            {(encomendas.data ?? []).map((e: any) => (
              <Link key={e.id} href={`/encomendas/${e.id}`} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-fundo">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-tinta">{e.descricao || "Encomenda"}{e.destinatario ? ` para ${e.destinatario}` : ""}</p>
                  <p className="text-xs text-slate-500">{localUnidade(e.unidades)}, chegou em {dataCurta(e.recebido_em)}</p>
                </div>
                <span className="text-xs font-bold tracking-wider text-slate-500">{e.codigo}</span>
              </Link>
            ))}
          </Bloco>
        )}
        <Bloco titulo="Últimos comunicados" href="/comunicados">
          {(comunicados.data ?? []).length === 0 && <Vazio texto="Nenhum comunicado publicado." />}
          {(comunicados.data ?? []).map((c: any) => (
            <Link key={c.id} href={`/comunicados/${c.id}`} className="block px-5 py-3 hover:bg-fundo">
              <p className="font-semibold text-tinta">{c.fixado ? "Fixado: " : ""}{c.titulo}</p>
              <p className="text-xs text-slate-500">{dataCurta(c.publicado_em)}</p>
            </Link>
          ))}
        </Bloco>
      </div>
    </div>
  );
}
