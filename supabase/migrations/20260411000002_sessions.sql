-- Weekly recurring session schedule for class-based venues.
-- Drop-in venues (gym, swim) have no sessions — they show "Open access" UI instead.

CREATE TABLE venue_sessions (
  id               UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  venue_id         UUID NOT NULL REFERENCES venues(id) ON DELETE CASCADE,
  class_name       TEXT NOT NULL,
  day_of_week      SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6), -- 0=Sun 1=Mon … 6=Sat
  start_time       TIME NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 60,
  instructor       TEXT,
  max_spots        INTEGER NOT NULL DEFAULT 20,
  is_active        BOOLEAN NOT NULL DEFAULT true,
  created_at       TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX venue_sessions_venue_idx ON venue_sessions (venue_id, is_active);

ALTER TABLE venue_sessions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "venue_sessions_public_read" ON venue_sessions FOR SELECT USING (true);

-- ── Flow Yoga & Wellness, St. John's ─────────────────────────────────────────
INSERT INTO venue_sessions (venue_id, class_name, day_of_week, start_time, duration_minutes, instructor, max_spots)
SELECT id, 'Vinyasa Flow',      1, '\1'::TIME, 60, 'Sarah M.',   18 FROM venues WHERE name = 'Flow Yoga & Wellness'
UNION ALL
SELECT id, 'Yin & Restore',     1, '\1'::TIME, 75, 'Lisa T.',    16 FROM venues WHERE name = 'Flow Yoga & Wellness'
UNION ALL
SELECT id, 'Hot Power Yoga',    2, '\1'::TIME, 60, 'James K.',   14 FROM venues WHERE name = 'Flow Yoga & Wellness'
UNION ALL
SELECT id, 'Vinyasa Flow',      3, '\1'::TIME, 60, 'Sarah M.',   18 FROM venues WHERE name = 'Flow Yoga & Wellness'
UNION ALL
SELECT id, 'Restorative Yoga',  3, '\1'::TIME, 75, 'Lisa T.',    16 FROM venues WHERE name = 'Flow Yoga & Wellness'
UNION ALL
SELECT id, 'Vinyasa Flow',      5, '\1'::TIME, 60, 'James K.',   18 FROM venues WHERE name = 'Flow Yoga & Wellness'
UNION ALL
SELECT id, 'Saturday Flow',     6, '\1'::TIME, 90, 'Sarah M.',   20 FROM venues WHERE name = 'Flow Yoga & Wellness';

-- ── Core Pilates Studio, St. John's ──────────────────────────────────────────
INSERT INTO venue_sessions (venue_id, class_name, day_of_week, start_time, duration_minutes, instructor, max_spots)
SELECT id, 'Reformer Fundamentals', 1, '\1'::TIME, 55, 'Megan R.',  12 FROM venues WHERE name = 'Core Pilates Studio'
UNION ALL
SELECT id, 'Mat Pilates',           1, '\1'::TIME, 55, 'Megan R.',  16 FROM venues WHERE name = 'Core Pilates Studio'
UNION ALL
SELECT id, 'Reformer Intermediate', 3, '\1'::TIME, 55, 'Tom C.',    10 FROM venues WHERE name = 'Core Pilates Studio'
UNION ALL
SELECT id, 'Reformer Fundamentals', 4, '\1'::TIME, 55, 'Megan R.',  12 FROM venues WHERE name = 'Core Pilates Studio'
UNION ALL
SELECT id, 'Saturday Reformer',     6, '\1'::TIME, 55, 'Tom C.',    10 FROM venues WHERE name = 'Core Pilates Studio';

-- ── Spin City NL, St. John's ─────────────────────────────────────────────────
INSERT INTO venue_sessions (venue_id, class_name, day_of_week, start_time, duration_minutes, instructor, max_spots)
SELECT id, 'Morning Burn',   1, '\1'::TIME, 45, 'Kyle D.',  28 FROM venues WHERE name = 'Spin City NL'
UNION ALL
SELECT id, 'Power Ride',     1, '\1'::TIME, 45, 'Kyle D.',  28 FROM venues WHERE name = 'Spin City NL'
UNION ALL
SELECT id, 'Morning Burn',   2, '\1'::TIME, 45, 'Anna S.',  28 FROM venues WHERE name = 'Spin City NL'
UNION ALL
SELECT id, 'Night Ride',     3, '\1'::TIME, 45, 'Kyle D.',  28 FROM venues WHERE name = 'Spin City NL'
UNION ALL
SELECT id, 'Power Ride',     4, '\1'::TIME, 45, 'Anna S.',  28 FROM venues WHERE name = 'Spin City NL'
UNION ALL
SELECT id, 'Weekend Warrior',6, '\1'::TIME, 60, 'Kyle D.',  28 FROM venues WHERE name = 'Spin City NL';

