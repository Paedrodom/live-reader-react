import { useState, useEffect, useCallback, useMemo } from "react";

const API_BASE = "https://hn.algolia.com/api/v1";
const BOOKMARK_KEY = "live-reader-bookmarks";

const TABS = [
  { id: "top", label: "Top", tag: "front_page", endpoint: "search" },
  { id: "new", label: "New", tag: "story", endpoint: "search_by_date" },
  { id: "ask", label: "Ask HN", tag: "ask_hn", endpoint: "search_by_date" },
  { id: "show", label: "Show HN", tag: "show_hn", endpoint: "search_by_date" },
  { id: "jobs", label: "Jobs", tag: "job", endpoint: "search_by_date" },
];

function timeAgo(unixSeconds) {
  const mins = Math.round((Date.now() / 1000 - unixSeconds) / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.round(hrs / 24)}d ago`;
}

function loadBookmarks() {
  try {
    return JSON.parse(localStorage.getItem(BOOKMARK_KEY)) || {};
  } catch {
    return {};
  }
}

function StoryCard({ story, isBookmarked, onToggleBookmark }) {
  const url = story.url || `https://news.ycombinator.com/item?id=${story.objectID}`;
  return (
    <div className="card">
      <button
        className={`bookmark ${isBookmarked ? "is-active" : ""}`}
        onClick={() => onToggleBookmark(story)}
        aria-label={isBookmarked ? "Remove bookmark" : "Add bookmark"}
        title={isBookmarked ? "Remove bookmark" : "Save for later"}
      >
        {isBookmarked ? "★" : "☆"}
      </button>
      <a className="card__link" href={url} target="_blank" rel="noopener noreferrer">
        <div className="card__meta">
          <span>{story.points ?? 0} points</span>
          <span>{timeAgo(story.created_at_i)}</span>
        </div>
        <h2 className="card__title">{story.title}</h2>
        <div className="card__comments">
          {story.num_comments ?? 0} comments →
        </div>
      </a>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="card is-skeleton">
      <div className="bar" style={{ width: "40%" }} />
      <div className="bar" style={{ width: "90%" }} />
      <div className="bar" style={{ width: "60%" }} />
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState("top");
  const [query, setQuery] = useState("");
  const [pendingQuery, setPendingQuery] = useState("");
  const [stories, setStories] = useState([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sortBy, setSortBy] = useState("default");
  const [bookmarks, setBookmarks] = useState(loadBookmarks);
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  const currentTab = TABS.find((t) => t.id === activeTab);

  const fetchStories = useCallback(
    async (pageNum, append) => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams({ page: pageNum });
        if (query) {
          params.set("query", query);
          params.set("tags", "story");
        } else {
          params.set("tags", currentTab.tag);
        }
        const endpoint = query ? "search" : currentTab.endpoint;
        const res = await fetch(`${API_BASE}/${endpoint}?${params.toString()}`);
        if (!res.ok) throw new Error("Request failed");
        const data = await res.json();
        setStories((prev) => (append ? [...prev, ...data.hits] : data.hits));
        setHasMore(pageNum < (data.nbPages ?? 1) - 1);
      } catch (err) {
        setError("Could not load stories. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [currentTab, query]
  );

  useEffect(() => {
    setPage(0);
    fetchStories(0, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, query]);

  function handleTabClick(tabId) {
    setShowBookmarksOnly(false);
    setQuery("");
    setPendingQuery("");
    setActiveTab(tabId);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    setShowBookmarksOnly(false);
    setQuery(pendingQuery.trim());
  }

  function handleRefresh() {
    setPage(0);
    fetchStories(0, false);
  }

  function handleLoadMore() {
    const next = page + 1;
    setPage(next);
    fetchStories(next, true);
  }

  function toggleBookmark(story) {
    setBookmarks((prev) => {
      const next = { ...prev };
      if (next[story.objectID]) delete next[story.objectID];
      else next[story.objectID] = story;
      localStorage.setItem(BOOKMARK_KEY, JSON.stringify(next));
      return next;
    });
  }

  const bookmarkList = useMemo(() => Object.values(bookmarks), [bookmarks]);

  const visibleStories = useMemo(() => {
    const source = showBookmarksOnly ? bookmarkList : stories;
    if (sortBy === "points") {
      return [...source].sort((a, b) => (b.points ?? 0) - (a.points ?? 0));
    }
    if (sortBy === "comments") {
      return [...source].sort((a, b) => (b.num_comments ?? 0) - (a.num_comments ?? 0));
    }
    return source;
  }, [stories, bookmarkList, showBookmarksOnly, sortBy]);

  return (
    <div className="app">
      <header className="header">
        <div className="header__inner">
          <h1 className="header__title">Live Reader</h1>
          <p className="header__subtitle">
            Top stories, straight from the source. No sign-up, no API key.
          </p>
        </div>
      </header>

      <section className="controls">
        <nav className="tabs">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              className={`tab ${activeTab === tab.id && !showBookmarksOnly ? "is-active" : ""}`}
              onClick={() => handleTabClick(tab.id)}
            >
              {tab.label}
            </button>
          ))}
          <button
            className={`tab ${showBookmarksOnly ? "is-active" : ""}`}
            onClick={() => setShowBookmarksOnly(true)}
          >
            ★ Saved ({bookmarkList.length})
          </button>
        </nav>

        <form className="search" onSubmit={handleSearchSubmit}>
          <input
            type="text"
            placeholder="Search any topic…"
            value={pendingQuery}
            onChange={(e) => setPendingQuery(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>
      </section>

      <section className="toolbar">
        <div className="sort">
          <span>Sort:</span>
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
            <option value="default">Default</option>
            <option value="points">Most points</option>
            <option value="comments">Most comments</option>
          </select>
        </div>
        <button className="link-btn" onClick={handleRefresh} disabled={showBookmarksOnly}>
          ⟳ Refresh
        </button>
      </section>

      {error && <p className="status status--error">{error}</p>}
      {!error && loading && !showBookmarksOnly && (
        <p className="status">Loading stories…</p>
      )}
      {!loading && !error && visibleStories.length === 0 && (
        <p className="status">
          {showBookmarksOnly
            ? "No saved stories yet. Click the star on any story to save it."
            : "No stories found."}
        </p>
      )}

      <main className="grid">
        {loading && !showBookmarksOnly && stories.length === 0
          ? Array.from({ length: 6 }).map((_, i) => <SkeletonCard key={i} />)
          : visibleStories.map((story) => (
              <StoryCard
                key={story.objectID}
                story={story}
                isBookmarked={!!bookmarks[story.objectID]}
                onToggleBookmark={toggleBookmark}
              />
            ))}
      </main>

      {!showBookmarksOnly && hasMore && stories.length > 0 && (
        <div className="load-more">
          <button onClick={handleLoadMore} disabled={loading}>
            {loading ? "Loading…" : "Load more"}
          </button>
        </div>
      )}

      <footer className="footer">
        <p>
          Data from the free, keyless{" "}
          <a href="https://hn.algolia.com/api" target="_blank" rel="noopener noreferrer">
            Hacker News Algolia API
          </a>
          . Bookmarks are saved locally in your browser.
        </p>
      </footer>
    </div>
  );
}
