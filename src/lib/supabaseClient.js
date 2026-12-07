// Zero-dependency Supabase REST client for live multi-user reviews & upvotes.
// Reads credentials from Vite env vars (.env):
//   VITE_SUPABASE_URL=https://YOUR_PROJECT_ID.supabase.co
//   VITE_SUPABASE_ANON_KEY=YOUR_PUBLIC_ANON_KEY

const ENV_URL = (import.meta.env?.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const ENV_KEY = import.meta.env?.VITE_SUPABASE_ANON_KEY || '';

export function isSupabaseConfigured() {
  return Boolean(ENV_URL && ENV_KEY);
}

function getHeaders(extra = {}) {
  const headers = {
    apikey: ENV_KEY,
    'Content-Type': 'application/json',
    ...extra,
  };
  // Legacy anon keys are JWTs (eyJ...); new sb_publishable_ keys only use apikey
  if (ENV_KEY.startsWith('eyJ')) {
    headers.Authorization = `Bearer ${ENV_KEY}`;
  }
  return headers;
}

export async function fetchAllSupabaseReviews() {
  if (!isSupabaseConfigured()) return null;
  const res = await fetch(
    `${ENV_URL}/rest/v1/nmiet_reviews?select=*&order=created_at.desc`,
    { headers: getHeaders() }
  );
  if (!res.ok) throw new Error(`Supabase fetch failed: ${res.status}`);
  return res.json();
}

export async function insertSupabaseReview(row) {
  if (!isSupabaseConfigured()) return null;
  const res = await fetch(`${ENV_URL}/rest/v1/nmiet_reviews`, {
    method: 'POST',
    headers: getHeaders({ Prefer: 'return=representation' }),
    body: JSON.stringify(row),
  });
  if (!res.ok) throw new Error(`Supabase insert failed: ${res.status}`);
  const data = await res.json();
  return data[0] || row;
}

export async function updateSupabaseReviewVotes(reviewId, newVotes) {
  if (!isSupabaseConfigured()) return null;
  const res = await fetch(
    `${ENV_URL}/rest/v1/nmiet_reviews?id=eq.${encodeURIComponent(reviewId)}`,
    {
      method: 'PATCH',
      headers: getHeaders(),
      body: JSON.stringify({ upvotes: newVotes }),
    }
  );
  if (!res.ok) throw new Error(`Supabase vote update failed: ${res.status}`);
  return true;
}

// Reconstruct nested comment tree from flat Postgres rows per artifact
export function mergeSupabaseRowsIntoArtifacts(baseArtifacts, rows) {
  if (!rows || rows.length === 0) return baseArtifacts;

  return baseArtifacts.map((art) => {
    const artRows = rows.filter((r) => r.artifact_id === art.id);
    if (artRows.length === 0) return art;

    const byId = {};
    artRows.forEach((r) => {
      byId[r.id] = {
        id: r.id,
        author: r.author,
        role: r.role,
        meta: r.meta || '',
        rating: r.rating || undefined,
        timestamp: new Date(r.created_at).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
        }),
        upvotes: typeof r.upvotes === 'number' ? r.upvotes : 1,
        flair: r.flair || (r.role === 'Parent' ? 'Parent Q&A' : 'Live Review'),
        text: r.text,
        replies: [],
      };
    });

    const topLevelRemote = [];
    artRows.forEach((r) => {
      const node = byId[r.id];
      if (r.parent_id && byId[r.parent_id]) {
        byId[r.parent_id].replies.push(node);
      } else if (r.parent_id) {
        // Reply to one of the seeded reviews
        topLevelRemote.push({ _replyToSeedId: r.parent_id, node });
      } else {
        topLevelRemote.push({ node });
      }
    });

    let mergedReviews = [...art.reviews];
    const prependTop = [];

    topLevelRemote.forEach((entry) => {
      if (entry._replyToSeedId) {
        const attach = (list) =>
          list.map((c) =>
            c.id === entry._replyToSeedId
              ? { ...c, replies: [...(c.replies || []), entry.node] }
              : { ...c, replies: attach(c.replies || []) }
          );
        mergedReviews = attach(mergedReviews);
      } else {
        prependTop.push(entry.node);
      }
    });

    return {
      ...art,
      reviews: [...prependTop, ...mergedReviews],
    };
  });
}