-- ── Atlantic MMA Academy, St. John's ─────────────────────────────────────────
INSERT INTO venue_sessions (venue_id, class_name, day_of_week, start_time, duration_minutes, instructor, max_spots)
SELECT id, 'BJJ Fundamentals',  1, '\1'::TIME, 90, 'Coach Dave',  20 FROM venues WHERE name = 'Atlantic MMA Academy'
UNION ALL
SELECT id, 'Muay Thai',         2, '\1'::TIME, 60, 'Coach Kim',   18 FROM venues WHERE name = 'Atlantic MMA Academy'
UNION ALL
SELECT id, 'BJJ All Levels',    3, '\1'::TIME, 90, 'Coach Dave',  20 FROM venues WHERE name = 'Atlantic MMA Academy'
UNION ALL
SELECT id, 'Muay Thai',         4, '\1'::TIME, 60, 'Coach Kim',   18 FROM venues WHERE name = 'Atlantic MMA Academy'
UNION ALL
SELECT id, 'Open Mat BJJ',      5, '\1'::TIME, 90, 'Coach Dave',  20 FROM venues WHERE name = 'Atlantic MMA Academy'
UNION ALL
SELECT id, 'Wrestling & Grappling', 6, '\1'::TIME, 90, 'Coach Kim', 16 FROM venues WHERE name = 'Atlantic MMA Academy';

-- ── Tidal Yoga Halifax ────────────────────────────────────────────────────────
INSERT INTO venue_sessions (venue_id, class_name, day_of_week, start_time, duration_minutes, instructor, max_spots)
SELECT id, 'Sunrise Vinyasa',   1, '\1'::TIME, 60, 'Priya N.',   22 FROM venues WHERE name = 'Tidal Yoga Halifax'
UNION ALL
SELECT id, 'Hot 26 Sequence',   2, '\1'::TIME, 90, 'Ben L.',     20 FROM venues WHERE name = 'Tidal Yoga Halifax'
UNION ALL
SELECT id, 'Sunrise Vinyasa',   3, '\1'::TIME, 60, 'Priya N.',   22 FROM venues WHERE name = 'Tidal Yoga Halifax'
UNION ALL
SELECT id, 'Sunset Yin',        3, '\1'::TIME, 75, 'Priya N.',   22 FROM venues WHERE name = 'Tidal Yoga Halifax'
UNION ALL
SELECT id, 'Hot 26 Sequence',   4, '\1'::TIME, 90, 'Ben L.',     20 FROM venues WHERE name = 'Tidal Yoga Halifax'
UNION ALL
SELECT id, 'Sunrise Vinyasa',   5, '\1'::TIME, 60, 'Ben L.',     22 FROM venues WHERE name = 'Tidal Yoga Halifax'
UNION ALL
SELECT id, 'Ocean View Flow',   6, '\1'::TIME, 75, 'Priya N.',   24 FROM venues WHERE name = 'Tidal Yoga Halifax';

-- ── HIIT Republic Toronto ─────────────────────────────────────────────────────
INSERT INTO venue_sessions (venue_id, class_name, day_of_week, start_time, duration_minutes, instructor, max_spots)
SELECT id, 'HIIT Express',   1, '\1'::TIME, 45, 'Marcus T.',  25 FROM venues WHERE name = 'HIIT Republic Toronto'
UNION ALL
SELECT id, 'HIIT Express',   1, '\1'::TIME, 45, 'Zara K.',    25 FROM venues WHERE name = 'HIIT Republic Toronto'
UNION ALL
SELECT id, 'Strength Blast', 2, '\1'::TIME, 45, 'Marcus T.',  25 FROM venues WHERE name = 'HIIT Republic Toronto'
UNION ALL
SELECT id, 'HIIT Express',   3, '\1'::TIME, 45, 'Zara K.',    25 FROM venues WHERE name = 'HIIT Republic Toronto'
UNION ALL
SELECT id, 'Cardio Cut',     3, '\1'::TIME, 45, 'Marcus T.',  25 FROM venues WHERE name = 'HIIT Republic Toronto'
UNION ALL
SELECT id, 'Strength Blast', 4, '\1'::TIME, 45, 'Zara K.',    25 FROM venues WHERE name = 'HIIT Republic Toronto'
UNION ALL
SELECT id, 'HIIT Express',   5, '\1'::TIME, 45, 'Marcus T.',  25 FROM venues WHERE name = 'HIIT Republic Toronto'
UNION ALL
SELECT id, 'Saturday Burn',  6, '\1'::TIME, 60, 'Zara K.',    30 FROM venues WHERE name = 'HIIT Republic Toronto';

