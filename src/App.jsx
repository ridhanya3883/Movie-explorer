
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Routes, Route, Link, useParams } from 'react-router-dom'

const KEY = import.meta.env.VITE_TMDB_API_KEY
const BASE = 'https://api.themoviedb.org/3'
const IMG = 'https://image.tmdb.org/t/p/w500'
const BACKDROP = 'https://image.tmdb.org/t/p/original'

const FavouriteContext = createContext()

function FavouriteProvider({ children }) {
  const [favourites, setFavourites] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('favourites') || '[]')
    } catch {
      return []
    }
  })

  useEffect(() => {
    localStorage.setItem('favourites', JSON.stringify(favourites))
  }, [favourites])

  function toggleFavourite(movie) {
    setFavourites(old =>
      old.some(item => item.id === movie.id)
        ? old.filter(item => item.id !== movie.id)
        : [...old, movie]
    )
  }

  function isFavourite(id) {
    return favourites.some(movie => movie.id === id)
  }

  return (
    <FavouriteContext.Provider value={{
      favourites,
      toggleFavourite,
      isFavourite
    }}>
      {children}
    </FavouriteContext.Provider>
  )
}

function useFavourites() {
  return useContext(FavouriteContext)
}

async function getData(url) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Unable to load data')
  return response.json()
}

function Header() {
  return (
    <nav className="flex justify-between items-center px-5 md:px-12 py-5 bg-black sticky top-0 z-30 border-b border-zinc-800">
      <Link to="/" className="text-2xl font-bold text-red-500">
        MovieExplorer
      </Link>

      <div className="flex gap-5 items-center">
        <Link to="/" className="hover:text-red-400">Home</Link>
        <Link to="/favourites" className="hover:text-red-400">
          ♥ Favourites
        </Link>
      </div>
    </nav>
  )
}

function MovieCard({ movie }) {
  const { toggleFavourite, isFavourite } = useFavourites()
  const saved = isFavourite(movie.id)

  return (
    <div className="movie-card min-w-0 bg-zinc-900 rounded-lg overflow-hidden">
      <Link to={`/movie/${movie.id}`}>
        <img
          src={movie.poster_path
            ? IMG + movie.poster_path
            : 'https://placehold.co/300x450?text=No+Poster'}
          alt={movie.title}
          className="w-full aspect-[2/3] object-cover"
          loading="lazy"
        />

        <div className="p-3">
          <h3 className="font-bold truncate">{movie.title}</h3>
          <p className="text-yellow-400 text-sm mt-2">
            ★ {movie.vote_average?.toFixed(1) || 'N/A'}
          </p>
          <p className="text-zinc-400 text-xs mt-1">
            {movie.release_date?.slice(0, 4) || 'Release date unavailable'}
          </p>
        </div>
      </Link>

      <button
        onClick={() => toggleFavourite(movie)}
        className="text-sm text-red-400 px-3 pb-3 hover:text-red-300"
      >
        {saved ? '♥ Saved' : '♡ Add Favourite'}
      </button>
    </div>
  )
}

function MovieRow({ title, movies }) {
  return (
    <section className="mb-10">
      <h2 className="text-2xl font-bold mb-5">{title}</h2>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {movies.map(movie => (
          <div key={movie.id} className="w-40 sm:w-48 flex-shrink-0">
            <MovieCard movie={movie} />
          </div>
        ))}
      </div>
    </section>
  )
}

function Home() {
  const [trending, setTrending] = useState([])
  const [popular, setPopular] = useState([])
  const [results, setResults] = useState([])
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const observerRef = useRef(null)

  useEffect(() => {
    const timer = setTimeout(() => {
      setQuery(search.trim())
      setPage(1)
      setResults([])
    }, 500)

    return () => clearTimeout(timer)
  }, [search])

  useEffect(() => {
    if (!KEY) {
      setError('TMDB API key is missing. Please check your .env file.')
      return
    }

    async function loadHome() {
      try {
        const [trendingData, popularData] = await Promise.all([
          getData(`${BASE}/trending/movie/week?api_key=${KEY}`),
          getData(`${BASE}/movie/popular?api_key=${KEY}`)
        ])

        setTrending(trendingData.results || [])
        setPopular(popularData.results || [])
      } catch {
        setError('Unable to load movies. Please check your internet connection and API key.')
      }
    }

    loadHome()
  }, [])

  useEffect(() => {
    if (!query || !KEY) return

    let active = true

    async function searchMovies() {
      setLoading(true)
      setError('')

      try {
        const data = await getData(
          `${BASE}/search/movie?api_key=${KEY}&query=${encodeURIComponent(query)}&page=${page}`
        )

        if (active) {
          setResults(old =>
            page === 1 ? data.results || [] : [...old, ...(data.results || [])]
          )
          setTotalPages(data.total_pages || 1)
        }
      } catch {
        if (active) setError('Unable to search movies. Please try again.')
      } finally {
        if (active) setLoading(false)
      }
    }

    searchMovies()

    return () => {
      active = false
    }
  }, [query, page])

  useEffect(() => {
    if (!query || loading || page >= totalPages) return

    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        setPage(old => old + 1)
      }
    }, { threshold: 0.5 })

    if (observerRef.current) {
      observer.observe(observerRef.current)
    }

    return () => observer.disconnect()
  }, [query, loading, page, totalPages])

  return (
    <main className="px-5 md:px-12 py-8">
      <section className="mb-12 rounded-xl bg-gradient-to-r from-red-950 via-zinc-900 to-black p-8 md:p-14">
        <p className="text-red-400 font-semibold mb-3">
          YOUR MOVIE DESTINATION
        </p>

        <h1 className="text-4xl md:text-6xl font-bold mb-4">
          Discover Movies
        </h1>

        <p className="text-zinc-300 mb-7">
          Explore trending movies, discover popular films and find your next favourite.
        </p>

        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search for a movie..."
          className="w-full md:w-1/2 p-4 rounded-lg bg-white text-black outline-none"
        />
      </section>

      {error && (
        <p className="text-red-400 mb-6">{error}</p>
      )}

      {query ? (
        <section>
          <h2 className="text-2xl font-bold mb-6">
            Search Results: {query}
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-5">
            {results.map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          {loading && (
            <p className="text-center py-8">Loading movies...</p>
          )}

          {!loading && results.length === 0 && !error && (
            <p className="text-zinc-400">No movies found.</p>
          )}

          {page < totalPages && results.length > 0 && (
            <div ref={observerRef} className="h-12 text-center py-3 text-zinc-400">
              Scroll to load more movies...
            </div>
          )}
        </section>
      ) : (
        <>
          <MovieRow title="🔥 Trending This Week" movies={trending} />
          <MovieRow title="⭐ Popular Movies" movies={popular} />
        </>
      )}
    </main>
  )
}

