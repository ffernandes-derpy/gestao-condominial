import { notFound } from "next/navigation";
import Link from "next/link";
import { obterContexto, ehGestor } from "@/lib/contexto";
import MarcarLido from "./MarcarLido";
import { dataHora } from "@/lib/formato";

export default async function DetalheComunicado({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, perfil } = await obterContexto();
  const { data: c } = await supabase
    .from("comunicados")
    .select("id, titulo, conteudo, publicado_em, fixado, blocos(nome), autor:perfis!comunicados_autor_id_fkey(nome)")
    .eq("id", id)
    .maybeSingle();
  if (!c) notFound();
  const gestor = ehGestor(perfil.papel);

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <Link href="/comunicados" className="text-sm font-semibold text-marca hover:underline">Voltar para comunicados</Link>
      <article className="cartao space-y-3 p-6">
        <h1 className="text-2xl font-bold text-tinta">{c.titulo}</h1>
        <p className="text-xs text-slate-500">
          {dataHora(c.publicado_em)}{c.blocos?.nome ? `, bloco ${c.blocos.nome}` : ", todo o condomínio"}
          {(c as any).autor?.nome ? `, por ${(c as any).autor.nome}` : ""}
        </p>
        <p className="whitespace-pre-wrap leading-relaxed text-slate-800">{c.conteudo}</p>
      </article>
      {!gestor && <MarcarLido comunicadoId={c.id} />}
    </div>
  );
}
