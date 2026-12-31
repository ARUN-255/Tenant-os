// PermissionGate.jsx: Conditionally renders children when the logged-in user has the required permission. Written by Arun.
import { useAuth } from '../context/AuthProvider';

export function PermissionGate({ permission, children, fallback = null }) {
  const { user } = useAuth();

  if (!permission) return children;
  if (!user) return fallback;

  const perms = user.permissions || [];
  const role = String(user.role || '').toLowerCase();

  // Admin / owner fallback if permissions array isn't populated yet in demo login
  const hasPermission =
    perms.includes(permission) ||
    perms.includes('*') ||
    role === 'admin' ||
    role === 'owner';

  return hasPermission ? children : fallback;
}

export default PermissionGate;
