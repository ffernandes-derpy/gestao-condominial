import { redirect } from "next/navigation";
import { obterContexto, ehPortaria } from "@/lib/contexto";
import Leitor from "./Leitor";

export default async function Retirar() {
  const { perfil } = await obterContexto();
  if (!ehPortaria(perfil.papel)) redirect("/encomendas");
  return (
    <div className="mx-auto max-w-xl space-y-5">
      <h1 className="titulo-pagina">Registrar retirada</h1>
      <Leitor />
    </div>
  );
}
