import React from "react";

const Spinner = () => (
  <div className="flex flex-col items-center justify-center py-16 gap-3">
    <div
      className="h-10 w-10 rounded-full border-2 border-indigo-200 border-t-indigo-600 animate-spin"
      aria-label="Loading"
    />
    <p className="text-sm text-slate-400 font-medium">Loading...</p>
  </div>
);

export default Spinner;
