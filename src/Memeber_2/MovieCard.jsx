import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import DetailModal from '../Member_3/DetailModal';
import useWatchlist from './useWatchlist';
import './member2.css';

export default function MovieCard({ item }) {
  const cardRef = useRef(null);
  const hoverTimerRef = useRef(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [expandDirection, setExpandDirection] = useState('center');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const watchlist = useWatchlist();

  useEffect(() => {
    return () => window.clearTimeout(hoverTimerRef.current);
  }, []);

  const cardClassName = useMemo(() => {
    return `movie-card ${isExpanded ? `is-expanded expand-${expandDirection}` : ''}`;
  }, [isExpanded, expandDirection]);

  function handleMouseEnter() {
    hoverTimerRef.current = window.setTimeout(() => {
      if (!cardRef.current) {
        return;
      }

      const bounds = cardRef.current.getBoundingClientRect();

      if (bounds.left < 120) {
        setExpandDirection('right');
      } else if (window.innerWidth - bounds.right < 120) {
        setExpandDirection('left');
      } else {
        setExpandDirection('center');
      }

      setIsExpanded(true);
    }, 400);
  }

  function handleMouseLeave() {
    window.clearTimeout(hoverTimerRef.current);
    setIsExpanded(false);
  }

  return (
    <>
      <article
        ref={cardRef}
        className={cardClassName}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <img src={item.backdropUrl} alt={item.title} />

        {isExpanded ? (
          <div className="movie-card-expanded">
            <img src={item.backdropUrl} alt={item.title} />
            <div className="movie-card-body">
              <h3>{item.title}</h3>
              <div className="movie-card-meta">
                <span className="match-score">{item.matchScore}% Match</span>
                <span>{item.year}</span>
                <span>{item.runtimeLabel}</span>
                <span className="hd-badge">HD</span>
              </div>

              <div className="movie-card-actions">
                <Link to={`/watch/${item.id}?type=${item.media_type}`} className="round-action">
                  ▶
                </Link>
                <button
                  className="round-action"
                  onClick={() => watchlist.toggleWatchlist(item)}
                >
                  {watchlist.isInWatchlist(item.id) ? '✓' : '+'}
                </button>
                <button className="round-action">👍</button>
                <button className="round-action">👎</button>
                <button className="round-action" onClick={() => setIsModalOpen(true)}>
                  ⌄
                </button>
              </div>

              <div className="movie-card-tags">
                {item.genreNames.slice(0, 3).map((genre) => (
                  <span key={genre}>{genre}</span>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </article>

      <DetailModal
        isOpen={isModalOpen}
        contentId={item.id}
        mediaType={item.media_type}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}
