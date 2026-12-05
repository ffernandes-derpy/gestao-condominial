"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";
import { PAPEIS, localUnidade } from "@/lib/formato";

export default function ListaMoradores({ pessoas, meuId }: { pessoas: any[]; meuId: string }) {
  const router = useRouter();
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState<string | null>(null);

  async function alterar(id: string, campos: Record<string, any>) {
    setErro("");
    setOcupado(id);
    const { error } = await criarClienteNavegador().from("perfis").update(campos).eq("id", id);
    setOcupado(null);
    if (error) return setErro("Não foi possível salvar a alteração.");
    router.refresh();
  }

  const pendentes = pessoas.filter((p) => p.status === "pendente");
  const demais = pessoas.filter((p) => p.status !== "pendente");

  return (
    <div className="space-y-6">
      {erro && <p className="erro" role="alert">{erro}</p>}

      <section>
        <h2 className="mb-2 font-bold text-tinta">Cadastros para aprovar ({pendentes.length})</h2>
        <div className="cartao divide-y divide-linha">
          {pendentes.length === 0 && <p className="px-5 py-6 text-sm text-slate-500">Nenhum cadastro aguardando aprovação.</p>}
          {pendentes.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div>
                <p className="font-semibold text-tinta">{p.nome || "Sem nome"}</p>
                <p className="text-xs text-slate-500">{p.unidades ? localUnidade(p.unidades) : "Sem unidade"}</p>
              </div>
              <div className="flex gap-2">
                <button className="btn-primario" disabled={ocupado === p.id} onClick={() => alterar(p.id, { status: "aprovado" })}>Aprovar</button>
                <button className="btn-perigo" disabled={ocupado === p.id} onClick={() => alterar(p.id, { status: "rejeitado" })}>Rejeitar</button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2 font-bold text-tinta">Todos os cadastros ({demais.length})</h2>
        <div className="cartao divide-y divide-linha">
          {demais.map((p) => (
            <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div>
                <p className="font-semibold text-tinta">{p.nome || "Sem nome"}{p.id === meuId ? " (você)" : ""}</p>
                <p className="text-xs text-slate-500">
                  {p.unidades ? localUnidade(p.unidades) : "Sem unidade"}{p.telefone ? `, ${p.telefone}` : ""}
                  {p.status === "rejeitado" ? ", rejeitado" : ""}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {p.status === "rejeitado" ? (
                  <button className="btn-sec" disabled={ocupado === p.id} onClick={() => alterar(p.id, { status: "aprovado" })}>Aprovar</button>
                ) : (
                  <>
                    <label className="sr-only" htmlFor={`papel-${p.id}`}>Papel de {p.nome}</label>
                    <select id={`papel-${p.id}`} className="campo !w-auto !py-1.5 text-sm" value={p.papel} disabled={p.id === meuId || ocupado === p.id}
                      onChange={(e) => alterar(p.id, { papel: e.target.value })}>
                      {Object.entries(PAPEIS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                    </select>
                    {p.id !== meuId && (
                      <button className="btn-perigo !px-3 !py-1.5" disabled={ocupado === p.id}
                        onClick={() => confirm(`Bloquear o acesso de ${p.nome || "este usuário"}?`) && alterar(p.id, { status: "rejeitado" })}>
                        Bloquear
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
