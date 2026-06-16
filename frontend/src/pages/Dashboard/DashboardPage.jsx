import React, { useMemo, useState, useEffect } from "react";
import Spinner from "../../components/common/Spinner";
import RecentActivitySection from "../../components/dashboard/RecentActivitySection";
import PageHeader from "../../components/common/PageHeader";
import progressService from "../../services/progressService";
import { buildRecentActivities } from "../../utils/recentActivity";
import toast from "react-hot-toast";
import { FileText, BookOpen, BrainCircuit, TrendingUp } from "lucide-react";

const StatCard = ({ label, value, icon: Icon, gradient, glow }) => (
  <div className="group relative overflow-hidden rounded-2xl border border-slate-200/60 bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-500/10">
    <div
      className={`absolute -right-8 -top-8 h-32 w-32 rounded-full opacity-20 blur-2xl transition-opacity duration-300 group-hover:opacity-40 ${glow}`}
    />
    <div className="relative flex items-start justify-between">
      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">{label}</p>
        <p className="stat-counter text-4xl md:text-5xl font-bold text-slate-900 tabular-nums tracking-tight">
          {value}
        </p>
      </div>
      <div
        className={`flex h-14 w-14 items-center justify-center rounded-2xl text-white shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}
        style={{ background: gradient, boxShadow: "0 8px 24px -6px rgba(99, 102, 241, 0.45)" }}
      >
        <Icon size={24} strokeWidth={2} />
      </div>
    </div>
    <div
      className="relative mt-5 h-1.5 rounded-full overflow-hidden bg-slate-100"
    >
      <div
        className="h-full rounded-full transition-all duration-500 group-hover:w-full w-3/4"
        style={{ background: gradient }}
      />
    </div>
  </div>
);

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const data = await progressService.getDashboardData();
        setDashboardData(data?.data);
      } catch (error) {
        toast.error("Failed to fetch dashboard data");
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const recentActivities = useMemo(
    () => buildRecentActivities(dashboardData?.recentActivity),
    [dashboardData?.recentActivity]
  );

  if (loading) return <Spinner />;

  if (!dashboardData || !dashboardData.overview) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-indigo-50 mb-4">
            <TrendingUp className="w-8 h-8 text-indigo-500" />
          </div>
          <p className="text-slate-600 text-sm">No dashboard data available.</p>
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: "Total Documents",
      value: dashboardData.overview.totalDocuments,
      icon: FileText,
      gradient: "linear-gradient(135deg, #6366f1, #06b6d4)",
      glow: "bg-indigo-400",
    },
    {
      label: "Total Flashcards",
      value: dashboardData.overview.totalFlashcardSets,
      icon: BookOpen,
      gradient: "linear-gradient(135deg, #8b5cf6, #6366f1)",
      glow: "bg-violet-400",
    },
    {
      label: "Total Quizzes",
      value: dashboardData.overview.totalQuizzes,
      icon: BrainCircuit,
      gradient: "linear-gradient(135deg, #06b6d4, #10b981)",
      glow: "bg-cyan-400",
    },
  ];

  return (
    <div className="page-shell">
      <PageHeader
        title="Dashboard"
        subtitle="Track your learning progress and activity"
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      <RecentActivitySection activities={recentActivities} />
    </div>
  );
};

export default DashboardPage;
