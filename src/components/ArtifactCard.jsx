import React from 'react';
import {
  ArrowBigUp,
  ArrowBigDown,
  MessageSquare,
  CheckCircle2,
  Images,
  ExternalLink,
} from 'lucide-react';
import { countAllComments } from './ReviewThread';
import { UI_TEXT } from '../data/translations';

export default function ArtifactCard({
  artifact,
  userVote,
  onVote,
  onOpen,
  viewMode,
  lang = 'en',
}) {
  const t = UI_TEXT[lang] || UI_TEXT.en;
  const displayVotes = artifact.upvotes + (userVote || 0);
  const commentCount = countAllComments(artifact.reviews);

  return (
    <article className="artifact-card">
      <div className="vote-rail">
        <button
          type="button"
          className={`vote-btn ${userVote === 1 ? 'up-active' : ''}`}
          onClick={() => onVote(artifact.id, 1)}
          aria-label={`Upvote ${artifact.title}`}
        >
          <ArrowBigUp size={20} fill={userVote === 1 ? 'currentColor' : 'none'} />
        </button>
        <span className="vote-count">{displayVotes}</span>
        <button
          type="button"
          className={`vote-btn ${userVote === -1 ? 'down-active' : ''}`}
          onClick={() => onVote(artifact.id, -1)}
          aria-label={`Downvote ${artifact.title}`}
        >
          <ArrowBigDown size={20} fill={userVote === -1 ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="card-body">
        <div className="card-meta">
          <span className="subreddit-tag">{artifact.subreddit}</span>
          <span>
            · {t.postedBy} {artifact.author}
          </span>
          <span>· {artifact.timestamp}</span>
          <span className={`flair-badge flair-${artifact.flairColor}`}>
            {artifact.flair}
          </span>
          <span className="verified-chip">
            <CheckCircle2 size={12} />
            {artifact.verifiedLabel}
          </span>
        </div>

        <h2 className="card-title" onClick={() => onOpen(artifact.id, 0)}>
          {artifact.title}
        </h2>

        <p className="card-summary">{artifact.summary}</p>

        {artifact.photos && artifact.photos.length > 0 && (
          <div
            className={`photo-strip ${
              artifact.photos.length === 2 ? 'two-photos' : ''
            }`}
          >
            {artifact.photos.slice(0, viewMode === 'grid' ? 2 : 3).map((photo, idx) => (
              <div
                key={photo.title}
                className="photo-thumb-wrap"
                onClick={() => onOpen(artifact.id, idx)}
                title={photo.title}
              >
                <img src={photo.src} alt={photo.title} loading="lazy" />
                <div className="photo-label">{photo.title}</div>
              </div>
            ))}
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

        <div className="card-footer">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => onOpen(artifact.id, 0)}
            >
              <ExternalLink size={13} />
              {t.openFullBtn}
            </button>

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => onOpen(artifact.id, 0, true)}
            >
              <MessageSquare size={13} />
              {commentCount} {t.honestReviewsBtn}
            </button>
          </div>

          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              fontSize: 12,
              color: 'var(--text-muted)',
              fontWeight: 600,
            }}
          >
            <Images size={14} /> {artifact.photos.length} {t.photosWord}
          </span>
        </div>
      </div>
    </article>
  );
}
