import React, { useState, useEffect } from "react";

interface Movie {
  id: number;
  title?: string;
  name?: string;
  overview: string;
  poster_path: string;
  release_date?: string;
  first_air_date?: string;
}

interface MovieResponse {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

interface MovieCardProps {
  movie: Movie
}

function MovieCard({movie}: MovieCardProps) {

  return (
    <div className="border border-gray-900  rounded-lg overflow-hidden transition-transform hover:scale-105  shadow-lg bg-gray-200 border-none">
      <img 
        className="w-full h-64 object-cover"
        src={movie?.poster_path 
        ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` 
        : 'src/assets/placeholder.jpg'} 
        alt={movie?.title || "Movie Poster"}
      />
      <div className="p-2">
        <h1 className="font-bold text-lg">{movie.title || movie.name || 'Untitled'}</h1>
        <p className="text-gray-700 text-sm">{movie.release_date || movie.first_air_date || 'Unknown release'}</p>
        <p className="text-gray-700 mt-1.5 line-clamp-3">{movie.overview}</p>
      </div>
    </div>
  );
}


export default function App() {
  const [query, setQuery] = useState('');
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const fetchTrending = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8080/home/trending`);
      if(!response.ok) throw new Error('Failed to fetch trending!');

      const data: MovieResponse = await response.json();
      setMovies(data.results);
    } catch  (error) {
      console.error("Trending fetch error:", error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect (() => {
    fetchTrending();
  }, []);

  const handleSearch = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (query.trim() === '') {
      fetchTrending();
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(`http://localhost:8080/home/search/all?name=${encodeURIComponent(query)}`);
      if (!response.ok) throw new Error('Network response was not ok!');

      const data: MovieResponse = await response.json();
      setMovies(data.results);
      console.log("JSON received from Spring: ", data);
    } catch (error) {
      console.error("failed to fetch data: ", error)
    } finally {
      setIsLoading(false);
    }
  };

  return(
    <div>
      <div className="min-h-screen w-full p-6 bg-linear-to-b from-gray-600 to-gray-800">
        <form className="mb-8 flex gap-2" role="search" onSubmit={handleSearch}>
          <input 
            className="border border-black p-2 rounded-2xl w-full bg-gray-200 "
            type="search"
            placeholder="Search..." 
            value={query}
            onChange={(e) => setQuery(e.target.value)} 
          />
          <button className="bg-black text-white px-3 py-1 rounded-2xl" type="submit">{isLoading ? 'Searching...' : 'Search'}</button>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      </div>
    </div>
  );
}
