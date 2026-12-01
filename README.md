# Movie Explorer

This project is a movie discovery website developed using React and Vite. It uses the TMDB API to display trending and popular movies, search for movies, view detailed movie information, explore cast members and watch movie trailers. Users can also save and manage their favourite movies.

## Features

- Home page displaying trending movies
- Popular movies section
- Search functionality to find movies
- Debounced movie search
- Movie details page with overview and ratings
- Cast information for movies
- YouTube trailer integration
- Add and remove movies from favourites
- Favourites saved using localStorage
- Automatic loading of more search results while scrolling
- Responsive layout for different screen sizes

## Technologies Used

- React.js
- Vite
- JavaScript
- Tailwind CSS
- React Router DOM
- TMDB API
- Browser localStorage

## Running the Project

1. Clone or download this repository.
2. Open the project folder in VS Code.
3. Install the required dependencies:

   `npm.cmd install`

4. Create a `.env` file in the project root directory.
5. Add your TMDB API key:

   `VITE_TMDB_API_KEY=YOUR_API_KEY`

6. Start the development server:

   `npm.cmd run dev`

7. Open the local URL displayed in the terminal. For example:

   `http://localhost:5173/`

## Note

A valid TMDB API key is required to fetch movie information. The API key should be added to the local `.env` file and should not be uploaded to GitHub.
