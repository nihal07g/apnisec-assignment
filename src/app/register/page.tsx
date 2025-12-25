import type { Metadata } from "next";

import RegisterClient from "./RegisterClient";

export const metadata: Metadata = {
  title: "Register",
  description: "Create your ApniSec account to track cybersecurity findings, prioritize remediation, and manage issue workflows.",
  openGraph: {
    title: "Register — ApniSec",
    description: "Create your ApniSec account to manage cybersecurity issue workflows.",
  },
};

export default function RegisterPage() {
  return <RegisterClient />;
}
