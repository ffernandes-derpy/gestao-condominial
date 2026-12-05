"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

/** Aceita "101, 102 103" e faixas como "101-108". */
function expandir(texto: string): string[] {
  const saida: string[] = [];
  for (const parte of texto.split(/[\s,;]+/).filter(Boolean)) {
    const m = parte.match(/^(\d+)-(\d+)$/);
    if (m) {
      const [a, b] = [parseInt(m[1]), parseInt(m[2])];
      if (b >= a && b - a <= 500) for (let i = a; i <= b; i++) saida.push(String(i));
    } else saida.push(parte);
  }
  return Array.from(new Set(saida));
}

export default function GestaoCondominio({ condominio, blocos }: { condominio: { id: string; nome: string; codigo_convite: string }; blocos: any[] }) {
  const router = useRouter();
  const supabase = criarClienteNavegador();
  const [nomeCond, setNomeCond] = useState(condominio?.nome ?? "");
  const [novoBloco, setNovoBloco] = useState("");
  const [blocoSel, setBlocoSel] = useState("");
  const [numeros, setNumeros] = useState("");
  const [msg, setMsg] = useState<{ tipo: "ok" | "erro"; texto: string } | null>(null);

  async function executar(fn: () => PromiseLike<{ error: any }>, sucesso: string) {
    setMsg(null);
    const { error } = await fn();
    if (error) return setMsg({ tipo: "erro", texto: error.code === "23505" ? "Esse registro já existe." : "Não foi possível salvar." });
    setMsg({ tipo: "ok", texto: sucesso });
    router.refresh();
  }

  return (
    <div className="space-y-5">
      {msg && <p className={msg.tipo === "ok" ? "ok" : "erro"} role="status">{msg.texto}</p>}

      <section className="cartao space-y-4 p-5">
        <div>
          <p className="rotulo">Código para cadastro de moradores</p>
          <p className="text-3xl font-bold tracking-[0.2em] text-marca">{condominio?.codigo_convite}</p>
          <p className="mt-1 text-sm text-slate-600">Passe este código aos moradores. Eles escolhem a própria unidade e você aprova o acesso em Moradores.</p>
        </div>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); executar(() => supabase.from("condominios").update({ nome: nomeCond }).eq("id", condominio.id), "Nome atualizado."); }}>
          <label className="sr-only" htmlFor="nc">Nome do condomínio</label>
          <input id="nc" required className="campo" value={nomeCond} onChange={(e) => setNomeCond(e.target.value)} />
          <button className="btn-sec">Salvar nome</button>
        </form>
      </section>

      <section className="cartao space-y-3 p-5">
        <h2 className="font-bold text-tinta">Adicionar bloco</h2>
        <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); executar(() => supabase.from("blocos").insert({ nome: novoBloco.trim() }), "Bloco criado.").then(() => setNovoBloco("")); }}>
          <label className="sr-only" htmlFor="nb">Nome do bloco</label>
          <input id="nb" required className="campo" value={novoBloco} onChange={(e) => setNovoBloco(e.target.value)} placeholder="Ex.: A" />
          <button className="btn-primario">Criar bloco</button>
        </form>
      </section>

      <section className="cartao space-y-3 p-5">
        <h2 className="font-bold text-tinta">Adicionar unidades</h2>
        <form className="space-y-3" onSubmit={(e) => {
          e.preventDefault();
          const lista = expandir(numeros);
          if (!blocoSel || lista.length === 0) return;
          executar(() => supabase.from("unidades").insert(lista.map((numero) => ({ bloco_id: blocoSel, numero }))), `${lista.length} unidade(s) criada(s).`).then(() => setNumeros(""));
        }}>
          <div>
            <label className="rotulo" htmlFor="bs">Bloco</label>
            <select id="bs" required className="campo" value={blocoSel} onChange={(e) => setBlocoSel(e.target.value)}>
              <option value="">Selecione</option>
              {blocos.map((b) => <option key={b.id} value={b.id}>Bloco {b.nome}</option>)}
            </select>
          </div>
          <div>
            <label className="rotulo" htmlFor="nu">Números das unidades</label>
            <input id="nu" required className="campo" value={numeros} onChange={(e) => setNumeros(e.target.value)} placeholder="Ex.: 101-108, 201-208" />
            <p className="mt-1 text-xs text-slate-500">Separe por vírgula ou use faixas, como 101-108.</p>
          </div>
          <button className="btn-primario">Criar unidades</button>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="font-bold text-tinta">Blocos e unidades</h2>
        {blocos.length === 0 && <p className="cartao px-5 py-6 text-sm text-slate-500">Nenhum bloco cadastrado.</p>}
        {blocos.map((b) => (
          <div key={b.id} className="cartao p-5">
            <p className="font-bold text-tinta">Bloco {b.nome} <span className="font-normal text-slate-500">({b.unidades?.length ?? 0} unidades)</span></p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[...(b.unidades ?? [])].sort((x: any, y: any) => x.numero.localeCompare(y.numero, "pt-BR", { numeric: true })).map((u: any) => (
                <span key={u.id} className="rounded-md bg-marca-claro px-2.5 py-1 text-sm font-semibold text-marca-escuro">{u.numero}</span>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
