-- Brainstack — first migration: the question bank, games, concept records, and two shared
-- tables (keep-alive, rate limits). Spec: project-plans/plans/tinker-arcade/quizbug.md,
-- "Backend". Applied to the live project only on the owner's go (project-rules.md §GIT).
--
-- Every table has row-level security on. Rows carry user_id; policies let a signed-in user
-- read only their own. Writes that no user session makes (a pack arriving, the keep-alive,
-- rate limits) run with the secret key from server code, which bypasses RLS: that is the
-- spec's "service key only where RLS can't express the rule".
--
-- Table names carry the game's prefix (brainstack_) so the move into Tinker Arcade is a copy.
-- keepalive and rate_limit_events are arcade-wide, so unprefixed.

-- ---------------------------------------------------------------------------------------
-- Projects: one row per project folder that has sent a pack.
-- ---------------------------------------------------------------------------------------
create table public.brainstack_projects (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references auth.users (id) on delete cascade,
  slug          text not null check (slug ~ '^[a-z0-9][a-z0-9._-]{0,99}$'),
  created_at    timestamptz not null default now(),
  last_pack_at  timestamptz not null default now(),
  unique (user_id, slug),
  unique (id, user_id)
);
-- ---------------------------------------------------------------------------------------
-- Concepts: one record per concept key, shared across projects. Counters are kept here (not
-- recomputed from answers) because the due list and badges read them every game.
-- A miss sets due and missed_question_id; three right answers in later games clear it.
-- ---------------------------------------------------------------------------------------
create table public.brainstack_concepts (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references auth.users (id) on delete cascade,
  key                 text not null check (key ~ '^[a-z0-9-]+(\.[A-Za-z0-9-]+)+$'),
  name                text not null check (char_length(name) between 1 and 80),
  family              text not null check (char_length(family) between 1 and 60),
  times_seen          integer not null default 0 check (times_seen >= 0),
  times_right         integer not null default 0 check (times_right between 0 and times_seen),
  right_since_missed  smallint not null default 0 check (right_since_missed between 0 and 3),
  due                 boolean not null default false,
  missed_question_id  uuid, -- FK added below, once brainstack_questions exists
  last_seen_at        timestamptz,
  last_missed_at      timestamptz,
  created_at          timestamptz not null default now(),
  unique (user_id, key),
  unique (id, user_id)
);
-- ---------------------------------------------------------------------------------------
-- Packs: one row per pack the skill sent. The questions live in brainstack_questions.
-- ---------------------------------------------------------------------------------------
create table public.brainstack_packs (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null references auth.users (id) on delete cascade,
  project_id      uuid not null,
  schema_version  smallint not null check (schema_version >= 1),
  language        text[] not null check (cardinality(language) between 1 and 8),
  based_on        text not null check (char_length(based_on) between 1 and 300),
  created_at      timestamptz not null default now(),
  unique (id, user_id),
  foreign key (project_id, user_id) references public.brainstack_projects (id, user_id) on delete cascade
);
-- ---------------------------------------------------------------------------------------
-- Questions: the question bank. Every question from every pack is kept, main and spare.
-- ---------------------------------------------------------------------------------------
create table public.brainstack_questions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users (id) on delete cascade,
  pack_id     uuid not null,
  project_id  uuid not null,
  concept_id  uuid not null,
  role        text not null check (role in ('main', 'spare')),
  kind        text not null check (kind in ('why', 'bug-hunt')),
  difficulty  smallint not null check (difficulty between 1 and 10),
  band        text generated always as (
                case when difficulty <= 3 then 'easy' when difficulty <= 7 then 'medium' else 'hard' end
              ) stored,
  prompt      text not null check (char_length(prompt) between 10 and 600),
  options     text[] not null check (cardinality(options) = 3),
  correct     smallint not null check (correct between 0 and 2),
  explainer   text not null check (char_length(explainer) between 40 and 4000),
  snippet     text check (snippet is null or char_length(snippet) <= 1500),
  created_at  timestamptz not null default now(),
  unique (id, user_id),
  check (kind <> 'bug-hunt' or snippet is not null),
  foreign key (pack_id, user_id) references public.brainstack_packs (id, user_id) on delete cascade,
  foreign key (project_id, user_id) references public.brainstack_projects (id, user_id) on delete cascade,
  foreign key (concept_id, user_id) references public.brainstack_concepts (id, user_id) on delete cascade
);
alter table public.brainstack_concepts
  add constraint brainstack_concepts_missed_question_fk
  foreign key (missed_question_id, user_id) references public.brainstack_questions (id, user_id)
  on delete set null (missed_question_id);
