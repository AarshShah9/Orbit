"use client";

import { GlobeAltIcon, MapPinIcon, UserPlusIcon, UserMinusIcon } from "@heroicons/react/24/outline";
import { useParams } from "next/navigation";
import { api } from "~/trpc/react";
import { Card, CardContent, CardHeader } from "~/app/_components/ui/card";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { ErrorMessage } from "~/app/_components/ui/error-message";
import { LINK_TYPE_LABELS } from "../../../edit-profile/_components/types";
import { Chip } from "~/app/_components/ui/chip";
import { SocialPill } from "~/app/_components/ui/social-pill";
import { Button } from "~/app/_components/ui/button";
import type { LinkType } from "@prisma/client";

const SOCIAL_GRADIENTS: Record<LinkType, string> = {
  INSTAGRAM: "from-[#d946ef] via-[#f97316] to-[#fbbf24]",
  X_TWITTER: "from-sky-400 to-blue-600",
  TWITCH: "from-[#a855f7] to-[#6b21a8]",
  FACEBOOK: "from-[#60a5fa] to-[#2563eb]",
  PORTFOLIO_WEBSITE: "from-emerald-400 to-cyan-500",
};

export default function PublicProfilePage() {
  const params = useParams();
  const userId = Number(params.userId);

  const {
    data: profileData,
    isLoading: isProfileLoading,
    error: profileError,
  } = api.user.getPublicProfile.useQuery({ userId });

  const utils = api.useUtils();
  const followMutation = api.friend.follow.useMutation({
    onSuccess: () => {
      void utils.user.getPublicProfile.invalidate();
    },
  });

  const unfollowMutation = api.friend.unfollow.useMutation({
    onSuccess: () => {
      void utils.user.getPublicProfile.invalidate();
    },
  });

  if (isProfileLoading) {
    return <LoadingSpinner message="Loading profile..." />;
  }

  if (profileError) {
    return (
      <ErrorMessage
        message="Failed to load profile"
        details={profileError.message}
      />
    );
  }

  if (!profileData) {
    return <ErrorMessage message="Profile not found" />;
  }

  const displayName =
    [profileData.profile?.firstName, profileData.profile?.lastName]
      .filter(Boolean)
      .join(" ") || profileData.username;

  const handle = `@${profileData.username}`;
  const bio = profileData.profile?.bio ?? "No bio yet.";
  const coverImage = profileData.profile?.profileImageBannerUrl;
  const avatarImage = profileData.profile?.profilePhotoUrl;
  const socialLinks = profileData.links;

  // Group interests by category
  const interestsByCategory: Record<string, string[]> = {};
  const sharedInterestsSet = new Set(profileData.sharedInterests);

  profileData.interests.forEach((item) => {
    const category = item.interest.subcategory.name;
    const interest = item.interest.interestString;

    interestsByCategory[category] ??= [];
    interestsByCategory[category].push(interest);
  });

  const handleFollowToggle = () => {
    if (profileData.isFollowing) {
      unfollowMutation.mutate({ id: userId });
    } else {
      followMutation.mutate({ id: userId });
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#050507] shadow-2xl shadow-black/40">
        <div
          className={`absolute inset-0 bg-cover bg-center ${
            coverImage
              ? ""
              : "bg-gradient-to-br from-purple-900/60 via-pink-800/40 to-cyan-900/60"
          }`}
          style={coverImage ? { backgroundImage: `url(${coverImage})` } : undefined}
          aria-hidden="true"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/55 to-[#040405]" />

        <div className="relative px-5 pb-8 pt-6">
          <div className="flex flex-col items-center gap-4">
            <div className="relative h-24 w-24 overflow-hidden rounded-full border border-white/20 shadow-xl shadow-black/40 ring-4 ring-black/40">
              {avatarImage ? (
                <img
                  alt={displayName}
                  src={avatarImage}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-purple-600 to-cyan-600 text-3xl font-bold text-white">
                  {displayName.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            <div className="w-full rounded-2xl bg-black/55 px-5 py-4 text-center shadow-lg shadow-black/30 ring-1 ring-white/10 backdrop-blur">
              <h1 className="text-3xl font-bold text-white">{displayName}</h1>
              <p className="text-gray-300">{handle}</p>

              <div className="mt-3 flex flex-wrap justify-center gap-3">
                <Chip label={`${profileData.followerCount} followers`} tone="subtle" />
                <Chip label={`${profileData.followingCount} following`} tone="subtle" />
                {profileData.compatibility > 0 && (
                  <Chip
                    label={`${profileData.compatibility}% compatible`}
                    className="border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                  />
                )}
              </div>

              <p className="mt-3 text-sm text-gray-200">
                {bio}
              </p>

              <div className="mt-3 flex flex-wrap justify-center gap-4 text-sm text-gray-200">
                {profileData.profile?.birthday && (
                  <span className="flex items-center gap-2">
                    <MapPinIcon className="h-4 w-4 text-gray-400" aria-hidden="true" />
                    {new Date(profileData.profile.birthday).toLocaleDateString()}
                  </span>
                )}
                <span className="flex items-center gap-2">
                  <GlobeAltIcon className="h-4 w-4 text-gray-400" aria-hidden="true" />
                  Open to connections
                </span>
              </div>

              {!profileData.isOwnProfile && (
                <div className="mt-4">
                  <Button
                    onClick={handleFollowToggle}
                    disabled={followMutation.isPending || unfollowMutation.isPending}
                    variant={profileData.isFollowing ? "outline" : "default"}
                    className="w-full sm:w-auto"
                  >
                    {profileData.isFollowing ? (
                      <>
                        <UserMinusIcon className="mr-2 h-4 w-4" />
                        Unfollow
                      </>
                    ) : (
                      <>
                        <UserPlusIcon className="mr-2 h-4 w-4" />
                        Follow
                      </>
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>

          {socialLinks.length > 0 && (
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {socialLinks.map((userLink) => (
                <SocialPill
                  key={userLink.linkId}
                  label={LINK_TYPE_LABELS[userLink.link.linkType]}
                  url={userLink.link.url}
                  colors={
                    SOCIAL_GRADIENTS[userLink.link.linkType] ?? "from-gray-500 to-slate-600"
                  }
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {profileData.sharedInterests.length > 0 && (
        <Card className="border-cyan-500/20 bg-gradient-to-br from-cyan-950/20 to-purple-950/20 shadow-lg shadow-cyan-500/10">
          <CardContent className="space-y-4">
            <CardHeader title="Shared Interests" className="pb-0" />
            <p className="text-sm text-gray-300">
              You both share {profileData.sharedInterests.length} interest{profileData.sharedInterests.length !== 1 ? 's' : ''} in common
            </p>
            <div className="flex flex-wrap gap-2">
              {profileData.sharedInterests.map((interest) => (
                <Chip
                  key={interest}
                  label={interest}
                  className="border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                />
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="border-white/10 bg-[#0a0a0f] shadow-lg shadow-black/25">
        <CardContent className="space-y-4">
          <CardHeader title="All Interests" className="pb-0" />
          {Object.keys(interestsByCategory).length > 0 ? (
            <div className="space-y-4">
              {Object.entries(interestsByCategory).map(([category, interests]) => (
                <div key={category}>
                  <h3 className="mb-2 text-sm font-medium text-gray-400">{category}</h3>
                  <div className="flex flex-wrap gap-2">
                    {interests.map((interest) => (
                      <Chip
                        key={interest}
                        label={interest}
                        className={
                          sharedInterestsSet.has(interest)
                            ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                            : ""
                        }
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">
              No interests added yet.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
