import { obterContexto } from "@/lib/contexto";
import FormPerfil from "./FormPerfil";
import { sair } from "@/app/actions";
import { PAPEIS, localUnidade } from "@/lib/formato";

export default async function Perfil() {
  const { perfil } = await obterContexto();
  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="titulo-pagina">Meu perfil</h1>
      <div className="cartao space-y-1 p-5 text-sm text-slate-600">
        <p><span className="font-semibold text-tinta">Papel:</span> {PAPEIS[perfil.papel]}</p>
        <p><span className="font-semibold text-tinta">Unidade:</span> {perfil.unidades ? localUnidade(perfil.unidades) : "Sem unidade vinculada"}</p>
      </div>
      <FormPerfil id={perfil.id} nome={perfil.nome ?? ""} telefone={perfil.telefone ?? ""} />
      <form action={sair}>
        <button className="btn-sec w-full">Sair da conta</button>
      </form>
    </div>
  );
}
