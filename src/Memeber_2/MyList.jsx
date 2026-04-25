import Navbar from './Navbar';
import useWatchlist from './useWatchlist';
import MovieCard from './MovieCard';
import './member2.css';

export default function MyList() {
  const { items } = useWatchlist();

  return (
    <div className="page page-browse">
      <Navbar />
      <section className="my-list-page">
        <h1>My List</h1>
        {items.length === 0 ? (
          <p className="my-list-empty">Your watchlist is empty. Add titles from the browse page.</p>
        ) : (
          <div className="my-list-grid">
            {items.map((item) => (
              <MovieCard key={`watchlist-${item.id}`} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