-- ── Coastal Pilates Vancouver ─────────────────────────────────────────────────
INSERT INTO venue_sessions (venue_id, class_name, day_of_week, start_time, duration_minutes, instructor, max_spots)
SELECT id, 'Reformer Foundation', 1, '\1'::TIME, 55, 'Claire W.',  10 FROM venues WHERE name = 'Coastal Pilates Vancouver'
UNION ALL
SELECT id, 'Cadillac Flow',       2, '\1'::TIME, 55, 'Claire W.',   8 FROM venues WHERE name = 'Coastal Pilates Vancouver'
UNION ALL
SELECT id, 'Reformer Intermediate',3,'07:30', 55, 'David R.',   10 FROM venues WHERE name = 'Coastal Pilates Vancouver'
UNION ALL
SELECT id, 'Mat & Chair',         4, '\1'::TIME, 55, 'Claire W.',  14 FROM venues WHERE name = 'Coastal Pilates Vancouver'
UNION ALL
SELECT id, 'Weekend Reformer',    6, '\1'::TIME, 55, 'David R.',   10 FROM venues WHERE name = 'Coastal Pilates Vancouver';

-- ── Velocity Spin Vancouver ───────────────────────────────────────────────────
INSERT INTO venue_sessions (venue_id, class_name, day_of_week, start_time, duration_minutes, instructor, max_spots)
SELECT id, 'Morning Velocity',  1, '\1'::TIME, 45, 'DJ Ride',    30 FROM venues WHERE name = 'Velocity Spin Vancouver'
UNION ALL
SELECT id, 'Evening Grind',     1, '\1'::TIME, 45, 'Sarah C.',   30 FROM venues WHERE name = 'Velocity Spin Vancouver'
UNION ALL
SELECT id, 'Morning Velocity',  2, '\1'::TIME, 45, 'DJ Ride',    30 FROM venues WHERE name = 'Velocity Spin Vancouver'
UNION ALL
SELECT id, 'Charity Ride',      3, '\1'::TIME, 60, 'Sarah C.',   30 FROM venues WHERE name = 'Velocity Spin Vancouver'
UNION ALL
SELECT id, 'Morning Velocity',  4, '\1'::TIME, 45, 'DJ Ride',    30 FROM venues WHERE name = 'Velocity Spin Vancouver'
UNION ALL
SELECT id, 'Evening Grind',     5, '\1'::TIME, 45, 'Sarah C.',   30 FROM venues WHERE name = 'Velocity Spin Vancouver'
UNION ALL
SELECT id, 'Weekend Warriors',  6, '\1'::TIME, 60, 'DJ Ride',    30 FROM venues WHERE name = 'Velocity Spin Vancouver';

-- ── The Bouldering Barn, St. John's ──────────────────────────────────────────
INSERT INTO venue_sessions (venue_id, class_name, day_of_week, start_time, duration_minutes, instructor, max_spots)
SELECT id, 'Intro to Bouldering', 1, '\1'::TIME, 90, 'Ryan B.',   12 FROM venues WHERE name = 'The Bouldering Barn'
UNION ALL
SELECT id, 'Technique Clinic',    3, '\1'::TIME, 90, 'Ryan B.',   10 FROM venues WHERE name = 'The Bouldering Barn'
UNION ALL
SELECT id, 'Youth Session',       6, '\1'::TIME, 90, 'Maya P.',   16 FROM venues WHERE name = 'The Bouldering Barn'
UNION ALL
SELECT id, 'Open Climb',          0, '\1'::TIME, 180,'Ryan B.',   30 FROM venues WHERE name = 'The Bouldering Barn';

-- ── North Climbing Halifax ────────────────────────────────────────────────────
INSERT INTO venue_sessions (venue_id, class_name, day_of_week, start_time, duration_minutes, instructor, max_spots)
SELECT id, 'Beginner Intro',    2, '\1'::TIME, 90, 'Lena O.',   12 FROM venues WHERE name = 'North Climbing Halifax'
UNION ALL
SELECT id, 'Lead Clinic',       4, '\1'::TIME, 90, 'Lena O.',    8 FROM venues WHERE name = 'North Climbing Halifax'
UNION ALL
SELECT id, 'Weekend Open Climb',0, '\1'::TIME,180, 'Lena O.',   30 FROM venues WHERE name = 'North Climbing Halifax';
