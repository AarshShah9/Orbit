"use client";

import { Card, CardContent } from "~/app/_components/ui/card";

interface CoverImageSectionProps {
  imageUrl?: string | null;
  onUpload?: () => void;
}

export function CoverImageSection({ imageUrl, onUpload }: CoverImageSectionProps) {
  return (
    <Card>
      <CardContent>
        <h2 className="mb-4 text-lg font-semibold text-white">Cover Image</h2>

        <button
          type="button"
          onClick={onUpload}
          className="group relative h-40 w-full cursor-pointer overflow-hidden rounded-lg bg-gradient-to-br from-purple-900/40 via-pink-800/30 to-cyan-900/40"
        >
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Cover"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-purple-900/60 via-pink-800/40 to-cyan-900/60" />
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/40">
            <span className="text-sm font-medium text-white opacity-0 transition-opacity group-hover:opacity-100">
              Click to change
            </span>
          </div>
        </button>

        <p className="mt-3 text-sm italic text-gray-400">
          Click to upload a new image
        </p>
      </CardContent>
    </Card>
  );
}

