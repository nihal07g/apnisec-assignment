"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

class TokenStorage {
  private readonly key = "auth_token";

  public get(): string | null {
    return typeof window === "undefined" ? null : window.localStorage.getItem(this.key);
  }

  public clear(): void {
    window.localStorage.removeItem(this.key);
  }
}

class ApiClient {
  private readonly tokenStorage: TokenStorage;

  public constructor(tokenStorage: TokenStorage) {
    this.tokenStorage = tokenStorage;
  }

  public async getProfile(): Promise<any> {
    return this.request("/api/users/profile", { method: "GET" });
  }

  public async updateProfile(payload: any): Promise<any> {
    return this.request("/api/users/profile", { method: "PUT", body: JSON.stringify(payload) });
  }

  public async logout(): Promise<void> {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" }).catch(() => undefined);
  }

  private async request(url: string, init: RequestInit): Promise<any> {
    const token = this.tokenStorage.get();

    const headers: Record<string, string> = {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(init.headers ? (init.headers as Record<string, string>) : {}),
    };

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(url, {
      ...init,
      headers,
      credentials: "include",
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error((data as any)?.error ?? "Request failed");
    }

    return data;
  }
}

export default function ProfileClient() {
  const tokenStorage = useMemo(() => new TokenStorage(), []);
  const api = useMemo(() => new ApiClient(tokenStorage), [tokenStorage]);

  const [profile, setProfile] = useState<any | null>(null);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      const p = await api.getProfile();
      setProfile(p);
      setEmail(p.email ?? "");
      setName(p.name ?? "");
    } catch (err: any) {
      setError(err?.message ?? "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const updated = await api.updateProfile({ email, name: name.length > 0 ? name : null });
      setProfile(updated);
      setSuccess("Profile updated");
    } catch (err: any) {
      setError(err?.message ?? "Failed to update");
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    await api.logout();
    tokenStorage.clear();
    window.location.href = "/login";
  };

  return (
    <main className="mx-auto max-w-xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold">Profile</h1>
          <p className="mt-2 text-zinc-300">Update your profile details.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link className="rounded-md border border-zinc-700 px-3 py-1.5 hover:border-zinc-500" href="/dashboard">
            Dashboard
          </Link>
          <button onClick={logout} className="rounded-md bg-white px-3 py-1.5 text-zinc-950 hover:bg-zinc-200">
            Logout
          </button>
        </div>
      </div>

      {error ? <div className="mt-6 rounded-md border border-red-900 bg-red-950 p-3 text-sm">{error}</div> : null}
      {success ? (
        <div className="mt-6 rounded-md border border-emerald-900 bg-emerald-950 p-3 text-sm">{success}</div>
      ) : null}

      <form onSubmit={onSave} className="mt-8 space-y-4">
        <div>
          <label className="block text-sm text-zinc-300">Name</label>
          <input
            className="mt-1 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Optional"
          />
        </div>
        <div>
          <label className="block text-sm text-zinc-300">Email</label>
          <input
            className="mt-1 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            required
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <button
            disabled={loading}
            className="rounded-md bg-white px-4 py-2 font-medium text-zinc-950 hover:bg-zinc-200 disabled:opacity-60"
          >
            {loading ? "Saving…" : "Save"}
          </button>
          <div className="text-xs text-zinc-500">Signed in as {profile?.email ?? ""}</div>
        </div>
      </form>
    </main>
  );
}