function Details() {
  const { id } = useParams()
  const [movie, setMovie] = useState(null)
  const [cast, setCast] = useState([])
  const [trailer, setTrailer] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadDetails() {
      try {
        const [details, credits, videos] = await Promise.all([
          getData(`${BASE}/movie/${id}?api_key=${KEY}`),
          getData(`${BASE}/movie/${id}/credits?api_key=${KEY}`),
          getData(`${BASE}/movie/${id}/videos?api_key=${KEY}`)
        ])

        if (!active) return

        setMovie(details)
        setCast(credits.cast?.slice(0, 10) || [])

        const video = videos.results?.find(item =>
          item.site === 'YouTube' &&
          (item.type === 'Trailer' || item.type === 'Teaser')
        )

        setTrailer(video?.key || '')
      } catch {
        if (active) setError('Unable to load movie details.')
      }
    }

    loadDetails()

    return () => {
      active = false
    }
  }, [id])

  if (error) return <p className="p-10 text-red-400">{error}</p>
  if (!movie) return <p className="p-10">Loading movie details...</p>

  return (
    <main className="p-5 md:p-12">
      {movie.backdrop_path && (
        <div
          className="rounded-xl overflow-hidden mb-8 h-48 md:h-80 bg-cover bg-center"
          style={{
            backgroundImage: `linear-gradient(to top, #09090b, transparent), url(${BACKDROP + movie.backdrop_path})`
          }}
        />
      )}

      <div className="flex flex-col md:flex-row gap-8">
        <img
          src={movie.poster_path
            ? IMG + movie.poster_path
            : 'https://placehold.co/300x450?text=No+Poster'}
          className="w-56 rounded-xl"
          alt={movie.title}
        />

        <div className="flex-1">
          <h1 className="text-4xl font-bold mb-4">{movie.title}</h1>

          <p className="text-yellow-400 mb-4">
            ★ {movie.vote_average?.toFixed(1)} / 10
          </p>

          <p className="text-zinc-300 leading-7 mb-5">
            {movie.overview || 'No overview available.'}
          </p>

          <p className="mb-2">
            <strong>Release Date:</strong> {movie.release_date || 'N/A'}
          </p>

          <p className="mb-2">
            <strong>Runtime:</strong> {movie.runtime ? `${movie.runtime} minutes` : 'N/A'}
          </p>

          <p>
            <strong>Genres:</strong> {movie.genres?.map(g => g.name).join(', ') || 'N/A'}
          </p>
        </div>
      </div>

      <h2 className="text-2xl font-bold mt-12 mb-6">Cast</h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
        {cast.map(person => (
          <div key={person.id} className="bg-zinc-900 p-4 rounded-lg">
            <p className="font-bold">{person.name}</p>
            <p className="text-zinc-400 text-sm mt-1">
              {person.character}
            </p>
          </div>
        ))}
      </div>

      {trailer && (
        <>
          <h2 className="text-2xl font-bold mt-12 mb-6">
            Official Trailer
          </h2>

          <iframe
            className="w-full md:w-3/4 aspect-video rounded-xl"
            src={`https://www.youtube.com/embed/${trailer}`}
            title="Movie trailer"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </>
      )}
    </main>
  )
}

function Favourites() {
  const { favourites } = useFavourites()

  return (
    <main className="p-6 md:p-12 min-h-screen">
      <h1 className="text-3xl font-bold mb-8">
        My Favourites ♥
      </h1>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:grid-cols-6 gap-5">
        {favourites.map(movie => (
          <MovieCard key={movie.id} movie={movie} />
        ))}
      </div>

      {favourites.length === 0 && (
        <p className="text-zinc-400">
          You haven't added any favourite movies yet.
        </p>
      )}
    </main>
  )
}

function AppContent() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <Header />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/movie/:id" element={<Details />} />
        <Route path="/favourites" element={<Favourites />} />
      </Routes>

      <footer className="text-center text-zinc-500 p-8 border-t border-zinc-800">
        Movie Explorer | Powered by TMDB API
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <FavouriteProvider>
      <AppContent />
    </FavouriteProvider>
  )
}
