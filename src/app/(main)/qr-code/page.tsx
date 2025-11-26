'use client';

import { useState, useEffect } from 'react';
import QRCode from 'react-qr-code';
import { ClipboardDocumentIcon, CheckIcon } from '@heroicons/react/24/outline';
import { api } from '~/trpc/react';
import { LoadingSpinner } from '~/app/_components/ui/loading-spinner';
import { ErrorMessage } from '~/app/_components/ui/error-message';

export default function QRCodePage() {
  const { data: user, isLoading, error } = api.user.getCurrentUser.useQuery();
  const [copied, setCopied] = useState(false);
  const [profileUrl, setProfileUrl] = useState('');

  // Generate the profile URL on client side only to avoid hydration mismatch
  useEffect(() => {
    if (user) {
      setProfileUrl(`${window.location.origin}/profile/public/${user.id}`);
    }
  }, [user]);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Show loading state
  if (isLoading || !user) {
    return <LoadingSpinner message="Loading your QR code..." />;
  }

  // Show error state
  if (error) {
    return <ErrorMessage message="Failed to load user data" details={error.message} />;
  }

  // Wait for profileUrl to be generated
  if (!profileUrl) {
    return <LoadingSpinner message="Generating QR code..." />;
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
      <div className="w-full max-w-2xl space-y-8 text-center">
        {/* Header */}
        <div className="space-y-2">
          <h1 className="text-2xl font-medium text-white">
            Share this QR code for others to quickly access your profile
          </h1>
        </div>

        {/* QR Code Container */}
        <div className="mx-auto max-w-md rounded-3xl bg-[#1a1a1a] p-8 shadow-xl">
          <div className="space-y-6">
            {/* QR Code */}
            <div className="mx-auto w-fit rounded-2xl bg-white p-6">
              <QRCode
                value={profileUrl}
                size={256}
                level="H"
                className="h-auto w-full max-w-[256px]"
              />
            </div>

            {/* Username */}
            <div className="text-xl font-semibold text-white">
              @{user.username}
            </div>

            {/* URL with Copy Button */}
            <div className="flex items-center justify-center gap-2 rounded-lg bg-[#2a2a2a] px-4 py-3">
              <span className="flex-1 truncate text-sm text-gray-400">
                {profileUrl}
              </span>
              <button
                onClick={handleCopyUrl}
                className="flex-shrink-0 rounded-md p-2 text-gray-400 transition-colors hover:bg-[#3a3a3a] hover:text-white"
                title="Copy URL"
              >
                {copied ? (
                  <CheckIcon className="h-5 w-5 text-green-500" />
                ) : (
                  <ClipboardDocumentIcon className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Footer Text */}
        <div className="space-y-1">
          <p className="text-sm text-gray-400">
            Anyone can scan this code with their camera to visit your profile
          </p>
        </div>
      </div>
    </div>
  );
}

