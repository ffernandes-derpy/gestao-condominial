"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { criarClienteNavegador } from "@/lib/supabase/client";

export default function Leitor() {
  const router = useRouter();
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [camera, setCamera] = useState(false);
  const scannerRef = useRef<any>(null);

  async function buscar(valor: string) {
    setErro("");
    const { data } = await criarClienteNavegador()
      .from("correspondencias")
      .select("id")
      .eq("codigo", valor.trim().toUpperCase())
      .maybeSingle();
    if (!data) return setErro("Código não encontrado neste condomínio.");
    router.push(`/encomendas/${data.id}`);
  }

  useEffect(() => {
    if (!camera) return;
    let cancelado = false;
    (async () => {
      try {
        const { Html5Qrcode } = await import("html5-qrcode");
        const scanner = new Html5Qrcode("leitor-qr");
        scannerRef.current = scanner;
        await scanner.start(
          { facingMode: "environment" },
          { fps: 10, qrbox: { width: 240, height: 240 } },
          (texto: string) => {
            if (cancelado) return;
            cancelado = true;
            scanner.stop().catch(() => {});
            setCamera(false);
            buscar(texto);
          },
          () => {}
        );
      } catch {
        setErro("Não foi possível abrir a câmera. Permita o acesso à câmera ou digite o código.");
        setCamera(false);
      }
    })();
    return () => {
      cancelado = true;
      const s = scannerRef.current;
      if (s?.isScanning) s.stop().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera]);

  return (
    <div className="cartao space-y-4 p-5">
      {camera ? (
        <>
          <div id="leitor-qr" className="overflow-hidden rounded-lg" />
          <button className="btn-sec w-full" onClick={() => setCamera(false)}>Fechar câmera</button>
        </>
      ) : (
        <button className="btn-primario w-full" onClick={() => { setErro(""); setCamera(true); }}>Ler QR Code com a câmera</button>
      )}
      <form onSubmit={(e) => { e.preventDefault(); buscar(codigo); }} className="space-y-3 border-t border-linha pt-4">
        <label className="rotulo" htmlFor="cod">Ou digite o código</label>
        <input id="cod" className="campo uppercase tracking-widest" value={codigo} onChange={(e) => setCodigo(e.target.value)} placeholder="Ex.: 8F3A91C2D4" />
        <button className="btn-sec w-full" disabled={!codigo.trim()}>Buscar encomenda</button>
      </form>
      {erro && <p className="erro" role="alert">{erro}</p>}
    </div>
  );
}
