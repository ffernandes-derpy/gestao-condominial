"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";
import { CATEGORIAS, reduzirImagem } from "@/lib/formato";

export default function FormChamado({ uid, unidadeId }: { uid: string; unidadeId: string | null }) {
  const router = useRouter();
  const [titulo, setTitulo] = useState("");
  const [categoria, setCategoria] = useState("manutencao");
  const [local, setLocal] = useState("");
  const [descricao, setDescricao] = useState("");
  const [foto, setFoto] = useState<File | null>(null);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    const supabase = criarClienteNavegador();
    let foto_path: string | null = null;
    try {
      if (foto) {
        const blob = await reduzirImagem(foto);
        foto_path = `${uid}/${crypto.randomUUID()}.jpg`;
        const up = await supabase.storage.from("chamados-fotos").upload(foto_path, blob, { contentType: "image/jpeg" });
        if (up.error) throw up.error;
      }
      const { data, error } = await supabase
        .from("chamados")
        .insert({ solicitante_id: uid, unidade_id: unidadeId, titulo, categoria, local_descricao: local || null, descricao: descricao || null, foto_path })
        .select("id")
        .single();
      if (error) throw error;
      router.push(`/chamados/${data.id}`);
      router.refresh();
    } catch {
      setErro("Não foi possível abrir o chamado. Verifique sua conexão e tente de novo.");
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={enviar} className="cartao space-y-4 p-5">
      <div>
        <label className="rotulo" htmlFor="titulo">O que aconteceu?</label>
        <input id="titulo" required maxLength={120} className="campo" value={titulo} onChange={(e) => setTitulo(e.target.value)} placeholder="Ex.: Lâmpada queimada no corredor" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="rotulo" htmlFor="cat">Categoria</label>
          <select id="cat" className="campo" value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            {Object.entries(CATEGORIAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div>
          <label className="rotulo" htmlFor="local">Onde fica?</label>
          <input id="local" className="campo" value={local} onChange={(e) => setLocal(e.target.value)} placeholder="Ex.: Bloco B, 3º andar" />
        </div>
      </div>
      <div>
        <label className="rotulo" htmlFor="desc">Detalhes</label>
        <textarea id="desc" rows={4} className="campo" value={descricao} onChange={(e) => setDescricao(e.target.value)} />
      </div>
      <div>
        <label className="rotulo" htmlFor="foto">Foto</label>
        <input id="foto" type="file" accept="image/*" capture="environment" className="campo" onChange={(e) => setFoto(e.target.files?.[0] ?? null)} />
        <p className="mt-1 text-xs text-slate-500">A foto ajuda o técnico a levar o material certo.</p>
      </div>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="btn-primario w-full" disabled={enviando}>{enviando ? "Enviando..." : "Abrir chamado"}</button>
    </form>
  );
}
