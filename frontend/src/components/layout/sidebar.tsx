"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Activity,
  Building2,
  CreditCard,
  Database,
  LayoutDashboard,
  MessageSquare,
  Receipt,
  Search,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  type LucideIcon,
} from "lucide-react";
import { OrgSwitcher } from "@/components/teams";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui";
import { useAuth } from "@/hooks";
import { useActiveRoute } from "@/lib/active-route";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { cn, isAppAdmin } from "@/lib/utils";
import { useSidebarStore } from "@/stores";

type NavItem = { labelKey?: string; label?: string; href: string; icon: LucideIcon };
type NavGroup = { title: string; adminOnly?: boolean; items: NavItem[] };

const NAV_GROUPS: NavGroup[] = [
  {
    title: "Workspace",
    items: [
      { labelKey: "dashboard", href: ROUTES.DASHBOARD, icon: LayoutDashboard },
      { labelKey: "chat", href: ROUTES.CHAT, icon: MessageSquare },
      { labelKey: "knowledgeBases", href: ROUTES.KB, icon: Database },
      { labelKey: "ragSearch", href: ROUTES.RAG, icon: Search },
    ],
  },
  {
    title: "Organization",
    items: [
      { labelKey: "organizations", href: ROUTES.ORGS, icon: Building2 },
      { labelKey: "billing", href: ROUTES.BILLING, icon: CreditCard },
      { labelKey: "settings", href: ROUTES.SETTINGS, icon: Settings },
    ],
  },
  {
    title: "Administration",
    adminOnly: true,
    items: [
      { labelKey: "overview", href: ROUTES.ADMIN, icon: ShieldCheck },
      { labelKey: "users", href: ROUTES.ADMIN_USERS, icon: Users },
      { label: "Groups", href: "/admin/groups", icon: Shield },
      { labelKey: "conversations", href: ROUTES.ADMIN_CONVERSATIONS, icon: MessageSquare },
      { labelKey: "ratings", href: ROUTES.ADMIN_RATINGS, icon: Star },
      { labelKey: "stripeEvents", href: ROUTES.ADMIN_STRIPE_EVENTS, icon: Receipt },
      { labelKey: "systemHealth", href: ROUTES.ADMIN_SYSTEM, icon: Activity },
    ],
  },
];

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const { user, isAuthenticated } = useAuth();
  const isActive = useActiveRoute();
  const pathname = usePathname();
  const t = useTranslations("nav");
  const tc = useTranslations("common");
  const isAdmin = isAppAdmin(user);

  const openSearch = () => {
    onNavigate?.();
    window.dispatchEvent(new CustomEvent("command-palette:open"));
  };

  const checkActive = (href: string) => {
    if (href === ROUTES.ADMIN) {
      return pathname === href || /^\/[a-z]{2}\/admin$/.test(pathname);
    }
    return isActive(href);
  };

  return (
    <div className="flex h-full flex-col">
      {/* Brand Header */}
      <div className="flex h-14 shrink-0 items-center justify-between px-4">
        <Link
          href={ROUTES.DASHBOARD}
          onClick={onNavigate}
          className="flex items-center gap-2.5 text-base font-bold tracking-tight"
        >
          <span
            aria-hidden
            className="bg-foreground text-background inline-flex h-7 w-7 items-center justify-center rounded-lg shadow-xs"
          >
            <Sparkles className="h-4 w-4" />
          </span>
          <span>{APP_NAME}</span>
        </Link>
      </div>

      {/* Search Bar directly below brand */}
      <div className="border-b px-3 pb-3">
        <button
          onClick={openSearch}
          className="bg-muted/60 text-muted-foreground hover:text-foreground hover:bg-muted flex h-9 w-full items-center justify-between rounded-lg border px-3 text-xs transition-colors"
        >
          <span className="flex items-center gap-2">
            <Search className="h-3.5 w-3.5" />
            <span>{tc("search")}...</span>
          </span>
          <kbd className="bg-card rounded border px-1.5 py-0.5 font-mono text-[10px]">
            ⌘K
          </kbd>
        </button>
      </div>

      {/* Navigation Sections */}
      <nav className="scrollbar-thin flex-1 space-y-5 overflow-y-auto px-3 py-4">
        {NAV_GROUPS.filter((group) => !group.adminOnly || isAdmin).map((group) => (
          <div key={group.title} className="space-y-1">
            <p className="text-muted-foreground px-2.5 pb-1 text-[11px] font-semibold tracking-wider uppercase">
              {group.title}
            </p>
            {group.items.map((item) => {
              const active = checkActive(item.href);
              const displayLabel = item.label ?? (item.labelKey ? t(item.labelKey) : "");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-foreground text-background shadow-xs"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{displayLabel}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom-Left Footer: Personal / Workspace Switcher */}
      {isAuthenticated && (
        <div className="mt-auto shrink-0 border-t px-3 py-3">
          <OrgSwitcher />
        </div>
      )}
    </div>
  );
}

export function Sidebar() {
  const { isOpen, close } = useSidebarStore();

  return (
    <>
      {/* Persistent Desktop Left Sidebar */}
      <aside className="bg-card hidden w-64 shrink-0 border-r lg:flex lg:flex-col">
        <SidebarBody />
      </aside>

      {/* Mobile Slide-Over Drawer */}
      <Sheet open={isOpen} onOpenChange={close}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetHeader className="sr-only">
            <SheetTitle>{APP_NAME}</SheetTitle>
          </SheetHeader>
          <SidebarBody onNavigate={close} />
        </SheetContent>
      </Sheet>
    </>
  );
}
