"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", rotulo: "Mapa" },
  { href: "/sugerir", rotulo: "Sugerir ponto" },
  { href: "/admin", rotulo: "Painel" },
];

export default function Cabecalho() {
  const caminho = usePathname();

  return (
    <header className="bg-placa text-white">
      <div className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between lg:px-6">
        <Link
          href="/"
          className="flex items-center gap-2 self-start rounded-md font-titulo text-2xl font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white lg:text-[2rem]"
        >
          <svg aria-hidden="true" viewBox="0 0 32 40" className="h-7 w-6">
            <path d="M16 1C7.7 1 1 7.6 1 15.8 1 26.6 16 39 16 39s15-12.4 15-23.2C31 7.6 24.3 1 16 1z" fill="#fff" />
            <circle cx="16" cy="15.5" r="5.5" fill="var(--color-cobre)" />
          </svg>
          Descarte Certo
        </Link>
        <nav aria-label="Principal">
          <ul className="-mx-3 flex flex-wrap">
            {LINKS.map(({ href, rotulo }) => {
              const ativo = caminho === href;
              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={ativo ? "page" : undefined}
                    className={`flex min-h-11 items-center rounded-md px-3 font-medium underline-offset-[6px] transition-colors hover:bg-placa-escura focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                      ativo ? "underline decoration-2" : ""
                    }`}
                  >
                    {rotulo}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}
