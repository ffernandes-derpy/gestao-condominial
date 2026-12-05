"use client";
import { useEffect, useState } from "react";

const CHAVE = "condo360-instalar-dispensado";

export default function InstalarApp() {
  const [evento, setEvento] = useState<any>(null);
  const [ios, setIos] = useState(false);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const instalado = window.matchMedia("(display-mode: standalone)").matches || (navigator as any).standalone === true;
    let dispensado = false;
    try { dispensado = localStorage.getItem(CHAVE) === "1"; } catch {}
    if (instalado || dispensado) return;

    const iosAgente = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (iosAgente) {
      setIos(true);
      setVisivel(true);
    }
    const antes = (e: Event) => { e.preventDefault(); setEvento(e); setVisivel(true); };
    const instalou = () => setVisivel(false);
    window.addEventListener("beforeinstallprompt", antes);
    window.addEventListener("appinstalled", instalou);
    return () => {
      window.removeEventListener("beforeinstallprompt", antes);
      window.removeEventListener("appinstalled", instalou);
    };
  }, []);

  function dispensar() {
    try { localStorage.setItem(CHAVE, "1"); } catch {}
    setVisivel(false);
  }

  async function instalar() {
    if (!evento) return;
    evento.prompt();
    await evento.userChoice;
    setEvento(null);
    setVisivel(false);
  }

  if (!visivel) return null;
  return (
    <div className="cartao mb-4 flex items-start gap-3 border-marca bg-marca-claro p-4 md:hidden" role="region" aria-label="Instalar o aplicativo">
      <img src="/icon-192.png" alt="" className="h-11 w-11 rounded-xl" />
      <div className="min-w-0 flex-1">
        <p className="font-bold text-tinta">Instale o Condo360 no celular</p>
        {ios ? (
          <p className="mt-1 text-sm text-tinta-2">Toque em <strong>Compartilhar</strong> e depois em <strong>Adicionar à Tela de Início</strong>.</p>
        ) : (
          <p className="mt-1 text-sm text-tinta-2">Abre mais rápido e funciona em tela cheia, como um aplicativo.</p>
        )}
        <div className="mt-3 flex gap-2">
          {!ios && evento && <button className="btn-primario !py-1.5" onClick={instalar}>Instalar</button>}
          <button className="btn-sec !py-1.5" onClick={dispensar}>Agora não</button>
        </div>
      </div>
    </div>
  );
}
