import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { User, Mail, Save } from "lucide-react";
import authService from "../../services/authService";
import { useAuth } from "../../context/AuthContext";
import Spinner from "../../components/common/Spinner";
import PageHeader from "../../components/common/PageHeader";

const ProfilePage = () => {
  const { updateUser, user } = useAuth();
  const [form, setForm] = useState({ username: "", email: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await authService.getProfile();
        const data = res?.data || {};
        setForm({
          username: data.username || "",
          email: data.email || "",
        });
      } catch (err) {
        toast.error(err?.error || err?.message || "Failed to load profile");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const res = await authService.updateProfile(form);
      updateUser(res?.data || form);
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err?.error || err?.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="page-shell max-w-2xl">
      <PageHeader title="Profile" subtitle="Manage your account information" />

      <form onSubmit={save} className="card overflow-hidden shadow-lg shadow-indigo-500/5">
        <div
          className="px-6 py-10 border-b border-slate-100"
          style={{
            background: "linear-gradient(135deg, rgba(99,102,241,0.08) 0%, rgba(139,92,246,0.06) 50%, rgba(6,182,212,0.04) 100%)",
          }}
        >
          <div className="flex items-center gap-5">
            <div
              className="flex h-20 w-20 items-center justify-center rounded-2xl text-white shadow-xl"
              style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                boxShadow: "0 12px 32px -8px rgba(99, 102, 241, 0.5)",
              }}
            >
              <User size={36} strokeWidth={1.5} />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900">{form.username || user?.username || "User"}</p>
              <p className="text-sm text-slate-500 mt-1">{form.email || user?.email}</p>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div>
            <label className="label-text" htmlFor="username">
              <span className="inline-flex items-center gap-1.5">
                <User size={14} className="text-indigo-400" />
                Username
              </span>
            </label>
            <input
              id="username"
              className="input-field"
              value={form.username}
              onChange={(e) => setForm((prev) => ({ ...prev, username: e.target.value }))}
              placeholder="Your username"
            />
          </div>
          <div>
            <label className="label-text" htmlFor="email">
              <span className="inline-flex items-center gap-1.5">
                <Mail size={14} className="text-indigo-400" />
                Email
              </span>
            </label>
            <input
              id="email"
              className="input-field"
              type="email"
              value={form.email}
              onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
              placeholder="your@email.com"
            />
          </div>
          <button className="btn-primary w-full sm:w-auto" disabled={saving} type="submit">
            <Save size={16} />
            {saving ? "Saving..." : "Save Profile"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ProfilePage;
