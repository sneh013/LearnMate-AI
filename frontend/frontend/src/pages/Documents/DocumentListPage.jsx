import React, { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { FileText, Upload, Trash2, ExternalLink, CloudUpload } from "lucide-react";
import documentService from "../../services/documentService";
import Spinner from "../../components/common/Spinner";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";

const DocumentListPage = () => {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const loadDocuments = async () => {
    try {
      const data = await documentService.getDocuments();
      setDocuments(data || []);
    } catch (err) {
      toast.error(err?.error || err?.message || "Failed to load documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments();
  }, []);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!title || !file) {
      toast.error("Please provide title and PDF file");
      return;
    }

    const formData = new FormData();
    formData.append("title", title);
    formData.append("file", file);

    try {
      setUploading(true);
      await documentService.uploadDocument(formData);
      toast.success("Document uploaded");
      setTitle("");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
      await loadDocuments();
    } catch (err) {
      toast.error(err?.error || err?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await documentService.deleteDocument(id);
      setDocuments((prev) => prev.filter((doc) => doc._id !== id));
      toast.success("Document deleted");
    } catch (err) {
      toast.error(err?.error || err?.message || "Delete failed");
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const dropped = e.dataTransfer.files?.[0];
    if (dropped && dropped.type === "application/pdf") {
      setFile(dropped);
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="page-shell">
      <PageHeader
        title="Documents"
        subtitle="Upload and manage your learning materials"
      />

      <form onSubmit={handleUpload} className="space-y-5">
        <div
          className={`upload-zone ${isDragging ? "upload-zone-active" : ""}`}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <div className="flex flex-col items-center text-center mb-6 pointer-events-none">
            <div
              className="flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-lg mb-4"
              style={{
                background: "linear-gradient(135deg, #6366f1, #8b5cf6)",
                boxShadow: "0 8px 24px -6px rgba(99, 102, 241, 0.5)",
              }}
            >
              <CloudUpload size={28} strokeWidth={1.5} />
            </div>
            <h2 className="text-base font-bold text-slate-900">Upload your PDF</h2>
            <p className="text-sm text-slate-500 mt-1 max-w-sm">
              Drag and drop your file here, or use the fields below. PDF files only.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-4">
            <input
              className="input-field md:col-span-2"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Document title"
              required
            />
            <input
              ref={fileInputRef}
              className="input-field file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:text-indigo-700 file:bg-indigo-50 hover:file:bg-indigo-100"
              type="file"
              accept=".pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <button className="btn-primary" disabled={uploading} type="submit">
              <Upload size={16} />
              {uploading ? "Uploading..." : "Upload"}
            </button>
          </div>
          {file && (
            <p className="text-xs text-indigo-600 font-medium mt-3 text-center">
              Selected: {file.name}
            </p>
          )}
        </div>
      </form>

      <div className="space-y-3">
        {documents.map((doc) => (
          <div
            key={doc._id}
            className="card-interactive p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-md transition-transform duration-300 group-hover:scale-105"
                style={{ background: "linear-gradient(135deg, #6366f1, #06b6d4)" }}
              >
                <FileText size={22} strokeWidth={2} />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 truncate group-hover:text-indigo-700 transition-colors">
                  {doc.title}
                </p>
                <span
                  className={`badge-emerald mt-1.5 ${
                    doc.status === "processing"
                      ? "!bg-amber-50 !text-amber-700 !ring-amber-100"
                      : ""
                  } ${doc.status === "failed" ? "!bg-red-50 !text-red-700 !ring-red-100" : ""}`}
                >
                  {doc.status}
                </span>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Link to={`/documents/${doc._id}`} className="btn-secondary">
                <ExternalLink size={14} />
                Open
              </Link>
              <button onClick={() => handleDelete(doc._id)} className="btn-danger-outline">
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </div>
        ))}
        {documents.length === 0 && (
          <EmptyState
            icon={FileText}
            title="No documents yet"
            description="Upload your first PDF to start learning with AI-powered summaries, flashcards, and quizzes."
          />
        )}
      </div>
    </div>
  );
};

export default DocumentListPage;
