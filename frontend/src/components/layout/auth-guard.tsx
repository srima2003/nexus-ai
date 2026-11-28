"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores";
import { apiClient } from "@/lib/api-client";
import { ROUTES } from "@/lib/constants";
import type { User } from "@/types";
import { Spinner } from "@/components/ui";

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { user, isAuthenticated, setUser } = useAuthStore();
  const [checking, setChecking] = useState(!isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) return;

    const verify = async () => {
      try {
        const currentUser = await apiClient.get<User>("/auth/me");
        setUser(currentUser);
      } catch {
        router.replace(ROUTES.LOGIN);
      } finally {
        setChecking(false);
      }
    };

    verify();
  }, [isAuthenticated, router, setUser]);

  useEffect(() => {
    if (isAuthenticated && user && !user.full_name?.trim()) {
      router.replace("/onboarding/welcome");
    }
  }, [isAuthenticated, user, router]);

  if ((checking && !isAuthenticated) || (isAuthenticated && user && !user.full_name?.trim())) {
    return (
      <div className="flex h-screen items-center justify-center" role="status" aria-live="polite">
        <Spinner className="text-muted-foreground h-6 w-6" />
        <span className="sr-only">Checking authentication...</span>
      </div>
    );
  }

  return <>{children}</>;
}
