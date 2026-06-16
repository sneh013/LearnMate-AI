import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { ChevronLeft, ChevronRight, Eye, EyeOff, Star, CheckCircle, BookOpen } from "lucide-react";
import flashcardService from "../../services/flashcardService";
import Spinner from "../../components/common/Spinner";
import EmptyState from "../../components/common/EmptyState";

const FlashcardPage = () => {
  const { id } = useParams();
  const [set, setSet] = useState(null);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await flashcardService.getFlashcardsforDocument(id);
        setSet((res?.data || [])[0] || null);
      } catch (err) {
        toast.error(err?.error || err?.message || "Failed to fetch flashcards");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const cards = useMemo(() => set?.cards || [], [set]);
  const currentCard = cards[index];
  const progress = cards.length ? ((index + 1) / cards.length) * 100 : 0;

  const next = () => {
    setShowAnswer(false);
    setIndex((prev) => (cards.length ? (prev + 1) % cards.length : 0));
  };

  const prev = () => {
    setShowAnswer(false);
    setIndex((prev) => (cards.length ? (prev - 1 + cards.length) % cards.length : 0));
  };

  const toggleStar = async () => {
    if (!currentCard?._id) return;
    try {
      const res = await flashcardService.toggleStar(currentCard._id);
      setSet(res?.data);
    } catch (err) {
      toast.error(err?.error || err?.message || "Failed to star card");
    }
  };

  const markReviewed = async () => {
    if (!currentCard?._id) return;
    try {
      const res = await flashcardService.reviewFlashcard(currentCard._id, index);
      setSet(res?.data);
      toast.success("Review saved");
    } catch (err) {
      toast.error(err?.error || err?.message || "Failed to save review");
    }
  };

  if (loading) return <Spinner />;
  if (!set || cards.length === 0) {
    return (
      <EmptyState
        icon={BookOpen}
        title="No flashcards found"
        description="Generate flashcards from this document's AI Actions tab."
      />
    );
  }

  return (
    <div className="page-shell max-w-2xl mx-auto">
      <div className="flex items-center justify-between">
        <h1 className="page-title">Flashcards</h1>
        <span className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full ring-1 ring-indigo-100">
          {index + 1} / {cards.length}
        </span>
      </div>

      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%`, background: "linear-gradient(90deg, #6366f1, #8b5cf6)" }}
        />
      </div>

      <div className="w-full h-[320px] md:h-[360px] perspective-[1200px]">
        <button type="button" onClick={() => setShowAnswer((v) => !v)} className="relative w-full h-full group">
          <div
            className={`absolute inset-0 transition-transform duration-500 ease-in-out [transform-style:preserve-3d] ${
              showAnswer ? "[transform:rotateY(180deg)]" : ""
            }`}
          >
            <div className="absolute inset-0 card p-8 flex flex-col justify-center [backface-visibility:hidden] group-hover:shadow-lg transition-shadow">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-4">Question</p>
              <p className="text-xl font-medium text-slate-900 leading-relaxed">{currentCard.question}</p>
              <p className="mt-6 text-xs text-slate-400">Tap to reveal answer</p>
            </div>
            <div
              className="absolute inset-0 rounded-2xl text-white shadow-xl p-8 flex flex-col justify-center [backface-visibility:hidden] [transform:rotateY(180deg)]"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
            >
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-200 mb-4">Answer</p>
              <p className="text-xl font-medium leading-relaxed">{currentCard.answer}</p>
            </div>
          </div>
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        <button className="btn-secondary" onClick={prev}>
          <ChevronLeft size={16} />
          Previous
        </button>
        <button className="btn-primary" onClick={() => setShowAnswer((v) => !v)}>
          {showAnswer ? <EyeOff size={16} /> : <Eye size={16} />}
          {showAnswer ? "Hide Answer" : "Show Answer"}
        </button>
        <button className="btn-secondary" onClick={next}>
          Next
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        <button className="btn-secondary" onClick={markReviewed}>
          <CheckCircle size={16} />
          Mark Reviewed
        </button>
        <button className="btn-secondary" onClick={toggleStar}>
          <Star size={16} />
          Toggle Star
        </button>
      </div>
    </div>
  );
};

export default FlashcardPage;
