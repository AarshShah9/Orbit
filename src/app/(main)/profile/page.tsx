"use client";

import { BellIcon, GlobeAltIcon, MapPinIcon } from "@heroicons/react/24/outline";
import { LinkType } from "@prisma/client";
import { useUser } from "@clerk/nextjs";
import { api } from "~/trpc/react";
import { Card, CardContent, CardHeader } from "~/app/_components/ui/card";
import { RadialChart } from "~/app/_components/friends/radial-chart";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { ErrorMessage } from "~/app/_components/ui/error-message";
import { LINK_TYPE_LABELS } from "../edit-profile/_components/types";
import { Chip } from "~/app/_components/ui/chip";
import { SocialPill } from "~/app/_components/ui/social-pill";
import { useRouter } from "next/navigation";

const SOCIAL_GRADIENTS: Record<LinkType, string> = {
  INSTAGRAM: "from-[#d946ef] via-[#f97316] to-[#fbbf24]",
  X_TWITTER: "from-sky-400 to-blue-600",
  TWITCH: "from-[#a855f7] to-[#6b21a8]",
  FACEBOOK: "from-[#60a5fa] to-[#2563eb]",
  PORTFOLIO_WEBSITE: "from-emerald-400 to-cyan-500",
};

export default function ProfilePage() {
  const { user } = useUser();
  const router = useRouter();

  const {
    data: profileData,
    isLoading: isProfileLoading,
    error: profileError,
  } = api.user.getProfileOverview.useQuery();

  const {
    data: friends,
    isLoading: isFriendsLoading,
    error: friendsError,
  } = api.friend.getAll.useQuery();

  if (isProfileLoading) {
    return <LoadingSpinner message="Loading your profile..." />;
  }

  if (profileError) {
    return (
      <ErrorMessage
        message="Failed to load profile"
        details={profileError.message}
      />
    );
  }

  const displayName =
    [profileData?.profile?.firstName, profileData?.profile?.lastName]
      .filter(Boolean)
      .join(" ") || profileData?.username || "Your profile";

  const handle = profileData ? `@${profileData.username}` : "";
  const bio =
    profileData?.profile?.bio ||
    "Tell people who you are, what you do, and what you love.";
  const bioExists = profileData?.profile?.bio;

  const coverImage = profileData?.profile?.profileImageBannerUrl;
  const avatarImage =
    user?.imageUrl || profileData?.profile?.profilePhotoUrl;

  const socialLinks = profileData?.links ?? [];
  const interestNames =
    profileData?.interests.map((item) => item.interest.interestString) ?? [];
  const subcategoryNames = Array.from(
    new Set(profileData?.interests.map((item) => item.interest.subcategory.name) ?? []),
  );

  const connections =
    friends?.map((friend) => ({
      name: friend.name || friend.username,
      compatibility: friend.compatibility ?? 0,
    })) ?? [];

  const topConnections = connections
    .slice()
    .sort((a, b) => b.compatibility - a.compatibility)
    .filter((c) => c.name && c.name.toLowerCase() !== "you")
    .slice(0, 4);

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
              <img
                alt={displayName}
                src={avatarImage!}
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>

            <div className="max-w-3xl rounded-2xl bg-black/55 px-5 py-4 shadow-lg shadow-black/30 ring-1 ring-white/10 backdrop-blur">
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <h1 className="text-3xl font-bold text-white">{displayName}</h1>
                  <p className="text-gray-300">{handle}</p>
                </div>
                <Chip label={`${profileData?.followerCount ?? 0} followers`} tone="subtle" />
                <Chip label={`${profileData?.followingCount ?? 0} following`} tone="subtle" />
              </div>
              <p
                onClick={() => {
                  if (!bioExists) router.push("edit-profile");
                }}
                className={
                  `mt-2 max-w-2xl text-sm ${
                    bioExists
                      ? "text-gray-200"
                      : "text-blue-400 cursor-pointer"
                  }`
                }
              >
                {bio}
              </p>
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-200">
                <span
                  onClick={() => {
                    if (!profileData?.profile?.birthday) {
                      router.push("edit-profile");
                    }
                  }}
                  className={
                    `flex items-center gap-2 ${
                      profileData?.profile?.birthday
                        ? "text-gray-200"
                        : "text-blue-400 cursor-pointer"
                    }`
                  }
                >
                  <MapPinIcon className="h-4 w-4 text-gray-400" aria-hidden="true" />
                  {profileData?.profile?.birthday
                    ? new Date(profileData.profile.birthday).toLocaleDateString()
                    : "Add your birthday"}
                </span>

                <span className="flex items-center gap-2">
                  <GlobeAltIcon className="h-4 w-4 text-gray-400" aria-hidden="true" />
                  {profileData?.profile?.openToConnections === false
                    ? "Closed for connections"
                    : "Open to connections"}
                </span>
              </div>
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
                No social links yet. <span className="text-blue-400 cursor-pointer" onClick={() => router.push(`/qr-code`)}>Add</span> them in Edit Profile to shine here.
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Card className="border-white/10 bg-[#0a0a0f] shadow-lg shadow-black/25 sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-1">
          <CardContent className="space-y-4">
            <CardHeader title="Interests" className="pb-0" />
            <div className="flex flex-wrap gap-2">
              {interestNames.length > 0 ? (
                interestNames.map((interest) => <Chip key={interest} label={interest} />)
              ) : (
                <p className="text-sm text-gray-400">
                  Add interests in Edit Profile to personalize your page.
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-white/10 bg-[#0a0a0f] shadow-lg shadow-black/25 md:col-span-2 xl:col-span-2">
          <CardContent className="space-y-5">
            <CardHeader title="Connection Map" className="pb-0" />
            <div className="rounded-2xl border border-white/5 bg-gradient-to-b from-[#0f172a] via-[#0b1220] to-[#0f172a] p-4">
              {connections.length > 0 ? (
                <RadialChart friends={connections} height={320} />
              ) : isFriendsLoading ? (
                <div className="py-8">
                  <LoadingSpinner message="Loading connections..." />
                </div>
              ) : friendsError ? (
                <ErrorMessage
                  message="Failed to load connections"
                  details={friendsError.message}
                />
              ) : (
                <p className="text-center text-sm text-gray-300">
                  Follow some friends to see your connection map.
                </p>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {topConnections.length > 0 ? (
                topConnections.map((connection) => (
                  <div
                    key={connection.name}
                    className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] px-3 py-2 text-sm text-gray-100"
                  >
                    <span className="font-medium">{connection.name}</span>
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-cyan-100">
                      {connection.compatibility}% compatible
                    </span>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400">
                  Your closest matches will appear here once you start following people.
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
