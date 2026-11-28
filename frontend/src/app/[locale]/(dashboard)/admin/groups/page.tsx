"use client";

import { useState } from "react";
import { Shield, Lock, Plus, Users, Check } from "lucide-react";

interface AccessGroup {
  id: string;
  name: string;
  description: string;
  isSystemAdmin: boolean;
  members: string[];
  permissions: {
    adminPanel: boolean;
    manageUsersAndGroups: boolean;
    editAgentRouting: boolean;
    executeMcpTools: boolean;
    viewBilling: boolean;
  };
}

const INITIAL_GROUPS: AccessGroup[] = [
  {
    id: "grp-admin",
    name: "Workspace Admins",
    description: "Full unrestricted access to administration, billing, and agent policies.",
    isSystemAdmin: true,
    members: ["vsrim2003@gmail.com"],
    permissions: {
      adminPanel: true,
      manageUsersAndGroups: true,
      editAgentRouting: true,
      executeMcpTools: true,
      viewBilling: true,
    },
  },
  {
    id: "grp-ai-ops",
    name: "AI & Agent Operators",
    description: "Can configure agents, MCP tools, and RAG collections; blocked from Admin & Billing.",
    isSystemAdmin: false,
    members: [],
    permissions: {
      adminPanel: false,
      manageUsersAndGroups: false,
      editAgentRouting: true,
      executeMcpTools: true,
      viewBilling: false,
    },
  },
  {
    id: "grp-members",
    name: "Standard Members",
    description: "Chat and RAG search access only. Restricted from Admin group and MCP mutations.",
    isSystemAdmin: false,
    members: [],
    permissions: {
      adminPanel: false,
      manageUsersAndGroups: false,
      editAgentRouting: false,
      executeMcpTools: false,
      viewBilling: false,
    },
  },
];

const PERMISSION_LABELS: { key: keyof AccessGroup["permissions"]; label: string }[] = [
  { key: "adminPanel", label: "Access Admin Console" },
  { key: "manageUsersAndGroups", label: "Manage Users & Groups" },
  { key: "editAgentRouting", label: "Configure Agent Routing & Prompts" },
  { key: "executeMcpTools", label: "Execute Write MCP Tools" },
  { key: "viewBilling", label: "View & Edit Billing" },
];

export default function AdminGroupsPage() {
  const [groups, setGroups] = useState<AccessGroup[]>(INITIAL_GROUPS);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [memberInputs, setMemberInputs] = useState<Record<string, string>>({});

  const handleCreateGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created: AccessGroup = {
      id: `grp-${Date.now()}`,
      name: newName.trim(),
      description: newDesc.trim() || "Custom restricted access group",
      isSystemAdmin: false,
      members: [],
      permissions: {
        adminPanel: false,
        manageUsersAndGroups: false,
        editAgentRouting: false,
        executeMcpTools: false,
        viewBilling: false,
      },
    };
    setGroups((prev) => [...prev, created]);
    setNewName("");
    setNewDesc("");
  };

  const togglePermission = (groupId: string, perm: keyof AccessGroup["permissions"]) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId || g.isSystemAdmin) return g;
        return {
          ...g,
          permissions: { ...g.permissions, [perm]: !g.permissions[perm] },
        };
      })
    );
  };

  const addMember = (groupId: string) => {
    const email = (memberInputs[groupId] || "").trim().toLowerCase();
    if (!email) return;
    setGroups((prev) =>
      prev.map((g) =>
        g.id === groupId && !g.members.includes(email)
          ? { ...g, members: [...g.members, email] }
          : g
      )
    );
    setMemberInputs((prev) => ({ ...prev, [groupId]: "" }));
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-muted-foreground text-xs font-medium tracking-wider uppercase">
            ADMINISTRATION · ACCESS CONTROL
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">Groups & Restrictions</h1>
          <p className="text-muted-foreground mt-1 text-sm">
            Assign users to access groups and restrict Admin console, billing, and MCP tool permissions.
          </p>
        </div>
      </div>

      {/* Create New Restricted Group */}
      <form
        onSubmit={handleCreateGroup}
        className="bg-card border-border flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center"
      >
        <input
          type="text"
          placeholder="New group name (e.g., Support Triage)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="border-input bg-background flex-1 rounded-lg border px-3 py-2 text-sm"
        />
        <input
          type="text"
          placeholder="Access scope description"
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          className="border-input bg-background flex-1 rounded-lg border px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="bg-primary text-primary-foreground inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium"
        >
          <Plus className="h-4 w-4" /> Create group
        </button>
      </form>

      {/* Group Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        {groups.map((group) => (
          <div
            key={group.id}
            className="bg-card border-border flex flex-col justify-between rounded-xl border p-5"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {group.isSystemAdmin ? (
                    <Shield className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Lock className="h-4 w-4 text-amber-600" />
                  )}
                  <h2 className="font-semibold">{group.name}</h2>
                </div>
                <span className="bg-muted text-muted-foreground rounded-full px-2.5 py-0.5 text-xs font-medium">
                  {group.isSystemAdmin ? "Unrestricted" : "Restricted"}
                </span>
              </div>
              <p className="text-muted-foreground mt-1.5 text-xs">{group.description}</p>

              {/* Permission Toggles */}
              <div className="mt-4 space-y-2 border-t pt-3">
                <p className="text-muted-foreground text-[11px] font-semibold tracking-wider uppercase">
                  Permissions
                </p>
                {PERMISSION_LABELS.map(({ key, label }) => {
                  const enabled = group.permissions[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={group.isSystemAdmin}
                      onClick={() => togglePermission(group.id, key)}
                      className="hover:bg-muted/60 flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-xs disabled:opacity-75"
                    >
                      <span>{label}</span>
                      <span
                        className={`flex h-4 w-4 items-center justify-center rounded border ${
                          enabled
                            ? "border-primary bg-primary text-primary-foreground"
                            : "border-input bg-background"
                        }`}
                      >
                        {enabled && <Check className="h-3 w-3" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Assign Members */}
            <div className="mt-4 border-t pt-3">
              <div className="text-muted-foreground mb-2 flex items-center gap-1.5 text-xs font-medium">
                <Users className="h-3.5 w-3.5" />
                <span>Members ({group.members.length})</span>
              </div>
              <div className="mb-2 flex flex-wrap gap-1.5">
                {group.members.length === 0 ? (
                  <span className="text-muted-foreground text-xs">No users assigned</span>
                ) : (
                  group.members.map((email) => (
                    <span
                      key={email}
                      className="bg-muted rounded-md px-2 py-0.5 text-xs font-medium"
                    >
                      {email}
                    </span>
                  ))
                )}
              </div>
              <div className="flex gap-1.5">
                <input
                  type="email"
                  placeholder="Add user email..."
                  value={memberInputs[group.id] || ""}
                  onChange={(e) =>
                    setMemberInputs((prev) => ({ ...prev, [group.id]: e.target.value }))
                  }
                  className="border-input bg-background min-w-0 flex-1 rounded-md border px-2.5 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => addMember(group.id)}
                  className="border-input hover:bg-muted rounded-md border px-2.5 py-1 text-xs font-medium"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
