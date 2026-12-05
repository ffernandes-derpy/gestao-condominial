import { obterContexto } from "@/lib/contexto";
import FormChamado from "./FormChamado";

export default async function NovoChamado() {
  const { perfil } = await obterContexto();
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="titulo-pagina">Abrir chamado</h1>
      <FormChamado uid={perfil.id} unidadeId={perfil.unidade_id} />
    </div>
  );
}
