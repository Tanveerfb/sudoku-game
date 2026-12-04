-- ---------------------------------------------------------------------------------------
-- Sudoku's online leaderboard, in the shared arcade project (Brainstack's; decisions.md,
-- 2026-12-04). Every object is prefixed sudoku_. Applied to the live project only on the
-- owner's go (project-rules.md §GIT, "Production outside git").
--
-- The browser writes: a player signs in anonymously and inserts their own score with the
-- publishable key. Row-level security and the checks below are the only control
-- (conventions.md, the §FORMS/§SECURITY exception). Times come from the browser, so this is
-- an honour-system leaderboard.
--
-- Scores belong to auth.uid(). Linking a Tinker Arcade account later upgrades that same user,
-- so the scores carry over with no migration.
-- ---------------------------------------------------------------------------------------

create table public.sudoku_scores (
  id           bigint generated always as identity primary key,
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  difficulty   text not null check (difficulty in ('easy', 'medium', 'hard')),
  -- 1 to 20 letters, numbers, spaces, dots, dashes or underscores, no edge spaces
  -- (the same as nicknameSchema in src/games/sudoku/schemas/online-score.ts).
  nickname     text not null check (
    char_length(nickname) between 1 and 20
    and nickname = btrim(nickname)
    and nickname ~ '^[[:alnum:] ._-]+$'
  ),
  -- Seconds: nobody solves a puzzle in under ten, and a day is the clock's sane ceiling.
  time_seconds integer not null check (time_seconds between 10 and 86400),
  mistakes     integer not null default 0 check (mistakes between 0 and 1000),
  hints_used   integer not null default 0 check (hints_used between 0 and 5),
  created_at   timestamptz not null default now()
);

create index sudoku_scores_board_idx on public.sudoku_scores (difficulty, time_seconds);
create index sudoku_scores_user_created_idx on public.sudoku_scores (user_id, created_at desc);

-- ---------------------------------------------------------------------------------------
-- Access. New public tables are exposed to the API roles by default, so start from nothing
-- and grant only what the game needs: a signed-in (anonymous) player inserts the score
-- columns and reads their own rows. No update, no delete, nothing for anon.
-- ---------------------------------------------------------------------------------------
alter table public.sudoku_scores enable row level security;

revoke all on public.sudoku_scores from anon, authenticated;
grant insert (difficulty, nickname, time_seconds, mistakes, hints_used)
  on public.sudoku_scores to authenticated;
grant select on public.sudoku_scores to authenticated;

create policy "sudoku players add their own scores" on public.sudoku_scores
  for insert to authenticated with check (user_id = (select auth.uid()));

create policy "sudoku players read their own scores" on public.sudoku_scores
  for select to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------------------------------
-- The per-player cap: at most 10 scores an hour (rules/web.md §FORMS, a public write is
-- throttled). Counted over the player's own rows, which their select policy lets them see.
-- The hint lets the app say what happened.
-- ---------------------------------------------------------------------------------------
create function public.sudoku_scores_hourly_cap()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if (
    select count(*) from public.sudoku_scores
    where user_id = new.user_id and created_at > now() - interval '1 hour'
  ) >= 10 then
    raise exception 'Too many scores this hour'
      using errcode = 'check_violation', hint = 'sudoku_hourly_cap';
  end if;
  return new;
end;
$$;

revoke execute on function public.sudoku_scores_hourly_cap() from public, anon, authenticated;

create trigger sudoku_scores_hourly_cap
  before insert on public.sudoku_scores
  for each row execute function public.sudoku_scores_hourly_cap();

-- ---------------------------------------------------------------------------------------
-- The public board: each player's best time at a difficulty, fastest first. Runs as its
-- owner so anyone may read the board, and returns names and times only — never a user id;
-- is_you marks the caller's own row.
-- ---------------------------------------------------------------------------------------
create function public.sudoku_top_scores(p_difficulty text, p_limit integer default 10)
returns table (rank bigint, nickname text, time_seconds integer, is_you boolean)
language sql
stable
security definer
set search_path = ''
as $$
  with best as (
    select distinct on (s.user_id) s.user_id, s.nickname, s.time_seconds, s.created_at
    from public.sudoku_scores s
    where s.difficulty = p_difficulty
    order by s.user_id, s.time_seconds, s.created_at
  )
  select
    row_number() over (order by b.time_seconds, b.created_at) as rank,
    b.nickname,
    b.time_seconds,
    b.user_id = (select auth.uid()) as is_you
  from best b
  order by b.time_seconds, b.created_at
  limit least(greatest(p_limit, 1), 50);
$$;

revoke execute on function public.sudoku_top_scores(text, integer) from public;
grant execute on function public.sudoku_top_scores(text, integer) to anon, authenticated;
