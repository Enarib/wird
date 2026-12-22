-- Wird collectif : un zikr, un lien, un compteur commun.
-- Les tables sont fermées ; tout passe par les 4 fonctions ci-dessous.

create table public.wird_zikrs (
  id text primary key,
  nom text not null check (char_length(nom) between 1 and 80),
  objectif bigint check (objectif between 1 and 100000000),
  total bigint not null default 0,
  cree_le timestamptz not null default now()
);

-- Une ligne par paquet envoyé : un paquet renvoyé après une coupure
-- réseau n'est compté qu'une fois.
create table public.wird_ajouts (
  id uuid primary key,
  zikr_id text not null references public.wird_zikrs (id) on delete cascade,
  n integer not null check (n between 1 and 10000),
  cree_le timestamptz not null default now()
);
create index wird_ajouts_cree_le on public.wird_ajouts (cree_le);

alter table public.wird_zikrs enable row level security;
alter table public.wird_ajouts enable row level security;
revoke all on public.wird_zikrs, public.wird_ajouts from public, anon, authenticated;

create function public.wird_lire(p_id text) returns json
language sql stable security definer set search_path = '' as $$
  select json_build_object('id', id, 'nom', nom, 'objectif', objectif, 'total', total)
  from public.wird_zikrs where id = p_id;
$$;

create function public.wird_creer(p_nom text, p_objectif bigint default null) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare v_id text := left(replace(gen_random_uuid()::text, '-', ''), 12);
begin
  -- Ménage : après 30 jours, un paquet ne sera plus renvoyé.
  delete from public.wird_ajouts where cree_le < now() - interval '30 days';
  insert into public.wird_zikrs (id, nom, objectif) values (v_id, btrim(p_nom), p_objectif);
  return public.wird_lire(v_id);
end $$;

create function public.wird_ajouter(p_id text, p_ajout uuid, p_n integer) returns json
language plpgsql volatile security definer set search_path = '' as $$
begin
  insert into public.wird_ajouts (id, zikr_id, n) values (p_ajout, p_id, p_n)
  on conflict (id) do nothing;
  if found then
    update public.wird_zikrs set total = total + p_n where id = p_id;
  end if;
  return public.wird_lire(p_id);
end $$;

-- L'identifiant du paquet n'est connu que du téléphone qui l'a envoyé.
create function public.wird_annuler(p_id text, p_ajout uuid) returns json
language plpgsql volatile security definer set search_path = '' as $$
declare v_n integer;
begin
  delete from public.wird_ajouts where id = p_ajout and zikr_id = p_id returning n into v_n;
  if found then
    update public.wird_zikrs set total = total - v_n where id = p_id;
  end if;
  return public.wird_lire(p_id);
end $$;

revoke execute on function public.wird_lire(text), public.wird_creer(text, bigint),
  public.wird_ajouter(text, uuid, integer), public.wird_annuler(text, uuid) from public;
grant execute on function public.wird_lire(text), public.wird_creer(text, bigint),
  public.wird_ajouter(text, uuid, integer), public.wird_annuler(text, uuid) to anon, authenticated;
