"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "~/trpc/react";
import { Button } from "~/app/_components/ui/button";
import { Input } from "~/app/_components/ui/input";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { ErrorMessage } from "~/app/_components/ui/error-message";
import { Card, CardContent } from "~/app/_components/ui/card";
import { MagnifyingGlassIcon, ArrowUpOnSquareIcon } from "@heroicons/react/24/outline";
import { useToast } from "~/hooks/use-toast";

export default function PromoteUsersPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const { toast } = useToast();

  const { data: roleData, isLoading: isRoleLoading } = api.mod.getCurrentUserRole.useQuery();

  const searchUsers = api.admin.searchUsers.useQuery(
    { query },
    {
      enabled: roleData?.role === "ADMIN" && query.trim().length > 0,
    }
  );

  const promoteMutation = api.admin.promoteToModerator.useMutation({
    onSuccess: () => {
      toast({
        title: "User promoted",
        description: "The user is now a moderator.",
        variant: "success",
      });
      searchUsers.refetch();
    },
    onError: (err) => {
      toast({
        title: "Promotion failed",
        description: err.message,
        variant: "error",
      });
      console.error("Failed to promote user", err);
    },
  });

  useEffect(() => {
    if (!isRoleLoading && roleData?.role !== "ADMIN") {
      router.push("/profile");
    }
  }, [isRoleLoading, roleData?.role, router]);

  useEffect(() => {
    if (searchUsers.data) {
      console.log("Search results", searchUsers.data);
    }
  }, [searchUsers.data]);

  if (isRoleLoading || roleData?.role !== "ADMIN") {
    return <LoadingSpinner message="Checking permissions..." />;
  }

  if (searchUsers.error) {
    return <ErrorMessage message="Search failed" details={searchUsers.error.message} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex h-12 w-12 items-center justify-center self-center rounded-2xl bg-cyan-500/15 text-cyan-300 sm:self-auto">
          <ArrowUpOnSquareIcon className="h-6 w-6" />
        </div>
        <div className="text-center sm:text-left">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Promote Users to Moderator</h1>
          <p className="text-gray-400">Search by username or email. Results and actions are logged to the console for now.</p>
        </div>
      </div>

      <Card className="bg-[#0c0f16]/80 shadow-xl shadow-black/30">
        <CardContent className="space-y-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:gap-4">
            <div className="relative w-full md:max-w-xl">
              <MagnifyingGlassIcon className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-500" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by username or email"
                className="pl-10"
              />
            </div>
            <Button
              type="button"
              onClick={() => searchUsers.refetch()}
              disabled={searchUsers.isFetching || query.trim().length === 0}
              className="md:w-auto w-full bg-cyan-600 text-white hover:bg-cyan-500 disabled:bg-cyan-600/60"
            >
              {searchUsers.isFetching ? "Searching..." : "Search"}
            </Button>
          </div>

          {searchUsers.isFetching ? (
            <LoadingSpinner message="Searching users..." />
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {searchUsers.data?.map((user) => (
                <div key={user.id} className="flex flex-col gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 text-sm font-semibold uppercase text-white">
                      {user.profile?.firstName?.[0] ?? user.username.charAt(0).toUpperCase()}
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-white font-semibold">
                        {user.profile?.firstName && user.profile?.lastName
                          ? `${user.profile.firstName} ${user.profile.lastName}`
                          : user.username}
                      </p>
                      <p className="text-sm text-gray-400">@{user.username}</p>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm text-gray-300">
                    <p className="break-all">{user.email}</p>
                    <p className="text-xs text-gray-400">Role: {user.role}</p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => promoteMutation.mutate({ userId: user.id })}
                    disabled={promoteMutation.isLoading || user.role === "MODERATOR"}
                    className="w-full bg-emerald-600 text-white hover:bg-emerald-500 disabled:bg-emerald-600/60"
                  >
                    {user.role === "MODERATOR"
                      ? "Already Moderator"
                      : promoteMutation.isLoading
                        ? "Working..."
                        : "Promote to Moderator"}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
