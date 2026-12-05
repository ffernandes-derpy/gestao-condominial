"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";
import { reduzirImagem } from "@/lib/formato";

export default function FormEncomenda({ uid, tenantId, unidades }: { uid: string; tenantId: string; unidades: { id: string; bloco: string; numero: string }[] }) {
  const router = useRouter();
  const [unidadeId, setUnidadeId] = useState("");
  const [destinatario, setDestinatario] = useState("");
  const [descricao, setDescricao] = useState("");
  const [foto, setFoto] = useState<File | null>(null);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const blocos = Array.from(new Set(unidades.map((u) => u.bloco)));

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    const supabase = criarClienteNavegador();
    try {
      let foto_path: string | null = null;
      if (foto) {
        const blob = await reduzirImagem(foto);
        foto_path = `${tenantId}/${crypto.randomUUID()}.jpg`;
        const up = await supabase.storage.from("correspondencias-fotos").upload(foto_path, blob, { contentType: "image/jpeg" });
        if (up.error) throw up.error;
      }
      const { data, error } = await supabase
        .from("correspondencias")
        .insert({ unidade_id: unidadeId, destinatario: destinatario || null, descricao: descricao || null, foto_path, recebido_por: uid })
        .select("id")
        .single();
      if (error) throw error;
      router.push(`/encomendas/${data.id}`);
      router.refresh();
    } catch {
      setErro("Não foi possível registrar a encomenda. Verifique a conexão e tente de novo.");
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="cartao space-y-4 p-5">
      <div>
        <label className="rotulo" htmlFor="un">Unidade</label>
        <select id="un" required className="campo" value={unidadeId} onChange={(e) => setUnidadeId(e.target.value)}>
          <option value="">Selecione</option>
          {blocos.map((b) => (
            <optgroup key={b} label={`Bloco ${b}`}>
              {unidades.filter((u) => u.bloco === b).map((u) => <option key={u.id} value={u.id}>Unidade {u.numero}</option>)}
            </optgroup>
          ))}
        </select>
      </div>
      <div>
        <label className="rotulo" htmlFor="dest">Nome do destinatário</label>
        <input id="dest" className="campo" value={destinatario} onChange={(e) => setDestinatario(e.target.value)} />
      </div>
      <div>
        <label className="rotulo" htmlFor="desc">O que é?</label>
        <input id="desc" className="campo" value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="Ex.: Caixa média, Correios" />
      </div>
      <div>
        <label className="rotulo" htmlFor="foto">Foto do pacote</label>
        <input id="foto" type="file" accept="image/*" capture="environment" className="campo" onChange={(e) => setFoto(e.target.files?.[0] ?? null)} />
      </div>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="btn-primario w-full" disabled={enviando}>{enviando ? "Registrando..." : "Registrar encomenda"}</button>
    </form>
  );
}
