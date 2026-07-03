"use client";

import { useState } from "react";
import {
  User,
  Shield,
  Database,
  Users,
  Bell,
  Palette,
  Save,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DataTable } from "@/components/ui/data-table";
import { useAppStore } from "@/lib/store/app-store";
import { USER_ROLES } from "@/lib/constants";
import { formatDateTime } from "@/lib/utils";

const settingsTabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "security", label: "Security", icon: Shield },
  { id: "users", label: "Users & Roles", icon: Users },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "backup", label: "Backup & Restore", icon: Database },
  { id: "appearance", label: "Appearance", icon: Palette },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const { state, resetStore } = useAppStore();
  const auditLogs = state.auditLogs;

  const auditColumns = [
    {
      key: "user",
      header: "User",
      cell: (log: (typeof auditLogs)[0]) => (
        <span className="font-medium">{log.user}</span>
      ),
    },
    {
      key: "action",
      header: "Action",
      cell: (log: (typeof auditLogs)[0]) => (
        <Badge variant="secondary">{log.action}</Badge>
      ),
    },
    {
      key: "entity",
      header: "Entity",
      cell: (log: (typeof auditLogs)[0]) => <span>{log.entity}</span>,
    },
    {
      key: "details",
      header: "Details",
      cell: (log: (typeof auditLogs)[0]) => (
        <span className="text-sm text-zinc-500">{log.details}</span>
      ),
    },
    {
      key: "time",
      header: "Time",
      cell: (log: (typeof auditLogs)[0]) => (
        <span className="text-sm text-zinc-500">
          {formatDateTime(log.createdAt)}
        </span>
      ),
    },
  ];

  return (
    <PageShell>
      <PageHeader
        title="Settings"
        description="Manage your account, security, users, and system preferences."
      />

      <div className="flex flex-col gap-6 lg:flex-row">
        <div className="-mx-1 flex gap-2 overflow-x-auto pb-1 lg:mx-0 lg:w-56 lg:flex-col lg:overflow-visible lg:pb-0">
          {settingsTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? "default" : "ghost"}
                className="shrink-0 justify-start lg:w-full"
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon className="h-4 w-4" />
                {tab.label}
              </Button>
            );
          })}
        </div>

        <div className="flex-1 space-y-6">
          {activeTab === "profile" && (
            <Card glass>
              <CardHeader>
                <CardTitle>Profile Settings</CardTitle>
                <CardDescription>Update your personal information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Name</label>
                    <Input defaultValue="Admin User" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Email</label>
                    <Input defaultValue="admin@tawakkaltech.com" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Phone</label>
                    <Input defaultValue="+92 300 0000000" />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-sm font-medium">Role</label>
                    <Input defaultValue="Owner" disabled />
                  </div>
                </div>
                <Button>
                  <Save className="h-4 w-4" />
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          )}

          {activeTab === "security" && (
            <Card glass>
              <CardHeader>
                <CardTitle>Security</CardTitle>
                <CardDescription>
                  Password, two-factor authentication, and audit logs
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                  <div>
                    <p className="font-medium">Two-Factor Authentication</p>
                    <p className="text-sm text-zinc-500">
                      Add an extra layer of security to your account
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    Enable 2FA
                  </Button>
                </div>
                <div>
                  <h3 className="mb-3 font-medium">Activity History</h3>
                  <DataTable data={auditLogs} columns={auditColumns} />
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "users" && (
            <Card glass>
              <CardHeader>
                <CardTitle>Users & Roles</CardTitle>
                <CardDescription>Manage team members and permissions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {USER_ROLES.map((role) => (
                    <div
                      key={role.value}
                      className="flex items-center justify-between rounded-xl border border-zinc-200 p-4 dark:border-zinc-800"
                    >
                      <div>
                        <p className="font-medium">{role.label}</p>
                        <p className="text-sm text-zinc-500">
                          Role-based access control
                        </p>
                      </div>
                      <Badge variant="secondary">Configured</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "backup" && (
            <Card glass>
              <CardHeader>
                <CardTitle>Backup & Restore</CardTitle>
                <CardDescription>
                  Automatic backups and data restoration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
                  <div>
                    <p className="font-medium">Automatic Backup</p>
                    <p className="text-sm text-zinc-500">Daily at 2:00 AM</p>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>
                <div className="flex gap-2">
                  <Button>Create Backup Now</Button>
                  <Button variant="outline" onClick={resetStore}>Reset All Data (Start Fresh)</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {["notifications", "appearance"].includes(activeTab) && (
            <Card glass className="p-12 text-center">
              <p className="text-zinc-500">
                {settingsTabs.find((t) => t.id === activeTab)?.label} settings
              </p>
            </Card>
          )}
        </div>
      </div>
    </PageShell>
  );
}
