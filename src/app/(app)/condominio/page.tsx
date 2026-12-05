import { redirect } from "next/navigation";
import { obterContexto, ehGestor } from "@/lib/contexto";
import GestaoCondominio from "./GestaoCondominio";

export default async function Condominio() {
  const { supabase, perfil } = await obterContexto();
  if (!ehGestor(perfil.papel)) redirect("/dashboard");
  const [{ data: cond }, { data: blocos }] = await Promise.all([
    supabase.from("condominios").select("id, nome, codigo_convite").limit(1).maybeSingle(),
    supabase.from("blocos").select("id, nome, unidades(id, numero)").order("nome"),
  ]);
  return (
    <div className="space-y-5">
      <h1 className="titulo-pagina">Condomínio</h1>
      <GestaoCondominio condominio={cond as any} blocos={(blocos ?? []) as any[]} />
    </div>
  );
}
