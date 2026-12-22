import { avancement, nombre } from "@/lib/nombre";

const RAYON = 47;
const TOUR = 2 * Math.PI * RAYON;

type Props = { nom: string; total: number; but: number; legende: string; compter: () => void; avant?: () => void };

/**
 * Le compteur : un seul grand bouton rond, l'anneau montre l'avancement.
 * On compte dès que le doigt touche. `avant` remplace le comptage, au relâchement :
 * un panneau ouvert plus tôt serait refermé par la fin du même geste.
 */
export function Cercle({ nom, total, but, legende, compter, avant }: Props) {
  const chiffres = nombre(total);
  const part = avancement(total, but);
  return (
    <button
      type="button"
      aria-label={`Compter 1 pour ${nom}`}
      onPointerDown={(e) => !avant && e.button === 0 && compter()}
      onClick={(e) => (avant ? avant() : e.detail === 0 && compter())}
      onContextMenu={(e) => e.preventDefault()}
      className="@container relative aspect-square w-[min(100%,43dvh)] min-w-60 touch-manipulation rounded-full bg-pale transition-transform duration-100 select-none active:scale-[0.97] active:bg-menthe motion-reduce:transition-none motion-reduce:active:scale-100"
    >
      <svg viewBox="0 0 100 100" aria-hidden className="absolute inset-0 size-full -rotate-90">
        <circle cx="50" cy="50" r={RAYON} fill="none" strokeWidth="6" className="stroke-menthe" />
        {part > 0 && (
          <circle
            cx="50" cy="50" r={RAYON} fill="none" strokeWidth="6" strokeLinecap="round"
            strokeDasharray={`${part * TOUR} ${TOUR}`}
            className="stroke-vert transition-[stroke-dasharray] duration-300 motion-reduce:transition-none"
          />
        )}
      </svg>
      <span className="absolute inset-0 flex flex-col items-center justify-center">
        <span
          data-testid="total"
          className="leading-none font-extrabold whitespace-nowrap tabular-nums"
          style={{ fontSize: `${Math.min(27, 118 / chiffres.length)}cqw` }}
        >
          {chiffres}
        </span>
        <span className="mt-[3cqw] text-gris">{legende}</span>
      </span>
    </button>
  );
}
