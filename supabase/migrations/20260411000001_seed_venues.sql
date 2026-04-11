-- Seed venues across Canadian cities + key US markets.
-- All set is_active = true and credits_required = 1.

INSERT INTO venues (name, description, category, address, city, country, lat, lng, credits_required, rating, rating_count, amenities, is_active) VALUES

-- ── St. John's, NL ───────────────────────────────────────────────────────────
(
  'Atlantic Athletic Club',
  'Full-service gym with free weights, cardio deck, turf zone, and sauna. The go-to training spot in downtown St. John''s.',
  'gym',
  '245 Water St, St. John''s, NL A1C 1B4',
  'St. John''s', 'CA', 47.5615, -52.7126,
  1, 4.7, 38,
  ARRAY['Free Weights', 'Cardio Deck', 'Turf Zone', 'Sauna', 'Showers', 'Lockers'],
  true
),
(
  'The Bouldering Barn',
  'Dedicated bouldering gym with 4,000 sq ft of climbing terrain, slabs, overhangs, and weekly new-set problems. All skill levels welcome.',
  'climbing',
  '12 Rowan St, St. John''s, NL A1B 2X5',
  'St. John''s', 'CA', 47.5691, -52.7043,
  1, 4.9, 61,
  ARRAY['Bouldering Walls', 'Slab Section', 'Overhang Cave', 'Rental Shoes', 'Training Board', 'Café'],
  true
),
(
  'Flow Yoga & Wellness',
  'Warm and welcoming studio offering Vinyasa, Yin, and Restorative classes seven days a week. First-timers always feel at home.',
  'yoga',
  '88 Duckworth St, St. John''s, NL A1C 1E6',
  'St. John''s', 'CA', 47.5633, -52.7081,
  1, 4.8, 44,
  ARRAY['Hot Yoga Room', 'Meditation Space', 'Mat Rental', 'Showers', 'Tea Bar'],
  true
),
(
  'Core Pilates Studio',
  'Reformer and mat Pilates for all levels. Small class sizes ensure hands-on coaching every session.',
  'pilates',
  '34 Lemarchant Rd, St. John''s, NL A1C 2G9',
  'St. John''s', 'CA', 47.5558, -52.7195,
  1, 4.9, 29,
  ARRAY['Reformer Machines', 'Mat Classes', 'Private Sessions', 'Showers'],
  true
),
(
  'Spin City NL',
  'High-energy cycling studio with 30-bike floor, DJ-quality sound system, and performance tracking. Clips and cages available.',
  'spin',
  '156 New Gower St, St. John''s, NL A1C 1J3',
  'St. John''s', 'CA', 47.5601, -52.7154,
  1, 4.6, 53,
  ARRAY['Clip Pedals', 'Performance Screen', 'Towel Service', 'Protein Bar', 'Showers'],
  true
),
(
  'Atlantic MMA Academy',
  'BJJ, Muay Thai, and wrestling under one roof. Daily open mats and structured fundamentals classes for beginners to competitors.',
  'mma',
  '72 Kenmount Rd, St. John''s, NL A1B 3P9',
  'St. John''s', 'CA', 47.5743, -52.7382,
  1, 4.8, 37,
  ARRAY['BJJ Mats', 'Muay Thai Ring', 'Wrestling Area', 'Bag Wall', 'Showers', 'Gear Shop'],
  true
),

