import { redirect } from "next/navigation";
import { obterContexto, ehGestor } from "@/lib/contexto";
import ListaMoradores from "./ListaMoradores";

export default async function Moradores() {
  const { supabase, perfil } = await obterContexto();
  if (!ehGestor(perfil.papel)) redirect("/dashboard");
  const { data } = await supabase
    .from("perfis")
    .select("id, nome, telefone, papel, status, criado_em, unidades(numero, blocos(nome))")
    .order("criado_em", { ascending: false });
  return (
    <div className="space-y-5">
      <h1 className="titulo-pagina">Moradores e acessos</h1>
      <ListaMoradores pessoas={(data ?? []) as any[]} meuId={perfil.id} />
    </div>
  );
}
