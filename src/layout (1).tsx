import Link from "next/link";
import { obterContexto, ehGestor } from "@/lib/contexto";
import { MenuLateral, MenuInferior, type ItemMenu } from "@/components/Navegacao";
import Icone from "@/components/Icone";
import InstalarApp from "@/components/InstalarApp";
import { sair } from "@/app/actions";
import { PAPEIS, localUnidade } from "@/lib/formato";

function menuPara(papel: string): ItemMenu[] {
  const inicio = { href: "/dashboard", rotulo: "Início", icone: "inicio" };
  const chamados = { href: "/chamados", rotulo: "Chamados", icone: "chamados" };
  const encomendas = { href: "/encomendas", rotulo: "Encomendas", icone: "encomendas" };
  const avisos = { href: "/comunicados", rotulo: "Avisos", icone: "avisos" };
  if (ehGestor(papel))
    return [inicio, chamados, encomendas, avisos,
      { href: "/moradores", rotulo: "Moradores", icone: "moradores" },
      { href: "/condominio", rotulo: "Condomínio", icone: "condominio" }];
  if (papel === "portaria") return [inicio, encomendas, avisos];
  if (papel === "tecnico") return [inicio, chamados, avisos];
  return [inicio, chamados, encomendas, avisos];
}

export default async function LayoutApp({ children }: { children: React.ReactNode }) {
  const { supabase, perfil } = await obterContexto();

  if (!perfil || perfil.status !== "aprovado") {
    const rejeitado = perfil?.status === "rejeitado";
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6">
        <div className="cartao p-8 text-center">
          <h1 className="titulo-pagina">{rejeitado ? "Cadastro não aprovado" : "Cadastro em análise"}</h1>
          <p className="mt-3 text-slate-600">
            {rejeitado
              ? "A administração não aprovou este cadastro. Fale com o síndico para entender o motivo."
              : "A administração do condomínio precisa aprovar seu acesso. Assim que isso acontecer, é só entrar de novo."}
          </p>
          <form action={sair} className="mt-6">
            <button className="btn-sec w-full">Sair</button>
          </form>
        </div>
      </main>
    );
  }

  const papel: string = perfil.papel;
  const itens = menuPara(papel);

  // Pendências mostradas no sino
  let pendencias = 0;
  let destinoSino = "/dashboard";
  if (ehGestor(papel)) {
    const [a, b] = await Promise.all([
      supabase.from("chamados").select("id", { count: "exact", head: true }).eq("status", "aberto"),
      supabase.from("perfis").select("id", { count: "exact", head: true }).eq("status", "pendente"),
    ]);
    pendencias = (a.count ?? 0) + (b.count ?? 0);
    destinoSino = (b.count ?? 0) > 0 ? "/moradores" : "/chamados?filtro=abertos";
  } else if (papel === "tecnico") {
    const r = await supabase.from("chamados").select("id", { count: "exact", head: true }).in("status", ["alocado", "em_andamento"]);
    pendencias = r.count ?? 0;
    destinoSino = "/chamados?filtro=abertos";
  } else {
    const r = await supabase.from("correspondencias").select("id", { count: "exact", head: true }).eq("status", "aguardando");
    pendencias = r.count ?? 0;
    destinoSino = "/encomendas";
  }

  return (
    <div className="min-h-screen">
      <MenuLateral itens={itens} />
      <div className="md:pl-64">
        <header
          className="sticky top-0 z-10 flex items-center justify-between border-b border-linha bg-white/95 px-4 py-3 backdrop-blur md:px-8"
          style={{ paddingTop: "calc(0.75rem + env(safe-area-inset-top))" }}
        >
          <div className="flex items-center gap-3">
            <img src="/icon.svg" alt="" className="h-8 w-8 md:hidden" />
            <div>
              <p className="text-sm font-bold text-tinta">{perfil.nome || "Complete seu nome no perfil"}</p>
              <p className="text-xs text-slate-500">
                {PAPEIS[papel]}{perfil.unidades ? `, ${localUnidade(perfil.unidades)}` : ""}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Link href={destinoSino} className="relative rounded-lg p-2 text-tinta hover:bg-fundo" aria-label={`Pendências: ${pendencias}`}>
              <Icone nome="sino" className="h-6 w-6" />
              {pendencias > 0 && (
                <span className="absolute -right-0.5 -top-0.5 min-w-5 rounded-full bg-ambar px-1.5 text-center text-[11px] font-bold text-white">
                  {pendencias > 99 ? "99+" : pendencias}
                </span>
              )}
            </Link>
            <Link href="/perfil" className="rounded-lg p-2 text-tinta hover:bg-fundo" aria-label="Meu perfil">
              <Icone nome="usuario" className="h-6 w-6" />
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 pb-28 pt-6 md:px-8 md:pb-10">
          <InstalarApp />
          {children}
        </main>
      </div>
      <MenuInferior itens={itens} />
    </div>
  );
}
