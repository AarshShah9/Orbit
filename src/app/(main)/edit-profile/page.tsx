"use client";

import { useState } from "react";
import { api } from "~/trpc/react";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { ErrorMessage } from "~/app/_components/ui/error-message";
import { Alert } from "~/app/_components/ui/alert";
import { CoverImageSection } from "./_components/cover-image-section";
import { BasicInfoForm } from "./_components/basic-info-form";
import { type ProfileFormData } from "./_components/types";

export default function EditProfilePage() {
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const { data: user, isLoading, error } = api.user.getCurrentUser.useQuery();
  const utils = api.useUtils();

  const updateProfile = api.user.updateProfile.useMutation({
    onSuccess: () => {
      void utils.user.getCurrentUser.invalidate();
      setSuccessMessage("Profile updated successfully!");
      setIsEditing(false);
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: () => {
      setSuccessMessage(null);
    },
  });

  const handleSubmit = (data: ProfileFormData) => {
    setSuccessMessage(null);
    updateProfile.mutate({
      firstName: data.firstName || null,
      lastName: data.lastName || null,
      birthday: data.birthday ?? null,
      bio: data.bio || null,
    });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setSuccessMessage(null);
  };

  if (isLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return <ErrorMessage message={error.message} />;
  }

  if (!user) {
    return <ErrorMessage message="User not found" />;
  }

  return (
    <div className="dark mx-auto max-w-3xl space-y-6">
      {successMessage && <Alert variant="success" message={successMessage} />}
      {updateProfile.error && (
        <Alert variant="error" message={updateProfile.error.message} />
      )}
      <CoverImageSection
        imageUrl={user.profile?.profileImageBannerUrl}
      />
      <BasicInfoForm
        user={user}
        isEditing={isEditing}
        isPending={updateProfile.isPending}
        onEdit={() => setIsEditing(true)}
        onCancel={handleCancelEdit}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
