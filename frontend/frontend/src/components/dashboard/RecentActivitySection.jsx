import React from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Clock,
  ArrowRight,
  FileText,
  ClipboardCheck,
} from "lucide-react";
import EmptyState from "../common/EmptyState";
import { formatActivityDate } from "../../utils/recentActivity";

const getActivityMeta = (activity) => {
  if (activity.id?.startsWith("doc-")) {
    return {
      icon: FileText,
      color: "text-indigo-600",
      bg: "bg-indigo-50 ring-indigo-100",
      dot: "bg-indigo-500",
      line: "from-indigo-500 to-violet-500",
    };
  }
  return {
    icon: ClipboardCheck,
    color: "text-cyan-600",
    bg: "bg-cyan-50 ring-cyan-100",
    dot: "bg-cyan-500",
    line: "from-cyan-500 to-emerald-500",
  };
};

const RecentActivitySection = ({ activities = [] }) => {
  return (
    <section className="card overflow-hidden">
      <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-white to-indigo-50/30">
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-md"
            style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
          >
            <Activity size={18} strokeWidth={2.5} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Recent Activity</h2>
            <p className="text-xs text-slate-500">Timeline of your learning journey</p>
          </div>
        </div>
      </div>

      {activities.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No recent activity yet"
          description="Upload documents or generate quizzes to see activity here."
          className="border-0 shadow-none rounded-none"
        />
      ) : (
        <div className="px-6 py-6">
          <div className="relative space-y-0">
            <div className="absolute left-[19px] top-3 bottom-3 w-0.5 bg-gradient-to-b from-indigo-200 via-violet-200 to-cyan-200" />
            {activities.map((activity, index) => {
              const meta = getActivityMeta(activity);
              const Icon = meta.icon;
              return (
                <div
                  key={activity.id}
                  className="relative flex gap-4 pb-6 last:pb-0 group"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <div
                    className={`relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-4 ring-white shadow-sm ${meta.bg}`}
                  >
                    <Icon size={16} className={meta.color} strokeWidth={2.5} />
                  </div>
                  <div
                    className="flex-1 min-w-0 rounded-xl border border-slate-100 bg-slate-50/50 p-4 transition-all duration-200 group-hover:bg-white group-hover:border-indigo-100 group-hover:shadow-md group-hover:shadow-indigo-500/5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 leading-snug">
                          {activity.actionText}
                        </p>
                        <p className="text-xs text-slate-500 mt-1.5 flex items-center gap-1.5">
                          <Clock size={12} className="text-slate-400" />
                          {formatActivityDate(activity.timestamp)}
                        </p>
                      </div>
                      <Link to={activity.href} className="link-action">
                        View
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};

export default RecentActivitySection;
