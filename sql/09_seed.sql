-- Seed data
insert into gift_types (name, price_credits, image_url) values
  ('Red Rose', 10, '/assets/gift_rose.png'),
  ('Diamond Ring', 500, '/assets/gift_ring.png'),
  ('Champagne', 100, '/assets/gift_champagne.png'),
  ('Private Jet', 5000, '/assets/gift_jet.png'),
  ('Red Heart', 5, '/assets/gift_heart.png'),
  ('Luxury Car', 2000, '/assets/gift_car.png'),
  ('Luxury Yacht', 10000, '/assets/gift_yacht.png'),
  ('Golden Watch', 1500, '/assets/gift_watch.png'),
  ('Royal Crown', 800, '/assets/gift_crown.png'),
  ('Plush Teddy', 50, '/assets/gift_teddy.png'),
  ('Lipstick', 30, '/assets/gift_lipstick.png'),
  ('VIP Ticket', 200, '/assets/gift_ticket.png')
on conflict (name) do nothing;

insert into notification_templates (key, title_template, body_template, default_data) values
  ('low_balance', 'Low credit balance', 'Your credit balance is running low. Top up to keep sending gifts.', '{}'::jsonb),
  ('new_match', 'You have a new match!', 'Say hello to your new match.', '{}'::jsonb),
  ('new_message', 'New message', 'You have a new message waiting for you.', '{}'::jsonb)
on conflict (key) do nothing;
