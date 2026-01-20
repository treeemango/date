-- Add missing insert policy for matches table
-- This allows authenticated users to initiate a match (e.g., via "Chat Now")
drop policy if exists "Users can create matches" on matches;
create policy "Users can create matches"
  on matches for insert
  with check (
    auth.uid() = user1_id OR auth.uid() = user2_id
  );

-- Also add an update policy just in case (e.g., for last_message_id if added later)
drop policy if exists "Users can update their matches" on matches;
create policy "Users can update their matches"
  on matches for update
  using (
    auth.uid() = user1_id OR auth.uid() = user2_id
  );

-- Subscription policies for Stripe webhook (if not using service role)
drop policy if exists "Service can manage subscriptions" on subscriptions;
create policy "Service can manage subscriptions"
  on subscriptions for all
  using (true)
  with check (true);
