"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

type Opcao = { condominio: string; unidade_id: string; bloco: string; numero: string };

export default function Cadastro() {
  const router = useRouter();
  const supabase = criarClienteNavegador();
  const [codigo, setCodigo] = useState("");
  const [opcoes, setOpcoes] = useState<Opcao[] | null>(null);
  const [unidadeId, setUnidadeId] = useState("");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [carregando, setCarregando] = useState(false);

  async function buscarCodigo(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    const { data, error } = await supabase.rpc("unidades_para_cadastro", { p_codigo: codigo });
    setCarregando(false);
    if (error || !data || data.length === 0) {
      setErro("Código não encontrado ou condomínio sem unidades cadastradas. Confira o código com a administração.");
      return;
    }
    setOpcoes(data as Opcao[]);
  }

  async function cadastrar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    if (senha.length < 8) return setErro("A senha precisa ter pelo menos 8 caracteres.");
    setCarregando(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password: senha,
      options: { data: { nome, unidade_id: unidadeId }, emailRedirectTo: `${location.origin}/auth/callback` },
    });
    setCarregando(false);
    if (error) return setErro(error.message.includes("registered") ? "Este e-mail já tem cadastro. Use a tela de entrada." : error.message);
    if (data.session) {
      router.push("/dashboard");
      router.refresh();
    } else setEnviado(true);
  }

  const blocos = opcoes ? Array.from(new Set(opcoes.map((o) => o.bloco))) : [];

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-10">
      <h1 className="titulo-pagina">Primeiro acesso</h1>
      {enviado ? (
        <div className="mt-6 space-y-4">
          <p className="ok">Enviamos um link de confirmação para {email}. Depois de confirmar, a administração ainda precisa aprovar seu cadastro.</p>
          <Link href="/login" className="btn-sec w-full">Ir para a tela de entrada</Link>
        </div>
      ) : !opcoes ? (
        <form onSubmit={buscarCodigo} className="mt-6 space-y-4">
          <div>
            <label className="rotulo" htmlFor="codigo">Código do condomínio</label>
            <input id="codigo" required className="campo uppercase tracking-widest" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Ex.: 12CBF1AF" />
            <p className="mt-1 text-xs text-slate-500">A administração informa esse código.</p>
          </div>
          {erro && <p className="erro" role="alert">{erro}</p>}
          <button className="btn-primario w-full" disabled={carregando}>{carregando ? "Buscando..." : "Continuar"}</button>
        </form>
      ) : (
        <form onSubmit={cadastrar} className="mt-6 space-y-4">
          <p className="ok">{opcoes[0].condominio}</p>
          <div>
            <label className="rotulo" htmlFor="unidade">Sua unidade</label>
            <select id="unidade" required className="campo" value={unidadeId} onChange={(e) => setUnidadeId(e.target.value)}>
              <option value="">Selecione</option>
              {blocos.map((b) => (
                <optgroup key={b} label={`Bloco ${b}`}>
                  {opcoes.filter((o) => o.bloco === b).map((o) => (
                    <option key={o.unidade_id} value={o.unidade_id}>Unidade {o.numero}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label className="rotulo" htmlFor="nome">Nome completo</label>
            <input id="nome" required className="campo" value={nome} onChange={(e) => setNome(e.target.value)} autoComplete="name" />
          </div>
          <div>
            <label className="rotulo" htmlFor="email">E-mail</label>
            <input id="email" type="email" required className="campo" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </div>
          <div>
            <label className="rotulo" htmlFor="senha">Senha</label>
            <input id="senha" type="password" required minLength={8} className="campo" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="new-password" />
            <p className="mt-1 text-xs text-slate-500">Mínimo de 8 caracteres.</p>
          </div>
          {erro && <p className="erro" role="alert">{erro}</p>}
          <button className="btn-primario w-full" disabled={carregando}>{carregando ? "Cadastrando..." : "Criar cadastro"}</button>
        </form>
      )}
      <p className="mt-6 text-center text-sm text-slate-600">
        Já tem cadastro? <Link href="/login" className="font-semibold text-marca hover:underline">Entrar</Link>
      </p>
    </main>
  );
}
