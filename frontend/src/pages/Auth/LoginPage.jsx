import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Sparkles, LogIn } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import authService from "../../services/authService";

const LoginPage = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { token, user } = await authService.login(email, password);
      login(user, token);
      toast.success("Logged in successfully");
      navigate("/dashboard");
    } catch (err) {
      const message = err?.error || err?.message || "Failed to login";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center mesh-bg px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md card p-8 space-y-6 shadow-xl shadow-indigo-500/10 border-slate-200/60"
      >
        <div className="text-center space-y-3">
          <div
            className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-lg"
            style={{
              background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
              boxShadow: "0 12px 32px -8px rgba(99, 102, 241, 0.5)",
            }}
          >
            <Sparkles size={28} strokeWidth={2} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
            <p className="text-sm text-slate-500 mt-1">Sign in to LearnMate AI</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="label-text" htmlFor="email">Email</label>
            <input
              id="email"
              className="input-field"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="label-text" htmlFor="password">Password</label>
            <input
              id="password"
              className="input-field"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>
        {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg border border-red-100">{error}</p>}
        <button className="btn-primary w-full" disabled={loading} type="submit">
          <LogIn size={16} />
          {loading ? "Signing in..." : "Sign in"}
        </button>
        <p className="text-sm text-slate-500 text-center">
          Don&apos;t have an account?{" "}
          <Link className="text-indigo-600 font-semibold hover:text-violet-600 transition-colors" to="/register">
            Register
          </Link>
        </p>
      </form>
    </div>
  );
};

export default LoginPage;
