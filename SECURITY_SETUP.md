# Enterprise Security: Supabase Auth + RLS Integration

To properly secure your database, you must configure Row Level Security (RLS) policies that verify user identity and roles.

### Step 1: Authentication
The app uses **Supabase Auth** for session management. 
- Ensure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are correct in `.env.local`.
- Use `supabase.auth.getUser()` in API routes and Server Actions for secure identity verification.

### Step 2: Row Level Security (RLS)
Every table must have RLS enabled. Use the `auth.uid()` function to scope data to the authenticated user.

```sql
-- Example: Allow users to update only their own profile
create policy "Users can update own profile"
  on profiles for update
  using ( user_id = auth.uid() );
```

### Step 3: Role-Based Access Control (RBAC)
The `profiles` table includes a `role` column (`user` or `admin`). 
Admin routes are protected via Next.js Middleware (`src/lib/supabase/middleware.ts`) which verifies the user's role before allowing access to `/admin`.

### Step 4: Environment Variables
Never expose service role keys on the client. Always use the `anon` key for client-side operations and enforce security in the database.
