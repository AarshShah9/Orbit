"use client";

import { useState, useEffect } from "react";
import { TrashIcon, TagIcon } from "@heroicons/react/24/outline";
import { api } from "~/trpc/react";
import { Card, CardContent } from "~/app/_components/ui/card";
import { Button } from "~/app/_components/ui/button";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { ErrorMessage } from "~/app/_components/ui/error-message";
import { Chip } from "~/app/_components/ui/chip";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from "~/app/_components/ui/table";
import { useRouter } from "next/navigation";

export default function FlaggedInterestsPage() {
  const router = useRouter();
  const [deletingInterestId, setDeletingInterestId] = useState<number | null>(null);

  // Check if current user is a moderator
  const { data: roleData, isLoading: isRoleLoading } = api.mod.getCurrentUserRole.useQuery();
  
  const {
    data: flaggedInterests,
    isLoading,
    error,
    refetch,
  } = api.mod.getFlaggedInterests.useQuery(undefined, {
    enabled: roleData?.role === "MODERATOR" || roleData?.role === "ADMIN",
  });

  const deleteInterestMutation = api.mod.deleteInterest.useMutation({
    onSuccess: () => {
      refetch();
      setDeletingInterestId(null);
    },
    onError: () => {
      setDeletingInterestId(null);
    },
  });

  // Redirect non-moderators
  useEffect(() => {
    if (!isRoleLoading && roleData?.role !== "MODERATOR" && roleData?.role !== "ADMIN") {
      router.push("/profile");
    }
  }, [isRoleLoading, roleData?.role, router]);

  const handleDeleteInterest = async (interestId: number) => {
    if (confirm("Are you sure you want to delete this interest? It will be removed from all users who have it.")) {
      setDeletingInterestId(interestId);
      deleteInterestMutation.mutate({ interestId });
    }
  };

  if (isLoading || isRoleLoading || (roleData?.role !== "MODERATOR" && roleData?.role !== "ADMIN")) {
    return <LoadingSpinner message="Loading flagged interests..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        message="Failed to load flagged interests"
        details={error.message}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <TagIcon className="h-8 w-8 text-amber-500" />
        <div>
          <h1 className="text-2xl font-bold text-white">Flagged Interests</h1>
          <p className="text-sm text-gray-400">
            Interests that have been flagged as inappropriate
          </p>
        </div>
      </div>

      <Card className="border-white/10 bg-[#0a0a0f]">
        <CardContent>
          <Table>
            <TableHeader>
              <tr>
                <TableHead>Interest</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-center">Users with Interest</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {flaggedInterests && flaggedInterests.length > 0 ? (
                flaggedInterests.map((interest) => (
                  <TableRow key={interest.id}>
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/20">
                          <TagIcon className="h-5 w-5 text-red-400" />
                        </div>
                        <span className="font-medium text-white">
                          {interest.interestString}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Chip label={interest.subcategory.name} tone="subtle" />
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="inline-flex items-center rounded-full bg-gray-500/20 px-3 py-1 text-sm font-medium text-gray-300">
                        {interest._count.userInterests}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteInterest(interest.id)}
                        disabled={deletingInterestId === interest.id}
                      >
                        {deletingInterestId === interest.id ? (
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
                            Deleting...
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <TrashIcon className="h-4 w-4" />
                            Delete
                          </span>
                        )}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableEmpty colSpan={4}>
                  <div className="flex flex-col items-center justify-center py-4">
                    <TagIcon className="mb-4 h-12 w-12 text-gray-600" />
                    <h3 className="text-lg font-medium text-white">No Flagged Interests</h3>
                    <p className="mt-1 text-sm text-gray-400">
                      No interests have been flagged as inappropriate yet.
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
