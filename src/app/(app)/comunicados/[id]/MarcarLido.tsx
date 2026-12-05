"use client";
import { useEffect } from "react";
import { criarClienteNavegador } from "@/lib/supabase/client";

export default function MarcarLido({ comunicadoId }: { comunicadoId: string }) {
  useEffect(() => {
    criarClienteNavegador()
      .from("comunicados_leituras")
      .upsert({ comunicado_id: comunicadoId }, { onConflict: "comunicado_id,perfil_id", ignoreDuplicates: true })
      .then(() => {});
  }, [comunicadoId]);
  return null;
}
