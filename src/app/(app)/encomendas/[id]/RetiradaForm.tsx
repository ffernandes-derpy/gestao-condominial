"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

export default function RetiradaForm({ id }: { id: string }) {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function registrar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setOcupado(true);
    const { error } = await criarClienteNavegador().from("correspondencias").update({ status: "retirada", retirado_por_nome: nome }).eq("id", id);
    setOcupado(false);
    if (error) return setErro("Não foi possível registrar a retirada.");
    router.refresh();
  }

  return (
    <form onSubmit={registrar} className="cartao space-y-3 p-5">
      <h2 className="font-bold text-tinta">Registrar retirada</h2>
      <div>
        <label className="rotulo" htmlFor="quem">Quem retirou?</label>
        <input id="quem" required className="campo" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Nome de quem pegou o pacote" />
      </div>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <button className="btn-primario w-full" disabled={ocupado}>{ocupado ? "Registrando..." : "Confirmar retirada"}</button>
      <p className="text-xs text-slate-500">A data e a hora ficam registradas automaticamente.</p>
    </form>
  );
}
