import { redirect } from "next/navigation";
import { criarClienteServidor } from "@/lib/supabase/server";

export const ehGestor = (papel?: string) => papel === "admin" || papel === "sindico";
export const ehPortaria = (papel?: string) => ehGestor(papel) || papel === "portaria";

export async function obterContexto() {
  const supabase = await criarClienteServidor();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: perfil } = await supabase
    .from("perfis")
    .select("*, unidades(numero, blocos(nome))")
    .eq("id", user.id)
    .maybeSingle();
  return { supabase, user, perfil: perfil as any };
}
