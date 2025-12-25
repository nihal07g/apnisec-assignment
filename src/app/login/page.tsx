import type { Metadata } from "next";

import LoginClient from "./LoginClient";

export const metadata: Metadata = {
  title: "Login",
  description: "Sign in to ApniSec to manage cybersecurity issues, track remediation, and maintain operational visibility.",
  openGraph: {
    title: "Login — ApniSec",
    description: "Sign in to ApniSec to manage cybersecurity issues and remediation workflows.",
  },
};

export default function LoginPage() {
  return <LoginClient />;
}
