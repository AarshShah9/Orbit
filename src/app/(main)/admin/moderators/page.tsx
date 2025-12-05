"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { api } from "~/trpc/react";
import { Button } from "~/app/_components/ui/button";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { ErrorMessage } from "~/app/_components/ui/error-message";
import { Card, CardContent } from "~/app/_components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableEmpty } from "~/app/_components/ui/table";
import { ShieldExclamationIcon } from "@heroicons/react/24/outline";
import { useToast } from "~/hooks/use-toast";

export default function AdminModeratorsPage() {
  const router = useRouter();
  const { toast } = useToast();

  const { data: roleData, isLoading: isRoleLoading } = api.mod.getCurrentUserRole.useQuery();

  const {
    data: moderators,
    isLoading,
    error,
    refetch,
  } = api.admin.getModerators.useQuery(undefined, {
    enabled: roleData?.role === "ADMIN",
    refetchOnMount: "always",
    refetchOnWindowFocus: true,
    staleTime: 0, 
  });

  const demoteMutation = api.admin.demoteModerator.useMutation({
    onSuccess: () => {
      toast({
        title: "Moderator demoted",
        description: "The user has been reverted to a standard user.",
        variant: "success",
      });
      refetch();
    },
    onError: (err) => {
      toast({
        title: "Demotion failed",
        description: err.message,
        variant: "error",
      });
      console.error("Failed to demote moderator", err);
    },
  });

  useEffect(() => {
    if (!isRoleLoading && roleData?.role !== "ADMIN") {
      router.push("/profile");
    }
  }, [isRoleLoading, roleData?.role, router]);

  useEffect(() => {
    if (moderators) {
      console.log("Loaded moderators", moderators);
    }
  }, [moderators]);

  if (isLoading || isRoleLoading || roleData?.role !== "ADMIN") {
    return <LoadingSpinner message="Loading moderators..." />;
  }

  if (error) {
    return <ErrorMessage message="Failed to load moderators" details={error.message} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex h-12 w-12 items-center justify-center self-center rounded-2xl bg-cyan-500/15 text-cyan-300 sm:self-auto">
          <ShieldExclamationIcon className="h-6 w-6" />
        </div>
        <div className="text-center sm:text-left">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Manage Moderators</h1>
          <p className="text-gray-400">Promote and demote trusted users. API responses are logged to the console for now.</p>
        </div>
      </div>

      <Card className="bg-[#0c0f16]/80 shadow-xl shadow-black/30">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <tr>
                <TableHead>Moderator</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {moderators && moderators.length > 0 ? (
                moderators.map((mod) => (
                  <TableRow key={mod.id}>
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-sm font-semibold uppercase text-white">
                          {mod.profile?.firstName?.[0] ?? mod.username.charAt(0).toUpperCase()}
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-white font-semibold">
                            {mod.profile?.firstName && mod.profile?.lastName
                              ? `${mod.profile.firstName} ${mod.profile.lastName}`
                              : mod.username}
                          </p>
                          <p className="text-sm text-gray-400">@{mod.username}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-gray-200">{mod.email}</TableCell>
                    <TableCell className="text-gray-300">
                      {new Date(mod.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => demoteMutation.mutate({ userId: mod.id })}
                        disabled={demoteMutation.isLoading}
                        className="min-w-[140px] bg-red-600 text-white hover:bg-red-500 disabled:bg-red-600/60"
                      >
                        {demoteMutation.isLoading ? "Working..." : "Demote to User"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableEmpty colSpan={4}>
                  <div className="py-6 text-center">
                    <p className="text-white font-semibold">No moderators yet</p>
                    <p className="text-sm text-gray-400">Use the Promote Users page to add moderators.</p>
                  </div>
                </TableEmpty>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
