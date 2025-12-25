import type { Metadata } from "next";

import ProfileClient from "./ProfileClient";

export const metadata: Metadata = {
  title: "Profile",
  description: "Manage your ApniSec user profile and keep your security operations workspace up to date.",
  openGraph: {
    title: "Profile — ApniSec",
    description: "Manage your ApniSec user profile.",
  },
};

export default function ProfilePage() {
  return <ProfileClient />;
}
