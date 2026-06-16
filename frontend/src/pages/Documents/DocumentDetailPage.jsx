import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Document, Page, pdfjs } from "react-pdf";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import {
  ArrowLeft,
  Bot,
  Brain,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileText,
  Fullscreen,
  Layers,
  MessageCircle,
  Sparkles,
  Trash2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import documentService from "../../services/documentService";
import aiService from "../../services/aiService";
import flashcardService from "../../services/flashcardService";
import quizService from "../../services/quizService";
import Spinner from "../../components/common/Spinner";
import ConfirmDialog from "../../components/common/ConfirmDialog";
import { BASE_URL } from "../../utils/apiPaths";
import "react-pdf/dist/Page/AnnotationLayer.css";
import "react-pdf/dist/Page/TextLayer.css";

pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

const TABS = ["content", "chat", "ai_actions", "flashcards", "quizzes"];

const formatBytes = (bytes = 0) => {
  if (!bytes) return "0 B";
  const units = ["B", "KB", "MB", "GB"];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;
  return `${value.toFixed(value > 10 ? 0 : 1)} ${units[index]}`;
};

const formatDate = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleString();
};

const DocumentDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const viewerRef = useRef(null);
  const chatListRef = useRef(null);

  const [activeTab, setActiveTab] = useState("content");
  const [documentData, setDocumentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);

  const [summary, setSummary] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [chatMessages, setChatMessages] = useState([]);

  const [numPages, setNumPages] = useState(0);
  const [pageNumber, setPageNumber] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [pdfLoading, setPdfLoading] = useState(true);
  const [pdfError, setPdfError] = useState("");
  const [pdfUrlIndex, setPdfUrlIndex] = useState(0);

  const [flashcardSet, setFlashcardSet] = useState(null);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [showFlashAnswer, setShowFlashAnswer] = useState(false);

  const [quizzes, setQuizzes] = useState([]);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [timer, setTimer] = useState(600);
  const [quizToDelete, setQuizToDelete] = useState(null);
  const [deletingQuizId, setDeletingQuizId] = useState(null);

  const fileUrl = documentData?.filePath;
  const pdfUrlCandidates = useMemo(() => {
    if (!fileUrl) return [];

    if (/^https?:\/\//i.test(fileUrl)) {
      const candidates = [fileUrl];
      try {
        const parsed = new URL(fileUrl);
        const pathname = parsed.pathname || "";
        if (pathname.startsWith("/uploads/") && !pathname.startsWith("/uploads/documents/")) {
          const fileName = pathname.split("/").pop();
          if (fileName) {
            candidates.push(`${parsed.origin}/uploads/documents/${fileName}`);
          }
        }
      } catch (_error) {
        // Keep original URL if parsing fails.
      }
      return [...new Set(candidates.map((item) => encodeURI(item)))];
    }

    const clean = fileUrl.startsWith("/") ? fileUrl : `/${fileUrl}`;
    const candidates = [`${BASE_URL}${clean}`];

    // Backward compatibility for old records saved as /uploads/<filename>.
    if (clean.startsWith("/uploads/") && !clean.startsWith("/uploads/documents/")) {
      const fileName = clean.split("/").pop();
      if (fileName) {
        candidates.push(`${BASE_URL}/uploads/documents/${fileName}`);
      }
    }

    return [...new Set(candidates.map((item) => encodeURI(item)))];
  }, [fileUrl]);
  const resolvedPdfUrl = pdfUrlCandidates[pdfUrlIndex] || "";
  const pdfFile = useMemo(
    () => (resolvedPdfUrl ? { url: resolvedPdfUrl, withCredentials: false } : null),
    [resolvedPdfUrl]
  );
  const currentFlashcard = flashcardSet?.cards?.[flashcardIndex];
  const quizProgress = activeQuiz?.questions?.length
    ? Math.round((Object.keys(quizAnswers).length / activeQuiz.questions.length) * 100)
    : 0;

  useEffect(() => {
    const loadDocumentData = async () => {
      try {
        const res = await documentService.getDocumentById(id);
        setDocumentData(res?.data);
      } catch (err) {
        toast.error(err?.error || err?.message || "Failed to fetch document");
      } finally {
        setLoading(false);
      }
    };
    loadDocumentData();
  }, [id]);

  useEffect(() => {
    if (activeTab === "chat") {
      aiService
        .getChatHistory(id)
        .then((res) => {
          const history = Array.isArray(res?.data) ? res.data : [];
          setChatMessages(history);
        })
        .catch(() => {
          setChatMessages([]);
        });
    }
  }, [activeTab, id]);

  useEffect(() => {
    if (activeTab === "flashcards") {
      flashcardService
        .getFlashcardsforDocument(id)
        .then((res) => {
          const set = Array.isArray(res?.data) ? res.data[0] : null;
          setFlashcardSet(set || null);
          setFlashcardIndex(0);
          setShowFlashAnswer(false);
        })
        .catch(() => {
          setFlashcardSet(null);
        });
    }
  }, [activeTab, id]);

  useEffect(() => {
    if (activeTab === "quizzes") {
      quizService
        .getQuizzesForDocument(id)
        .then((res) => {
          const quizList = Array.isArray(res?.data) ? res.data : [];
          setQuizzes(quizList);
        })
        .catch(() => {
          setQuizzes([]);
        });
    }
  }, [activeTab, id]);

  useEffect(() => {
    if (activeTab !== "quizzes" || !activeQuiz || quizResult) return undefined;
    const interval = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeTab, activeQuiz, quizResult]);

  useEffect(() => {
    if (chatListRef.current) {
      chatListRef.current.scrollTop = chatListRef.current.scrollHeight;
    }
  }, [chatMessages]);

  useEffect(() => {
    if (!resolvedPdfUrl) return;
    // Debug helper to verify URL passed to react-pdf.
    console.log("PDF URL passed to react-pdf:", resolvedPdfUrl);
    fetch(resolvedPdfUrl, { method: "HEAD" })
      .then((response) => {
        console.log("PDF URL HEAD status:", response.status, response.ok);
      })
      .catch((error) => {
        console.error("PDF URL HEAD request failed:", error);
      });
  }, [resolvedPdfUrl]);

  useEffect(() => {
    setPdfUrlIndex(0);
    setPdfError("");
    setPdfLoading(true);
    setPageNumber(1);
    setNumPages(0);
  }, [id, fileUrl]);

  const aiCards = useMemo(
    () => [
      {
        key: "summary",
        title: "Generate Summary",
        description: "Create concise notes from this document instantly.",
        icon: FileText,
        gradient: "from-indigo-500 to-violet-500",
        action: async () => {
          const data = await aiService.generateSummary(id);
          setSummary(data?.summary || "");
          setActiveTab("content");
          toast.success("Summary generated");
        },
      },
      {
        key: "flashcards",
        title: "Generate Flashcards",
        description: "Build smart Q&A cards for revision and memory.",
        icon: Layers,
        gradient: "from-cyan-500 to-blue-500",
        action: async () => {
          await aiService.generateFlashcards(id, { count: 10 });
          toast.success("Flashcards generated");
          setActiveTab("flashcards");
        },
      },
      {
        key: "quiz",
        title: "Generate Quiz",
        description: "Create MCQ test sets to evaluate understanding.",
        icon: ClipboardCheck,
        gradient: "from-violet-500 to-fuchsia-500",
        action: async () => {
          await aiService.generateQuiz(id, { numQuestions: 5 });
          toast.success("Quiz generated");
          setActiveTab("quizzes");
        },
      },
      {
        key: "ask",
        title: "Ask AI",
        description: "Chat with your document in natural language.",
        icon: MessageCircle,
        gradient: "from-amber-500 to-orange-500",
        action: async () => setActiveTab("chat"),
      },
    ],
    [id]
  );

  const runCardAction = async (cardAction) => {
    try {
      setWorking(true);
      await cardAction();
    } catch (err) {
      toast.error(err?.error || err?.message || "Action failed");
    } finally {
      setWorking(false);
    }
  };

  const sendChat = async (text) => {
    const message = text?.trim();
    if (!message) return;

    const optimisticUser = { role: "user", content: message };
    setChatMessages((prev) => [...prev, optimisticUser]);
    setChatInput("");

    try {
      setWorking(true);
      const res = await aiService.chat(id, message);
      const answer = res?.data?.answer || "I could not generate a response.";
      setChatMessages((prev) => [...prev, { role: "assistant", content: answer }]);
    } catch (err) {
      toast.error(err?.error || err?.message || "Failed to send chat");
    } finally {
      setWorking(false);
    }
  };

  const onPdfLoadSuccess = ({ numPages: total }) => {
    setNumPages(total);
    setPdfLoading(false);
    setPdfError("");
  };

  const goToPrevPage = () => {
    setPageNumber((prev) => Math.max(prev - 1, 1));
  };

  const goToNextPage = () => {
    setPageNumber((prev) => Math.min(prev + 1, numPages));
  };

  const toggleFullscreen = async () => {
    if (!viewerRef.current) return;
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    await viewerRef.current.requestFullscreen();
  };

  const nextFlashcard = () => {
    if (!flashcardSet?.cards?.length) return;
    setShowFlashAnswer(false);
    setFlashcardIndex((prev) => (prev + 1) % flashcardSet.cards.length);
  };

  const prevFlashcard = () => {
    if (!flashcardSet?.cards?.length) return;
    setShowFlashAnswer(false);
    setFlashcardIndex((prev) => (prev - 1 + flashcardSet.cards.length) % flashcardSet.cards.length);
  };

  const startQuiz = async (quizId) => {
    try {
      setWorking(true);
      const res = await quizService.getQuizById(quizId);
      setActiveQuiz(res?.data || null);
      setQuizAnswers({});
      setQuizResult(null);
      setTimer(600);
    } catch (err) {
      toast.error(err?.error || err?.message || "Failed to load quiz");
    } finally {
      setWorking(false);
    }
  };

  const confirmDeleteQuiz = async () => {
    if (!quizToDelete?._id) return;

    try {
      setDeletingQuizId(quizToDelete._id);
      await quizService.deleteQuiz(quizToDelete._id);
      setQuizzes((prev) => prev.filter((q) => q._id !== quizToDelete._id));

      if (activeQuiz?._id === quizToDelete._id) {
        setActiveQuiz(null);
        setQuizAnswers({});
        setQuizResult(null);
      }

      toast.success("Quiz deleted");
      setQuizToDelete(null);
    } catch (err) {
      toast.error(err?.error || err?.message || "Failed to delete quiz");
    } finally {
      setDeletingQuizId(null);
    }
  };

  const submitQuiz = async () => {
    if (!activeQuiz?._id) return;
    const payload = Object.entries(quizAnswers).map(([questionIndex, selectedAnswer]) => ({
      questionIndex: Number(questionIndex),
      selectedAnswer,
    }));
    if (!payload.length) {
      toast.error("Please answer at least one question");
      return;
    }
    try {
      setWorking(true);
      const res = await quizService.submitQuiz(activeQuiz._id, payload);
      setQuizResult(res?.data || null);
      toast.success("Quiz submitted");
    } catch (err) {
      toast.error(err?.error || err?.message || "Failed to submit quiz");
    } finally {
      setWorking(false);
    }
  };

  if (loading) return <Spinner />;
  if (!documentData) return <p>Document not found.</p>;

  return (
    <div className="space-y-6 pb-10 -mx-2 md:mx-0">
      <section className="sticky top-0 z-30 glass-panel border-b border-slate-200/60 -mx-6 px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-2">
            <button
              onClick={() => navigate("/documents")}
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600 transition-colors"
            >
              <ArrowLeft size={16} />
              Back to Documents
            </button>
            <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight">{documentData.title}</h1>
            <div className="flex flex-wrap items-center gap-2 text-xs md:text-sm">
              <span className="badge-emerald">
                {documentData.status}
              </span>
              <span className="text-slate-500">Uploaded: {formatDate(documentData.uploadDate || documentData.createdAt)}</span>
              <span className="text-slate-500">Size: {formatBytes(documentData.fileSize)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a href={resolvedPdfUrl} download className="btn-secondary">
              <Download size={16} />
              Download
            </a>
            <a href={resolvedPdfUrl} target="_blank" rel="noreferrer" className="btn-secondary">
              <ExternalLink size={16} />
              Open
            </a>
            <Link to={`/documents/${id}/flashcards`} className="btn-primary">
              <Brain size={16} />
              Practice
            </Link>
          </div>
        </div>
      </section>

      <section className="card p-1.5 shadow-md shadow-indigo-500/5">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-1.5">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={activeTab === tab ? "tab-btn-active" : "tab-btn-inactive"}
            >
              {tab.replace("_", " ").replace(/\b\w/g, (char) => char.toUpperCase())}
            </button>
          ))}
        </div>
      </section>

      {activeTab === "content" && (
        <section className="space-y-4">
          <div className="card p-4 md:p-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 mb-4">
              <div className="flex items-center gap-1.5">
                <button className="toolbar-btn" disabled={pageNumber <= 1} onClick={goToPrevPage}>
                  <ChevronLeft size={16} />
                </button>
                <button className="toolbar-btn" disabled={!numPages || pageNumber >= numPages} onClick={goToNextPage}>
                  <ChevronRight size={16} />
                </button>
                <span className="text-sm font-medium text-slate-600 px-3 py-1.5 bg-slate-50 rounded-lg">
                  Page {pageNumber} / {numPages || "-"}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button className="toolbar-btn" onClick={() => setZoom((z) => Math.max(0.7, z - 0.1))}>
                  <ZoomOut size={16} />
                </button>
                <span className="text-sm font-medium text-slate-600 w-14 text-center tabular-nums">{Math.round(zoom * 100)}%</span>
                <button className="toolbar-btn" onClick={() => setZoom((z) => Math.min(2.5, z + 0.1))}>
                  <ZoomIn size={16} />
                </button>
                <button className="toolbar-btn" onClick={toggleFullscreen}>
                  <Fullscreen size={16} />
                </button>
              </div>
            </div>

            <div
              ref={viewerRef}
              className="rounded-xl border border-slate-200/80 bg-slate-50/80 min-h-[70vh] flex items-center justify-center p-3 overflow-auto"
            >
              {pdfLoading && !pdfError && (
                <div className="absolute text-sm text-slate-500">Loading PDF...</div>
              )}
              {!pdfError && pdfFile ? (
                <Document
                  file={pdfFile}
                  onLoadSuccess={onPdfLoadSuccess}
                  onLoadError={(error) => {
                    const nextUrlIndex = pdfUrlIndex + 1;
                    if (nextUrlIndex < pdfUrlCandidates.length) {
                      console.warn("react-pdf load failed, retrying with fallback URL");
                      setPdfUrlIndex(nextUrlIndex);
                      setPageNumber(1);
                      return;
                    }

                    setPdfLoading(false);
                    setPdfError(error?.message || "Failed to load PDF file");
                    console.error("react-pdf load error:", error);
                    toast.error("Unable to load PDF in viewer");
                  }}
                >
                  <Page
                    key={pageNumber}
                    pageNumber={pageNumber}
                    scale={zoom}
                    renderTextLayer
                    renderAnnotationLayer
                  />
                </Document>
              ) : (
                <div className="w-full h-[70vh] flex flex-col gap-3">
                  <div className="text-sm text-red-600">{pdfError}</div>
                  <iframe
                    title="PDF fallback preview"
                    src={resolvedPdfUrl}
                    className="w-full h-full rounded-lg border border-slate-200 bg-white"
                  />
                </div>
              )}
            </div>
          </div>

          {summary && (
            <div className="card p-6">
              <h2 className="text-lg font-semibold text-slate-900 mb-3 flex items-center gap-2">
                <Sparkles size={18} className="text-indigo-600" />
                AI Summary
              </h2>
              <p className="text-slate-700 whitespace-pre-wrap leading-relaxed text-sm">{summary}</p>
            </div>
          )}
        </section>
      )}

      {activeTab === "ai_actions" && (
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-5xl mx-auto w-full">
          {aiCards.map((card) => (
            <button
              key={card.key}
              disabled={working}
              onClick={() => runCardAction(card.action)}
              className="group text-left card-interactive p-6 disabled:opacity-60"
            >
              <div className={`inline-flex w-11 h-11 items-center justify-center rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-sm mb-3`}>
                <card.icon size={20} />
              </div>
              <h3 className="text-base font-semibold text-slate-900">{card.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{card.description}</p>
            </button>
          ))}
        </section>
      )}

      {activeTab === "chat" && (
        <section className="card h-[70vh] flex flex-col overflow-hidden">
          <div ref={chatListRef} className="flex-1 p-5 space-y-4 overflow-y-auto">
            {chatMessages.length === 0 && (
              <div className="h-full flex items-center justify-center text-center text-slate-500">
                <div className="space-y-3">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                    <Bot className="text-slate-400" size={28} />
                  </div>
                  <p className="text-sm">Start asking questions about this document.</p>
                </div>
              </div>
            )}
            {chatMessages.map((msg, idx) => (
              <div
                key={`${msg.role}-${idx}`}
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                  msg.role === "user" ? "ml-auto text-white shadow-md" : "bg-slate-100 text-slate-800"
                }`}
                style={msg.role === "user" ? { background: "linear-gradient(135deg, #6366f1, #8b5cf6)" } : undefined}
              >
                {msg.content}
              </div>
            ))}
          </div>
          <div className="border-t border-slate-100 p-5 space-y-3 bg-slate-50/50">
            <div className="flex flex-wrap gap-2">
              {[
                "Summarize this document in 5 bullets",
                "What are the key concepts?",
                "Give me exam questions from this PDF",
              ].map((question) => (
                <button
                  key={question}
                  className="text-xs md:text-sm px-3 py-1.5 rounded-full bg-white border border-slate-200 text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                  onClick={() => sendChat(question)}
                >
                  {question}
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && sendChat(chatInput)}
                placeholder="Ask anything about this document..."
                className="input-field flex-1"
              />
              <button
                onClick={() => sendChat(chatInput)}
                disabled={working}
                className="btn-primary shrink-0"
              >
                Send
              </button>
            </div>
          </div>
        </section>
      )}

      {activeTab === "flashcards" && (
        <section className="space-y-4">
          {!flashcardSet?.cards?.length ? (
            <div className="card p-10 text-center text-slate-500 text-sm">
              No flashcards yet. Generate from AI Actions tab.
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                  Card {flashcardIndex + 1} of {flashcardSet.cards.length}
                </span>
              </div>
              <div className="w-full h-[360px] perspective-[1200px]">
                <button
                  onClick={() => setShowFlashAnswer((prev) => !prev)}
                  className="relative w-full h-full"
                >
                  <div
                    className={`absolute inset-0 transition-transform duration-500 [transform-style:preserve-3d] ${
                      showFlashAnswer ? "[transform:rotateY(180deg)]" : ""
                    }`}
                  >
                    <div className="absolute inset-0 card p-8 [backface-visibility:hidden] shadow-md">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">Question</p>
                      <p className="text-lg font-medium text-slate-900">{currentFlashcard?.question}</p>
                    </div>
                    <div className="absolute inset-0 rounded-2xl text-white shadow-lg p-8 [backface-visibility:hidden] [transform:rotateY(180deg)]" style={{ background: "linear-gradient(135deg, #6366f1, #8b5cf6)" }}>
                      <p className="text-xs font-semibold uppercase tracking-wider text-indigo-200 mb-3">Answer</p>
                      <p className="text-lg">{currentFlashcard?.answer}</p>
                    </div>
                  </div>
                </button>
              </div>
              <div className="flex items-center justify-between gap-4">
                <button onClick={prevFlashcard} className="btn-secondary">Previous</button>
                <div className="h-2 flex-1 max-w-xs bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-300" style={{ width: `${((flashcardIndex + 1) / flashcardSet.cards.length) * 100}%`, background: "linear-gradient(90deg, #6366f1, #8b5cf6)" }} />
                </div>
                <button onClick={nextFlashcard} className="btn-secondary">Next</button>
              </div>
            </>
          )}
        </section>
      )}

      {activeTab === "quizzes" && (
        <section className="space-y-4">
          {!activeQuiz && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {quizzes.map((quiz) => (
                <div key={quiz._id} className="relative">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setQuizToDelete(quiz);
                    }}
                    disabled={deletingQuizId === quiz._id}
                    aria-label="Delete quiz"
                    className="absolute top-3 right-3 z-10 p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    <Trash2 size={16} strokeWidth={2} />
                  </button>
                  <button
                    type="button"
                    onClick={() => startQuiz(quiz._id)}
                    disabled={deletingQuizId === quiz._id}
                    className="w-full text-left card-interactive p-6 pr-14 disabled:opacity-60"
                  >
                    <p className="font-semibold text-slate-900">{quiz.title}</p>
                    <p className="text-sm text-slate-500 mt-1.5 flex items-center gap-1.5">
                      <ClipboardCheck size={14} />
                      {quiz.totalQuestions} questions
                    </p>
                  </button>
                </div>
              ))}
              {quizzes.length === 0 && (
                <div className="card p-10 text-center text-slate-500 text-sm md:col-span-2">
                  No quizzes found. Generate from AI Actions tab.
                </div>
              )}
            </div>
          )}

          {activeQuiz && (
            <div className="card p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-lg font-semibold text-slate-900">{activeQuiz.title}</h3>
                <div className="text-sm font-medium text-slate-600 bg-slate-100 px-3 py-1.5 rounded-lg tabular-nums">
                  Time Left: {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, "0")}
                </div>
              </div>
              <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                <div className="h-full rounded-full transition-all duration-300" style={{ width: `${quizProgress}%`, background: "linear-gradient(90deg, #6366f1, #06b6d4)" }} />
              </div>
              {activeQuiz.questions.map((question, qIndex) => (
                <div key={qIndex} className="rounded-xl border border-slate-200/80 p-5 hover:border-slate-300 transition-colors">
                  <p className="font-medium text-slate-900 mb-2">{qIndex + 1}. {question.question}</p>
                  <div className="space-y-2">
                    {question.options.map((option) => (
                      <label key={option} className="flex items-center gap-2 text-sm text-slate-700">
                        <input
                          type="radio"
                          name={`quiz-${qIndex}`}
                          checked={quizAnswers[qIndex] === option}
                          onChange={() => setQuizAnswers((prev) => ({ ...prev, [qIndex]: option }))}
                        />
                        {option}
                      </label>
                    ))}
                  </div>
                </div>
              ))}

              <div className="flex flex-wrap gap-2 pt-2">
                <button className="btn-primary" onClick={submitQuiz}>
                  Submit Quiz
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setActiveQuiz(null);
                    setQuizAnswers({});
                    setQuizResult(null);
                  }}
                >
                  Back to Quiz List
                </button>
              </div>

              {quizResult && (
                <div className="rounded-xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-violet-50/50 p-5">
                  <h4 className="font-semibold text-indigo-900">Score: {quizResult.score}%</h4>
                  <p className="text-sm text-indigo-700/80">
                    Correct: {quizResult.correctCount} / {quizResult.totalQuestions}
                  </p>
                </div>
              )}
            </div>
          )}
        </section>
      )}

      <ConfirmDialog
        open={Boolean(quizToDelete)}
        title="Delete quiz?"
        message="Are you sure you want to delete this quiz?"
        confirmLabel="Delete"
        cancelLabel="Cancel"
        loading={Boolean(deletingQuizId)}
        onConfirm={confirmDeleteQuiz}
        onCancel={() => {
          if (!deletingQuizId) setQuizToDelete(null);
        }}
      />
    </div>
  );
};

export default DocumentDetailPage;