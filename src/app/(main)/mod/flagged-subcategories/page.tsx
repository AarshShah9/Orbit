"use client";

import { useState, useEffect } from "react";
import { TrashIcon, FolderIcon } from "@heroicons/react/24/outline";
import { api } from "~/trpc/react";
import { Card, CardContent } from "~/app/_components/ui/card";
import { Button } from "~/app/_components/ui/button";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { ErrorMessage } from "~/app/_components/ui/error-message";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableEmpty } from "~/app/_components/ui/table";
import { useRouter } from "next/navigation";

export default function FlaggedSubcategoriesPage() {
  const router = useRouter();
  const [deletingSubcategoryId, setDeletingSubcategoryId] = useState<number | null>(null);

  // Check if current user is a moderator
  const { data: roleData, isLoading: isRoleLoading } = api.mod.getCurrentUserRole.useQuery();
  
  const {
    data: flaggedSubcategories,
    isLoading,
    error,
    refetch,
  } = api.mod.getFlaggedSubcategories.useQuery(undefined, {
    enabled: roleData?.role === "MODERATOR" || roleData?.role === "ADMIN",
  });

  const deleteSubcategoryMutation = api.mod.deleteSubcategory.useMutation({
    onSuccess: () => {
      refetch();
      setDeletingSubcategoryId(null);
    },
    onError: () => {
      setDeletingSubcategoryId(null);
    },
  });

  // Redirect non-moderators
  useEffect(() => {
    if (!isRoleLoading && roleData?.role !== "MODERATOR" && roleData?.role !== "ADMIN") {
      router.push("/profile");
    }
  }, [isRoleLoading, roleData?.role, router]);

  const handleDeleteSubcategory = async (subcategoryId: number) => {
    if (confirm("Are you sure you want to delete this subcategory? All interests under it will also be deleted and removed from users.")) {
      setDeletingSubcategoryId(subcategoryId);
      deleteSubcategoryMutation.mutate({ subcategoryId });
    }
  };

  if (isLoading || isRoleLoading || (roleData?.role !== "MODERATOR" && roleData?.role !== "ADMIN")) {
    return <LoadingSpinner message="Loading flagged subcategories..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        message="Failed to load flagged subcategories"
        details={error.message}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <FolderIcon className="h-8 w-8 text-amber-500" />
        <div>
          <h1 className="text-2xl font-bold text-white">Flagged Categories</h1>
          <p className="text-sm text-gray-400">
            Categories that have been flagged as inappropriate
          </p>
        </div>
      </div>

      <Card className="border-white/10 bg-[#0a0a0f]">
        <CardContent>
          <Table>
            <TableHeader>
              <tr>
                <TableHead>Category Name</TableHead>
                <TableHead className="text-center">Interests Count</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </tr>
            </TableHeader>
            <TableBody>
              {flaggedSubcategories && flaggedSubcategories.length > 0 ? (
                flaggedSubcategories.map((subcategory) => (
                  <TableRow key={subcategory.id}>
                    <TableCell className="py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/20">
                          <FolderIcon className="h-5 w-5 text-red-400" />
                        </div>
                        <span className="font-medium text-white">
                          {subcategory.name}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className="inline-flex items-center rounded-full bg-gray-500/20 px-3 py-1 text-sm font-medium text-gray-300">
                        {subcategory._count.interests} interests
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteSubcategory(subcategory.id)}
                        disabled={deletingSubcategoryId === subcategory.id}
                      >
                        {deletingSubcategoryId === subcategory.id ? (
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
                <TableEmpty colSpan={3}>
                  <div className="flex flex-col items-center justify-center py-4">
                    <FolderIcon className="mb-4 h-12 w-12 text-gray-600" />
                    <h3 className="text-lg font-medium text-white">No Flagged Categories</h3>
                    <p className="mt-1 text-sm text-gray-400">
                      No categories have been flagged as inappropriate yet.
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
