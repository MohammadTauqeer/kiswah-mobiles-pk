"use client";

import { UserRole } from "@prisma/client";
import { History, RefreshCw, Shield } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AuditLogDTO } from "@/services/audit.service";

export interface AdminUserAccountDTO {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  isActive: boolean;
  createdAt: string;
}

interface GovernanceManagerProps {
  currentActorId: string;
  initialUsers: AdminUserAccountDTO[];
  initialLogs: AuditLogDTO[];
}

export function GovernanceManager({
  currentActorId,
  initialUsers,
  initialLogs,
}: GovernanceManagerProps): React.ReactElement {
  const [users, setUsers] = React.useState<AdminUserAccountDTO[]>(initialUsers);
  const [logs, setLogs] = React.useState<AuditLogDTO[]>(initialLogs);
  const [busyUserId, setBusyUserId] = React.useState<string | null>(null);
  const [refreshingLogs, setRefreshingLogs] = React.useState(false);

  async function refreshAuditLogs(): Promise<void> {
    setRefreshingLogs(true);
    try {
      const res = await fetch("/api/admin/audit-logs?limit=100");
      if (res.ok) {
        const json = (await res.json()) as { logs: AuditLogDTO[] };
        setLogs(json.logs);
      }
    } finally {
      setRefreshingLogs(false);
    }
  }

  async function updateUserAccess(
    target: AdminUserAccountDTO,
    nextRole: UserRole,
    nextActive: boolean,
  ): Promise<void> {
    setBusyUserId(target.id);
    try {
      const res = await fetch(`/api/admin/users/${target.id}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: nextRole, isActive: nextActive }),
      });
      const json = (await res.json()) as {
        message?: string;
        user?: AdminUserAccountDTO;
      };
      if (!res.ok || !json.user) {
        toast.error(json.message ?? "Unable to update staff access.");
        return;
      }
      setUsers((prev) =>
        prev.map((u) => (u.id === target.id ? json.user! : u)),
      );
      toast.success(`Updated ${json.user.email} to ${json.user.role}.`);
      await refreshAuditLogs();
    } catch {
      toast.error("Network error updating staff role.");
    } finally {
      setBusyUserId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
          Super Admin Governance
        </p>
        <h1 className="text-2xl font-bold text-[#FAFAFA]">
          Staff RBAC & Immutable Audit Logs
        </h1>
        <p className="text-sm text-[#A1A1AA]">
          Assign staff roles (`SUPER_ADMIN`, `CATALOG_MANAGER`,
          `ORDER_MANAGER`) and inspect all sensitive CMS mutations.
        </p>
      </div>

      <Tabs defaultValue="staff">
        <TabsList>
          <TabsTrigger value="staff" className="gap-1.5">
            <Shield className="size-3.5" aria-hidden="true" />
            Staff & User Roles ({users.length})
          </TabsTrigger>
          <TabsTrigger value="audit" className="gap-1.5">
            <History className="size-3.5" aria-hidden="true" />
            Audit Logs ({logs.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="staff">
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Account Status</TableHead>
                    <TableHead className="text-right">Access Control</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((account) => {
                    const isSelf = account.id === currentActorId;
                    return (
                      <TableRow key={account.id}>
                        <TableCell>
                          <div className="text-sm font-medium text-[#FAFAFA]">
                            {account.name} {isSelf && "(You)"}
                          </div>
                          <div className="text-xs text-[#A1A1AA]">
                            {account.email}
                          </div>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-[#A1A1AA]">
                          {account.phone ?? "—"}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={account.role}
                            disabled={busyUserId === account.id || isSelf}
                            onValueChange={(nextRole) =>
                              void updateUserAccess(
                                account,
                                nextRole as UserRole,
                                account.isActive,
                              )
                            }
                          >
                            <SelectTrigger className="h-8 w-44 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="SUPER_ADMIN">
                                SUPER_ADMIN
                              </SelectItem>
                              <SelectItem value="CATALOG_MANAGER">
                                CATALOG_MANAGER
                              </SelectItem>
                              <SelectItem value="ORDER_MANAGER">
                                ORDER_MANAGER
                              </SelectItem>
                              <SelectItem value="CUSTOMER">CUSTOMER</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              account.isActive ? "emerald" : "destructive"
                            }
                          >
                            {account.isActive ? "Active" : "Suspended"}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            type="button"
                            variant={account.isActive ? "outline" : "emerald"}
                            size="sm"
                            disabled={busyUserId === account.id || isSelf}
                            onClick={() =>
                              void updateUserAccess(
                                account,
                                account.role,
                                !account.isActive,
                              )
                            }
                          >
                            {account.isActive ? "Suspend" : "Activate"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-3">
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={refreshAuditLogs}
              disabled={refreshingLogs}
            >
              <RefreshCw
                className={`size-3.5 ${refreshingLogs ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              Refresh Logs
            </Button>
          </div>

          <Card>
            <CardContent className="p-0">
              {logs.length === 0 ? (
                <p className="p-10 text-center text-sm text-[#A1A1AA]">
                  No audit log entries recorded yet.
                </p>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Timestamp</TableHead>
                      <TableHead>Actor</TableHead>
                      <TableHead>Action</TableHead>
                      <TableHead>Entity</TableHead>
                      <TableHead>Summary</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {logs.map((entry) => (
                      <TableRow key={entry.id}>
                        <TableCell className="whitespace-nowrap font-mono text-[11px] text-[#A1A1AA]">
                          {new Date(entry.createdAt).toLocaleString("en-PK", {
                            dateStyle: "short",
                            timeStyle: "medium",
                          })}
                        </TableCell>
                        <TableCell className="text-xs text-[#D4D4D8]">
                          {entry.actorEmail}
                        </TableCell>
                        <TableCell>
                          <Badge variant="default" className="font-mono text-[10px]">
                            {entry.action}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-mono text-xs text-[#A1A1AA]">
                          {entry.entityType}
                        </TableCell>
                        <TableCell className="max-w-md text-xs text-[#FAFAFA]">
                          {entry.summary}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
