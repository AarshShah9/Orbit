"use client";

import { GlobeAltIcon, MapPinIcon, UserPlusIcon, UserMinusIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { useParams } from "next/navigation";
import { api } from "~/trpc/react";
import { Card, CardContent, CardHeader } from "~/app/_components/ui/card";
import { RadialChart } from "~/app/_components/friends/radial-chart";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { ErrorMessage } from "~/app/_components/ui/error-message";
import { LINK_TYPE_LABELS } from "../../../edit-profile/_components/types";
import { Chip } from "~/app/_components/ui/chip";
import { SocialPill } from "~/app/_components/ui/social-pill";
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

  console.log("[PublicProfile] Rendering with userId:", userId);

  // Try authenticated endpoint first
  const {
    data: authProfileData,
    isLoading: isAuthLoading,
    error: authError,
  } = api.user.getPublicProfile.useQuery({ userId }, {
    retry: false,
  });

  // Fall back to unauthenticated endpoint if auth fails
  const {
    data: unauthProfileData,
    isLoading: isUnauthLoading,
    error: unauthError,
  } = api.user.getPublicProfileUnauthenticated.useQuery({ userId }, {
    enabled: !!authError, // Only run if authenticated query failed
  });

  // Determine which data to use
  const isAuthenticated = !authError && !!authProfileData;
  const profileData = isAuthenticated ? authProfileData : unauthProfileData;
  const isLoading = isAuthLoading || (!!authError && isUnauthLoading);
  const error = !isAuthenticated ? unauthError : null;

  console.log("[PublicProfile] Query state:", {
    isAuthenticated,
    isLoading,
    hasData: !!profileData,
    hasError: !!error,
  });

  const utils = api.useUtils();
  const followMutation = api.friend.follow.useMutation({
    onSuccess: () => {
      console.log("[PublicProfile] Follow successful, invalidating cache");
      void utils.user.getPublicProfile.invalidate();
    },
    onError: (error) => {
      console.error("[PublicProfile] Follow failed:", error);
    },
  });

  const unfollowMutation = api.friend.unfollow.useMutation({
    onSuccess: () => {
      console.log("[PublicProfile] Unfollow successful, invalidating cache");
      void utils.user.getPublicProfile.invalidate();
    },
    onError: (error) => {
      console.error("[PublicProfile] Unfollow failed:", error);
    },
  });

  if (isLoading) {
    console.log("[PublicProfile] Loading profile...");
    return <LoadingSpinner message="Loading profile..." />;
  }

  if (error) {
    console.error("[PublicProfile] Error loading profile:", error);
    return (
      <ErrorMessage
        message="Failed to load profile"
        details={error.message}
      />
    );
  }

  if (!profileData) {
    console.warn("[PublicProfile] No profile data found");
    return <ErrorMessage message="Profile not found" />;
  }

  console.log("[PublicProfile] Profile data loaded:", {
    username: profileData.username,
    isAuthenticated,
    totalInterestsCount: profileData.interests.length,
  });

  const displayName =
    [profileData.profile?.firstName, profileData.profile?.lastName]
      .filter(Boolean)
      .join(" ") || profileData.username;

  const handle = `@${profileData.username}`;
  const bio = profileData.profile?.bio ?? "No bio yet.";
  const coverImage = profileData.profile?.profileImageBannerUrl;
  const avatarImage = profileData.profile?.profilePhotoUrl;
  const socialLinks = profileData.links;

  // Get all interests
  const allInterests = profileData.interests.map((item) => item.interest.interestString);

  const handleFollowToggle = () => {
    if (!isAuthenticated) return;

    console.log("[PublicProfile] Follow toggle clicked:", {
      currentlyFollowing: authProfileData.isFollowing,
      action: authProfileData.isFollowing ? "unfollow" : "follow",
    });

    if (authProfileData.isFollowing) {
      unfollowMutation.mutate({ id: userId });
    } else {
      followMutation.mutate({ id: userId });
    }
  };

  return (
    <div className="space-y-8">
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
        <div className="relative px-5 pb-8 pt-6 sm:px-8 sm:pt-8 lg:px-12">
          <div className="mt-4 flex flex-col gap-6 sm:flex-row sm:items-end sm:gap-8">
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

            <div className="max-w-3xl rounded-2xl bg-black/55 px-5 py-4 shadow-lg shadow-black/30 ring-1 ring-white/10 backdrop-blur">
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <h1 className="text-3xl font-bold text-white">{displayName}</h1>
                  <p className="text-gray-300">{handle}</p>
                </div>
                <Chip label={`${profileData.followerCount} followers`} tone="subtle" />
                <Chip label={`${profileData.followingCount} following`} tone="subtle" />
              </div>
              <p className="mt-2 max-w-2xl text-sm text-gray-200">
                {bio}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-200">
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

              {isAuthenticated && !authProfileData.isOwnProfile && (
                <div className="mt-4">
                  <button
                    onClick={handleFollowToggle}
                    disabled={followMutation.isPending || unfollowMutation.isPending}
                    className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-medium transition-all cursor-pointer ${
                      authProfileData.isFollowing
                        ? "border border-white/20 bg-white/10 text-white hover:bg-white/20"
                        : "bg-cyan-600 text-white hover:bg-cyan-700"
                    }`}
                  >
                    {authProfileData.isFollowing ? (
                      <>
                        <UserMinusIcon className="h-4 w-4" />
                        Following
                      </>
                    ) : (
                      <>
                        <UserPlusIcon className="h-4 w-4" />
                        Follow
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {socialLinks.length > 0 ? (
              socialLinks.map((userLink) => (
                <SocialPill
                  key={userLink.linkId}
                  label={LINK_TYPE_LABELS[userLink.link.linkType]}
                  url={userLink.link.url}
                  colors={
                    SOCIAL_GRADIENTS[userLink.link.linkType] ?? "from-gray-500 to-slate-600"
                  }
                />
              ))
            ) : (
              <p className="text-sm text-gray-300">
                No social links added yet.
              </p>
            )}
          </div>
        </div>
      </section>

      {isAuthenticated && authProfileData.sharedInterests && authProfileData.sharedInterests.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          <Card className="border-white/10 bg-[#0a0a0f] shadow-lg shadow-black/25">
            <CardContent className="space-y-5">
              <CardHeader title="Compatibility" className="pb-0" />
              <div className="rounded-2xl border border-white/5 bg-gradient-to-b from-[#0f172a] via-[#0b1220] to-[#0f172a] p-4">
                <RadialChart
                  friends={[
                    {
                      name: displayName,
                      compatibility: authProfileData.compatibility ?? 0,
                    },
                  ]}
                  height={320}
                />
              </div>
              <p className="text-center text-sm text-gray-300">
                You both share {authProfileData.sharedInterests.length} interest
                {authProfileData.sharedInterests.length !== 1 ? "s" : ""} in common
              </p>
            </CardContent>
          </Card>

          <div className="flex flex-col gap-5 h-full">
            <Card className="flex-1 border-white/10 bg-[#0a0a0f] shadow-lg shadow-black/25">
              <CardContent className="space-y-4">
                <CardHeader title="Shared Interests" className="pb-0" />
                <div className="flex flex-wrap gap-2">
                  {authProfileData.sharedInterests.map((interest) => (
                    <Chip
                      key={interest}
                      label={interest}
                      className="border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="flex-1 border-white/10 bg-[#0a0a0f] shadow-lg shadow-black/25">
              <CardContent className="space-y-4">
                <CardHeader title="Interests" className="pb-0" />
                <div className="flex flex-wrap gap-2">
                  {allInterests.length > 0 ? (
                    allInterests.map((interest) => (
                      <Chip key={interest} label={interest} />
                    ))
                  ) : (
                    <p className="text-sm text-gray-400">No interests added yet.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ) : (
        <>
          <Card className="border-white/10 bg-[#0a0a0f] shadow-lg shadow-black/25">
            <CardContent className="space-y-4">
              <CardHeader title="Interests" className="pb-0" />
              <div className="flex flex-wrap gap-2">
                {allInterests.length > 0 ? (
                  allInterests.map((interest) => (
                    <Chip key={interest} label={interest} />
                  ))
                ) : (
                  <p className="text-sm text-gray-400">No interests added yet.</p>
                )}
              </div>
            </CardContent>
          </Card>

          {!isAuthenticated && (
            <div className="rounded-lg border border-cyan-500/20 bg-cyan-950/10 p-6 text-center">
              <p className="text-gray-200">
                Want to see how compatible you are with {displayName}?
              </p>
              <Link
                href="/sign-in"
                className="mt-3 inline-block rounded-lg bg-cyan-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-cyan-700"
              >
                Log in to see shared interests
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
