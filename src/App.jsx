import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Sun,
  Moon,
  LayoutGrid,
  List,
  Flame,
  TrendingUp,
  MessageSquare,
  Phone,
  Mail,
  MapPin,
  Calculator,
  CheckSquare,
  GraduationCap,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { ARTIFACTS, COLLEGE_INFO, CAP_DOCUMENTS } from './data/nmietData';
import { LANGUAGES, UI_TEXT, getLocalizedArtifact } from './data/translations';
import {
  isSupabaseConfigured,
  fetchAllSupabaseReviews,
  insertSupabaseReview,
  updateSupabaseReviewVotes,
  mergeSupabaseRowsIntoArtifacts,
} from './lib/supabaseClient';
import ArtifactCard from './components/ArtifactCard';
import ArtifactModal from './components/ArtifactModal';
import ArtifactOrbit from './components/ArtifactOrbit';
import { countAllComments } from './components/ReviewThread';

const STORAGE_KEYS = {
  theme: 'nmiet_theme_v1',
  lang: 'nmiet_lang_v1',
  artifactVotes: 'nmiet_artifact_votes_v1',
  reviewVotes: 'nmiet_review_votes_v1',
  reviewsMap: 'nmiet_reviews_map_v1',
  checkedDocs: 'nmiet_checked_docs_v1',
};

function loadInitialArtifacts() {
  const savedMap = readStorage(STORAGE_KEYS.reviewsMap, null);
  if (!savedMap) return ARTIFACTS;
  return ARTIFACTS.map((art) =>
    Array.isArray(savedMap[art.id]) ? { ...art, reviews: savedMap[art.id] } : art
  );
}

