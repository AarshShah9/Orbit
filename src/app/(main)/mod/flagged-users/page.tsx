"use client";

import { useState, useEffect } from "react";
import { TrashIcon, ExclamationTriangleIcon } from "@heroicons/react/24/outline";
import { api } from "~/trpc/react";
import { Card, CardContent } from "~/app/_components/ui/card";
import { Button } from "~/app/_components/ui/button";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { ErrorMessage } from "~/app/_components/ui/error-message";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from "~/app/_components/ui/table";
import { useRouter } from "next/navigation";

export default function FlaggedUsersPage() {
  const router = useRouter();
  const [deletingUserId, setDeletingUserId] = useState<number | null>(null);

  // Check if current user is a moderator
  const { data: roleData, isLoading: isRoleLoading } = api.mod.getCurrentUserRole.useQuery();
  
  const {
    data: flaggedUsers,
    isLoading,
    error,
    refetch,
  } = api.mod.getFlaggedUsers.useQuery(undefined, {
    enabled: roleData?.role === "MODERATOR" || roleData?.role === "ADMIN",
  });

  const deleteUserMutation = api.mod.deleteUser.useMutation({
    onSuccess: () => {
      refetch();
      setDeletingUserId(null);
    },
    onError: () => {
      setDeletingUserId(null);
    },
  });

  // Redirect non-moderators
  useEffect(() => {
    if (!isRoleLoading && roleData?.role !== "MODERATOR" && roleData?.role !== "ADMIN") {
      router.push("/profile");
    }
  }, [isRoleLoading, roleData?.role, router]);

  const handleDeleteUser = async (userId: number) => {
    if (confirm("Are you sure you want to ban this user? This action cannot be undone.")) {
      setDeletingUserId(userId);
      deleteUserMutation.mutate({ userId });
    }
  };

  if (isLoading || isRoleLoading || (roleData?.role !== "MODERATOR" && roleData?.role !== "ADMIN")) {
    return <LoadingSpinner message="Loading flagged users..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        message="Failed to load flagged users"
        details={error.message}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <ExclamationTriangleIcon className="h-8 w-8 text-amber-500" />
        <div>
          <h1 className="text-2xl font-bold text-white">Flagged Users</h1>
          <p className="text-sm text-gray-400">
            Users who have been flagged for inappropriate content
          </p>
        </div>
      </div>

      <Card className="border-white/10 bg-[#0a0a0f]">
        <CardContent>
          <Table>
            <TableHeader>
              <tr>
                <TableHead>User</TableHead>
                <TableHead>Email</TableHead>
                <TableHead className="text-center">Offences</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {flaggedUsers && flaggedUsers.length > 0 ? (
                flaggedUsers.map((flaggedUser) => (
                  <TableRow key={flaggedUser.id}>
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        {flaggedUser.user.profile?.profilePhotoUrl ? (
                          <img
                            src={flaggedUser.user.profile.profilePhotoUrl}
                            alt={flaggedUser.user.username}
                            className="h-10 w-10 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-700 text-sm font-medium text-white">
                            {flaggedUser.user.username.charAt(0).toUpperCase()}
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-white">
                            {flaggedUser.user.profile?.firstName && flaggedUser.user.profile?.lastName
                              ? `${flaggedUser.user.profile.firstName} ${flaggedUser.user.profile.lastName}`
                              : flaggedUser.user.username}
                          </p>
                          <p className="text-sm text-gray-400">
                            @{flaggedUser.user.username}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>{flaggedUser.user.email}</TableCell>
                    <TableCell className="text-center">
                      <span className="inline-flex items-center rounded-full bg-red-500/20 px-3 py-1 text-sm font-medium text-red-400">
                        {flaggedUser.numOffences}
                      </span>
                    </TableCell>
                    <TableCell>
                      {new Date(flaggedUser.user.createdAt).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteUser(flaggedUser.user.id)}
                        disabled={deletingUserId === flaggedUser.user.id}
                      >
                        {deletingUserId === flaggedUser.user.id ? (
                          <span className="flex items-center gap-2">
                            <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24">
                              <circle
                                className="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                strokeWidth="4"
                                fill="none"
                              />
                              <path
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              />
                            </svg>
                            Banning...
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <TrashIcon className="h-4 w-4" />
                            Ban User
                          </span>
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableEmpty colSpan={5}>
                  <div className="flex flex-col items-center justify-center py-4">
                    <ExclamationTriangleIcon className="mb-4 h-12 w-12 text-gray-600" />
                    <h3 className="text-lg font-medium text-white">No Flagged Users</h3>
                    <p className="mt-1 text-sm text-gray-400">
                      No users have been flagged for inappropriate content yet.
                    </p>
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
