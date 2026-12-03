// array to store the watchlist, favourites, and watched movies
let watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];
let favourites = JSON.parse(localStorage.getItem("favourites")) || [];
let ratings = JSON.parse(localStorage.getItem("ratings")) || [];

function saveData() {
    localStorage.setItem("watchlist", JSON.stringify(watchlist));
    localStorage.setItem("favourites", JSON.stringify(favourites));
    localStorage.setItem("ratings", JSON.stringify(ratings));
}

const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";

async function fetchMovies(endpoint, parameters) {
    const url = `${BASE_URL}${endpoint}?api_key=${API_KEY}&${new URLSearchParams(parameters).toString()}`;
    const response = await fetch(url);
    
        if (!response.ok) {
        throw new Error("Failed to load movies");
    }

    const data = await response.json();
    return data;
}

async function loadFeaturedMovies() {

const featuredMovies = document.getElementById("featuredMovies");
const data = await fetchMovies("/movie/now_playing", { language: "en-US" });

console.log(data.results);
data.results.forEach(movie => {
    const card = document.createElement("article");
    card.className = "movie-card";

    const header = document.createElement("h3");
    header.textContent = movie.title;
    card.appendChild(header);
    featuredMovies.appendChild(card);
});
}
loadFeaturedMovies();