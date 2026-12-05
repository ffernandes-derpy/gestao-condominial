import { redirect } from "next/navigation";
import { obterContexto, ehGestor } from "@/lib/contexto";
import FormComunicado from "./FormComunicado";

export default async function NovoComunicado() {
  const { supabase, perfil } = await obterContexto();
  if (!ehGestor(perfil.papel)) redirect("/comunicados");
  const { data } = await supabase.from("blocos").select("id, nome").order("nome");
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="titulo-pagina">Novo comunicado</h1>
      <FormComunicado blocos={data ?? []} />
    </div>
  );
}
