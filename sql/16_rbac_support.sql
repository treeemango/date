-- Migration to support RBAC
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS role text DEFAULT 'user' CHECK (role IN ('user', 'admin'));

-- Protect admin_audit_logs with RLS
DROP POLICY IF EXISTS "Admins can see audit logs" ON admin_audit_logs;
CREATE POLICY "Admins can see audit logs"
  ON admin_audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE user_id = auth.uid()
      AND role = 'admin'
    )
  );

-- Only admins can delete/update audit logs (if they could at all)
DROP POLICY IF EXISTS "Admins can manage audit logs" ON admin_audit_logs;
CREATE POLICY "Admins can manage audit logs"
  ON admin_audit_logs FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE user_id = auth.uid()
      AND role = 'admin'
    )
  );
