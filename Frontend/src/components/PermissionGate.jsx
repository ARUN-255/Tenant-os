// PermissionGate.jsx: Renders children based on user permissions while keeping demo navigation visible. Written by Arun.
import { useAuth } from '../context/AuthProvider';

export function PermissionGate({ permission, ownerOnly = false, children, fallback = null }) {
  const { user } = useAuth();

  if (!permission && !ownerOnly) return children;
  if (!user) return fallback;

  const role = String(user.role || '').toLowerCase();
  const perms = Array.isArray(user.permissions) ? user.permissions : null;

  if (ownerOnly) {
    return role === 'owner' || role === 'admin' ? children : fallback;
  }

  // If the backend provides an explicit permissions array, respect it strictly
  if (perms && perms.length > 0) {
    const allowed =
      perms.includes(permission) ||
      perms.includes('*') ||
      role === 'owner' ||
      role === 'admin';
    return allowed ? children : fallback;
  }

  // Fallback for dev/demo sessions where permissions aren't attached to the user object yet
  return children;
}

export default PermissionGate;
