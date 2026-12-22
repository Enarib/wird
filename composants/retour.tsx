import Link from "next/link";

export function Retour() {
  return (
    <Link href="/" className="-ml-2 flex min-h-12 items-center gap-1 pr-3 text-lg font-bold text-vert">
      <svg viewBox="0 0 24 24" aria-hidden className="size-6 fill-none stroke-current stroke-[2.5] [stroke-linecap:round] [stroke-linejoin:round]">
        <path d="m15 5-7 7 7 7" />
      </svg>
      Accueil
    </Link>
  );
}
