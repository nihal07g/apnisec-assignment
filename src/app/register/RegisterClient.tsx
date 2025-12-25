"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

class TokenStorage {
  private readonly key = "auth_token";

  public set(token: string): void {
    window.localStorage.setItem(this.key, token);
  }

  public clear(): void {
    window.localStorage.removeItem(this.key);
  }
}

class AuthApi {
  public async register(email: string, password: string): Promise<{ token: string }> {
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
      credentials: "include",
    });

    const data = (await res.json().catch(() => ({}))) as any;

    if (!res.ok) {
      throw new Error(data?.error ?? "Registration failed");
    }

    return data as { token: string };
  }

  public async logout(): Promise<void> {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => undefined);
  }
}

export default function RegisterClient() {
  const router = useRouter();
  const tokenStorage = useMemo(() => new TokenStorage(), []);
  const api = useMemo(() => new AuthApi(), []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.logout();
      tokenStorage.clear();

      const result = await api.register(email, password);
      tokenStorage.set(result.token);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err?.message ?? "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-lg flex-col justify-center px-6 py-12">
      <h1 className="text-3xl font-semibold">Register</h1>
      <p className="mt-2 text-zinc-300">
        Already have an account?{" "}
        <Link className="text-white underline" href="/login">
          Login
        </Link>
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <div>
          <label className="block text-sm text-zinc-300">Email</label>
          <input
            className="mt-1 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            autoComplete="email"
            required
          />
        </div>
        <div>
          <label className="block text-sm text-zinc-300">Password (min 6)</label>
          <input
            className="mt-1 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            type="password"
            autoComplete="new-password"
            required
            minLength={6}
          />
        </div>

        {error ? <div className="rounded-md border border-red-900 bg-red-950 p-3 text-sm">{error}</div> : null}

        <button
          disabled={loading}
          className="w-full rounded-md bg-white px-4 py-2 font-medium text-zinc-950 hover:bg-zinc-200 disabled:opacity-60"
        >
          {loading ? "Creating…" : "Create account"}
        </button>
      </form>
    </main>
  );
}
