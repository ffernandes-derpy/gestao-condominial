import { notFound } from "next/navigation";
import Link from "next/link";
import { obterContexto, ehGestor } from "@/lib/contexto";
import Selo from "@/components/Selo";
import AcoesChamado from "./AcoesChamado";
import { STATUS_CHAMADO, CATEGORIAS, dataHora, localUnidade } from "@/lib/formato";

export default async function DetalheChamado({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, perfil } = await obterContexto();

  const { data: c } = await supabase
    .from("chamados")
    .select("*, unidades(numero, blocos(nome)), solicitante:perfis!chamados_solicitante_id_fkey(nome), tecnico:perfis!chamados_tecnico_id_fkey(nome)")
    .eq("id", id)
    .maybeSingle();
  if (!c) notFound();

  const [{ data: historico }, { data: tecnicos }, assinada] = await Promise.all([
    supabase.from("chamados_historico").select("id, de_status, para_status, criado_em").eq("chamado_id", id).order("criado_em"),
    ehGestor(perfil.papel)
      ? supabase.from("perfis").select("id, nome").eq("papel", "tecnico").eq("status", "aprovado").order("nome")
      : Promise.resolve({ data: [] as any[] }),
    c.foto_path ? supabase.storage.from("chamados-fotos").createSignedUrl(c.foto_path, 3600) : Promise.resolve({ data: null as any }),
  ]);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/chamados" className="text-sm font-semibold text-marca hover:underline">Voltar para chamados</Link>
      <div className="cartao space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">Protocolo #{c.protocolo}</p>
            <h1 className="text-xl font-bold text-tinta">{c.titulo}</h1>
          </div>
          <Selo info={STATUS_CHAMADO[c.status]} />
        </div>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="font-semibold text-tinta-2">Categoria</dt><dd>{CATEGORIAS[c.categoria]}</dd></div>
          <div><dt className="font-semibold text-tinta-2">Unidade</dt><dd>{localUnidade(c.unidades)}</dd></div>
          <div><dt className="font-semibold text-tinta-2">Local</dt><dd>{c.local_descricao || "Não informado"}</dd></div>
          <div><dt className="font-semibold text-tinta-2">Aberto em</dt><dd>{dataHora(c.criado_em)}</dd></div>
          {c.solicitante?.nome && <div><dt className="font-semibold text-tinta-2">Solicitante</dt><dd>{c.solicitante.nome}</dd></div>}
          <div><dt className="font-semibold text-tinta-2">Técnico</dt><dd>{c.tecnico?.nome || (c.tecnico_id ? "Alocado" : "Ainda não alocado")}</dd></div>
        </dl>
        {c.descricao && <p className="whitespace-pre-wrap text-slate-700">{c.descricao}</p>}
        {c.materiais_previstos && (
          <div className="rounded-lg bg-marca-claro p-3 text-sm">
            <p className="font-semibold text-marca-escuro">Material previsto</p>
            <p className="whitespace-pre-wrap">{c.materiais_previstos}</p>
          </div>
        )}
        {assinada.data?.signedUrl && <img src={assinada.data.signedUrl} alt="Foto do problema" className="max-h-96 w-full rounded-lg object-contain bg-fundo" />}
      </div>

      <AcoesChamado chamado={{ id: c.id, status: c.status, tecnico_id: c.tecnico_id, materiais_previstos: c.materiais_previstos }}
        papel={perfil.papel} uid={perfil.id} tecnicos={tecnicos ?? []} />

      <section className="cartao p-5">
        <h2 className="mb-3 font-bold text-tinta">Histórico</h2>
        <ol className="space-y-2 text-sm">
          {(historico ?? []).map((h: any) => (
            <li key={h.id} className="flex justify-between gap-3">
              <span>{h.de_status ? `${STATUS_CHAMADO[h.de_status]?.rotulo} para ${STATUS_CHAMADO[h.para_status]?.rotulo}` : `Chamado aberto (${STATUS_CHAMADO[h.para_status]?.rotulo})`}</span>
              <span className="text-slate-500">{dataHora(h.criado_em)}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
