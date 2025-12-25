"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

type Issue = {
  id: string;
  type: string;
  title: string;
  description: string;
  priority?: string | null;
  status?: string | null;
};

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

  public async me(): Promise<any> {
    return this.request("/api/auth/me", { method: "GET" });
  }

  public async listIssues(type?: string): Promise<Issue[]> {
    const url = type ? `/api/issues?type=${encodeURIComponent(type)}` : "/api/issues";
    return this.request(url, { method: "GET" });
  }

  public async createIssue(payload: any): Promise<Issue> {
    return this.request("/api/issues", { method: "POST", body: JSON.stringify(payload) });
  }

  public async updateIssue(id: string, payload: any): Promise<Issue> {
    return this.request(`/api/issues/${encodeURIComponent(id)}`, { method: "PUT", body: JSON.stringify(payload) });
  }

  public async deleteIssue(id: string): Promise<void> {
    await this.request(`/api/issues/${encodeURIComponent(id)}`, { method: "DELETE" });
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

function formatIssueType(value: string): string {
  if (value === "CLOUD_SECURITY") return "Cloud Security";
  if (value === "RED_TEAM_ASSESSMENT") return "Red Team Assessment";
  if (value === "VAPT") return "VAPT";
  return value;
}

export default function DashboardClient() {
  const tokenStorage = useMemo(() => new TokenStorage(), []);
  const api = useMemo(() => new ApiClient(tokenStorage), [tokenStorage]);

  const [me, setMe] = useState<any | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>("");

  const [form, setForm] = useState({ type: "CLOUD_SECURITY", title: "", description: "", priority: "", status: "" });
  const [loading, setLoading] = useState(false);
  const [mutating, setMutating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setError(null);
    setLoading(true);
    try {
      const user = await api.me();
      setMe(user);
      const list = await api.listIssues(typeFilter || undefined);
      setIssues(list);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeFilter]);

  const onCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMutating(true);

    try {
      await api.createIssue({
        type: form.type,
        title: form.title,
        description: form.description,
        priority: form.priority || undefined,
        status: form.status || undefined,
      });
      setForm({ ...form, title: "", description: "" });
      await load();
    } catch (err: any) {
      setError(err?.message ?? "Failed to create issue");
    } finally {
      setMutating(false);
    }
  };

  const onUpdateStatus = async (id: string, status: string) => {
    setError(null);
    setMutating(true);
    try {
      await api.updateIssue(id, { status: status.length > 0 ? status : null });
      await load();
    } catch (err: any) {
      setError(err?.message ?? "Failed to update issue");
    } finally {
      setMutating(false);
    }
  };

  const onDelete = async (id: string) => {
    const ok = window.confirm("Delete this issue?");
    if (!ok) return;

    setError(null);
    setMutating(true);

    try {
      await api.deleteIssue(id);
      await load();
    } catch (err: any) {
      setError(err?.message ?? "Failed to delete issue");
    } finally {
      setMutating(false);
    }
  };

  const logout = async () => {
    await api.logout();
    tokenStorage.clear();
    window.location.href = "/login";
  };

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
          <p className="mt-2 text-zinc-300">Welcome{me?.email ? `, ${me.email}` : ""}.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link className="rounded-md border border-zinc-700 px-3 py-1.5 hover:border-zinc-500" href="/profile">
            Profile
          </Link>
          <button
            onClick={logout}
            className="rounded-md bg-white px-3 py-1.5 text-zinc-950 hover:bg-zinc-200"
          >
            Logout
          </button>
        </div>
      </div>

      {error ? <div className="mt-6 rounded-md border border-red-900 bg-red-950 p-3 text-sm">{error}</div> : null}

      <section className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="rounded-xl border border-zinc-800 p-5">
          <h2 className="text-xl font-semibold">Create Issue</h2>
          <form onSubmit={onCreate} className="mt-4 space-y-3">
            <div>
              <label className="block text-sm text-zinc-300">Type</label>
              <select
                className="mt-1 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2"
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
              >
                <option value="CLOUD_SECURITY">Cloud Security</option>
                <option value="RED_TEAM_ASSESSMENT">Red Team Assessment</option>
                <option value="VAPT">VAPT</option>
              </select>
            </div>
            <div>
              <label className="block text-sm text-zinc-300">Title</label>
              <input
                className="mt-1 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-300">Description</label>
              <textarea
                className="mt-1 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
                rows={4}
              />
            </div>
            <div className="grid gap-3 md:grid-cols-2">
              <div>
                <label className="block text-sm text-zinc-300">Priority (optional)</label>
                <input
                  className="mt-1 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2"
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                />
              </div>
              <div>
                <label className="block text-sm text-zinc-300">Status (optional)</label>
                <input
                  className="mt-1 w-full rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                />
              </div>
            </div>
            <button
              disabled={mutating}
              className="rounded-md bg-white px-4 py-2 font-medium text-zinc-950 hover:bg-zinc-200 disabled:opacity-60"
              type="submit"
            >
              {mutating ? "Creating…" : "Create"}
            </button>
          </form>
        </div>

        <div className="rounded-xl border border-zinc-800 p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Your Issues</h2>
            <select
              className="rounded-md border border-zinc-800 bg-zinc-950 px-3 py-2 text-sm"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
            >
              <option value="">All</option>
              <option value="cloud-security">Cloud Security</option>
              <option value="red-team-assessment">Red Team</option>
              <option value="vapt">VAPT</option>
            </select>
          </div>

          <div className="mt-4 space-y-3">
            {loading ? <div className="text-sm text-zinc-400">Loading…</div> : null}
            {issues.length === 0 && !loading ? <div className="text-sm text-zinc-400">No issues yet.</div> : null}
            {issues.map((issue) => (
              <div key={issue.id} className="rounded-lg border border-zinc-800 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-medium">{issue.title}</div>
                  <div className="text-xs text-zinc-400">{formatIssueType(issue.type)}</div>
                </div>

                <div className="mt-2 text-sm text-zinc-300">{issue.description}</div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs text-zinc-400">
                    Priority: {issue.priority ?? "—"} • Status: {issue.status ?? "—"}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      className="rounded-md border border-zinc-800 bg-zinc-950 px-2 py-1 text-sm"
                      value={issue.status ?? ""}
                      onChange={(e) => void onUpdateStatus(issue.id, e.target.value)}
                      disabled={mutating}
                    >
                      <option value="">Unset</option>
                      <option value="Open">Open</option>
                      <option value="Triaged">Triaged</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>

                    <button
                      onClick={() => void onDelete(issue.id)}
                      disabled={mutating}
                      className="rounded-md border border-red-900 bg-red-950 px-2 py-1 text-sm hover:bg-red-900/30 disabled:opacity-60"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
