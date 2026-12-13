create table public.universities (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 160),
  country_code text not null check (country_code ~ '^[A-Z]{2}$'),
  website_url text,
  created_at timestamptz not null default now()
);

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null check (
    full_name = btrim(full_name) and char_length(full_name) between 1 and 80
  ),
  avatar_url text,
  university_id uuid not null references public.universities (id) on delete restrict,
  country_code text not null check (country_code ~ '^[A-Z]{2}$'),
  bio text check (bio is null or char_length(bio) <= 300),
  interface_language text not null check (interface_language in ('id', 'en')),
  primary_language text not null check (primary_language ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'),
  onboarding_completed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.user_languages (
  user_id uuid not null references public.profiles (id) on delete cascade,
  language_code text not null check (language_code ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'),
  proficiency_level text check (
    proficiency_level is null
    or proficiency_level in ('beginner', 'intermediate', 'advanced', 'native')
  ),
  primary key (user_id, language_code)
);

create table public.tags (
  id uuid primary key default gen_random_uuid(),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$')
);

create table public.profile_tags (
  profile_id uuid not null references public.profiles (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete restrict,
  primary key (profile_id, tag_id)
);

create table public.intents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  university_id uuid not null references public.universities (id) on delete restrict,
  title text not null check (title = btrim(title) and char_length(title) between 1 and 120),
  description text not null check (
    description = btrim(description) and char_length(description) between 1 and 2000
  ),
  original_language text not null check (original_language ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'),
  visibility text not null check (visibility in ('public', 'university')),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.intent_tags (
  intent_id uuid not null references public.intents (id) on delete cascade,
  tag_id uuid not null references public.tags (id) on delete restrict,
  primary key (intent_id, tag_id)
);

create table public.intent_translations (
  id uuid primary key default gen_random_uuid(),
  intent_id uuid not null references public.intents (id) on delete cascade,
  language_code text not null check (language_code ~ '^[a-z]{2,3}(-[a-z0-9]{2,8})*$'),
  translated_title text not null check (char_length(btrim(translated_title)) between 1 and 120),
  translated_description text not null check (
    char_length(btrim(translated_description)) between 1 and 2000
  ),
  context_note text,
  provider text,
  created_at timestamptz not null default now(),
  unique (intent_id, language_code)
);

create index profiles_university_id_idx
  on public.profiles (university_id);

create index user_languages_language_code_idx
  on public.user_languages (language_code);

create index profile_tags_tag_id_profile_id_idx
  on public.profile_tags (tag_id, profile_id);

create index intents_status_created_at_id_idx
  on public.intents (status, created_at desc, id desc);

create index intents_user_id_created_at_idx
  on public.intents (user_id, created_at desc);

create index intents_university_status_created_at_idx
  on public.intents (university_id, status, created_at desc);

create index intents_visibility_status_created_at_idx
  on public.intents (visibility, status, created_at desc);

create index intent_tags_tag_id_intent_id_idx
  on public.intent_tags (tag_id, intent_id);

create function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

create trigger intents_set_updated_at
before update on public.intents
for each row execute function public.set_updated_at();

create function public.current_user_university_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.university_id
  from public.profiles as p
  where p.id = (select auth.uid())
$$;

create function public.save_my_profile(
  p_full_name text,
  p_university_id uuid,
  p_country_code text,
  p_bio text,
  p_interface_language text,
  p_primary_language text,
  p_other_languages jsonb,
  p_interest_tag_ids uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_tag_ids uuid[] := coalesce(p_interest_tag_ids, '{}'::uuid[]);
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required';
  end if;

  if p_other_languages is null
    or jsonb_typeof(p_other_languages) <> 'array'
    or jsonb_array_length(p_other_languages) > 10 then
    raise exception using errcode = '22023', message = 'Invalid language list';
  end if;

  if cardinality(v_tag_ids) > 8 then
    raise exception using errcode = '22023', message = 'Too many interests';
  end if;

  insert into public.profiles (
    id,
    full_name,
    university_id,
    country_code,
    bio,
    interface_language,
    primary_language,
    onboarding_completed_at
  )
  values (
    v_user_id,
    p_full_name,
    p_university_id,
    p_country_code,
    p_bio,
    p_interface_language,
    p_primary_language,
    now()
  )
  on conflict (id) do update set
    full_name = excluded.full_name,
    university_id = excluded.university_id,
    country_code = excluded.country_code,
    bio = excluded.bio,
    interface_language = excluded.interface_language,
    primary_language = excluded.primary_language,
    onboarding_completed_at = now();

  delete from public.user_languages
  where user_id = v_user_id;

  insert into public.user_languages (user_id, language_code)
  values (v_user_id, p_primary_language);

  insert into public.user_languages (user_id, language_code, proficiency_level)
  select
    v_user_id,
    language.language_code,
    language.proficiency_level
  from jsonb_to_recordset(p_other_languages) as language(
    language_code text,
    proficiency_level text
  )
  where language.language_code <> p_primary_language
  on conflict (user_id, language_code) do update set
    proficiency_level = excluded.proficiency_level;

  delete from public.profile_tags
  where profile_id = v_user_id;

  insert into public.profile_tags (profile_id, tag_id)
  select v_user_id, tag_id
  from unnest(v_tag_ids) as tag_id
  on conflict (profile_id, tag_id) do nothing;

  return v_user_id;
end;
$$;

create function public.create_my_goal(
  p_title text,
  p_description text,
  p_original_language text,
  p_visibility text,
  p_tag_ids uuid[]
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_university_id uuid;
  v_goal_id uuid;
  v_tag_ids uuid[] := coalesce(p_tag_ids, '{}'::uuid[]);
begin
  if v_user_id is null then
    raise exception using errcode = '42501', message = 'Authentication required';
  end if;

  if cardinality(v_tag_ids) > 8 then
    raise exception using errcode = '22023', message = 'Too many tags';
  end if;

  select p.university_id
  into v_university_id
  from public.profiles as p
  where p.id = v_user_id
    and p.onboarding_completed_at is not null;

  if v_university_id is null then
    raise exception using errcode = 'P0001', message = 'PROFILE_REQUIRED';
  end if;

  insert into public.intents (
    user_id,
    university_id,
    title,
    description,
    original_language,
    visibility
  )
  values (
    v_user_id,
    v_university_id,
    p_title,
    p_description,
    p_original_language,
    p_visibility
  )
  returning id into v_goal_id;

  insert into public.intent_tags (intent_id, tag_id)
  select v_goal_id, tag_id
  from unnest(v_tag_ids) as tag_id
  on conflict (intent_id, tag_id) do nothing;

  return v_goal_id;
end;
$$;

create function public.list_visible_goals(
  p_limit integer default 20,
  p_visibility text default null,
  p_before timestamptz default null,
  p_before_id uuid default null,
  p_goal_id uuid default null
)
returns table (
  id uuid,
  title text,
  description text,
  original_language text,
  visibility text,
  status text,
  author_id uuid,
  author_full_name text,
  author_avatar_url text,
  university_id uuid,
  university_name text,
  university_country_code text,
  tags jsonb,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    i.id,
    i.title,
    i.description,
    i.original_language,
    i.visibility,
    i.status,
    p.id,
    p.full_name,
    p.avatar_url,
    u.id,
    u.name,
    u.country_code,
    coalesce(
      (
        select jsonb_agg(
          jsonb_build_object('id', t.id, 'name', t.name, 'slug', t.slug)
          order by t.name
        )
        from public.intent_tags as it
        join public.tags as t on t.id = it.tag_id
        where it.intent_id = i.id
      ),
      '[]'::jsonb
    ),
    i.created_at
  from public.intents as i
  join public.profiles as p on p.id = i.user_id
  join public.universities as u on u.id = i.university_id
  where (select auth.uid()) is not null
    and (
      i.user_id = (select auth.uid())
      or (
        i.status = 'open'
        and (
          i.visibility = 'public'
          or (
            i.visibility = 'university'
            and i.university_id = public.current_user_university_id()
          )
        )
      )
    )
    and (p_goal_id is null or i.id = p_goal_id)
    and (p_goal_id is not null or i.status = 'open')
    and (p_visibility is null or i.visibility = p_visibility)
    and (
      p_before is null
      or (i.created_at, i.id) < (p_before, p_before_id)
    )
  order by i.created_at desc, i.id desc
  limit least(greatest(coalesce(p_limit, 20), 1), 51)
$$;

alter table public.universities enable row level security;
alter table public.profiles enable row level security;
alter table public.user_languages enable row level security;
alter table public.tags enable row level security;
alter table public.profile_tags enable row level security;
alter table public.intents enable row level security;
alter table public.intent_tags enable row level security;
alter table public.intent_translations enable row level security;

create policy universities_authenticated_read
on public.universities for select to authenticated
using (true);

create policy profiles_read_own
on public.profiles for select to authenticated
using (id = (select auth.uid()));

create policy profiles_insert_own
on public.profiles for insert to authenticated
with check (id = (select auth.uid()));

create policy profiles_update_own
on public.profiles for update to authenticated
using (id = (select auth.uid()))
with check (id = (select auth.uid()));

create policy user_languages_owner_all
on public.user_languages for all to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy tags_authenticated_read
on public.tags for select to authenticated
using (true);

create policy profile_tags_owner_all
on public.profile_tags for all to authenticated
using (profile_id = (select auth.uid()))
with check (profile_id = (select auth.uid()));

create policy intents_read_visible
on public.intents for select to authenticated
using (
  user_id = (select auth.uid())
  or (
    status = 'open'
    and (
      visibility = 'public'
      or (
        visibility = 'university'
        and university_id = public.current_user_university_id()
      )
    )
  )
);

create policy intents_insert_own
on public.intents for insert to authenticated
with check (
  user_id = (select auth.uid())
  and university_id = public.current_user_university_id()
  and exists (
    select 1
    from public.profiles as p
    where p.id = (select auth.uid())
      and p.onboarding_completed_at is not null
  )
);

create policy intents_update_own
on public.intents for update to authenticated
using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));

create policy intents_delete_own
on public.intents for delete to authenticated
using (user_id = (select auth.uid()));

create policy intent_tags_read_visible
on public.intent_tags for select to authenticated
using (
  exists (
    select 1
    from public.intents as i
    where i.id = intent_id
  )
);

create policy intent_tags_owner_insert
on public.intent_tags for insert to authenticated
with check (
  exists (
    select 1
    from public.intents as i
    where i.id = intent_id
      and i.user_id = (select auth.uid())
  )
);

create policy intent_tags_owner_delete
on public.intent_tags for delete to authenticated
using (
  exists (
    select 1
    from public.intents as i
    where i.id = intent_id
      and i.user_id = (select auth.uid())
  )
);

create policy intent_translations_read_visible
on public.intent_translations for select to authenticated
using (
  exists (
    select 1
    from public.intents as i
    where i.id = intent_id
  )
);

revoke all on public.universities, public.profiles, public.user_languages,
  public.tags, public.profile_tags, public.intents, public.intent_tags,
  public.intent_translations from public, anon, authenticated;

grant select on public.universities, public.tags to authenticated;
grant select, insert, update on public.universities to service_role;
grant select on public.profiles to authenticated;
grant insert (
  id, full_name, university_id, country_code, bio, interface_language,
  primary_language, onboarding_completed_at
) on public.profiles to authenticated;
grant update (
  full_name, university_id, country_code, bio, interface_language,
  primary_language, onboarding_completed_at
) on public.profiles to authenticated;
grant select, insert, update, delete on public.user_languages, public.profile_tags
  to authenticated;
grant select, delete on public.intents to authenticated;
grant insert (
  user_id, university_id, title, description, original_language, visibility, status
) on public.intents to authenticated;
grant update (title, description, original_language, visibility, status)
  on public.intents to authenticated;
grant select, insert, delete on public.intent_tags to authenticated;
grant select on public.intent_translations to authenticated;

revoke all on function public.set_updated_at() from public, anon, authenticated;
revoke all on function public.current_user_university_id() from public, anon;
revoke all on function public.save_my_profile(
  text, uuid, text, text, text, text, jsonb, uuid[]
) from public, anon;
revoke all on function public.create_my_goal(text, text, text, text, uuid[])
  from public, anon;
revoke all on function public.list_visible_goals(
  integer, text, timestamptz, uuid, uuid
) from public, anon;

grant execute on function public.current_user_university_id() to authenticated;
grant execute on function public.save_my_profile(
  text, uuid, text, text, text, text, jsonb, uuid[]
) to authenticated;
grant execute on function public.create_my_goal(text, text, text, text, uuid[])
  to authenticated;
grant execute on function public.list_visible_goals(
  integer, text, timestamptz, uuid, uuid
) to authenticated;

insert into public.tags (name, slug)
values
  ('Language Exchange', 'language-exchange'),
  ('Study Group', 'study-group'),
  ('Programming', 'programming'),
  ('Culture Exchange', 'culture-exchange'),
  ('Campus Life', 'campus-life')
on conflict (slug) do nothing;
