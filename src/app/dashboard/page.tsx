import type { Metadata } from "next";

import DashboardClient from "./DashboardClient";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Manage cybersecurity issues across cloud security, VAPT, and red team assessments in ApniSec.",
  openGraph: {
    title: "Dashboard — ApniSec",
    description: "Manage cybersecurity issues across cloud security, VAPT, and red team assessments.",
  },
};

export default function DashboardPage() {
  return <DashboardClient />;
}
