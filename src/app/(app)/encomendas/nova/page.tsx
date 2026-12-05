import { redirect } from "next/navigation";
import { obterContexto, ehPortaria } from "@/lib/contexto";
import FormEncomenda from "./FormEncomenda";

export default async function NovaEncomenda() {
  const { supabase, perfil } = await obterContexto();
  if (!ehPortaria(perfil.papel)) redirect("/encomendas");
  const { data } = await supabase.from("unidades").select("id, numero, blocos(nome)");
  const unidades = (data ?? [])
    .map((u: any) => ({ id: u.id, bloco: u.blocos?.nome ?? "", numero: u.numero }))
    .sort((a, b) => a.bloco.localeCompare(b.bloco, "pt-BR", { numeric: true }) || a.numero.localeCompare(b.numero, "pt-BR", { numeric: true }));
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="titulo-pagina">Registrar encomenda</h1>
      <FormEncomenda uid={perfil.id} tenantId={perfil.tenant_id} unidades={unidades} />
    </div>
  );
}
