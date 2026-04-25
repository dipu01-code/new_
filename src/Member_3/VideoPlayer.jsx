import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { fetchDetails, getTrailerKey } from './tmdbApi';
import { usePlayer } from './PlayerContext';
import './member3.css';

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
    .toString()
    .padStart(2, '0');
  const secs = Math.floor(seconds % 60)
    .toString()
    .padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function VideoPlayer() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { setPlayerMeta } = usePlayer();
  const playerContainerRef = useRef(null);
  const playerRef = useRef(null);
  const [details, setDetails] = useState(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(70);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(900);
  const [showControls, setShowControls] = useState(true);
  const [toast, setToast] = useState('');
  const [showNextEpisode, setShowNextEpisode] = useState(false);
  const controlsTimerRef = useRef(null);

  const mediaType = searchParams.get('type') || 'movie';
  const trailerKey = useMemo(() => getTrailerKey(details?.videos || []), [details]);

  useEffect(() => {
    async function loadDetails() {
      const data = await fetchDetails(id, mediaType);
      setDetails(data);
      setPlayerMeta(data);
    }

    loadDetails();
  }, [id, mediaType, setPlayerMeta]);

  useEffect(() => {
    if (!trailerKey) {
      return;
    }

    function createPlayer() {
      if (!window.YT || !playerContainerRef.current) {
        return;
      }

      playerRef.current = new window.YT.Player(playerContainerRef.current, {
        videoId: trailerKey,
        playerVars: {
          autoplay: 1,
          controls: 0,
          modestbranding: 1,
          rel: 0,
          playsinline: 1,
        },
        events: {
          onReady: (event) => {
            event.target.playVideo();
            event.target.setVolume(volume);
            setDuration(event.target.getDuration() || 900);
          },
          onStateChange: (event) => {
            setIsPlaying(event.data === window.YT.PlayerState.PLAYING);
          },
        },
      });
    }

    if (!window.YT) {
      const script = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      document.body.appendChild(script);
      window.onYouTubeIframeAPIReady = createPlayer;
    } else {
      createPlayer();
    }

    return () => {
      playerRef.current?.destroy?.();
    };
  }, [trailerKey, volume]);

  useEffect(() => {
    const progressTimer = window.setInterval(() => {
      const player = playerRef.current;

      if (!player?.getCurrentTime) {
        return;
      }

      const currentTime = player.getCurrentTime();
      const nextDuration = player.getDuration?.() || duration;
      setProgress(currentTime);
      setDuration(nextDuration);

      if (nextDuration - currentTime < 5) {
        setShowNextEpisode(true);
      }
    }, 1000);

    return () => window.clearInterval(progressTimer);
  }, [duration]);

  useEffect(() => {
    function showPlayerControls() {
      setShowControls(true);
      window.clearTimeout(controlsTimerRef.current);
      controlsTimerRef.current = window.setTimeout(() => setShowControls(false), 3000);
    }

    showPlayerControls();
    window.addEventListener('mousemove', showPlayerControls);
    return () => {
      window.removeEventListener('mousemove', showPlayerControls);
      window.clearTimeout(controlsTimerRef.current);
    };
  }, []);

  useEffect(() => {
    function handleKeydown(event) {
      if (!playerRef.current) {
        return;
      }

      if (event.code === 'Space') {
        event.preventDefault();
        if (isPlaying) {
          playerRef.current.pauseVideo();
          setToast('⏸ Paused');
        } else {
          playerRef.current.playVideo();
          setToast('▶ Playing');
        }
      }

      if (event.key.toLowerCase() === 'm') {
        playerRef.current.isMuted() ? playerRef.current.unMute() : playerRef.current.mute();
        setIsMuted((value) => !value);
        setToast(isMuted ? '🔊 Unmuted' : '🔇 Muted');
      }

      if (event.key.toLowerCase() === 'f') {
        document.documentElement.requestFullscreen?.();
        setToast('⛶ Fullscreen');
      }

      if (event.key === 'ArrowRight') {
        playerRef.current.seekTo(playerRef.current.getCurrentTime() + 10, true);
        setToast('⏩ +10s');
      }

      if (event.key === 'ArrowLeft') {
        playerRef.current.seekTo(Math.max(playerRef.current.getCurrentTime() - 10, 0), true);
        setToast('⏪ -10s');
      }

      if (event.key === 'ArrowUp') {
        setVolume((previous) => Math.min(previous + 10, 100));
        setToast('🔊 Volume up');
      }

      if (event.key === 'ArrowDown') {
        setVolume((previous) => Math.max(previous - 10, 0));
        setToast('🔉 Volume down');
      }
    }

    window.addEventListener('keydown', handleKeydown);
    return () => window.removeEventListener('keydown', handleKeydown);
  }, [isMuted, isPlaying]);

  useEffect(() => {
    if (!toast) {
      return;
    }

    const timer = window.setTimeout(() => setToast(''), 1400);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function togglePlayPause() {
    if (!playerRef.current) {
      return;
    }

    if (isPlaying) {
      playerRef.current.pauseVideo();
    } else {
      playerRef.current.playVideo();
    }
  }

  function handleSeek(event) {
    const nextTime = Number(event.target.value);
    setProgress(nextTime);
    playerRef.current?.seekTo(nextTime, true);
  }

  function handleVolumeChange(event) {
    const nextVolume = Number(event.target.value);
    setVolume(nextVolume);
    playerRef.current?.setVolume(nextVolume);
  }

  return (
    <div className="video-player-page">
      <div ref={playerContainerRef} className="video-player-embed" />

      <div className={`video-controls ${showControls ? 'is-visible' : ''}`}>
        <div className="video-top-bar">
          <Link to="/browse">← Back to browsing</Link>
        </div>

        <div className="video-bottom-bar">
          <input
            type="range"
            min="0"
            max={duration}
            value={progress}
            onChange={handleSeek}
          />
          <div className="video-bottom-row">
            <div className="video-left-controls">
              <button onClick={togglePlayPause}>{isPlaying ? '⏸' : '▶'}</button>
              <button>⏭</button>
              <div className="volume-control">
                <button onClick={() => setIsMuted((value) => !value)}>{isMuted ? '🔇' : '🔊'}</button>
                <input type="range" min="0" max="100" value={volume} onChange={handleVolumeChange} />
              </div>
              <span>
                {formatTime(progress)} / {formatTime(duration)}
              </span>
            </div>

            <div className="video-right-controls">
              <button>💬</button>
              <button>⚙</button>
              <button onClick={() => document.documentElement.requestFullscreen?.()}>⛶</button>
            </div>
          </div>

          <div className="video-title-strip">
            <strong>{details?.title || 'Now Playing'}</strong>
            <span>Featured trailer</span>
          </div>
        </div>
      </div>

      {showNextEpisode ? (
        <div className="next-episode-card">
          <div className="countdown-ring">5</div>
          <div>
            <strong>Next Episode</strong>
            <p>Autoplay will continue shortly.</p>
          </div>
        </div>
      ) : null}

      {toast ? <div className="player-toast">{toast}</div> : null}
    </div>
  );
}
