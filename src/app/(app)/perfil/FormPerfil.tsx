"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

export default function FormPerfil({ id, nome: n0, telefone: t0 }: { id: string; nome: string; telefone: string }) {
  const router = useRouter();
  const [nome, setNome] = useState(n0);
  const [telefone, setTelefone] = useState(t0);
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    const { error } = await criarClienteNavegador().from("perfis").update({ nome, telefone: telefone || null }).eq("id", id);
    setSalvando(false);
    if (error) return setMsg({ tipo: "erro", texto: "Não foi possível salvar. Tente de novo." });
    setMsg({ tipo: "ok", texto: "Dados salvos." });
    router.refresh();
  }

  return (
    <form onSubmit={salvar} className="cartao space-y-4 p-5">
      <div>
        <label className="rotulo" htmlFor="nome">Nome</label>
        <input id="nome" required className="campo" value={nome} onChange={(e) => setNome(e.target.value)} />
      </div>
      <div>
        <label className="rotulo" htmlFor="tel">Telefone</label>
        <input id="tel" type="tel" className="campo" value={telefone} onChange={(e) => setTelefone(e.target.value)} />
      </div>
      {msg && <p className={msg.tipo === "ok" ? "ok" : "erro"} role="status">{msg.texto}</p>}
      <button className="btn-primario" disabled={salvando}>{salvando ? "Salvando..." : "Salvar dados"}</button>
    </form>
  );
}
