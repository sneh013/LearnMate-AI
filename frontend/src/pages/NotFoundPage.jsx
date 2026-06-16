import React from "react";
import { Link } from "react-router-dom";
import { Home } from "lucide-react";

const NotFoundPage = () => (
  <div className="min-h-screen flex items-center justify-center mesh-bg px-4">
    <div className="text-center space-y-4">
      <p className="text-8xl font-black gradient-text">404</p>
      <h1 className="text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="text-slate-500 text-sm max-w-sm mx-auto">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link to="/dashboard" className="btn-primary inline-flex mt-4">
        <Home size={16} />
        Back to Dashboard
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
