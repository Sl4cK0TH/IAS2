-- This script will reset your leaderboard table and create a more secure version.
-- WARNING: This will delete all existing data in the "leaderboard" table.

-- 1. Drop the existing table if it exists, to start fresh.
DROP TABLE IF EXISTS leaderboard;

-- 2. Create a new, more secure table for the leaderboard
-- This version adds a user_id column to link scores to authenticated users.
create table leaderboard (
  id uuid default extensions.uuid_generate_v4() primary key,
  -- The user_id is automatically set to the ID of the logged-in user.
  -- It references the auth.users table, so if a user is deleted, their scores are also deleted.
  user_id uuid default auth.uid() references auth.users(id) on delete cascade not null,
  username text not null,
  score int default 0,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Enable Row Level Security (RLS)
alter table leaderboard enable row level security;

-- 4. Create a policy that allows anyone to READ the leaderboard.
-- This is safe as it doesn't expose any sensitive user data.
create policy "Enable read access for all users" on leaderboard
  for select using (true);

-- 5. Create a policy that allows an AUTHENTICATED user to INSERT their own score.
-- The `with check (user_id = auth.uid())` ensures that a user can only insert a row
-- where the user_id column matches their own session's user ID.
create policy "Enable insert for authenticated users only" on leaderboard
  for insert with check (user_id = auth.uid());
