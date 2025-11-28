import { z } from "zod";
import { type LinkType } from "@prisma/client";

export const profileFormSchema = z.object({
  firstName: z.string().max(100, "First name is too long").optional().or(z.literal("")),
  lastName: z.string().max(100, "Last name is too long").optional().or(z.literal("")),
  birthday: z.date().optional().nullable(),
  bio: z.string().optional().or(z.literal("")),
});

export type ProfileFormData = z.infer<typeof profileFormSchema>;

export interface UserLink {
  linkId: number;
  link: {
    id: number;
    linkType: LinkType;
    url: string;
  };
}

export interface UserProfile {
  username?: string | null;
  profile?: {
    firstName?: string | null;
    lastName?: string | null;
    birthday?: Date | null;
    bio?: string | null;
    profilePhotoUrl?: string | null;
    profileImageBannerUrl?: string | null;
  } | null;
  userLinks?: UserLink[];
}

// Map LinkType enum to display labels
export const LINK_TYPE_LABELS: Record<LinkType, string> = {
  X_TWITTER: "X / Twitter",
  TWITCH: "Twitch",
  INSTAGRAM: "Instagram",
  FACEBOOK: "Facebook",
  PORTFOLIO_WEBSITE: "Portfolio Website",
};

