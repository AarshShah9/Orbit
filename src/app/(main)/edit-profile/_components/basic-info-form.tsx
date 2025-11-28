"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import { Card, CardContent, CardHeader } from "~/app/_components/ui/card";
import { FormField, FormInput, FormTextarea, DisplayField } from "~/app/_components/ui/form-field";
import { Button } from "~/app/_components/ui/button";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { Alert } from "~/app/_components/ui/alert";
import { api } from "~/trpc/react";
import { profileFormSchema, type ProfileFormData } from "./types";

export function BasicInfoForm() {
  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { data: user, isLoading, isFetching } = api.user.getCurrentUser.useQuery();
  const utils = api.useUtils();

  const updateProfile = api.user.updateProfile.useMutation({
    onSuccess: () => {
      void utils.user.getCurrentUser.invalidate();
      setSuccessMessage("Profile updated successfully!");
      setIsEditing(false);
      setTimeout(() => setSuccessMessage(null), 3000);
    },
    onError: (error) => {
      setErrorMessage(error.message);
      setTimeout(() => setErrorMessage(null), 5000);
    },
  });

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
    reset,
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileFormSchema),
    values: {
      firstName: user?.profile?.firstName ?? "",
      lastName: user?.profile?.lastName ?? "",
      birthday: user?.profile?.birthday ? new Date(user.profile.birthday) : null,
      bio: user?.profile?.bio ?? "",
    },
  });

  const handleFormSubmit = (data: ProfileFormData) => {
    setSuccessMessage(null);
    setErrorMessage(null);
    updateProfile.mutate({
      firstName: data.firstName || null,
      lastName: data.lastName || null,
      birthday: data.birthday ?? null,
      bio: data.bio || null,
    });
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
    setSuccessMessage(null);
    setErrorMessage(null);
  };

  const displayName =
    [user?.profile?.firstName, user?.profile?.lastName].filter(Boolean).join(" ") ||
    user?.username ||
    "—";

  const showLoading = isLoading || (isFetching && !isEditing);

  return (
    <>
      {successMessage && <Alert variant="success" message={successMessage} />}
      {errorMessage && <Alert variant="error" message={errorMessage} />}
      <Card>
        <CardContent>
          <CardHeader
            title="Basic Information"
            action={
              !showLoading && !isEditing && (
                <Button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="rounded-lg border border-white/20 bg-white px-4 py-2 text-black hover:bg-gray-100"
                >
                  Edit
                </Button>
              )
            }
            className="mb-6"
          />

          {showLoading ? (
            <LoadingSpinner message="" className="min-h-[200px]" />
          ) : isEditing ? (
            <EditForm
              register={register}
              control={control}
              errors={errors}
              isPending={updateProfile.isPending}
              onSubmit={handleSubmit(handleFormSubmit)}
              onCancel={handleCancel}
            />
          ) : (
            <ViewMode user={user} displayName={displayName} />
          )}
        </CardContent>
      </Card>
    </>
  );
}

interface EditFormProps {
  register: ReturnType<typeof useForm<ProfileFormData>>["register"];
  control: ReturnType<typeof useForm<ProfileFormData>>["control"];
  errors: ReturnType<typeof useForm<ProfileFormData>>["formState"]["errors"];
  isPending: boolean;
  onSubmit: () => void;
  onCancel: () => void;
}

function EditForm({
  register,
  control,
  errors,
  isPending,
  onSubmit,
  onCancel,
}: EditFormProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {/* First Name & Last Name */}
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField label="First Name" error={errors.firstName?.message} htmlFor="firstName">
          <FormInput
            id="firstName"
            placeholder="Enter your first name"
            {...register("firstName")}
          />
        </FormField>

        <FormField label="Last Name" error={errors.lastName?.message} htmlFor="lastName">
          <FormInput
            id="lastName"
            placeholder="Enter your last name"
            {...register("lastName")}
          />
        </FormField>
      </div>

      {/* Birthday */}
      <FormField label="Birthday" error={errors.birthday?.message}>
        <Controller
          name="birthday"
          control={control}
          render={({ field }) => (
            <input
              type="date"
              id="birthday"
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white placeholder-gray-500 transition-colors focus:border-white/30 focus:outline-none [color-scheme:dark]"
              value={field.value ? format(field.value, "yyyy-MM-dd") : ""}
              onChange={(e) => {
                const value = e.target.value;
                field.onChange(value ? new Date(value) : null);
              }}
              onBlur={field.onBlur}
              ref={field.ref}
            />
          )}
        />
      </FormField>

      {/* Bio */}
      <FormField label="Bio" error={errors.bio?.message} htmlFor="bio">
        <FormTextarea
          id="bio"
          rows={3}
          placeholder="Tell us about yourself..."
          {...register("bio")}
        />
      </FormField>

      {/* Actions */}
      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-white px-5 py-2.5 text-black hover:bg-gray-100"
        >
          {isPending ? "Saving..." : "Save"}
        </Button>
        <Button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="rounded-lg border border-white/20 px-5 py-2.5 text-gray-300 hover:bg-white/5"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

interface UserData {
  username?: string | null;
  profile?: {
    firstName?: string | null;
    lastName?: string | null;
    birthday?: Date | null;
    bio?: string | null;
  } | null;
}

interface ViewModeProps {
  user?: UserData | null;
  displayName: string;
}

function ViewMode({ user, displayName }: ViewModeProps) {
  const formattedBirthday = user?.profile?.birthday
    ? format(new Date(user.profile.birthday), "MMMM d, yyyy")
    : null;

  return (
    <div className="space-y-5">
      <DisplayField label="Name" value={displayName} />
      <DisplayField label="Username - To Change this Use the Profile Button" value={user?.username} />
      <DisplayField label="Birthday" value={formattedBirthday} />
      <DisplayField label="Bio" value={user?.profile?.bio} />
    </div>
  );
}
