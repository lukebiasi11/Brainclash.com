-- Filler bots never score 1,000 on World Rush (Luke, Dec 17 2026:
-- "also bots should never get 1000 on world rush that is almost impossible").
-- Caps World Rush (scores[1]) of seeded rows at 965, both when the split is drawn and when the
-- remainder is absorbed. The remainder still lands in Word Nerd / Slot 5, so the five scores still
-- add up to the drawn total (unchanged, max 3,950). Applied live to xhgrcbsshhpvmfwzjtmp on Dec 17 2026.

-- 5. Score split: five category scores (World, Time Warp, MVP, Word Nerd, Slot 5) that sum to p_total.
create or replace function private.board_seed_split(p_total integer)
 returns integer[]
 language plpgsql
 volatile
 set search_path to ''
as $function$
declare
  v_mvp int[] := array[0,133,250,320,350,400,437,483,517,570,600,617,650,670,733,750,767,803,867,920,1000];
  w float8[];
  s int[];
  v_sum float8;
  v_res int;
  v_room int;
  i int;
  v_try int;
  v_order int[] := array[4,1,5,3,2];
  v_wr_cap constant int := 965;   -- Luke, Dec 17 2026: filler bots never score 1,000 on World Rush
begin
  if p_total is null or p_total < 0 or p_total > 5000 then
    return null;
  end if;
  for v_try in 1..40 loop
    w := array[0.6 + random()*0.8, 0.5 + random()*1.0, 0.4 + random()*1.2, 0.3 + random()*1.4, 0.3 + random()*1.4];
    v_sum := w[1]+w[2]+w[3]+w[4]+w[5];
    s := array[0,0,0,0,0];
    for i in 1..5 loop
      s[i] := least(case when i = 1 then v_wr_cap else 1000 end, greatest(0, round(p_total * w[i] / v_sum)::int));
    end loop;
    s[2] := least(1000, (round(s[2] / 100.0) * 100)::int);                 -- Time Warp moves in 100s
    s[3] := (select m from unnest(v_mvp) m order by abs(m - s[3]), random() limit 1);  -- MVP clue values
    v_res := p_total - (s[1]+s[2]+s[3]+s[4]+s[5]);
    -- Absorb the remainder in Word Nerd, World Rush, then Slot 5 (free-form scores).
    foreach i in array array[4,1,5] loop
      exit when v_res = 0;
      if v_res > 0 then
        v_room := least(v_res, (case when i = 1 then v_wr_cap else 1000 end) - s[i]);
      else
        v_room := greatest(v_res, -s[i]);
      end if;
      s[i] := s[i] + v_room;
      v_res := v_res - v_room;
    end loop;
    if v_res = 0 then
      return s;
    end if;
  end loop;
  return null;
end;
$function$;

-- Already-planned filler rows for today or later: lower World Rush to 965 and keep total = sum(scores).
-- (Seeded rows are never written to private.board_agg, so no aggregate needs adjusting.)
update private.board_post
   set scores = array[965, scores[2], scores[3], scores[4], scores[5]],
       total  = 965 + scores[2] + scores[3] + scores[4] + scores[5]
 where seeded
   and day_key >= (timezone('America/New_York', now()))::date
   and scores[1] > 965;
