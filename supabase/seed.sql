-- Plans
INSERT INTO plans (name, slug, price_monthly, credits_per_month) VALUES
  ('Starter', 'starter', 1900, 8),
  ('Explorer', 'explorer', 3900, 20),
  ('Unlimited', 'unlimited', 7900, NULL);

-- Venues: mix of gym, climbing, yoga, mma, swim, spin, pilates, hiit
INSERT INTO venues (name, description, category, address, city, country, lat, lng, credits_required, rating, rating_count, amenities) VALUES
  ('Brooklyn Boulders', 'NYC''s premier bouldering gym with routes for all levels.', 'climbing', '575 Degraw St', 'New York', 'US', 40.6782, -73.9442, 2, 4.9, 312, ARRAY['Showers', 'Gear Rental', 'Cafe', 'Yoga Studio']),
  ('Renzo Gracie Academy', 'World-class BJJ and MMA training from the Gracie family.', 'mma', '224 W 30th St', 'New York', 'US', 40.7484, -73.9967, 2, 4.9, 189, ARRAY['Showers', 'Lockers', 'Pro Shop']),
  ('Y7 Studio SoHo', 'Hip-hop yoga in candlelit studios. Unwind and flow.', 'yoga', '90 N 6th St', 'New York', 'US', 40.7195, -73.9606, 2, 4.8, 445, ARRAY['Mats Provided', 'Showers', 'Towel Service']),
  ('Asphalt Green', 'Olympic-size swimming pool and full fitness facility.', 'swim', '555 E 90th St', 'New York', 'US', 40.7802, -73.9448, 2, 4.6, 203, ARRAY['Olympic Pool', 'Showers', 'Sauna', 'Lockers']),
  ('SoulCycle West Hollywood', 'The original high-energy indoor cycling experience.', 'spin', '8571 Sunset Blvd', 'Los Angeles', 'US', 34.0900, -118.3867, 3, 4.7, 891, ARRAY['Shoes Provided', 'Towels', 'Showers']),
  ('Barry''s Los Angeles', 'The best workout in the world. Red-room HIIT and treadmills.', 'hiit', '8978 Santa Monica Blvd', 'Los Angeles', 'US', 34.0806, -118.3842, 3, 4.8, 567, ARRAY['Showers', 'Fuel Bar', 'Lockers']),
  ('Tiger Muay Thai', 'Train where the pros train. World-famous Muay Thai camp.', 'mma', '89 Moo 6 Soi Taied', 'Phuket', 'TH', 7.8804, 98.3000, 2, 4.9, 2341, ARRAY['Pool', 'Accommodation', 'Showers', 'Cafe']),
  ('Evolve MMA Orchard', 'Asia''s #1 MMA gym with world champion instructors.', 'mma', '26 Orchard Rd', 'Singapore', 'SG', 1.3035, 103.8318, 2, 4.9, 876, ARRAY['Showers', 'Pro Shop', 'Cafe', 'Strength Room']),
  ('Movement Denver', 'Colorado''s best climbing gym with bouldering and roped walls.', 'climbing', '2845 Valmont Rd', 'Denver', 'US', 39.7619, -105.0073, 2, 4.8, 421, ARRAY['Gear Rental', 'Showers', 'Yoga', 'Cafe']),
  ('Club Pilates South Beach', 'Full-spectrum Pilates for strength, flexibility, and recovery.', 'pilates', '1674 Meridian Ave', 'Miami', 'US', 25.7867, -80.1330, 2, 4.6, 234, ARRAY['Reformers', 'Showers', 'Towel Service']);
