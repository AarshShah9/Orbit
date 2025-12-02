"use client";

import { useState, useRef, useCallback } from "react";
import ReactCrop, { type Crop, centerCrop, makeAspectCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";
import { Button } from "~/app/_components/ui/button";
import { Card, CardContent } from "~/app/_components/ui/card";
import { LoadingSpinner } from "~/app/_components/ui/loading-spinner";
import { api } from "~/trpc/react";
import { useUploadThing } from "~/lib/uploadthing";

const ASPECT_RATIO = 3 / 1;
const MIN_WIDTH = 300;

function centerAspectCrop(mediaWidth: number, mediaHeight: number, aspect: number) {
  return centerCrop(
    makeAspectCrop(
      {
        unit: "%",
        width: 90,
      },
      aspect,
      mediaWidth,
      mediaHeight
    ),
    mediaWidth,
    mediaHeight
  );
}

export function CoverImageSection() {
  const { data: user, isLoading } = api.user.getCurrentUser.useQuery();
  const utils = api.useUtils();

  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [crop, setCrop] = useState<Crop>();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateCoverImage = api.user.updateCoverImage.useMutation({
    onSuccess: () => {
      utils.user.getCurrentUser.invalidate();
      setIsModalOpen(false);
      setSelectedImage(null);
    },
  });

  const { startUpload, isUploading } = useUploadThing("coverImageUploader", {
    onClientUploadComplete: (res) => {
      if (res?.[0]?.url) {
        updateCoverImage.mutate({ imageUrl: res[0].url });
      }
    },
    onUploadError: (error) => {
      console.error("Upload error:", error);
      alert("Failed to upload image. Please try again.");
    },
  });

  const imageUrl = user?.profile?.profileImageBannerUrl;

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setSelectedImage(reader.result as string);
        setIsModalOpen(true);
      };
      reader.readAsDataURL(file);
    }
    e.target.value = "";
  };

  const onImageLoad = useCallback((e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    setCrop(centerAspectCrop(width, height, ASPECT_RATIO));
  }, []);

  const getCroppedImage = useCallback(async (): Promise<File | null> => {
    const image = imgRef.current;
    if (!image || !crop) return null;

    const canvas = document.createElement("canvas");
    const pixelCrop = {
      x: (crop.x / 100) * image.naturalWidth,
      y: (crop.y / 100) * image.naturalHeight,
      width: (crop.width / 100) * image.naturalWidth,
      height: (crop.height / 100) * image.naturalHeight,
    };

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(new File([blob], "cover-image.jpg", { type: "image/jpeg" }));
          } else {
            resolve(null);
          }
        },
        "image/jpeg",
        0.9
      );
    });
  }, [crop]);

  const handleUpload = async () => {
    const croppedFile = await getCroppedImage();
    if (croppedFile) {
      startUpload([croppedFile]);
    }
  };

  const handleCancel = () => {
    setIsModalOpen(false);
    setSelectedImage(null);
    setCrop(undefined);
  };

  const isBusy = isUploading || updateCoverImage.isPending;

  return (
    <>
      <Card>
        <CardContent>
          <h2 className="mb-4 text-lg font-semibold text-white">Cover Image</h2>

          {isLoading ? (
            <LoadingSpinner message="" className="min-h-[160px]" />
          ) : (
            <>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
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
                Click to upload a new banner image (3:1 aspect ratio)
              </p>
            </>
          )}
        </CardContent>
      </Card>

      {/* Crop Modal */}
      {isModalOpen && selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="w-full max-w-3xl rounded-xl bg-[#181818] p-6">
            <h3 className="mb-4 text-lg font-semibold text-white">
              Crop Your Cover Image
            </h3>
            <p className="mb-4 text-sm text-gray-400">
              Drag to reposition. The image will be cropped to a 3:1 banner ratio.
            </p>

            <div className="mb-6 flex justify-center overflow-hidden rounded-lg bg-black">
              <ReactCrop
                crop={crop}
                onChange={(_, percentCrop) => setCrop(percentCrop)}
                aspect={ASPECT_RATIO}
                minWidth={MIN_WIDTH}
                className="max-h-[60vh]"
              >
                <img
                  ref={imgRef}
                  src={selectedImage}
                  alt="Crop preview"
                  onLoad={onImageLoad}
                  className="max-h-[60vh] max-w-full"
                />
              </ReactCrop>
            </div>

            <div className="flex justify-end gap-3">
              <Button
                type="button"
                onClick={handleCancel}
                disabled={isBusy}
                className="rounded-lg border border-white/20 px-5 py-2.5 text-gray-300 hover:bg-white/5"
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleUpload}
                disabled={isBusy}
                className="rounded-lg bg-white px-5 py-2.5 text-black hover:bg-gray-100"
              >
                {isBusy ? "Uploading..." : "Save Cover Image"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
