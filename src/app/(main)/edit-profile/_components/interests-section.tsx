"use client";

import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader } from "~/app/_components/ui/card";
import { FormField, FormInput } from "~/app/_components/ui/form-field";
import { Button } from "~/app/_components/ui/button";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { Alert } from "~/app/_components/ui/alert";
import { Pill } from "~/app/_components/ui/pill";
import { api } from "~/trpc/react";
import { type UserInterest } from "./types";

export function InterestsSection() {
  const [showAddForm, setShowAddForm] = useState(false);
  const [interestInput, setInterestInput] = useState("");
  const [subcategoryInput, setSubcategoryInput] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedExisting, setSelectedExisting] = useState<{
    interestId: number;
    interestName: string;
    subcategoryName: string;
  } | null>(null);

  const { data: userInterests, isLoading, isFetching } = api.user.getUserInterests.useQuery();
  const utils = api.useUtils();

  const addUserInterest = api.user.addUserInterest.useMutation({
    onSuccess: () => {
      void utils.user.getUserInterests.invalidate();
      setSuccessMessage("Interest added!");
      resetForm();
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: (error) => {
      setErrorMessage(error.message);
      setTimeout(() => setErrorMessage(null), 5000);
    },
  });

  const removeUserInterest = api.user.removeUserInterest.useMutation({
    onSuccess: () => {
      void utils.user.getUserInterests.invalidate();
      setSuccessMessage("Interest removed!");
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: (error) => {
      setErrorMessage(error.message);
      setTimeout(() => setErrorMessage(null), 5000);
    },
  });

  // Search queries for autocomplete
  const { data: interestSuggestions } = api.user.searchInterests.useQuery(
    { query: interestInput },
    { enabled: interestInput.length >= 1 && !selectedExisting }
  );

  const { data: subcategorySuggestions } = api.user.searchSubcategories.useQuery(
    { query: subcategoryInput },
    { enabled: subcategoryInput.length >= 1 && !selectedExisting }
  );

  // Group interests by subcategory for display
  const groupedInterests = useMemo(() => {
    const groups: Record<string, UserInterest[]> = {};
    if (!userInterests) return groups;
    
    for (const ui of userInterests) {
      const subcatName = ui.interest.subcategory.name;
      if (!groups[subcatName]) {
        groups[subcatName] = [];
      }
      groups[subcatName].push(ui);
    }
    return groups;
  }, [userInterests]);

  const handleSelectExisting = (interest: {
    id: number;
    interestString: string;
    subcategory: { name: string };
  }) => {
    setSelectedExisting({
      interestId: interest.id,
      interestName: interest.interestString,
      subcategoryName: interest.subcategory.name,
    });
    setInterestInput(interest.interestString);
    setSubcategoryInput(interest.subcategory.name);
  };

  const handleSelectSubcategory = (name: string) => {
    setSubcategoryInput(name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!interestInput.trim() || !subcategoryInput.trim()) return;

    setSuccessMessage(null);
    setErrorMessage(null);
    addUserInterest.mutate({
      interestName: interestInput.trim(),
      subcategoryName: subcategoryInput.trim(),
    });
  };

  const handleRemove = (interestId: number) => {
    setSuccessMessage(null);
    setErrorMessage(null);
    removeUserInterest.mutate({ interestId });
  };

  const resetForm = () => {
    setInterestInput("");
    setSubcategoryInput("");
    setSelectedExisting(null);
    setShowAddForm(false);
  };

  const showSubcategoryField = interestInput.length > 0 && !selectedExisting;
  const showLoading = isLoading || isFetching;

  return (
    <>
      {successMessage && <Alert variant="success" message={successMessage} />}
      {errorMessage && <Alert variant="error" message={errorMessage} />}
      <Card>
        <CardContent>
          <CardHeader
            title="Interests"
            action={
              !showLoading && !showAddForm && (
                <Button
                  type="button"
                  onClick={() => setShowAddForm(true)}
                  className="rounded-lg border border-white/20 bg-white px-4 py-2 text-black hover:bg-gray-100"
                >
                  Add Interest
                </Button>
              )
            }
            className="mb-6"
          />

          {showLoading ? (
            <LoadingSpinner message="" className="min-h-[120px]" />
          ) : Object.keys(groupedInterests).length > 0 ? (
            <div className="mb-6 space-y-4">
              {Object.entries(groupedInterests).map(([subcatName, interests]) => (
                <div key={subcatName}>
                  <p className="mb-2 text-sm font-medium text-gray-400">
                    {subcatName}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {interests.map((ui) => (
                      <Pill
                        key={ui.interestId}
                        label={ui.interest.interestString}
                        onRemove={() => handleRemove(ui.interestId)}
                        disabled={removeUserInterest.isPending}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !showAddForm && (
              <p className="mb-6 text-gray-500">No interests added yet.</p>
            )
          )}

          {/* Add Interest Form */}
          {showAddForm && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Interest Input */}
              <div className="relative">
                <FormField label="Interest" htmlFor="interest">
                  <FormInput
                    id="interest"
                    value={interestInput}
                    onChange={(e) => {
                      setInterestInput(e.target.value);
                      setSelectedExisting(null);
                    }}
                    placeholder="e.g., Cycling, Photography, Cooking..."
                    autoComplete="off"
                  />
                </FormField>

                {/* Interest Suggestions Dropdown */}
                {interestSuggestions && interestSuggestions.length > 0 && !selectedExisting && (
                  <div className="absolute z-10 mt-1 w-full rounded-lg border border-white/10 bg-gray-900 shadow-lg">
                    {interestSuggestions.map((interest) => (
                      <button
                        key={interest.id}
                        type="button"
                        onClick={() => handleSelectExisting(interest)}
                        className="cursor-pointer flex w-full items-center justify-between px-4 py-2 text-left text-sm text-white hover:bg-white/10"
                      >
                        <span>{interest.interestString}</span>
                        <span className="text-xs text-gray-400">
                          {interest.subcategory.name} · {interest._count.userInterests} users
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Subcategory Input - shown when creating new */}
              {showSubcategoryField && (
                <div className="relative">
                  <FormField label="Category" htmlFor="subcategory">
                    <FormInput
                      id="subcategory"
                      value={subcategoryInput}
                      onChange={(e) => setSubcategoryInput(e.target.value)}
                      placeholder="e.g., Sports, Hobbies, Music..."
                      autoComplete="off"
                    />
                  </FormField>

                  {/* Subcategory Suggestions Dropdown */}
                  {subcategorySuggestions && subcategorySuggestions.length > 0 && (
                    <div className="absolute z-10 mt-1 w-full rounded-lg border border-white/10 bg-gray-900 shadow-lg">
                      {subcategorySuggestions.map((subcat) => (
                        <button
                          key={subcat.id}
                          type="button"
                          onClick={() => handleSelectSubcategory(subcat.name)}
                          className="w-full px-4 py-2 text-left text-sm text-white hover:bg-white/10"
                        >
                          {subcat.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Selected existing interest indicator */}
              {selectedExisting && (
                <p className="text-sm text-gray-400">
                  Adding existing interest: <span className="text-white">{selectedExisting.interestName}</span>{" "}
                  under <span className="text-white">{selectedExisting.subcategoryName}</span>
                </p>
              )}

              <div className="flex gap-3 pt-2">
                <Button
                  type="submit"
                  disabled={addUserInterest.isPending || !interestInput.trim() || (!selectedExisting && !subcategoryInput.trim())}
                  className="rounded-lg bg-white px-5 py-2.5 text-black hover:bg-gray-100"
                >
                  {addUserInterest.isPending ? "Adding..." : "Add"}
                </Button>
                <Button
                  type="button"
                  onClick={resetForm}
                  disabled={addUserInterest.isPending}
                  className="rounded-lg border border-white/20 px-5 py-2.5 text-gray-300 hover:bg-white/5"
                >
                  Cancel
                </Button>
              </div>
            </form>
          )}
        </CardContent>
      </Card>
    </>
  );
}
