import React, { useEffect, useRef, useState } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ArrowBigUp,
  ArrowBigDown,
  MessageSquare,
  Share2,
  Check,
} from 'lucide-react';
import ReviewThread, { countAllComments } from './ReviewThread';
import {
  FeeCalculator,
  PlacementChart,
  CapChecklist,
  MessMenuWidget,
  CetPredictor,
  CampusDirectionsCard,
  HostelWingInspector,
  BranchExplorer,
  FacilityTour,
} from './InteractiveTools';
import { LANGUAGES, UI_TEXT } from '../data/translations';

export default function ArtifactModal({
  artifact,
  initialPhotoIndex = 0,
  scrollToReviews = false,
  userVote,
  onVoteArtifact,
  reviewVotes,
  onVoteReview,
  onAddReview,
  onAddReply,
  checkedDocs,
  onToggleDoc,
  onResetDocs,
  onClose,
  lang = 'en',
  onChangeLang,
}) {
  const [photoIndex, setPhotoIndex] = useState(initialPhotoIndex);
  const [copied, setCopied] = useState(false);
  const reviewsRef = useRef(null);
  const backdropRef = useRef(null);
  const t = UI_TEXT[lang] || UI_TEXT.en;

  useEffect(() => {
    setPhotoIndex(initialPhotoIndex);
  }, [artifact.id, initialPhotoIndex]);

  useEffect(() => {
    if (scrollToReviews && reviewsRef.current) {
      const timer = setTimeout(() => {
        reviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [artifact.id, scrollToReviews]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const photos = artifact.photos || [];
  const activePhoto = photos[photoIndex] || photos[0];
  const displayVotes = artifact.upvotes + (userVote || 0);
  const totalComments = countAllComments(artifact.reviews);

  const handleShare = async () => {
    const url = `${window.location.origin}${window.location.pathname}#artifact=${artifact.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      ref={backdropRef}
      className="modal-backdrop"
      style={{ overflowAnchor: 'none' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label={artifact.title}
    >
      <div className="modal-container">
        <div className="modal-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span className="subreddit-tag" style={{ fontSize: 13 }}>
              {artifact.subreddit}
            </span>
            <span className={`flair-badge flair-${artifact.flairColor}`}>
              {artifact.flair}
            </span>
            <span className="verified-chip">
              <CheckCircle2 size={12} />
              {artifact.verifiedLabel}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {onChangeLang && (
              <div className="lang-switcher" aria-label="Language switcher">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    className={`lang-btn ${lang === l.code ? 'active' : ''}`}
                    onClick={() => onChangeLang(l.code)}
                  >
                    {l.short}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                reviewsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }
            >
              <MessageSquare size={13} /> {totalComments} {t.reviewsWord}
            </button>
            <button type="button" className="btn btn-sm" onClick={handleShare}>
              {copied ? <Check size={13} /> : <Share2 size={13} />}
              {copied ? t.linkCopied : t.shareWord}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={onClose}
              aria-label="Close artifact"
            >
              <X size={15} /> {t.closeWord}
            </button>
          </div>
        </div>

        <div className="modal-content">
          <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                background: 'var(--bg-subtle)',
                border: '1px solid var(--border)',
                borderRadius: 10,
                padding: '6px 8px',
              }}
            >
              <button
                type="button"
                className={`vote-btn ${userVote === 1 ? 'up-active' : ''}`}
                onClick={() => onVoteArtifact(artifact.id, 1)}
              >
                <ArrowBigUp size={20} fill={userVote === 1 ? 'currentColor' : 'none'} />
              </button>
              <span className="vote-count">{displayVotes}</span>
              <button
                type="button"
                className={`vote-btn ${userVote === -1 ? 'down-active' : ''}`}
                onClick={() => onVoteArtifact(artifact.id, -1)}
              >
                <ArrowBigDown size={20} fill={userVote === -1 ? 'currentColor' : 'none'} />
              </button>
            </div>

            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>
                {t.postedBy} {artifact.author} · {artifact.timestamp}
              </div>
              <h1 style={{ margin: '0 0 8px', fontSize: 21, fontWeight: 800, lineHeight: 1.3 }}>
                {artifact.title}
              </h1>
              <p style={{ margin: 0, fontSize: 14, color: 'var(--text-secondary)' }}>
                {artifact.summary}
              </p>
            </div>
          </div>

          {photos.length > 0 && activePhoto && (
            <div>
              <div className="gallery-main">
                <img src={activePhoto.src} alt={activePhoto.title} />
                {photos.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="gallery-nav prev"
                      onClick={() =>
                        setPhotoIndex((i) => (i - 1 + photos.length) % photos.length)
                      }
                      aria-label="Previous photo"
                    >
                      <ChevronLeft size={20} />
                    </button>
                    <button
                      type="button"
                      className="gallery-nav next"
                      onClick={() => setPhotoIndex((i) => (i + 1) % photos.length)}
                      aria-label="Next photo"
                    >
                      <ChevronRight size={20} />
                    </button>
                  </>
                )}
                <div className="gallery-caption">
                  <h4>
                    {activePhoto.title}{' '}
                    <span style={{ opacity: 0.75, fontWeight: 500, fontSize: 12 }}>
                      ({photoIndex + 1} / {photos.length})
                    </span>
                  </h4>
                  <p>{activePhoto.caption}</p>
                </div>
              </div>

              {photos.length > 1 && (
                <div className="gallery-thumbs">
                  {photos.map((photo, idx) => (
                    <button
                      key={photo.title}
                      type="button"
                      className={`gallery-thumb ${idx === photoIndex ? 'active' : ''}`}
                      onClick={() => setPhotoIndex(idx)}
                    >
                      <img src={photo.src} alt={photo.title} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="highlights-grid">
            {artifact.highlights.map((hl) => (
              <div key={hl.label} className="highlight-box">
                <span className="highlight-label">{hl.label}</span>
                <span className="highlight-value">{hl.value}</span>
              </div>
            ))}
          </div>

          {artifact.sections.map((sec) => (
            <section key={sec.heading} className="data-section">
              <h3>{sec.heading}</h3>

              {sec.type === 'table' && (
                <div className="table-scroll">
                  <table className="official-table">
                    <thead>
                      <tr>
                        {sec.columns.map((col) => (
                          <th key={col}>{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sec.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              style={{
                                fontWeight: cIdx === 0 || cIdx === row.length - 1 ? 600 : 400,
                              }}
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sec.type === 'bullets' && (
                <ul className="bullet-list">
                  {sec.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}

              {sec.note && <p className="section-note">{sec.note}</p>}
            </section>
          ))}

          {artifact.hasHostelInspector && <HostelWingInspector />}
          {artifact.hasMessMenu && <MessMenuWidget lang={lang} />}
          {artifact.hasCalculator && <FeeCalculator lang={lang} />}
          {artifact.hasPlacementChart && <PlacementChart lang={lang} />}
          {artifact.hasBranchExplorer && <BranchExplorer />}
          {artifact.hasPredictor && <CetPredictor lang={lang} />}
          {artifact.hasFacilityTour && <FacilityTour />}
          {artifact.hasDirections && <CampusDirectionsCard lang={lang} />}
          {artifact.hasChecklist && (
            <CapChecklist
              checkedIds={checkedDocs}
              onToggle={onToggleDoc}
              onReset={onResetDocs}
              lang={lang}
            />
          )}

          <div ref={reviewsRef}>
            <ReviewThread
              artifactTitle={artifact.flair}
              reviews={artifact.reviews}
              votes={reviewVotes}
              onVote={onVoteReview}
              onAddReview={(rev) => onAddReview(artifact.id, rev)}
              onAddReply={(commentId, reply) =>
                onAddReply(artifact.id, commentId, reply)
              }
              lang={lang}
              onChangeLang={onChangeLang}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