-- ---------------------------------------------------------------------------------------
-- Games: one per pack when it arrives (status ready). Status moves only through the map in
-- src/games/brainstack/domain/game-status.ts: ready → playing → finished, or → abandoned.
-- ---------------------------------------------------------------------------------------
create table public.brainstack_games (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users (id) on delete cascade,
  project_id         uuid not null,
  pack_id            uuid not null,
  status             text not null default 'ready'
                       check (status in ('ready', 'playing', 'finished', 'abandoned')),
  score              integer not null default 0 check (score >= 0),       -- points kept at the end
  reached            smallint not null default 0 check (reached between 0 and 10), -- questions answered right
  created_at         timestamptz not null default now(),
  started_at         timestamptz,
  finished_at        timestamptz,
  unique (id, user_id),
  foreign key (project_id, user_id) references public.brainstack_projects (id, user_id) on delete cascade,
  foreign key (pack_id, user_id) references public.brainstack_packs (id, user_id) on delete cascade
);
-- The ten places on a game's ladder, fixed when the game is made. A slot holds a question
-- from the game's own pack, or a repeat: an earlier question re-served for a due concept.
create table public.brainstack_game_slots (
  game_id      uuid not null,
  user_id      uuid not null references auth.users (id) on delete cascade,
  position     smallint not null check (position between 1 and 10),
  question_id  uuid not null,
  source       text not null check (source in ('pack', 'repeat')),
  primary key (game_id, position),
  foreign key (game_id, user_id) references public.brainstack_games (id, user_id) on delete cascade,
  foreign key (question_id, user_id) references public.brainstack_questions (id, user_id) on delete cascade
);
-- ---------------------------------------------------------------------------------------
-- Answers: one row per question played — what was picked, the lifelines, the time.
-- ---------------------------------------------------------------------------------------
create table public.brainstack_answers (
  id                 uuid primary key default gen_random_uuid(),
  user_id            uuid not null references auth.users (id) on delete cascade,
  game_id            uuid not null,
  position           smallint not null check (position between 1 and 10),
  question_id        uuid not null, -- the question actually played (a spare, after Swap)
  swapped_from_id    uuid,          -- the slot's question, when Swap was used
  chosen             smallint check (chosen between 0 and 2),        -- null: the timer ran out
  first_choice       smallint check (first_choice between 0 and 2),  -- Double Dip's wrong first guess
  is_right           boolean not null,
  lifelines          text[] not null default '{}'
                       check (lifelines <@ array['remove-one', 'swap', 'ask-expert', 'double-dip']),
  time_ms            integer check (time_ms >= 0),
  points             integer not null default 0 check (points >= 0),
  answered_at        timestamptz not null default now(),
  unique (game_id, position),
  foreign key (game_id, user_id) references public.brainstack_games (id, user_id) on delete cascade,
  foreign key (question_id, user_id) references public.brainstack_questions (id, user_id) on delete cascade,
  foreign key (swapped_from_id, user_id) references public.brainstack_questions (id, user_id) on delete cascade
);
-- ---------------------------------------------------------------------------------------
-- Indexes: project, concept and created_at from the first migration (spec: "Growth"), plus
-- user_id wherever a policy filters on it.
-- ---------------------------------------------------------------------------------------
create index brainstack_projects_user_idx      on public.brainstack_projects (user_id);
create index brainstack_concepts_due_idx       on public.brainstack_concepts (user_id, last_missed_at) where due;
create index brainstack_packs_user_created_idx on public.brainstack_packs (user_id, created_at desc);
create index brainstack_packs_project_idx      on public.brainstack_packs (project_id);
create index brainstack_questions_user_idx     on public.brainstack_questions (user_id, created_at desc);
create index brainstack_questions_project_idx  on public.brainstack_questions (project_id);
create index brainstack_questions_concept_idx  on public.brainstack_questions (concept_id);
create index brainstack_questions_pack_idx     on public.brainstack_questions (pack_id);
create index brainstack_games_user_idx         on public.brainstack_games (user_id, created_at desc);
create index brainstack_games_project_idx      on public.brainstack_games (project_id);
create index brainstack_game_slots_user_idx    on public.brainstack_game_slots (user_id);
create index brainstack_game_slots_question_idx on public.brainstack_game_slots (question_id);
create index brainstack_answers_user_idx       on public.brainstack_answers (user_id, answered_at desc);
create index brainstack_answers_question_idx   on public.brainstack_answers (question_id);
-- ---------------------------------------------------------------------------------------
-- Row-level security: on for every table. A user reads only their own rows. The game phase
-- adds the write policies its screens need (start a game, record an answer) in its own
-- migration; until then nothing but server code with the secret key writes.
-- ---------------------------------------------------------------------------------------
alter table public.brainstack_projects   enable row level security;
alter table public.brainstack_concepts   enable row level security;
alter table public.brainstack_packs      enable row level security;
alter table public.brainstack_questions  enable row level security;
alter table public.brainstack_games      enable row level security;
alter table public.brainstack_game_slots enable row level security;
alter table public.brainstack_answers    enable row level security;
create policy "own projects"   on public.brainstack_projects   for select to authenticated using (user_id = (select auth.uid()));
create policy "own concepts"   on public.brainstack_concepts   for select to authenticated using (user_id = (select auth.uid()));
create policy "own packs"      on public.brainstack_packs      for select to authenticated using (user_id = (select auth.uid()));
create policy "own questions"  on public.brainstack_questions  for select to authenticated using (user_id = (select auth.uid()));
create policy "own games"      on public.brainstack_games      for select to authenticated using (user_id = (select auth.uid()));
create policy "own game slots" on public.brainstack_game_slots for select to authenticated using (user_id = (select auth.uid()));
create policy "own answers"    on public.brainstack_answers    for select to authenticated using (user_id = (select auth.uid()));
-- The anonymous role never needs these tables.
revoke all on public.brainstack_projects, public.brainstack_concepts, public.brainstack_packs,
  public.brainstack_questions, public.brainstack_games, public.brainstack_game_slots,
  public.brainstack_answers from anon;
