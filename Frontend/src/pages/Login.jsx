import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import Spinner from "../components/ui/Spinner";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const update = (field) => (e) => {
    setForm((current) => ({ ...current, [field]: e.target.value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const result = await login(form.email, form.password);

    if (result.success) {
      toast("Welcome back!", "success");
      navigate(location.state?.from || "/");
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
          <h1 className="mt-4 font-display text-2xl font-extrabold">Welcome back</h1>
          <p className="mt-1.5 text-sm text-muted">Sign in to continue to ClubZone</p>
        </header>

        <form onSubmit={handleSubmit} className="mt-7 space-y-4">
          {error && (
            <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-sm font-medium text-rose-500">
              {error}
            </p>
          )}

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

          <div>
            <label htmlFor="password" className="field-label">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={form.password}
              onChange={update("password")}
              placeholder="Your password"
              className="field"
              required
            />
          </div>

          <button type="submit" disabled={loading} className="btn btn-primary w-full !py-3">
            {loading && <Spinner className="h-4 w-4" />}
            {loading ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          New here?{" "}
          <Link to="/signup" className="font-semibold text-brand hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
