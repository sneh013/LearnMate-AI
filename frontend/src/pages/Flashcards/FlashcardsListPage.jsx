import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { BookOpen, Trash2, ExternalLink, Layers } from "lucide-react";
import flashcardService from "../../services/flashcardService";
import Spinner from "../../components/common/Spinner";
import PageHeader from "../../components/common/PageHeader";
import EmptyState from "../../components/common/EmptyState";

const FlashcardsListPage = () => {
  const [sets, setSets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await flashcardService.getAllFlashcardSets();
        setSets(res?.data || []);
      } catch (err) {
        toast.error(err?.error || err?.message || "Failed to fetch flashcards");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const handleDelete = async (id) => {
    try {
      await flashcardService.deleteFlashcardSet(id);
      setSets((prev) => prev.filter((set) => set._id !== id));
      toast.success("Flashcard set deleted");
    } catch (err) {
      toast.error(err?.error || err?.message || "Delete failed");
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="page-shell">
      <PageHeader
        title="Flashcard Sets"
        subtitle="Review and practice your AI-generated flashcards"
      />

      <div className="space-y-3">
        {sets.map((set) => (
          <div
            key={set._id}
            className="card-interactive p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <Layers size={20} />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-slate-900 truncate">
                  {set.documentId?.title || "Untitled document"}
                </p>
                <p className="text-sm text-slate-500 mt-0.5">
                  {set.cards?.length || 0} cards
                </p>
              </div>
            </div>
            <div className="flex gap-2 shrink-0">
              <Link
                to={`/documents/${set.documentId?._id}/flashcards`}
                className="btn-secondary"
              >
                <ExternalLink size={14} />
                Open
              </Link>
              <button onClick={() => handleDelete(set._id)} className="btn-danger-outline">
                <Trash2 size={14} />
                Delete
              </button>
            </div>
          </div>
        ))}
        {sets.length === 0 && (
          <EmptyState
            icon={BookOpen}
            title="No flashcard sets yet"
            description="Generate flashcards from a document's AI Actions tab to start practicing."
          />
        )}
      </div>
    </div>
  );
};

export default FlashcardsListPage;
