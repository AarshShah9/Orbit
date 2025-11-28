"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { LinkType } from "@prisma/client";
import { Card, CardContent, CardHeader } from "~/app/_components/ui/card";
import { FormField, FormInput } from "~/app/_components/ui/form-field";
import { Button } from "~/app/_components/ui/button";
import { type UserLink, LINK_TYPE_LABELS } from "./types";

const addLinkSchema = z.object({
  linkType: z.nativeEnum(LinkType),
  url: z.string().url("Please enter a valid URL"),
});

type AddLinkFormData = z.infer<typeof addLinkSchema>;

interface SocialLinksSectionProps {
  userLinks: UserLink[];
  onAdd: (data: AddLinkFormData) => void;
  onRemove: (linkId: number) => void;
  isAdding: boolean;
  isRemoving: boolean;
}

export function SocialLinksSection({
  userLinks,
  onAdd,
  onRemove,
  isAdding,
  isRemoving,
}: SocialLinksSectionProps) {
  const [showAddForm, setShowAddForm] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AddLinkFormData>({
    resolver: zodResolver(addLinkSchema),
    defaultValues: {
      linkType: LinkType.X_TWITTER,
      url: "",
    },
  });

  const handleAddSubmit = (data: AddLinkFormData) => {
    onAdd(data);
    reset();
    setShowAddForm(false);
  };

  const handleCancel = () => {
    reset();
    setShowAddForm(false);
  };

  return (
    <Card>
      <CardContent>
        <CardHeader
          title="Social Links"
          action={
            !showAddForm && (
              <Button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="rounded-lg border border-white/20 bg-white px-4 py-2 text-black hover:bg-gray-100"
              >
                Add Link
              </Button>
            )
          }
          className="mb-6"
        />

        {/* Existing Links */}
        {userLinks.length > 0 ? (
          <div className="mb-6 space-y-3">
            {userLinks.map((userLink) => (
              <div
                key={userLink.linkId}
                className="flex items-center justify-between rounded-lg border border-white/10 bg-white/5 px-4 py-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-gray-400">
                    {LINK_TYPE_LABELS[userLink.link.linkType]}
                  </p>
                  <a
                    href={userLink.link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="truncate text-white hover:underline"
                  >
                    {userLink.link.url}
                  </a>
                </div>
                <Button
                  type="button"
                  onClick={() => onRemove(userLink.linkId)}
                  disabled={isRemoving}
                  className="ml-4 rounded-lg border border-red-500/50 px-3 py-1.5 text-sm text-red-400 hover:bg-red-500/10"
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        ) : (
          !showAddForm && (
            <p className="mb-6 text-gray-500">No social links added yet.</p>
          )
        )}

        {/* Add Link Form */}
        {showAddForm && (
          <form onSubmit={handleSubmit(handleAddSubmit)} className="space-y-4">
            <FormField label="Platform" htmlFor="linkType">
              <select
                id="linkType"
                {...register("linkType")}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-white transition-colors focus:border-white/30 focus:outline-none"
              >
                {Object.entries(LINK_TYPE_LABELS).map(([value, label]) => (
                  <option key={value} value={value} className="bg-gray-900">
                    {label}
                  </option>
                ))}
              </select>
            </FormField>

            <FormField label="URL" error={errors.url?.message} htmlFor="url">
              <FormInput
                id="url"
                type="url"
                placeholder="https://..."
                {...register("url")}
              />
            </FormField>

            <div className="flex gap-3 pt-2">
              <Button
                type="submit"
                disabled={isAdding}
                className="rounded-lg bg-white px-5 py-2.5 text-black hover:bg-gray-100"
              >
                {isAdding ? "Adding..." : "Add"}
              </Button>
              <Button
                type="button"
                onClick={handleCancel}
                disabled={isAdding}
                className="rounded-lg border border-white/20 px-5 py-2.5 text-gray-300 hover:bg-white/5"
              >
                Cancel
              </Button>
            </div>
          </form>
        )}
      </CardContent>
    </Card>
  );
}

