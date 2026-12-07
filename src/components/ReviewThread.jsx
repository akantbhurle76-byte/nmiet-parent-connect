import React, { useMemo, useState } from 'react';
import {
  ArrowBigUp,
  ArrowBigDown,
  MessageSquare,
  Send,
  Star,
  Search,
  Minus,
  Plus,
} from 'lucide-react';
import { LANGUAGES, UI_TEXT, getLocalizedComment } from '../data/translations';

function CommentNode({
  comment,
  votes,
  onVote,
  onAddReply,
  depth = 0,
  t,
  lang,
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [replyOpen, setReplyOpen] = useState(false);
  const [replyAuthor, setReplyAuthor] = useState('');
  const [replyRole, setReplyRole] = useState('Parent');
  const [replyText, setReplyText] = useState('');

  const localized = getLocalizedComment(comment, lang);
  const userVote = votes[comment.id] || 0;
  const displayScore = comment.upvotes + userVote;

  const roleClass =
    comment.role === 'Parent'
      ? 'parent'
      : comment.role === 'Alumni'
      ? 'alumni'
      : '';

  const handleReplySubmit = (e) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onAddReply(comment.id, {
      id: `reply-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: replyAuthor.trim() || (replyRole === 'Parent' ? 'Parent_Guest' : 'NMIET_Student'),
      role: replyRole,
      meta: replyRole === 'Parent' ? 'Prospective Parent' : 'NMIET Student',
      timestamp: 'Just now',
      upvotes: 1,
      text: replyText.trim(),
      replies: [],
    });
    setReplyText('');
    setReplyOpen(false);
    setCollapsed(false);
  };

  return (
    <div className="comment-node" style={{ marginTop: depth === 0 ? 10 : 6 }}>
      <div className="comment-header">
        <button
          type="button"
          className="inline-action"
          onClick={() => setCollapsed((c) => !c)}
          title={collapsed ? 'Expand thread' : 'Collapse thread'}
          style={{ padding: 2 }}
        >
          {collapsed ? <Plus size={13} /> : <Minus size={13} />}
        </button>

        <span className="comment-author">u/{comment.author}</span>

        <span className={`role-pill ${roleClass}`}>{localized.displayRole || comment.role}</span>

        {localized.meta && (
          <span style={{ color: 'var(--text-muted)' }}>· {localized.meta}</span>
        )}

        {localized.flair && (
          <span
            style={{
              background: 'var(--bg-subtle)',
              border: '1px solid var(--border)',
              borderRadius: 999,
              padding: '1px 7px',
              fontSize: 10.5,
              fontWeight: 600,
            }}
          >
            {localized.flair}
          </span>
        )}

        {typeof comment.rating === 'number' && (
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 3,
              color: '#d97706',
              fontWeight: 700,
            }}
          >
            <Star size={12} fill="#d97706" /> {comment.rating}/5
          </span>
        )}

        <span style={{ color: 'var(--text-muted)' }}>· {comment.timestamp}</span>
      </div>

      {!collapsed && (
        <>
          <p className="comment-text">{localized.text}</p>

          <div className="comment-actions">
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
              <button
                type="button"
                className={`vote-btn ${userVote === 1 ? 'up-active' : ''}`}
                onClick={() => onVote(comment.id, 1)}
                aria-label="Upvote review"
              >
                <ArrowBigUp size={17} fill={userVote === 1 ? 'currentColor' : 'none'} />
              </button>
              <span style={{ fontWeight: 700, fontSize: 12, color: 'var(--text-primary)' }}>
                {displayScore}
              </span>
              <button
                type="button"
                className={`vote-btn ${userVote === -1 ? 'down-active' : ''}`}
                onClick={() => onVote(comment.id, -1)}
                aria-label="Downvote review"
              >
                <ArrowBigDown size={17} fill={userVote === -1 ? 'currentColor' : 'none'} />
              </button>
            </div>

            <button
              type="button"
              className="inline-action"
              onClick={() => setReplyOpen((r) => !r)}
            >
              <MessageSquare size={13} />
              {t.replyWord}
            </button>
          </div>

          {replyOpen && (
            <form
              onSubmit={handleReplySubmit}
              style={{
                marginTop: 10,
                padding: 10,
                borderRadius: 8,
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', gap: 8, marginBottom: 8, flexWrap: 'wrap' }}>
                <input
                  type="text"
                  className="form-input"
                  style={{ flex: 1, minWidth: 140 }}
                  placeholder={t.handlePlaceholder}
                  value={replyAuthor}
                  onChange={(e) => setReplyAuthor(e.target.value)}
                />
                <select
                  className="form-select"
                  style={{ width: 170 }}
                  value={replyRole}
                  onChange={(e) => setReplyRole(e.target.value)}
                >
                  <option value="Parent">{t.roleParent}</option>
                  <option value="Verified Student">{t.roleStudent}</option>
                  <option value="Alumni">{t.roleAlumni}</option>
                </select>
              </div>
              <textarea
                className="form-textarea"
                rows={2}
                placeholder={t.replyPlaceholder}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                required
              />
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 8 }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setReplyOpen(false)}
                >
                  {t.cancelWord}
                </button>
                <button type="submit" className="btn btn-sm btn-primary">
                  <Send size={12} /> {t.postReplyBtn}
                </button>
              </div>
            </form>
          )}

          {comment.replies && comment.replies.length > 0 && (
            <div className="comment-children">
              {comment.replies.map((child) => (
                <CommentNode
                  key={child.id}
                  comment={child}
                  votes={votes}
                  onVote={onVote}
                  onAddReply={onAddReply}
                  depth={depth + 1}
                  t={t}
                  lang={lang}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function countAllComments(comments) {
  return comments.reduce(
    (sum, item) => sum + 1 + countAllComments(item.replies || []),
    0
  );
}

export default function ReviewThread({
  artifactTitle,
  reviews,
  votes,
  onVote,
  onAddReview,
  onAddReply,
  lang = 'en',
  onChangeLang,
}) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const [sortBy, setSortBy] = useState('top');
  const [roleFilter, setRoleFilter] = useState('All');
  const [query, setQuery] = useState('');

  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('Verified Student');
  const [meta, setMeta] = useState('');
  const [rating, setRating] = useState(5);
  const [text, setText] = useState('');

  const totalCount = useMemo(() => countAllComments(reviews), [reviews]);

  const filteredReviews = useMemo(() => {
    let list = [...reviews];
    if (roleFilter !== 'All') {
      list = list.filter((r) => r.role === roleFilter);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (r) =>
          r.text.toLowerCase().includes(q) ||
          r.author.toLowerCase().includes(q) ||
          (r.meta && r.meta.toLowerCase().includes(q)) ||
          (r.replies || []).some((rep) => rep.text.toLowerCase().includes(q))
      );
    }
    if (sortBy === 'top') {
      list.sort(
        (a, b) =>
          b.upvotes + (votes[b.id] || 0) - (a.upvotes + (votes[a.id] || 0))
      );
    }
    return list;
  }, [reviews, roleFilter, query, sortBy, votes]);

  const handleSubmitReview = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAddReview({
      id: `rev-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      author: author.trim() || (role === 'Parent' ? 'Parent_Visitor' : 'NMIET_Senior'),
      role,
      meta:
        meta.trim() ||
        (role === 'Parent'
          ? 'Admission Parent'
          : role === 'Alumni'
          ? 'NMIET Alumni'
          : 'B.Tech Student'),
      rating: Number(rating),
      timestamp: 'Just now',
      upvotes: 1,
      flair: role === 'Parent' ? 'Parent Q&A' : 'Honest Review',
      text: text.trim(),
      replies: [],
    });
    setText('');
    setMeta('');
  };

  return (
    <div className="review-section" id="reviews-thread">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 14,
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 800 }}>
            {t.reviewsSectionTitle} ({totalCount})
          </h3>
          <span style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
            {t.reviewsSectionSub} {artifactTitle}
          </span>
        </div>
        {onChangeLang && (
          <div className="lang-switcher" aria-label="Review language switcher">
            {LANGUAGES.map((l) => (
              <button
                key={l.code}
                type="button"
                className={`lang-btn ${lang === l.code ? 'active' : ''}`}
                onClick={() => onChangeLang(l.code)}
                title={`Read reviews in ${l.label}`}
              >
                {l.short}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Composer */}
      <form className="composer-box" onSubmit={handleSubmitReview}>
        <div style={{ fontSize: 12.5, fontWeight: 700, marginBottom: 8 }}>
          {t.composerTitle}
        </div>
        <div className="composer-row">
          <input
            type="text"
            className="form-input"
            placeholder={t.handlePlaceholder}
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
          />
          <select
            className="form-select"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="Verified Student">{t.roleStudent}</option>
            <option value="Parent">{t.roleParent}</option>
            <option value="Alumni">{t.roleAlumni}</option>
          </select>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="text"
              className="form-input"
              placeholder={t.branchPlaceholder}
              value={meta}
              onChange={(e) => setMeta(e.target.value)}
            />
            <select
              className="form-select"
              style={{ width: 92 }}
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              aria-label="Star Rating"
            >
              <option value={5}>5 ★</option>
              <option value={4}>4 ★</option>
              <option value={3}>3 ★</option>
              <option value={2}>2 ★</option>
              <option value={1}>1 ★</option>
            </select>
          </div>
        </div>
        <textarea
          className="form-textarea"
          rows={3}
          placeholder={t.reviewTextPlaceholder}
          value={text}
          onChange={(e) => setText(e.target.value)}
          required
        />
        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
          <button type="submit" className="btn btn-primary btn-sm">
            <Send size={13} /> {t.postThreadBtn}
          </button>
        </div>
      </form>

      {/* Filter & Sort Controls */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 10,
          flexWrap: 'wrap',
          marginBottom: 12,
        }}
      >
        <div className="sort-pills">
          {[
            { key: 'All', label: t.roleAll },
            { key: 'Verified Student', label: t.roleStudent },
            { key: 'Parent', label: t.roleParent },
            { key: 'Alumni', label: t.roleAlumni },
          ].map((r) => (
            <button
              key={r.key}
              type="button"
              className={`pill ${roleFilter === r.key ? 'active' : ''}`}
              onClick={() => setRoleFilter(r.key)}
            >
              {r.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ position: 'relative' }}>
            <Search
              size={14}
              style={{
                position: 'absolute',
                left: 9,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              className="form-input"
              style={{ paddingLeft: 28, width: 185, fontSize: 12 }}
              placeholder={t.searchReviewsPlaceholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <select
            className="form-select"
            style={{ width: 130, fontSize: 12 }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="top">{t.sortTop}</option>
            <option value="new">{t.sortNew}</option>
          </select>
        </div>
      </div>

      {/* Comments List */}
      {filteredReviews.length === 0 ? (
        <div className="empty-state">
          <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 13.5 }}>
            {t.noReviewsMatch}
          </p>
        </div>
      ) : (
        <div>
          {filteredReviews.map((review) => (
            <div
              key={review.id}
              style={{
                borderBottom: '1px solid var(--border)',
                paddingBottom: 12,
              }}
            >
              <CommentNode
                comment={review}
                votes={votes}
                onVote={onVote}
                onAddReply={onAddReply}
                t={t}
                lang={lang}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