-- ---------------------------------------------------------------------------------------
-- Ingesting a pack, in one transaction: project, concepts, pack, questions, game, slots.
-- The lineup (which slot holds which question, repeats included) is computed in TypeScript
-- (src/games/brainstack/domain/lineup.ts) and passed in as p_slots:
--   [{ "position": 1, "source": "pack", "packIndex": 0 },
--    { "position": 4, "source": "repeat", "questionId": "<uuid>" }, ...]
-- The pack is already validated by the zod schema; the table checks are the second line.
-- ---------------------------------------------------------------------------------------
create function public.brainstack_ingest_pack(p_user_id uuid, p_pack jsonb, p_slots jsonb)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_project_id  uuid;
  v_pack_id     uuid;
  v_game_id     uuid;
  v_concept_id  uuid;
  v_question_id uuid;
  v_main_ids    uuid[] := '{}';
  v_row         record;
  v_slot        jsonb;
begin
  insert into public.brainstack_projects (user_id, slug)
  values (p_user_id, p_pack ->> 'project')
  on conflict (user_id, slug) do update set last_pack_at = now()
  returning id into v_project_id;

  insert into public.brainstack_packs (user_id, project_id, schema_version, language, based_on)
  values (
    p_user_id, v_project_id, (p_pack ->> 'version')::smallint,
    array(select x from jsonb_array_elements_text(p_pack -> 'language') with ordinality as t(x, n) order by n),
    p_pack ->> 'basedOn'
  )
  returning id into v_pack_id;

  for v_row in
    select 'main' as role, q.value as question, q.n::int as n
      from jsonb_array_elements(p_pack -> 'questions') with ordinality as q(value, n)
    union all
    select 'spare', s.value, s.n::int
      from jsonb_array_elements(p_pack -> 'spares') with ordinality as s(value, n)
    order by 1, 3
  loop
    -- A concept keeps the name and family it was first seen with, so badges stay stable.
    insert into public.brainstack_concepts (user_id, key, name, family)
    values (
      p_user_id,
      v_row.question #>> '{concept,key}',
      v_row.question #>> '{concept,name}',
      v_row.question #>> '{concept,family}'
    )
    on conflict (user_id, key) do update set key = excluded.key
    returning id into v_concept_id;

    insert into public.brainstack_questions (
      user_id, pack_id, project_id, concept_id, role, kind, difficulty,
      prompt, options, correct, explainer, snippet
    )
    values (
      p_user_id, v_pack_id, v_project_id, v_concept_id, v_row.role,
      v_row.question ->> 'kind',
      (v_row.question ->> 'difficulty')::smallint,
      v_row.question ->> 'prompt',
      array(select x from jsonb_array_elements_text(v_row.question -> 'options') with ordinality as t(x, n) order by n),
      (v_row.question ->> 'correct')::smallint,
      v_row.question ->> 'explainer',
      v_row.question ->> 'snippet'
    )
    returning id into v_question_id;

    if v_row.role = 'main' then
      v_main_ids[v_row.n] := v_question_id; -- packIndex k is v_main_ids[k + 1]
    end if;
  end loop;

  insert into public.brainstack_games (user_id, project_id, pack_id)
  values (p_user_id, v_project_id, v_pack_id)
  returning id into v_game_id;

  for v_slot in select value from jsonb_array_elements(p_slots)
  loop
    insert into public.brainstack_game_slots (game_id, user_id, position, question_id, source)
    values (
      v_game_id, p_user_id,
      (v_slot ->> 'position')::smallint,
      case v_slot ->> 'source'
        when 'pack' then v_main_ids[(v_slot ->> 'packIndex')::int + 1]
        else (v_slot ->> 'questionId')::uuid
      end,
      v_slot ->> 'source'
    );
  end loop;

  if (select count(*) from public.brainstack_game_slots where game_id = v_game_id) <> 10 then
    raise exception 'a game needs exactly 10 slots';
  end if;

  return v_game_id;
