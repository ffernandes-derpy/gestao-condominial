"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

export default function FormComunicado({ blocos }: { blocos: { id: string; nome: string }[] }) {
  const router = useRouter();
  const [titulo, setTitulo] = useState("");
  const [conteudo, setConteudo] = useState("");
  const [blocoId, setBlocoId] = useState("");
  const [fixado, setFixado] = useState(false);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function publicar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setEnviando(true);
    const { data, error } = await criarClienteNavegador()
      .from("comunicados")
      .insert({ titulo, conteudo, fixado, bloco_id: blocoId || null })
      .select("id")
      .single();
    if (error) {
      setErro("Não foi possível publicar o comunicado.");
      setEnviando(false);
      return;
    }
    router.push(`/comunicados/${data.id}`);
    router.refresh();
  }

  return (
    <form onSubmit={publicar} className="cartao space-y-4 p-5">
      <div>
        <label className="rotulo" htmlFor="titulo">Título</label>
        <input id="titulo" required maxLength={140} className="campo" value={titulo} onChange={(e) => setTitulo(e.target.value)} />
      </div>
      <div>
        <label className="rotulo" htmlFor="conteudo">Mensagem</label>
        <textarea id="conteudo" required rows={7} className="campo" value={conteudo} onChange={(e) => setConteudo(e.target.value)} />
      </div>
      <div>
        <label className="rotulo" htmlFor="bloco">Quem recebe</label>
        <select id="bloco" className="campo" value={blocoId} onChange={(e) => setBlocoId(e.target.value)}>
          <option value="">Todo o condomínio</option>
          {blocos.map((b) => <option key={b.id} value={b.id}>Somente o bloco {b.nome}</option>)}
        </select>
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold text-tinta-2">
        <input type="checkbox" checked={fixado} onChange={(e) => setFixado(e.target.checked)} className="h-4 w-4 accent-marca" />
        Fixar no topo da lista
      </label>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="btn-primario w-full" disabled={enviando}>{enviando ? "Publicando..." : "Publicar comunicado"}</button>
    </form>
  );
}