function insertReplyRecursive(comments, targetId, newReply) {
  return comments.map((c) => {
    if (c.id === targetId) {
      return { ...c, replies: [...(c.replies || []), newReply] };
    }
    if (c.replies && c.replies.length > 0) {
      return { ...c, replies: insertReplyRecursive(c.replies, targetId, newReply) };
    }
    return c;
  });
}

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [theme, setTheme] = useState(() => readStorage(STORAGE_KEYS.theme, 'light'));
  const [lang, setLang] = useState(() => readStorage(STORAGE_KEYS.lang, 'en'));
  const [viewMode, setViewMode] = useState('feed');
  const [selectedArtifactFilter, setSelectedArtifactFilter] = useState('All');
  const [sortBy, setSortBy] = useState('hot');
  const [searchQuery, setSearchQuery] = useState('');

  const [artifacts, setArtifacts] = useState(loadInitialArtifacts);
  const [supabaseConnected, setSupabaseConnected] = useState(false);
  const [artifactVotes, setArtifactVotes] = useState(() =>
    readStorage(STORAGE_KEYS.artifactVotes, {})
  );
  const [reviewVotes, setReviewVotes] = useState(() =>
    readStorage(STORAGE_KEYS.reviewVotes, {})
  );
  const [checkedDocs, setCheckedDocs] = useState(() =>
    readStorage(STORAGE_KEYS.checkedDocs, [])
  );

  const [modalState, setModalState] = useState({
    artifactId: null,
    photoIndex: 0,
    scrollToReviews: false,
  });

  const t = UI_TEXT[lang] || UI_TEXT.en;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(theme));
  }, [theme]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, JSON.stringify(lang));
  }, [lang]);

  useEffect(() => {
    const map = {};
    artifacts.forEach((a) => {
      map[a.id] = a.reviews;
    });
    localStorage.setItem(STORAGE_KEYS.reviewsMap, JSON.stringify(map));
  }, [artifacts]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.artifactVotes, JSON.stringify(artifactVotes));
  }, [artifactVotes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.reviewVotes, JSON.stringify(reviewVotes));
  }, [reviewVotes]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.checkedDocs, JSON.stringify(checkedDocs));
  }, [checkedDocs]);

  // Load live reviews/replies from Supabase if VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY are configured
  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    fetchAllSupabaseReviews()
      .then((rows) => {
        if (rows) {
          setSupabaseConnected(true);
          setArtifacts(mergeSupabaseRowsIntoArtifacts(ARTIFACTS, rows));
        }
      })
      .catch(() => {
        setSupabaseConnected(false);
      });
  }, []);

  useEffect(() => {
    const checkHash = () => {
      const hash = window.location.hash;
      const match = hash.match(/artifact=([a-z0-9-]+)/i);
      if (match && ARTIFACTS.some((a) => a.id === match[1])) {
        setModalState({ artifactId: match[1], photoIndex: 0, scrollToReviews: false });
      }
    };
    checkHash();
    window.addEventListener('hashchange', checkHash);
    return () => window.removeEventListener('hashchange', checkHash);
  }, []);

  const openArtifact = (artifactId, photoIndex = 0, scrollToReviews = false) => {
    window.history.replaceState(null, '', `#artifact=${artifactId}`);
    setModalState({ artifactId, photoIndex, scrollToReviews });
  };

  const closeArtifact = () => {
    window.history.replaceState(null, '', window.location.pathname);
    setModalState({ artifactId: null, photoIndex: 0, scrollToReviews: false });
  };

  const handleVote = (setter) => (id, delta) => {
    setter((prev) => {
      const current = prev[id] || 0;
      const next = current === delta ? 0 : delta;
      return { ...prev, [id]: next };
    });
  };

  const handleAddReview = (artifactId, newReview) => {
    setArtifacts((prev) =>
      prev.map((a) =>
        a.id === artifactId ? { ...a, reviews: [newReview, ...a.reviews] } : a
      )
    );
    if (isSupabaseConfigured()) {
      insertSupabaseReview({
        id: newReview.id,
        artifact_id: artifactId,
        parent_id: null,
        author: newReview.author,
        role: newReview.role,
        meta: newReview.meta || '',
        rating: newReview.rating || 5,
        flair: newReview.flair || 'Honest Review',
        text: newReview.text,
        upvotes: newReview.upvotes || 1,
      }).catch(() => {});
    }
  };

  const handleAddReply = (artifactId, commentId, newReply) => {
    setArtifacts((prev) =>
      prev.map((a) =>
        a.id === artifactId
          ? { ...a, reviews: insertReplyRecursive(a.reviews, commentId, newReply) }
          : a
      )
    );
    if (isSupabaseConfigured()) {
      insertSupabaseReview({
        id: newReply.id,
        artifact_id: artifactId,
        parent_id: commentId,
        author: newReply.author,
        role: newReply.role,
        meta: newReply.meta || '',
        rating: null,
        flair: 'Reply',
        text: newReply.text,
        upvotes: newReply.upvotes || 1,
      }).catch(() => {});
    }
  };

  const handleReviewVote = (reviewId, delta) => {
    const prevDelta = reviewVotes[reviewId] || 0;
    const nextDelta = prevDelta === delta ? 0 : delta;
    setReviewVotes((prev) => ({ ...prev, [reviewId]: nextDelta }));

    if (isSupabaseConfigured()) {
      const findScore = (list) => {
        for (const item of list) {
          if (item.id === reviewId) return item.upvotes;
          if (item.replies?.length) {
            const sub = findScore(item.replies);
            if (sub !== null) return sub;
          }
        }
        return null;
      };
      const base = findScore(artifacts.flatMap((a) => a.reviews));
      if (base !== null) {
        updateSupabaseReviewVotes(reviewId, Math.max(0, base + nextDelta - prevDelta)).catch(() => {});
      }
    }
  };

  const handleToggleDoc = (docId) => {
    setCheckedDocs((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const handleResetDemo = () => {
    setArtifacts(ARTIFACTS);
    setArtifactVotes({});
    setReviewVotes({});
    setCheckedDocs([]);
  };

  const localizedArtifacts = useMemo(
    () => artifacts.map((a) => getLocalizedArtifact(a, lang)),
    [artifacts, lang]
  );

  const visibleArtifacts = useMemo(() => {
    let list = [...localizedArtifacts];
    if (selectedArtifactFilter !== 'All') {
      list = list.filter((a) => a.id === selectedArtifactFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.summary.toLowerCase().includes(q) ||
          a.flair.toLowerCase().includes(q) ||
          a.subreddit.toLowerCase().includes(q) ||
          a.reviews.some((r) => r.text.toLowerCase().includes(q))
      );
    }
    if (sortBy === 'top') {
      list.sort(
        (a, b) =>
          b.upvotes + (artifactVotes[b.id] || 0) - (a.upvotes + (artifactVotes[a.id] || 0))
      );
    } else if (sortBy === 'discussed') {
      list.sort((a, b) => countAllComments(b.reviews) - countAllComments(a.reviews));
    }
    return list;
  }, [localizedArtifacts, selectedArtifactFilter, searchQuery, sortBy, artifactVotes]);

  const activeArtifact =
    localizedArtifacts.find((a) => a.id === modalState.artifactId) || null;
  const totalReviewsAll = useMemo(
    () => localizedArtifacts.reduce((sum, a) => sum + countAllComments(a.reviews), 0),
    [localizedArtifacts]
  );

  return (
    <div>
      <header className="navbar">
        <div className="navbar-inner">
          <button
            type="button"
            className="brand-btn"
            onClick={() => {
              setSelectedArtifactFilter('All');
              setSearchQuery('');
              closeArtifact();
            }}
          >
            <div className="brand-logo">NM</div>
            <div>
              <span className="brand-title">{t.brandTitle}</span>
              <span className="brand-subtitle">{t.brandSubtitle}</span>
            </div>
          </button>

          <div className="search-wrap">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="nav-actions">
            <div className="lang-switcher" aria-label="Website Language Converter">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  className={`lang-btn ${lang === l.code ? 'active' : ''}`}
                  onClick={() => setLang(l.code)}
                  title={`Switch language to ${l.label}`}
                >
                  {l.short}
                </button>
              ))}
            </div>

            <button
              type="button"
              className="btn btn-sm"
              onClick={() => openArtifact('fees-scholarships', 0)}
            >
              <Calculator size={14} /> {t.feeEstimatorBtn}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setViewMode((v) => (v === 'feed' ? 'grid' : 'feed'))}
            >
              {viewMode === 'feed' ? <LayoutGrid size={14} /> : <List size={14} />}
              {viewMode === 'feed' ? t.gridLabel : t.feedLabel}
            </button>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setTheme((th) => (th === 'light' ? 'dark' : 'light'))}
            >
              {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
              {theme === 'light' ? t.darkLabel : t.lightLabel}
            </button>
          </div>
        </div>
      </header>

      <main className="layout">
        <aside className="sidebar-sticky">
          <div className="panel">
            <h2 className="panel-title">
              <GraduationCap size={14} /> {t.admissionTopics}
            </h2>
            <div className="community-list">
              <button
                type="button"
                className={`community-item ${selectedArtifactFilter === 'All' ? 'active' : ''}`}
                onClick={() => setSelectedArtifactFilter('All')}
              >
                <span>{t.allArtifacts}</span>
                <span className="community-count">{localizedArtifacts.length}</span>
              </button>

              {localizedArtifacts.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  className={`community-item ${selectedArtifactFilter === art.id ? 'active' : ''}`}
                  onClick={() => setSelectedArtifactFilter(art.id)}
                >
                  <span>{art.flair}</span>
                  <span className="community-count">
                    {countAllComments(art.reviews)}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="panel">
            <h2 className="panel-title">{t.quickParentTools}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <button
                type="button"
                className="btn btn-navy"
                style={{ justifyContent: 'center' }}
                onClick={() => openArtifact('fees-scholarships', 0)}
              >
                <Calculator size={14} /> {t.calcAnnualFees}
              </button>
              <button
                type="button"
                className="btn"
                style={{ justifyContent: 'center' }}
                onClick={() => openArtifact('admissions-helpdesk', 0)}
              >
                <CheckSquare size={14} /> {t.capDocsBtn} ({checkedDocs.length}/{CAP_DOCUMENTS.length})
              </button>
              <button
                type="button"
                className="btn"
                style={{ justifyContent: 'center' }}
                onClick={() => openArtifact('mht-cet-predictor', 0)}
              >
                {t.cetPredictorQuickBtn}
              </button>
              <button
                type="button"
                className="btn"
                style={{ justifyContent: 'center' }}
                onClick={() => openArtifact('mess-menu', 0)}
              >
                {t.messQuickBtn || 'Weekly Mess Menu'}
              </button>
              <button
                type="button"
                className="btn"
                style={{ justifyContent: 'center' }}
                onClick={() => openArtifact('bus-directions-desk', 0)}
              >
                {t.busQuickBtn || 'Campus Map & Bus Desk'}
              </button>
              <button
                type="button"
                className="btn"
                style={{ justifyContent: 'center' }}
                onClick={() => openArtifact('hostel-management', 0)}
              >
                {t.hostelPhotosBtn}
              </button>
            </div>
          </div>
        </aside>

        <section>
          <div className="hero-banner">
            <div>
              <div className="hero-badges">
                <span className="hero-badge">DTE Code: {COLLEGE_INFO.dteCode}</span>
                <span className="hero-badge">{t.statusValue}</span>
                <span className="hero-badge">NAAC B++ · SPPU</span>
                <span className="hero-badge">PCET Central T&P</span>
              </div>
              <h1 className="hero-title">{t.heroTitle}</h1>
              <p className="hero-desc">{t.heroDesc}</p>
              <div className="hero-actions">
                <button
                  type="button"
                  className="hero-btn"
                  onClick={() => openArtifact('hostel-management', 0)}
                >
                  {t.tourHostelBtn}
                </button>
                <button
                  type="button"
                  className="hero-btn hero-btn-ghost"
                  onClick={() => openArtifact('training-placement', 0)}
                >
                  {t.viewPlacementBtn}
                </button>
                <button
                  type="button"
                  className="hero-btn hero-btn-ghost"
                  onClick={() => openArtifact('admissions-helpdesk', 0, true)}
                >
                  {t.askSeniorsBtn}
                </button>
              </div>
            </div>

            <ArtifactOrbit
              artifacts={localizedArtifacts}
              onOpenArtifact={openArtifact}
              lang={lang}
            />
          </div>

          <div className="feed-toolbar">
            <div className="sort-pills">
              <button
                type="button"
                className={`pill ${sortBy === 'hot' ? 'active' : ''}`}
                onClick={() => setSortBy('hot')}
              >
                <Flame size={14} /> {t.featured}
              </button>
              <button
                type="button"
                className={`pill ${sortBy === 'top' ? 'active' : ''}`}
                onClick={() => setSortBy('top')}
              >
                <TrendingUp size={14} /> {t.topUpvoted}
              </button>
              <button
                type="button"
                className={`pill ${sortBy === 'discussed' ? 'active' : ''}`}
                onClick={() => setSortBy('discussed')}
              >
                <MessageSquare size={14} /> {t.mostReviewed}
              </button>
            </div>

            <span style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 600 }}>
              {t.showingPrefix} {visibleArtifacts.length} {t.artifactsWord} · {totalReviewsAll}{' '}
              {t.postsWord}
            </span>
          </div>

          {visibleArtifacts.length === 0 ? (
            <div className="empty-state">
              <p style={{ margin: '0 0 10px', fontWeight: 600 }}>
                {t.noMatch} "{searchQuery}"
              </p>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedArtifactFilter('All');
                }}
              >
                {t.clearFilters}
              </button>
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'artifact-grid' : 'artifact-list'}>
              {visibleArtifacts.map((artifact) => (
                <ArtifactCard
                  key={artifact.id}
                  artifact={artifact}
                  userVote={artifactVotes[artifact.id] || 0}
                  onVote={handleVote(setArtifactVotes)}
                  onOpen={openArtifact}
                  viewMode={viewMode}
                  lang={lang}
                />
              ))}
            </div>
          )}
        </section>

        <aside className="sidebar-sticky right-rail">
          <div className="panel">
            <h2 className="panel-title">{t.aboutTitle}</h2>
            <p style={{ margin: '0 0 10px', fontSize: 13, color: 'var(--text-secondary)' }}>
              <strong>{COLLEGE_INFO.fullName}</strong> ({COLLEGE_INFO.trustName}).
            </p>
            <div className="info-kv">
              <span>{t.principalLabel}</span>
              <strong>{COLLEGE_INFO.principal}</strong>
            </div>
            <div className="info-kv">
              <span>{t.dteLabel}</span>
              <strong className="mono">{COLLEGE_INFO.dteCode}</strong>
            </div>
            <div className="info-kv">
              <span>{t.statusLabel}</span>
              <strong>{t.statusValue}</strong>
            </div>
            <div className="info-kv">
              <span>{t.naacLabel}</span>
              <strong>{t.naacValue}</strong>
            </div>
            <div className="info-kv">
              <span>{t.hostelMessLabel}</span>
              <strong className="mono">₹1.14L – ₹1.26L</strong>
            </div>
            <a
              href={COLLEGE_INFO.website}
              target="_blank"
              rel="noreferrer"
              className="btn btn-sm"
              style={{ marginTop: 12, width: '100%', justifyContent: 'center' }}
            >
              <ExternalLink size={13} /> {t.officialSiteBtn}
            </a>
          </div>

          <div className="panel">
            <h2 className="panel-title">{t.helplinesTitle}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 9, fontSize: 12.5 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <Phone size={14} style={{ marginTop: 2, color: 'var(--accent)', flexShrink: 0 }} />
                <div>
                  <strong>{t.admissionsLabel}</strong> {COLLEGE_INFO.phones.admissions1},{' '}
                  {COLLEGE_INFO.phones.admissions2}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <Phone size={14} style={{ marginTop: 2, color: 'var(--navy)', flexShrink: 0 }} />
                <div>
                  <strong>{t.officeLabel}</strong> {COLLEGE_INFO.phones.office}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <Phone size={14} style={{ marginTop: 2, color: 'var(--verified-text)', flexShrink: 0 }} />
                <div>
                  <strong>{t.wardenLabel}</strong> {COLLEGE_INFO.phones.hostelWarden}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <Mail size={14} style={{ marginTop: 2, color: 'var(--accent)', flexShrink: 0 }} />
                <div style={{ wordBreak: 'break-word' }}>{COLLEGE_INFO.emails.admissions}</div>
              </div>
              <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                <MapPin size={14} style={{ marginTop: 2, color: 'var(--text-muted)', flexShrink: 0 }} />
                <div style={{ color: 'var(--text-secondary)' }}>{COLLEGE_INFO.address}</div>
              </div>
            </div>
          </div>

          <div className="panel">
            <h2 className="panel-title">{t.guidelinesTitle}</h2>
            <ul
              style={{
                margin: 0,
                paddingLeft: 16,
                fontSize: 12,
                color: 'var(--text-secondary)',
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
              }}
            >
              <li>{t.g1}</li>
              <li>{t.g2}</li>
              <li>{t.g3}</li>
            </ul>
            <button
              type="button"
              className="btn btn-sm"
              style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}
              onClick={handleResetDemo}
            >
              <RotateCcw size={12} /> {t.resetDemoBtn}
            </button>
            <div style={{ marginTop: 10, textAlign: 'center' }}>
              <span className="verified-chip" style={{ fontSize: 10.5 }}>
                {supabaseConnected ? t.syncLiveBadge : t.syncLocalBadge}
              </span>
            </div>
          </div>
        </aside>
      </main>

      {activeArtifact && (
        <ArtifactModal
          artifact={activeArtifact}
          initialPhotoIndex={modalState.photoIndex}
          scrollToReviews={modalState.scrollToReviews}
          userVote={artifactVotes[activeArtifact.id] || 0}
          onVoteArtifact={handleVote(setArtifactVotes)}
          reviewVotes={reviewVotes}
          onVoteReview={handleReviewVote}
          onAddReview={handleAddReview}
          onAddReply={handleAddReply}
          checkedDocs={checkedDocs}
          onToggleDoc={handleToggleDoc}
          onResetDocs={() => setCheckedDocs([])}
          onClose={closeArtifact}
          lang={lang}
          onChangeLang={setLang}
        />
      )}
    </div>
  );
}
