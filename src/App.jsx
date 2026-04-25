import { Navigate, Route, Routes } from 'react-router-dom';
import LandingPage from './Member_1/LandingPage';
import Navbar from './Memeber_2/Navbar';
import HeroBillboard from './Memeber_2/HeroBillboard';
import CategoryRow from './Memeber_2/CategoryRow';
import GenrePage from './Memeber_2/GenrePage';
import MyList from './Memeber_2/MyList';
import useTMDB from './Memeber_2/useTMDB';
import SearchPage from './Member_3/SearchPage';
import VideoPlayer from './Member_3/VideoPlayer';
import { PlayerProvider } from './Member_3/PlayerContext';
import useWatchlist from './Memeber_2/useWatchlist';

function BrowseLayout() {
  const { rows, featured, loading, error } = useTMDB();
  const watchlist = useWatchlist();

  return (
    <div className="page page-browse">
      <Navbar />
      <HeroBillboard items={featured} loading={loading} />
      <main className="browse-shell">
        {watchlist.items.length > 0 ? (
          <CategoryRow
            title="My List"
            items={watchlist.items}
            isWatchlistRow
          />
        ) : null}
        {rows.map((row) => (
          <CategoryRow key={row.id} title={row.title} items={row.items} />
        ))}
        {error ? <div className="page-error">{error}</div> : null}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <PlayerProvider>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/browse" element={<BrowseLayout />} />
        <Route path="/genre/:genreName" element={<GenrePage />} />
        <Route path="/mylist" element={<MyList />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/watch/:id" element={<VideoPlayer />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </PlayerProvider>
  );
}
