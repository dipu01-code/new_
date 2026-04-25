import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import useWatchlist from '../Memeber_2/useWatchlist';
import {
  fetchDetails,
  fetchSeasonEpisodes,
  getImageUrl,
  getTrailerKey,
} from './tmdbApi';
import './member3.css';

export default function DetailModal({ isOpen, contentId, mediaType = 'movie', onClose }) {
  const [activeTab, setActiveTab] = useState('Overview');
  const [details, setDetails] = useState(null);
  const [selectedSeason, setSelectedSeason] = useState(1);
  const [episodes, setEpisodes] = useState([]);
  const watchlist = useWatchlist();

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    async function loadDetails() {
      const data = await fetchDetails(contentId, mediaType);
      setDetails(data);
    }

    loadDetails();
  }, [isOpen, contentId, mediaType]);

  useEffect(() => {
    if (!isOpen || !details || mediaType !== 'tv' || activeTab !== 'Episodes') {
      return;
    }

    async function loadEpisodes() {
      const seasonData = await fetchSeasonEpisodes(contentId, selectedSeason);
      setEpisodes(seasonData.episodes || []);
    }

    loadEpisodes();
  }, [activeTab, contentId, details, isOpen, mediaType, selectedSeason]);

  if (!isOpen) {
    return null;
  }

  const trailerKey = getTrailerKey(details?.videos || []);
  const visibleTabs =
    mediaType === 'tv' ? ['Overview', 'Episodes', 'More Like This'] : ['Overview', 'More Like This'];

  return (
    <div className="detail-backdrop" onClick={onClose} role="presentation">
      <div className="detail-modal" onClick={(event) => event.stopPropagation()}>
        {details ? (
          <>
            <div className="detail-hero">
              <img src={getImageUrl(details.backdrop_path, 'original')} alt={details.title} />
              {trailerKey ? (
                <iframe
                  className="detail-trailer"
                  src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=1&controls=0&modestbranding=1&playsinline=1`}
                  title={`${details.title} trailer`}
                  allow="autoplay; encrypted-media"
                />
              ) : null}
              <div className="detail-hero-overlay" />
              <button className="detail-close" onClick={onClose}>
                ✕
              </button>

              <div className="detail-hero-content">
                <h2>{details.title}</h2>
                <div className="detail-primary-actions">
                  <Link to={`/watch/${details.id}?type=${mediaType}`} className="play-button">
                    ▶ Play
                  </Link>
                  <button className="round-action" onClick={() => watchlist.toggleWatchlist(details)}>
                    {watchlist.isInWatchlist(details.id) ? '✓' : '+'}
                  </button>
                  <button className="round-action">👍</button>
                  <button className="round-action">👎</button>
                </div>

                <div className="detail-meta-line">
                  <span className="match-score">{details.matchScore}% Match</span>
                  <span>{details.year}</span>
                  <span className="age-badge">16+</span>
                  <span>{details.runtimeLabel}</span>
                  <span className="hd-badge">HD</span>
                </div>
              </div>
            </div>

            <div className="detail-tabs">
              {visibleTabs.map((tab) => (
                <button
                  key={tab}
                  className={`detail-tab ${activeTab === tab ? 'is-active' : ''}`}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>

            {activeTab === 'Overview' ? (
              <div className="detail-body">
                <div>
                  <p>{details.overview}</p>
                  <p>
                    <strong>Cast:</strong>{' '}
                    {details.cast.slice(0, 8).map((actor) => actor.name).join(', ')}
                  </p>
                </div>

                <aside>
                  <p>
                    <strong>Genres:</strong>{' '}
                    {details.genresDetailed.map((genre) => genre.name).join(', ')}
                  </p>
                  <p>
                    <strong>Available In:</strong> HD, 4K UHD, Dolby
                  </p>
                  <p>
                    <strong>Director:</strong> Various
                  </p>
                </aside>
              </div>
            ) : null}

            {activeTab === 'Episodes' && mediaType === 'tv' ? (
              <div className="episodes-panel">
                <select
                  value={selectedSeason}
                  onChange={(event) => setSelectedSeason(Number(event.target.value))}
                >
                  {Array.from({ length: details.number_of_seasons || 1 }).map((_, index) => (
                    <option key={index + 1} value={index + 1}>
                      Season {index + 1}
                    </option>
                  ))}
                </select>

                <div className="episodes-list">
                  {episodes.map((episode) => (
                    <article key={episode.id} className="episode-row">
                      <img src={getImageUrl(episode.still_path, 'w500')} alt={episode.name} />
                      <div>
                        <strong>{episode.name}</strong>
                        <p>{episode.overview || 'Episode details are not available yet.'}</p>
                      </div>
                      <span>⬇</span>
                    </article>
                  ))}
                </div>
              </div>
            ) : null}

            {activeTab === 'More Like This' ? (
              <div className="detail-similar-grid">
                {details.similar.slice(0, 6).map((item) => (
                  <article key={item.id} className="similar-card">
                    <img src={item.backdropUrl} alt={item.title} />
                    <strong>{item.title}</strong>
                  </article>
                ))}
              </div>
            ) : null}
          </>
        ) : (
          <div className="detail-loading">Loading...</div>
        )}
      </div>
    </div>
  );
}
