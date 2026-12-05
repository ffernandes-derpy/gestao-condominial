"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setErro("");
    setCarregando(true);
    const supabase = criarClienteNavegador();
    const { error } = await supabase.auth.signInWithPassword({ email, password: senha });
    if (error) {
      setErro(error.message === "Email not confirmed" ? "Confirme seu e-mail pelo link que enviamos antes de entrar." : "E-mail ou senha incorretos.");
      setCarregando(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <main className="grid min-h-screen md:grid-cols-2">
      <section className="hidden flex-col justify-between bg-tinta p-12 text-white md:flex">
        <div className="flex items-center gap-3">
          <img src="/icon.svg" alt="" className="h-10 w-10" />
          <span className="text-xl font-bold">Condo360</span>
        </div>
        <div>
          <h1 className="max-w-md text-4xl font-bold leading-tight">Tudo do condomínio, num só lugar.</h1>
          <p className="mt-4 max-w-md text-white/70">Abra chamados com foto, acompanhe encomendas pelo QR Code e receba os avisos da administração.</p>
        </div>
        <p className="text-sm text-white/50">Condo360</p>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <form onSubmit={entrar} className="w-full max-w-sm space-y-4">
          <h2 className="titulo-pagina">Entrar</h2>
          <div>
            <label className="rotulo" htmlFor="email">E-mail</label>
            <input id="email" type="email" required autoComplete="email" className="campo" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="rotulo" htmlFor="senha">Senha</label>
            <input id="senha" type="password" required autoComplete="current-password" className="campo" value={senha} onChange={(e) => setSenha(e.target.value)} />
          </div>
          {erro && <p className="erro" role="alert">{erro}</p>}
          <button className="btn-primario w-full" disabled={carregando}>{carregando ? "Entrando..." : "Entrar"}</button>
          <p className="text-center text-sm text-slate-600">
            Primeiro acesso? <Link href="/cadastro" className="font-semibold text-marca hover:underline">Cadastre-se com o código do condomínio</Link>
          </p>
        </form>
      </section>
    </main>
  );
}
