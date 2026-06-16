import React from "react";

const EmptyState = ({ icon: Icon, title, description, className = "" }) => (
  <div className={`card flex flex-col items-center justify-center text-center px-6 py-14 ${className}`}>
    {Icon && (
      <div
        className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-lg"
        style={{
          background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
          boxShadow: "0 8px 24px -6px rgba(99, 102, 241, 0.45)",
        }}
      >
        <Icon size={28} strokeWidth={1.5} />
      </div>
    )}
    <p className="text-base font-bold text-slate-900">{title}</p>
    {description && (
      <p className="mt-2 max-w-sm text-sm text-slate-500 leading-relaxed">{description}</p>
    )}
  </div>
);

export default EmptyState;
