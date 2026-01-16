# Enterprise Security: Clerk + Supabase RLS Integration

To properly secure your database, you must configure Supabase to trust Clerk's authentication tokens.

### Step 1: Create JWT Template in Clerk
1. Go to **Clerk Dashboard** > **JWT Templates**.
2. Create a new template named `supabase`.
3. In the "Claims" box, ensure it contains:
   ```json
   {
     "aud": "authenticated",
     "role": "authenticated"
   }
   ```
4. Save the template.

### Step 2: Configure Supabase
1. Go to **Supabase Dashboard** > **Settings** > **API**.
2. In the **JWT Settings** section, add your Clerk **JWKS URL**.
   - It usually looks like: `https://clerk.your-domain.com/.well-known/jwks.json`

### Step 3: Updated RLS Policy
Now we can use the `sub` (User ID) from the JWT in our policies.

```sql
-- Allow users to update only their own profile
create policy "Users can update own profile"
  on profiles for update
  using ( user_id = (select current_setting('request.jwt.claim.sub', true)) );
```

I have updated `src/lib/schema.sql` with these enterprise-grade policies.
