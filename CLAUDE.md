@AGENTS.md

# Wird

Compteur de zikr collectif sans compte : on crée, on partage le lien, tout le monde alimente un seul total. Next.js + Supabase (Postgres seul).

## Où trouver quoi
- Avancement et mise en ligne : `PLAN.md`
- Design : `DESIGN.md` (tokens dans `app/globals.css`)
- Base et règles d'accès : `supabase/migrations/`

## Commandes
- `pnpm dev` : sans clés, mode démo (Postgres en mémoire, vide à chaque redémarrage)
- `pnpm typecheck` · `pnpm lint` · `pnpm test` · `pnpm e2e` (Chrome installé, port 3210)

## Règles
- Rester simple : 2 écrans, pas de compte, pas d'historique.
- Jamais de Supabase local ni de Docker : cloud seulement.
- Les tables sont fermées. Tout passe par les fonctions SQL `wird_*`.
- Pas de Supabase Realtime (100 messages/s en gratuit) : le client synchronise toutes les 3 s.
- Un tap va d'abord dans `localStorage` (`lib/file.ts`), puis part par paquets (`lib/synchro.ts`). Chaque paquet a un UUID : renvoyé, il n'est compté qu'une fois.
- Une migration déjà poussée ne se modifie plus : en créer une nouvelle. `lib/demo.ts` nomme la première en dur, à adapter alors.
- TypeScript strict, jamais `any`. Textes en français, vouvoiement.
