"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Database, MessageSquare, Users } from "lucide-react";
import { toast } from "sonner";

import { Button, Input, Label } from "@/components/ui";
import { useAuth } from "@/hooks";
import { apiClient, getErrorMessage } from "@/lib/api-client";
import type { User } from "@/types";

import { OnboardingShell } from "./onboarding-shell";

const PERKS = [
  {
    icon: MessageSquare,
    title: "Pick your agent",
    description: "Choose the framework that powers your assistant.",
  },
  {
    icon: Database,
    title: "Connect your data",
    description: "Upload docs or sync from Drive — we'll index them.",
  },
  {
    icon: Users,
    title: "Invite your team",
    description: "Bring teammates so everyone's chats stay in sync.",
  },
];

export function StepWelcome() {
  const router = useRouter();
  const { user, refreshUser } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name ?? "");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.full_name && !fullName) {
      setFullName(user.full_name);
    }
  }, [user?.full_name, fullName]);

  const handleContinue = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = fullName.trim();
    if (!trimmed) {
      toast.error("Please enter your full name to continue.");
      return;
    }
    try {
      setSaving(true);
      if (trimmed !== (user?.full_name ?? "")) {
        await apiClient.patch<User>("/users/me", { full_name: trimmed });
        if (refreshUser) await refreshUser();
      }
      router.push("/onboarding/agent");
    } catch (err) {
      toast.error(getErrorMessage(err, "Failed to save your name"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <OnboardingShell
      step="welcome"
      title={fullName.trim() ? `Welcome, ${fullName.trim().split(" ")[0]}.` : "Welcome aboard."}
      description="Confirm your name to personalize your workspace, then set up your agent and data."
    >
      <form onSubmit={handleContinue} className="space-y-6">
        <div className="border-border bg-card space-y-2 rounded-xl border p-5">
          <Label htmlFor="onboarding-full-name" className="text-sm font-semibold">
            Your Full Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="onboarding-full-name"
            type="text"
            required
            placeholder="e.g., Velide Sri Manaswini"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            autoFocus
          />
          <p className="text-muted-foreground text-xs">
            This name is shown to teammates across chats, workspaces, and admin tables.
          </p>
        </div>

        <ul className="space-y-3">
          {PERKS.map((perk) => (
            <li
              key={perk.title}
              className="border-border bg-card flex items-start gap-4 rounded-xl border p-4"
            >
              <div className="bg-muted text-foreground flex h-9 w-9 shrink-0 items-center justify-center rounded-lg">
                <perk.icon className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <p className="text-foreground text-sm font-semibold">{perk.title}</p>
                <p className="text-muted-foreground mt-0.5 text-xs">{perk.description}</p>
              </div>
            </li>
          ))}
        </ul>

        <Button type="submit" size="lg" disabled={saving || !fullName.trim()}>
          {saving ? "Saving..." : "Continue"}
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>
    </OnboardingShell>
  );
}
