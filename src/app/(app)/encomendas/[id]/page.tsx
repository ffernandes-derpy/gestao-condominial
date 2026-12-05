import { notFound } from "next/navigation";
import Link from "next/link";
import { obterContexto, ehPortaria } from "@/lib/contexto";
import Selo from "@/components/Selo";
import CodigoQR from "./CodigoQR";
import RetiradaForm from "./RetiradaForm";
import { STATUS_ENCOMENDA, dataHora, localUnidade } from "@/lib/formato";

export default async function DetalheEncomenda({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { supabase, perfil } = await obterContexto();
  const { data: e } = await supabase
    .from("correspondencias")
    .select("*, unidades(numero, blocos(nome))")
    .eq("id", id)
    .maybeSingle();
  if (!e) notFound();

  const assinada = e.foto_path ? await supabase.storage.from("correspondencias-fotos").createSignedUrl(e.foto_path, 3600) : null;

  return (
    <div className="mx-auto max-w-xl space-y-5">
      <Link href="/encomendas" className="text-sm font-semibold text-marca hover:underline">Voltar para encomendas</Link>
      <div className="cartao space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <h1 className="text-xl font-bold text-tinta">{e.descricao || "Encomenda"}</h1>
          <Selo info={STATUS_ENCOMENDA[e.status]} />
        </div>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div><dt className="font-semibold text-tinta-2">Unidade</dt><dd>{localUnidade(e.unidades)}</dd></div>
          <div><dt className="font-semibold text-tinta-2">Destinatário</dt><dd>{e.destinatario || "Não informado"}</dd></div>
          <div><dt className="font-semibold text-tinta-2">Recebida em</dt><dd>{dataHora(e.recebido_em)}</dd></div>
          {e.status === "retirada" && (
            <>
              <div><dt className="font-semibold text-tinta-2">Retirada em</dt><dd>{dataHora(e.retirado_em)}</dd></div>
              <div><dt className="font-semibold text-tinta-2">Retirada por</dt><dd>{e.retirado_por_nome || "Não informado"}</dd></div>
            </>
          )}
        </dl>
        {assinada?.data?.signedUrl && <img src={assinada.data.signedUrl} alt="Foto do pacote" className="max-h-80 w-full rounded-lg bg-fundo object-contain" />}
      </div>

      {e.status === "aguardando" && (
        <section className="cartao flex flex-col items-center gap-3 p-6 text-center">
          <h2 className="font-bold text-tinta">Código de retirada</h2>
          <CodigoQR valor={e.codigo} />
          <p className="text-2xl font-bold tracking-[0.25em] text-tinta">{e.codigo}</p>
          <p className="text-sm text-slate-500">Mostre este QR Code ou diga o código na portaria.</p>
        </section>
      )}

      {e.status === "aguardando" && ehPortaria(perfil.papel) && <RetiradaForm id={e.id} />}
    </div>
  );
}
