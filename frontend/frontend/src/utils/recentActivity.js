/**
 * Normalizes dashboard recentActivity payload into a flat list for the UI.
 * Replace or extend when a dedicated activity API is added.
 */
export const formatActivityDate = (value) => {
  if (!value) return "-";
  return new Date(value).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

export const buildRecentActivities = (recentActivity) => {
  if (!recentActivity) return [];

  const items = [];

  (recentActivity.documents || []).forEach((doc) => {
    if (!doc?._id) return;
    items.push({
      id: `doc-${doc._id}`,
      actionText: `Accessed Document: ${doc.title}`,
      timestamp: doc.lastAccessed || doc.updatedAt || doc.uploadDate || doc.createdAt,
      href: `/documents/${doc._id}`,
    });
  });

  (recentActivity.quizzes || []).forEach((quiz) => {
    if (!quiz?._id) return;
    const docId = quiz.documentId?._id || quiz.documentId;
    const actionText = quiz.completedAt
      ? `Completed Quiz: ${quiz.title}`
      : `Created Quiz: ${quiz.title}`;

    items.push({
      id: `quiz-${quiz._id}`,
      actionText,
      timestamp: quiz.completedAt || quiz.createdAt,
      href: docId ? `/documents/${docId}` : `/quizzes/${quiz._id}`,
    });
  });

  return items
    .sort((a, b) => new Date(b.timestamp || 0) - new Date(a.timestamp || 0))
    .slice(0, 8);
};
