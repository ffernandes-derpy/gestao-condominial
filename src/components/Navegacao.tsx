"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Icone from "./Icone";

export type ItemMenu = { href: string; rotulo: string; icone: string };

const ativo = (path: string, href: string) => path === href || path.startsWith(href + "/");

export function MenuLateral({ itens }: { itens: ItemMenu[] }) {
  const path = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col bg-tinta text-white md:flex">
      <div className="flex items-center gap-3 px-6 py-6">
        <img src="/icon.svg" alt="" className="h-9 w-9" />
        <div>
          <p className="text-lg font-bold leading-tight">Condo360</p>
          <p className="text-xs text-white/60">Gestão condominial</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 px-3" aria-label="Menu principal">
        {itens.map((i) => (
          <Link
            key={i.href}
            href={i.href}
            aria-current={ativo(path, i.href) ? "page" : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors ${
              ativo(path, i.href) ? "bg-marca text-white" : "text-white/75 hover:bg-tinta-2 hover:text-white"
            }`}
          >
            <Icone nome={i.icone} />
            {i.rotulo}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

export function MenuInferior({ itens }: { itens: ItemMenu[] }) {
  const path = usePathname();
  const lista = itens.slice(0, 5);
  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-linha bg-white md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Menu principal"
    >
      {lista.map((i) => (
        <Link
          key={i.href}
          href={i.href}
          aria-current={ativo(path, i.href) ? "page" : undefined}
          className={`flex flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-semibold ${
            ativo(path, i.href) ? "text-marca" : "text-slate-500"
          }`}
        >
          <Icone nome={i.icone} className="h-6 w-6" />
          {i.rotulo}
        </Link>
      ))}
    </nav>
  );
}
