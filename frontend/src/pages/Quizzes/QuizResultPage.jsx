import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Trophy, CheckCircle, XCircle } from "lucide-react";
import quizService from "../../services/quizService";
import Spinner from "../../components/common/Spinner";

const QuizResultPage = () => {
  const { quizId } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await quizService.getQuizResults(quizId);
        setResult(res?.data);
      } catch (err) {
        toast.error(err?.error || err?.message || "Failed to load results");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [quizId]);

  if (loading) return <Spinner />;
  if (!result) return <p className="text-slate-500 text-center py-12">No result found.</p>;

  const score = result.quiz?.score ?? 0;
  const isPassing = score >= 60;

  return (
    <div className="page-shell max-w-3xl mx-auto">
      <h1 className="page-title">Quiz Results</h1>

      <div className="card p-8 text-center relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-30"
          style={{
            background: isPassing
              ? "radial-gradient(circle at top, rgba(99,102,241,0.15), transparent 60%)"
              : "radial-gradient(circle at top, rgba(245,158,11,0.12), transparent 60%)",
          }}
        />
        <div className="relative">
          <div
            className={`inline-flex items-center justify-center w-24 h-24 rounded-full mb-4 ${
              isPassing ? "bg-indigo-50 text-indigo-600" : "bg-amber-50 text-amber-600"
            }`}
          >
            <Trophy size={40} strokeWidth={1.5} />
          </div>
          <p className="text-5xl font-bold text-slate-900 tabular-nums stat-counter">{score}%</p>
          <p className="text-sm text-slate-500 mt-2">{result.quiz?.totalQuestions} questions total</p>
          <p
            className={`mt-3 text-sm font-bold ${
              isPassing ? "text-indigo-600" : "text-amber-600"
            }`}
          >
            {isPassing ? "Great job!" : "Keep practicing!"}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {result.results?.map((item) => (
          <div
            key={item.questionIndex}
            className={`card p-5 border-l-4 transition-shadow hover:shadow-md ${
              item.isCorrect ? "border-l-indigo-500" : "border-l-red-400"
            }`}
          >
            <div className="flex items-start gap-3">
              {item.isCorrect ? (
                <CheckCircle size={20} className="text-indigo-500 shrink-0 mt-0.5" />
              ) : (
                <XCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
              )}
              <div className="space-y-2 min-w-0">
                <p className="font-medium text-slate-900">{item.question}</p>
                <p className="text-sm text-slate-600">
                  Your answer: <span className="font-medium">{item.selectedAnswer || "Not answered"}</span>
                </p>
                {!item.isCorrect && (
                  <p className="text-sm text-indigo-700">
                    Correct answer: <span className="font-medium">{item.correctAnswer}</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuizResultPage;
