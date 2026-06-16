import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { Sparkles, UserPlus } from "lucide-react";
import authService from "../../services/authService";

const RegisterPage = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    setError("");
    setLoading(true);
    try {
      await authService.register(username, email, password);
      toast.success("Registration successful. Please login.");
      navigate("/login");
    } catch (err) {
      const message = err?.error || err?.message || "Failed to register";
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
            <h1 className="text-2xl font-bold text-slate-900">Create account</h1>
            <p className="text-sm text-slate-500 mt-1">Start your AI learning journey</p>
          </div>
        </div>
        <div className="space-y-4">
          <div>
            <label className="label-text" htmlFor="username">Username</label>
            <input
              id="username"
              className="input-field"
              type="text"
              placeholder="Your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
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
          <UserPlus size={16} />
          {loading ? "Creating account..." : "Create account"}
        </button>
        <p className="text-sm text-slate-500 text-center">
          Already have an account?{" "}
          <Link className="text-indigo-600 font-semibold hover:text-violet-600 transition-colors" to="/login">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
};

export default RegisterPage;
