"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

type Props = {
  chamado: { id: string; status: string; tecnico_id: string | null; materiais_previstos: string | null };
  papel: string;
  uid: string;
  tecnicos: { id: string; nome: string }[];
};

export default function AcoesChamado({ chamado, papel, uid, tecnicos }: Props) {
  const router = useRouter();
  const gestor = papel === "admin" || papel === "sindico";
  const meuComoTecnico = papel === "tecnico" && chamado.tecnico_id === uid;
  const [tecnico, setTecnico] = useState(chamado.tecnico_id ?? "");
  const [materiais, setMateriais] = useState(chamado.materiais_previstos ?? "");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);

  async function atualizar(campos: Record<string, any>) {
    setErro("");
    setOcupado(true);
    const { error } = await criarClienteNavegador().from("chamados").update(campos).eq("id", chamado.id);
    setOcupado(false);
    if (error) return setErro("Não foi possível atualizar o chamado.");
    router.refresh();
  }

  const encerrado = chamado.status === "concluido" || chamado.status === "cancelado";
  if (encerrado || (!gestor && !meuComoTecnico)) return null;

  return (
    <section className="cartao space-y-4 p-5">
      <h2 className="font-bold text-tinta">Atendimento</h2>
      {gestor && (
        <div className="space-y-3">
          <div>
            <label className="rotulo" htmlFor="tec">Técnico responsável</label>
            <select id="tec" className="campo" value={tecnico} onChange={(e) => setTecnico(e.target.value)}>
              <option value="">Selecione</option>
              {tecnicos.map((t) => <option key={t.id} value={t.id}>{t.nome || "Sem nome"}</option>)}
            </select>
            {tecnicos.length === 0 && <p className="mt-1 text-xs text-slate-500">Nenhum técnico aprovado. Mude o papel de um morador para Técnico em Moradores.</p>}
          </div>
          <div>
            <label className="rotulo" htmlFor="mat">Material previsto</label>
            <textarea id="mat" rows={3} className="campo" value={materiais} onChange={(e) => setMateriais(e.target.value)} placeholder="O que o técnico precisa levar" />
          </div>
          <button className="btn-primario" disabled={ocupado || !tecnico}
            onClick={() => atualizar({ tecnico_id: tecnico, materiais_previstos: materiais || null, status: chamado.status === "aberto" ? "alocado" : chamado.status })}>
            Salvar alocação
          </button>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        {(gestor || meuComoTecnico) && chamado.status === "alocado" && (
          <button className="btn-primario" disabled={ocupado} onClick={() => atualizar({ status: "em_andamento" })}>Iniciar atendimento</button>
        )}
        {(gestor || meuComoTecnico) && chamado.status === "em_andamento" && (
          <button className="btn-primario" disabled={ocupado} onClick={() => atualizar({ status: "concluido" })}>Concluir chamado</button>
        )}
        {gestor && (
          <button className="btn-perigo" disabled={ocupado} onClick={() => confirm("Cancelar este chamado?") && atualizar({ status: "cancelado" })}>Cancelar chamado</button>
        )}
      </div>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </section>
  );
}
