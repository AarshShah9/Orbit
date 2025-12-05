"use client";

import { HeartIcon } from "@heroicons/react/24/outline";
import Link from "next/link";
import { api } from "~/trpc/react";
import { Card, CardContent } from "~/app/_components/ui/card";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { ErrorMessage } from "~/app/_components/ui/error-message";
import { RadialChart } from "~/app/_components/friends/radial-chart";

export default function FriendsPage() {
  const {
    data: friends,
    isLoading,
    error,
  } = api.friend.getAll.useQuery();

  if (isLoading) {
    return <LoadingSpinner message="Loading your friends..." />;
  }

  if (error) {
    return (
      <ErrorMessage
        message="Failed to load friends"
        details={error.message}
      />
    );
  }

  if (!friends || friends.length === 0) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold text-white">Friends</h1>
        <p className="text-gray-400">
          You are not following anyone yet. Start connecting to see shared interests.
        </p>
      </div>
    );
  }

  const bestFriend = friends.reduce((top, current) =>
    (top?.compatibility ?? 0) >= (current.compatibility ?? 0) ? top : current,
  );

  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-white">Friends</h1>
        <p className="text-gray-400">
          Keep up with the people you vibe with and what you share in common.
        </p>
      </div>

      <Card className="border-white/10 bg-gradient-to-br from-[#0f172a] via-[#0b1220] to-[#0f172a] shadow-lg shadow-black/30">
        <CardContent className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:justify-center">
          <RadialChart
            friends={friends.map((f) => ({
              name: f.name || f.username,
              compatibility: f.compatibility ?? 0,
            }))}
          />
          <div className="space-y-2">
            <p className="text-sm font-semibold uppercase tracking-wide text-cyan-200/80">
              Friend Compatibility
            </p>
            <p className="text-lg font-semibold text-white">
              Compatibility for each friend you follow
            </p>
            <p className="text-sm text-gray-400">
              Best match: {bestFriend?.name ?? "—"} ({bestFriend?.compatibility ?? 0}
              %)
            </p>
            <p className="text-sm text-gray-400">
              Top three:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {friends.sort((a, b) => (b.compatibility ?? 0) - (a.compatibility ?? 0)).slice(0, 3).map((friend) => (
                <div
                  key={friend.username}
                  className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-semibold text-gray-100"
                >
                  <span>@{friend.username}</span>
                  <span className="rounded-full bg-[#1f2937] px-2 py-0.5 text-cyan-200">
                    {friend.compatibility ?? 0}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 sm:grid-cols-1 lg:grid-cols-1 xl:grid-cols-3">
        {friends.map((friend) => (
          <Link key={friend.username} href={`/profile/public/${friend.id}`}>
            <Card className="border-white/10 bg-[#141414] shadow-lg shadow-black/20 transition hover:bg-[#1a1a1a] hover:shadow-xl">
              <CardContent className="p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-4 sm:flex-nowrap">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-sm font-semibold uppercase text-gray-200 ring-2 ring-white/5">
                      {friend.name
                        .split(" ")
                        .map((part) => part[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="text-sm font-semibold text-gray-200">
                        @{friend.username}
                      </div>
                      <div className="truncate text-base font-medium text-white">
                        {friend.name}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 rounded-full bg-gradient-to-r from-blue-600 to-indigo-500/80 px-3 py-1.5 text-sm font-semibold text-blue-50">
                    <HeartIcon aria-hidden="true" className="h-4 w-4" />
                    <span>{friend.compatibility ?? 0}%</span>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <p className="text-sm font-medium text-gray-200">
                    Shared interests:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {friend.sharedInterests.length > 0 ? (
                      friend.sharedInterests.map((interest) => (
                        <span
                          key={`${friend.username}-${interest}`}
                          className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-gray-100 shadow-sm"
                        >
                          {interest}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-gray-400">
                        No shared interests yet.
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
