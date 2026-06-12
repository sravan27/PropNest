'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard,
  Building2,
  FileText,
  CreditCard,
  Wrench,
  MessageSquare,
  FolderOpen,
  ScrollText,
  Users,
  Settings,
  Home,
  History,
  ClipboardList,
  type LucideIcon,
} from 'lucide-react';

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

interface NavSection {
  section: string;
  items: NavItem[];
}

const ownerNavItems: NavSection[] = [
  { section: 'Overview', items: [
    { href: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  ]},
  { section: 'Portfolio', items: [
    { href: '/properties', label: 'Properties', icon: Building2 },
    { href: '/leases', label: 'Leases', icon: FileText },
  ]},
  { section: 'Financials', items: [
    { href: '/payments', label: 'Payments', icon: CreditCard },
  ]},
  { section: 'Operations', items: [
    { href: '/maintenance', label: 'Maintenance', icon: Wrench },
    { href: '/messages', label: 'Messages', icon: MessageSquare },
    { href: '/documents', label: 'Documents', icon: FolderOpen },
  ]},
  { section: 'Admin', items: [
    { href: '/audit-log', label: 'Audit Log', icon: ScrollText },
    { href: '/team', label: 'Team', icon: Users },
    { href: '/settings', label: 'Settings', icon: Settings },
  ]},
];

const tenantNavItems: NavSection[] = [
  { section: 'Home', items: [
    { href: '/', label: 'My Home', icon: Home, exact: true },
  ]},
  { section: 'Rent', items: [
    { href: '/pay-rent', label: 'Pay Rent', icon: CreditCard },
    { href: '/payment-history', label: 'Payment History', icon: History },
  ]},
  { section: 'Lease', items: [
    { href: '/my-lease', label: 'My Lease', icon: ClipboardList },
    { href: '/documents', label: 'Documents', icon: FolderOpen },
  ]},
  { section: 'Support', items: [
    { href: '/maintenance', label: 'Maintenance', icon: Wrench },
    { href: '/messages', label: 'Messages', icon: MessageSquare },
  ]},
  { section: 'Account', items: [
    { href: '/settings', label: 'Settings', icon: Settings },
  ]},
];

interface SidebarProps {
  userRole?: string;
}

export function Sidebar({ userRole }: SidebarProps) {
  const pathname = usePathname();
  const isTenant = !userRole || (userRole !== 'owner' && userRole !== 'manager');
  const navSections = isTenant ? tenantNavItems : ownerNavItems;

  return (
    <aside className="hidden w-64 border-r bg-muted/30 md:flex md:flex-col">
      <div className="flex h-14 items-center border-b px-4">
        <Link href="/" className="text-lg font-semibold">
          PropNest
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto p-2 space-y-4">
        {navSections.map((section) => (
          <div key={section.section}>
            <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {section.section}
            </p>
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const Icon = item.icon;
                const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                      isActive
                        ? 'bg-primary/10 text-primary'
                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
    </aside>
  );
}
