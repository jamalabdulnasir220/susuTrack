import { type FormEvent, useState } from "react";
import { CircleDollarSign } from "lucide-react";
import { authApi, getApiError } from "../api";
import { Field, MetricTile, Notice } from "../components/ui";
import type { LoginPayload, RegisterPayload, User } from "../types";

type AuthPageProps = {
  onAuthenticated: (token: string, user: User) => void;
};

export function AuthPage({ onAuthenticated }: AuthPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [form, setForm] = useState<RegisterPayload>({
    name: "",
    phone: "",
    password: "",
    role: "user",
  });
  const [status, setStatus] = useState<"idle" | "saving">("idle");
  const [error, setError] = useState("");

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setStatus("saving");

    try {
      if (mode === "register") {
        await authApi.register(form);
        const loginResponse = await authApi.login({
          phone: form.phone,
          password: form.password,
        });
        onAuthenticated(loginResponse.token, loginResponse.user);
        return;
      }

      const payload: LoginPayload = {
        phone: form.phone,
        password: form.password,
      };
      const loginResponse = await authApi.login(payload);
      onAuthenticated(loginResponse.token, loginResponse.user);
    } catch (authError) {
      setError(getApiError(authError));
    } finally {
      setStatus("idle");
    }
  };

  const toggleMode = () => {
    setError("");
    setMode((current) => current === "login" ? "register" : "login");
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto grid min-h-screen max-w-6xl grid-cols-1 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="flex flex-col justify-between px-6 py-8 sm:px-10 lg:px-12">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-lg bg-emerald-400 text-slate-950">
              <CircleDollarSign size={22} />
            </div>
            <div>
              <p className="text-lg font-semibold tracking-wide">SusuTrack</p>
              <p className="text-sm text-slate-400">Group savings operations</p>
            </div>
          </div>

          <div className="my-12 max-w-xl">
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.22em] text-emerald-300">
              Contributions, payouts, records
            </p>
            <h1 className="text-4xl font-semibold leading-tight text-white sm:text-5xl">
              Run every susu cycle from one focused workspace.
            </h1>
            <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-3">
              <MetricTile label="Groups" value="Create" />
              <MetricTile label="Members" value="Track" />
              <MetricTile label="Payouts" value="Verify" />
            </div>
          </div>

          {/* <p className="text-sm text-slate-500">API: {import.meta.env.VITE_API_URL ?? "http://localhost:5000/api"}</p> */}
        </section>

        <section className="flex items-center bg-white px-6 py-8 text-slate-950 sm:px-10 lg:px-12">
          <form onSubmit={submit} className="w-full rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold">{mode === "login" ? "Sign in" : "Create account"}</h2>
                <p className="mt-1 text-sm text-slate-500">SusuTrack admin access</p>
              </div>
              <button
                className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                type="button"
                onClick={toggleMode}
              >
                {mode === "login" ? "Register" : "Login"}
              </button>
            </div>

            {mode === "register" && (
              <Field label="Name">
                <input
                  className="input"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  required
                />
              </Field>
            )}

            <Field label="Phone">
              <input
                className="input"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                required
              />
            </Field>

            <Field label="Password">
              <input
                className="input"
                type="password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                required
              />
            </Field>

            {error && <Notice tone="danger">{error}</Notice>}

            <button className="button-primary mt-2 w-full" disabled={status === "saving"} type="submit">
              {status === "saving" ? "Working..." : mode === "login" ? "Sign in" : "Create account"}
            </button>
          </form>
        </section>
      </div>
    </main>
  );
}