-- ── Halifax, NS ──────────────────────────────────────────────────────────────
(
  'Harbour Strength',
  'Serious lifting gym on the Halifax waterfront. Olympic lifting platforms, powerlifting racks, and a strongman section.',
  'gym',
  '1869 Upper Water St, Halifax, NS B3J 1S9',
  'Halifax', 'CA', 44.6488, -63.5752,
  1, 4.7, 82,
  ARRAY['Olympic Platforms', 'Powerlifting Racks', 'Strongman Section', 'Free Weights', 'Sauna'],
  true
),
(
  'North Climbing Halifax',
  'Lead, top-rope, and bouldering gym with 40-foot walls. Gear rentals and intro courses available year-round.',
  'climbing',
  '222 Gottingen St, Halifax, NS B3K 3B4',
  'Halifax', 'CA', 44.6562, -63.5951,
  1, 4.8, 71,
  ARRAY['Lead Walls', 'Top Rope', 'Bouldering', 'Gear Rental', 'Café'],
  true
),
(
  'Tidal Yoga Halifax',
  'Ocean-view studio with Hatha, Vinyasa, and Hot 26 classes. Known for the best sunset class in Atlantic Canada.',
  'yoga',
  '5657 Spring Garden Rd, Halifax, NS B3J 1H1',
  'Halifax', 'CA', 44.6441, -63.5786,
  1, 4.9, 94,
  ARRAY['Hot Studio', 'Ocean View', 'Mat Rental', 'Meditation Room', 'Smoothie Bar'],
  true
),

-- ── Toronto, ON ─────────────────────────────────────────────────────────────
(
  'King West Performance',
  'Premium training floor in the heart of King West. Turf lanes, cable systems, and a recovery lounge with cold plunge.',
  'gym',
  '620 King St W, Toronto, ON M5V 1M6',
  'Toronto', 'CA', 43.6441, -79.4023,
  1, 4.8, 203,
  ARRAY['Turf Lanes', 'Cable Systems', 'Cold Plunge', 'Sauna', 'Protein Bar', 'Showers'],
  true
),
(
  'Summit Climbing Toronto',
  'Urban climbing gym in a converted warehouse. Three distinct bouldering zones plus a competition wall.',
  'climbing',
  '194 Spadina Ave, Toronto, ON M5T 2C2',
  'Toronto', 'CA', 43.6490, -79.3963,
  1, 4.9, 156,
  ARRAY['Competition Wall', 'Three Boulder Zones', 'Training Board', 'Gear Shop', 'Café'],
  true
),
(
  'HIIT Republic Toronto',
  'Interval training classes that never repeat. New programming every day, 45-minute sessions, all equipment provided.',
  'hiit',
  '489 Queen St W, Toronto, ON M5V 2B3',
  'Toronto', 'CA', 43.6481, -79.4006,
  1, 4.7, 118,
  ARRAY['All Equipment', 'Towel Service', 'Heart Rate Monitors', 'Protein Bar', 'Showers'],
  true
),

-- ── Vancouver, BC ───────────────────────────────────────────────────────────
(
  'Pacific Barbell Club',
  'Athlete-first gym in Vancouver with a serious strength culture. Squat racks, competition bench, and specialty bars.',
  'gym',
  '1040 Hamilton St, Vancouver, BC V6B 2R9',
  'Vancouver', 'CA', 49.2768, -123.1208,
  1, 4.8, 174,
  ARRAY['Competition Racks', 'Specialty Bars', 'Olympic Platforms', 'Free Weights', 'Sauna'],
  true
),
(
  'Coastal Pilates Vancouver',
  'Signature Reformer and Cadillac studio with ocean-facing windows. Specialising in rehab-informed movement.',
  'pilates',
  '1788 W Georgia St, Vancouver, BC V6G 2V7',
  'Vancouver', 'CA', 49.2886, -123.1353,
  1, 4.9, 88,
  ARRAY['Reformer', 'Cadillac', 'Chair', 'Ocean View', 'Private Sessions', 'Showers'],
  true
),
(
  'Velocity Spin Vancouver',
  'Vancouver''s highest-rated cycling studio. Themed rides, live DJ nights, and monthly charity rides.',
  'spin',
  '888 Burrard St, Vancouver, BC V6Z 1X9',
  'Vancouver', 'CA', 49.2814, -123.1248,
  1, 4.8, 211,
  ARRAY['SPD Pedals', 'Live DJ Nights', 'Performance Tracking', 'Smoothie Bar', 'Showers'],
  true
);