end;
$$;
revoke execute on function public.brainstack_ingest_pack(uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.brainstack_ingest_pack(uuid, jsonb, jsonb) to service_role;
-- ---------------------------------------------------------------------------------------
-- Keep-alive (arcade-wide). Supabase pauses a free project after a week without activity;
-- a Vercel Cron job calls GET /api/keepalive every three days, which writes this one row.
-- Settings shows last_ping_at. Signed-in users may read it; only the secret key writes it.
-- ---------------------------------------------------------------------------------------
create table public.keepalive (
  id            smallint primary key default 1 check (id = 1),
  last_ping_at  timestamptz not null default now(),
  source        text not null default 'cron' check (char_length(source) <= 40)
);
alter table public.keepalive enable row level security;
create policy "signed-in users read the last ping" on public.keepalive
  for select to authenticated using (true);
revoke all on public.keepalive from anon;
-- ---------------------------------------------------------------------------------------
-- Rate limits (arcade-wide): a sliding window per bucket ("packs", "ai:<user>"...).
-- Only server code with the secret key calls rate_limit_take; no user policies at all.
-- ---------------------------------------------------------------------------------------
create table public.rate_limit_events (
  id          bigint generated always as identity primary key,
  bucket      text not null check (char_length(bucket) <= 100),
  created_at  timestamptz not null default now()
);
create index rate_limit_events_bucket_idx on public.rate_limit_events (bucket, created_at desc);
alter table public.rate_limit_events enable row level security;
revoke all on public.rate_limit_events from anon, authenticated;
-- Returns true and records a hit when the bucket has room; false when it is full.
create function public.rate_limit_take(p_bucket text, p_max integer, p_window_seconds integer)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_count integer;
begin
  perform pg_advisory_xact_lock(hashtext(p_bucket));
  delete from public.rate_limit_events
    where bucket = p_bucket and created_at < now() - make_interval(secs => p_window_seconds);
  select count(*) into v_count from public.rate_limit_events where bucket = p_bucket;
  if v_count >= p_max then
    return false;
  end if;
  insert into public.rate_limit_events (bucket) values (p_bucket);
  return true;
end;
$$;
revoke execute on function public.rate_limit_take(text, integer, integer) from public, anon, authenticated;
grant execute on function public.rate_limit_take(text, integer, integer) to service_role;
