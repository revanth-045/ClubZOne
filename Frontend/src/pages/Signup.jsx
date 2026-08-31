import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Spinner from "../components/ui/Spinner";

const ROLES = [
  { value: "user", label: "Student", hint: "Browse, register and like posts" },
  { value: "admin", label: "Club admin", hint: "Manage a club you help run" }
];

const Signup = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "user"
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => {
    setForm((current) => ({ ...current, [field]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);
    const result = await signup(form.fullName, form.email, form.password, form.role);

    if (result.success) {
      toast("Account created — welcome to ClubZone!", "success");
      navigate("/");
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div className="relative grid min-h-[80vh] place-items-center px-5 py-14">
      <div className="aurora" aria-hidden="true" />

      <div className="surface-card animate-rise relative w-full max-w-md p-8">
        <header className="text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-brand to-accent text-lg font-black text-white">
            C
          </span>
          <h1 className="mt-4 font-display text-2xl font-extrabold">Join ClubZone</h1>
          <p className="mt-1.5 text-sm text-muted">
            One account for every club on campus
          </p>
        </header>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {error && (
            <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-500">
              {error}
            </p>
          )}

          <div>
            <label htmlFor="fullName" className="field-label">Full name</label>
            <input
              id="fullName"
              value={form.fullName}
              onChange={update("fullName")}
              placeholder="Your name"
              className="field"
              required
            />
          </div>

          <div>
            <label htmlFor="email" className="field-label">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={form.email}
              onChange={update("email")}
              placeholder="you@sreenidhi.edu.in"
              className="field"
              required
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="password" className="field-label">Password</label>
              <input
                id="password"
                type="password"
                autoComplete="new-password"
                value={form.password}
                onChange={update("password")}
                placeholder="6+ characters"
                className="field"
                required
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="field-label">Confirm</label>
              <input
                id="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={update("confirmPassword")}
                placeholder="Repeat password"
                className="field"
                required
              />
            </div>
          </div>

          <fieldset>
            <legend className="field-label">I'm signing up as</legend>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {ROLES.map((role) => (
                <label
                  key={role.value}
                  className={`cursor-pointer rounded-xl border p-3 transition-all ${
                    form.role === role.value
                      ? "border-brand bg-brand-soft"
                      : "border-line bg-surface-2 hover:border-brand/50"
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={role.value}
                    checked={form.role === role.value}
                    onChange={update("role")}
                    className="sr-only"
                  />
                  <span className="block text-sm font-bold">{role.label}</span>
                  <span className="mt-0.5 block text-xs text-muted">{role.hint}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button type="submit" disabled={loading} className="btn btn-primary w-full !py-3">
            {loading && <Spinner className="h-4 w-4" />}
            {loading ? "Creating account…" : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;
