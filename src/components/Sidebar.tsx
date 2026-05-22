import { NavLink } from 'react-router-dom';
import { Icon } from './Icon';
import { useAuth } from '@/context/AuthContext';
import { UserRole, userRoleLabel } from '@/types';
import { classNames } from '@/utils/format';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  roles?: UserRole[];
}

const items: NavItem[] = [
  { to: '/', label: 'Огляд', icon: Icon.Dashboard },
  { to: '/products', label: 'Продукти', icon: Icon.Box },
  { to: '/batches', label: 'Партії', icon: Icon.Layers },
  { to: '/storages', label: 'Склади', icon: Icon.Warehouse },
  { to: '/sensors', label: 'Сенсори', icon: Icon.Sensor },
  { to: '/measurements', label: 'Виміри', icon: Icon.Activity },
  { to: '/users', label: 'Користувачі', icon: Icon.Users, roles: [UserRole.Admin] },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { role, logout, currentUser } = useAuth();
  const visible = items.filter(
    (i) => !i.roles || (role !== null && i.roles.includes(role)),
  );

  const fullName = currentUser
    ? `${currentUser.name} ${currentUser.surname}`.trim()
    : '—';
  const initials =
    currentUser
      ? `${currentUser.name[0] ?? ''}${currentUser.surname[0] ?? ''}`.toUpperCase()
      : '?';

  return (
    <aside className="h-full w-60 shrink-0 flex flex-col bg-white border-r border-slate-200">
      <div className="px-5 py-4 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-md bg-blue-600 flex items-center justify-center">
            <span className="text-white font-bold text-sm">P</span>
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">ProductSave</div>
            <div className="text-[11px] text-slate-500">Контроль складу</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
        {visible.map(({ to, label, icon: I }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            onClick={onNavigate}
            className={({ isActive }) =>
              classNames(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors',
                isActive
                  ? 'bg-blue-50 text-blue-700 font-medium'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
              )
            }
          >
            <I className="w-4.5 h-4.5 shrink-0" style={{ width: 18, height: 18 }} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="px-2 py-3 border-t border-slate-200 space-y-1">
        <NavLink
          to="/profile"
          onClick={onNavigate}
          className={({ isActive }) =>
            classNames(
              'flex items-center gap-3 px-2 py-2 rounded-md transition-colors',
              isActive ? 'bg-slate-100' : 'hover:bg-slate-100',
            )
          }
        >
          <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-xs font-semibold text-slate-700">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium text-slate-900 truncate">
              {fullName}
            </div>
            <div className="text-[11px] text-slate-500">
              {role !== null ? userRoleLabel[role] : 'Гість'}
            </div>
          </div>
        </NavLink>
        <button
          onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors"
        >
          <Icon.Logout style={{ width: 16, height: 16 }} /> Вийти
        </button>
      </div>
    </aside>
  );
}
