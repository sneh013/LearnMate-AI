import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Send } from "lucide-react";
import quizService from "../../services/quizService";
import Spinner from "../../components/common/Spinner";

const QuizTakePage = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        const res = await quizService.getQuizById(quizId);
        setQuiz(res?.data);
      } catch (err) {
        toast.error(err?.error || err?.message || "Failed to load quiz");
      } finally {
        setLoading(false);
      }
    };
    loadQuiz();
  }, [quizId]);

  const answeredCount = Object.keys(answers).length;
  const progress = quiz?.questions?.length
    ? Math.round((answeredCount / quiz.questions.length) * 100)
    : 0;

  const onSubmit = async () => {
    const payload = Object.entries(answers).map(([questionIndex, selectedAnswer]) => ({
      questionIndex: Number(questionIndex),
      selectedAnswer,
    }));

    if (!payload.length) {
      toast.error("Answer at least one question");
      return;
    }

    try {
      setSubmitting(true);
      await quizService.submitQuiz(quizId, payload);
      toast.success("Quiz submitted");
      navigate(`/quizzes/${quizId}/results`);
    } catch (err) {
      toast.error(err?.error || err?.message || "Failed to submit quiz");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner />;
  if (!quiz) return <p className="text-slate-500 text-center py-12">Quiz not found.</p>;

  return (
    <div className="page-shell max-w-3xl mx-auto">
      <div className="space-y-2">
        <h1 className="page-title">{quiz.title}</h1>
        <p className="text-sm text-slate-500">
          {answeredCount} of {quiz.questions.length} questions answered
        </p>
      </div>

      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{ width: `${progress}%`, background: "linear-gradient(90deg, #6366f1, #06b6d4)" }}
        />
      </div>

      {quiz.questions.map((question, idx) => (
        <div key={idx} className="card p-5 space-y-3 hover:shadow-md transition-shadow">
          <p className="font-semibold text-slate-900">
            <span
              className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-white text-sm font-bold mr-2 shadow-sm"
              style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}
            >
              {idx + 1}
            </span>
            {question.question}
          </p>
          <div className="space-y-2 pl-10">
            {question.options.map((option) => {
              const selected = answers[idx] === option;
              return (
                <label
                  key={option}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border text-sm cursor-pointer transition-all duration-200 ${
                    selected
                      ? "border-indigo-400 bg-indigo-50 text-indigo-900 ring-2 ring-indigo-200/60 shadow-sm"
                      : "border-slate-200 hover:border-indigo-200 hover:bg-slate-50 text-slate-700"
                  }`}
                >
                  <input
                    type="radio"
                    name={`q-${idx}`}
                    value={option}
                    checked={selected}
                    onChange={() => setAnswers((prev) => ({ ...prev, [idx]: option }))}
                    className="accent-indigo-600"
                  />
                  {option}
                </label>
              );
            })}
          </div>
        </div>
      ))}

      <button className="btn-primary w-full sm:w-auto" disabled={submitting} onClick={onSubmit}>
        <Send size={16} />
        {submitting ? "Submitting..." : "Submit Quiz"}
      </button>
    </div>
  );
};

export default QuizTakePage;
