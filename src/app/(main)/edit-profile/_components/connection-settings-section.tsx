"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "~/app/_components/ui/card";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { Alert } from "~/app/_components/ui/alert";
import { api } from "~/trpc/react";

export function ConnectionSettingsSection() {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data, isLoading } = api.user.getOpenToConnections.useQuery();
  const utils = api.useUtils();

  const toggleOpenToConnections = api.user.toggleOpenToConnections.useMutation({
    onMutate: async (newValue) => {
      // Cancel any outgoing refetches so they don't overwrite our optimistic update
      await utils.user.getOpenToConnections.cancel();

      // Snapshot the previous value
      const previousData = utils.user.getOpenToConnections.getData();

      // Optimistically update to the new value
      utils.user.getOpenToConnections.setData(undefined, {
        openToConnections: newValue.openToConnections,
      });

      // Return context with the previous value for rollback
      return { previousData };
    },
    onError: (error, _newValue, context) => {
      // Rollback to the previous value on error
      if (context?.previousData) {
        utils.user.getOpenToConnections.setData(undefined, context.previousData);
      }
      setErrorMessage(error.message);
      setTimeout(() => setErrorMessage(null), 5000);
    },
    onSuccess: () => {
      setSuccessMessage("Connection settings updated!");
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onSettled: () => {
      // Refetch to ensure we have the correct server state
      void utils.user.getOpenToConnections.invalidate();
      void utils.user.getProfileOverview.invalidate();
    },
  });

  const isOpenToConnections = data?.openToConnections ?? true;

  const handleToggle = () => {
    toggleOpenToConnections.mutate({ openToConnections: !isOpenToConnections });
  };

  return (
    <>
      {successMessage && <Alert variant="success" message={successMessage} />}
      {errorMessage && <Alert variant="error" message={errorMessage} />}
      <Card>
        <CardContent>
          <CardHeader title="Connection Settings" className="mb-6" />

          {isLoading ? (
            <LoadingSpinner message="" className="min-h-[80px]" />
          ) : (
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-sm font-medium text-white">
                  Open to Connections
                </p>
                <p className="text-sm text-gray-400">
                  {isOpenToConnections
                    ? "Other users can follow you"
                    : "Other users cannot follow you"}
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isOpenToConnections}
                onClick={handleToggle}
                disabled={toggleOpenToConnections.isPending}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-white/20 focus:ring-offset-2 focus:ring-offset-black disabled:cursor-not-allowed disabled:opacity-50 ${
                  isOpenToConnections ? "bg-emerald-500" : "bg-gray-600"
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    isOpenToConnections ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          )}
        </CardContent>
      </Card>
    </>
  );
}

