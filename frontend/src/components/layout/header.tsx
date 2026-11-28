"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import {
  ChevronDown,
  CreditCard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  UserCircle,
} from "lucide-react";
import { LanguageSwitcherIcon } from "@/components/language-switcher";
import { ThemeToggle } from "@/components/theme";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui";
import { useAuth } from "@/hooks";
import { APP_NAME, ROUTES } from "@/lib/constants";
import { useAuthStore, useSidebarStore } from "@/stores";

export function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const avatarVersion = useAuthStore((s) => s.avatarVersion);
  const { toggle } = useSidebarStore();
  const t = useTranslations("nav");

  return (
    <header className="bg-background/80 sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 px-3 backdrop-blur sm:px-6">
      {/* Left: Mobile menu button + brand (hidden on lg where sidebar shows) */}
      <div className="flex items-center gap-2.5">
        <Button variant="ghost" size="sm" className="h-9 w-9 p-0 lg:hidden" onClick={toggle}>
          <Menu className="h-5 w-5" />
          <span className="sr-only">{t("toggleMenu")}</span>
        </Button>

        <Link
          href={ROUTES.DASHBOARD}
          className="flex items-center gap-2 text-sm font-bold tracking-tight lg:hidden"
        >
          <span
            aria-hidden
            className="bg-foreground text-background inline-flex h-6 w-6 items-center justify-center rounded-md"
          >
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span>{APP_NAME}</span>
        </Link>
      </div>

      {/* Right: Language, Theme, Profile Dropdown */}
      <div className="ml-auto flex items-center gap-1.5">
        <div className="hidden items-center sm:flex">
          <LanguageSwitcherIcon />
        </div>
        <ThemeToggle className="text-muted-foreground hover:text-foreground hover:bg-accent h-9 w-9 rounded-lg [&_svg]:size-[1.1rem]" />

        {isAuthenticated ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="bg-card hover:bg-accent focus-visible:ring-ring ml-1 flex items-center gap-2 rounded-full border p-1 pr-2.5 shadow-2xs transition-colors outline-none focus-visible:ring-1">
                <Avatar className="h-7 w-7">
                  {user?.avatar_url && (
                    <AvatarImage src={`/api/users/avatar/${user.id}?v=${avatarVersion}`} alt={user.email} />
                  )}
                  <AvatarFallback className="bg-foreground text-background text-[10px] font-semibold">
                    {(user?.full_name || user?.email || "U").substring(0, 2).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden max-w-[120px] truncate text-xs font-medium md:inline">
                  {user?.full_name?.split(" ")[0] || user?.email?.split("@")[0]}
                </span>
                <ChevronDown className="text-muted-foreground h-3 w-3" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel className="flex flex-col">
                <span className="truncate text-sm font-semibold">
                  {user?.full_name || "Workspace Member"}
                </span>
                <span className="text-muted-foreground truncate text-xs font-normal">
                  {user?.email}
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href={ROUTES.PROFILE}>
                  <UserCircle className="mr-2 h-4 w-4" />
                  {t("profile")}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={ROUTES.SETTINGS}>
                  <Settings className="mr-2 h-4 w-4" />
                  {t("settings")}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link href={ROUTES.BILLING}>
                  <CreditCard className="mr-2 h-4 w-4" />
                  {t("billing")}
                </Link>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={logout} className="text-destructive focus:text-destructive">
                <LogOut className="mr-2 h-4 w-4" />
                {t("logout")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <div className="ml-1 flex items-center gap-1.5">
            <Button variant="ghost" size="sm" asChild className="h-9 rounded-lg">
              <Link href={ROUTES.LOGIN}>{t("login")}</Link>
            </Button>
            <Button size="sm" asChild className="h-9 rounded-lg">
              <Link href={ROUTES.REGISTER}>{t("register")}</Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  );
}
