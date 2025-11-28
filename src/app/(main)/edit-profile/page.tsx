"use client";

import { CoverImageSection } from "./_components/cover-image-section";
import { BasicInfoForm } from "./_components/basic-info-form";
import { SocialLinksSection } from "./_components/social-links-section";
import { InterestsSection } from "./_components/interests-section";

export default function EditProfilePage() {
  return (
    <div className="dark mx-auto max-w-3xl space-y-6">
      <CoverImageSection />
      <BasicInfoForm />
      <SocialLinksSection />
      <InterestsSection />
    </div>
  );
}
