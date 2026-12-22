import type { Texte } from "@/lib/zikrs";

export function TexteZikr({ arabe, phonetique, francais }: Texte) {
  return (
    <div className="grid grid-cols-1 gap-4">
      {arabe && (
        <p lang="ar" dir="rtl" className="font-arabe text-[1.75rem] leading-[2.1] break-words whitespace-pre-line">{arabe}</p>
      )}
      {phonetique && <p className="text-lg leading-relaxed font-semibold">{phonetique}</p>}
      {francais && <p dir="auto" className="leading-relaxed break-words whitespace-pre-line text-gris">{francais}</p>}
    </div>
  );
}
