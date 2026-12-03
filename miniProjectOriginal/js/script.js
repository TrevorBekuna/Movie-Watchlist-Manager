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
if (!featuredMovies) return;
const data = await fetchMovies("/movie/popular", { language: "en-US" });

console.log(data.results); 

data.results.slice(0, 3).forEach(movie => {
    const card = document.createElement("article");
    card.className = "movie-card";

    const poster = document.createElement("img");
    poster.src = `${IMAGE_URL}${movie.poster_path}`;
    poster.alt = movie.title;
    card.appendChild(poster);

    const header = document.createElement("h3");
    header.textContent = movie.title;
    card.appendChild(header);

    const year = document.createElement("p");
    year.textContent = movie.release_date ? movie.release_date.slice(0, 4) : "Unknown year";
    card.appendChild(year);

    const rating = document.createElement("p");
    rating.textContent = movie.vote_average.toFixed(1) + "/10";
    card.appendChild(rating);

    const details = document.createElement("a");
    details.textContent = "View Details";
    details.href = `details.html?id=${movie.id}`;
    details.className = "details-btn";
    card.appendChild(details);

    const actions = document.createElement("div");
    actions.className = "movie-actions";

    const watchlistButton = document.createElement("button");
    watchlistButton.type = "button";
    watchlistButton.textContent = "+ Watchlist";
    watchlistButton.className = "watchlist-btn";

    watchlistButton.addEventListener("click", () => {
        if (watchlist.some(item => item.id === movie.id)) {
        alert("Movie is already in your watchlist!");
        return;
}
        watchlist.push(movie);
        saveData();
        alert("Movie added to watchlist!");
    });

    const favouriteButton = document.createElement("button");
    favouriteButton.type = "button";
    favouriteButton.textContent = "♡ Favourite";
    favouriteButton.className = "favourite-btn";

    favouriteButton.addEventListener("click", () => {
        if (favourites.some(item => item.id === movie.id)) {
            alert("Movie is already in your favourites!");
            return;
        }
        favourites.push(movie);
        saveData();
        alert("Movie added to favourites!");
    });

    actions.appendChild(watchlistButton);
    actions.appendChild(favouriteButton);
    card.appendChild(actions);

    featuredMovies.appendChild(card);
});
}
loadFeaturedMovies();

async function loadRecentMovies()  {
    const recentMovies = document.getElementById("recentMovies");
    if (!recentMovies) return;
    recentMovies.innerHTML = "";
    const data = await fetchMovies("/movie/now_playing", { language: "en-US" });

    data.results.slice(0, 3).forEach(movie =>  {
        const card = document.createElement("article");
        card.className = "movie-card";

        const poster = document.createElement("img");
        poster.src = `${IMAGE_URL}${movie.poster_path}`;
        poster.alt = movie.title;
        card.appendChild(poster);

        const header = document.createElement("h3");
        header.textContent = movie.title;
        card.appendChild(header);
        recentMovies.appendChild(card);
});
}
loadRecentMovies();

function loadFavourites() {
    const favouriteMovies = document.getElementById("favouriteMovies");
    if (!favouriteMovies) return;
    favouriteMovies.innerHTML = "";
    document.getElementById("favouritesCount").textContent = favourites.length;

document.getElementById("savedMoviesCount").textContent =
    `Showing ${favourites.length} saved movies`;

document.getElementById("emptyFavourites").hidden = favourites.length > 0;

const sortBy = document.getElementById("sortFavourites").value;
let sortedMovies = [...favourites];

if (sortBy === "recent") {
    sortedMovies.reverse();
} else if (sortBy === "title") {
    sortedMovies.sort((a, b) => a.title.localeCompare(b.title));
} else if (sortBy === "rating") {
    sortedMovies.sort((a, b) => b.vote_average - a.vote_average);
}

sortedMovies.forEach(movie => {
    const card = document.createElement("article");
    card.className = "movie-card";

    const poster = document.createElement("img");
    poster.src = `${IMAGE_URL}${movie.poster_path}`;
    poster.alt = movie.title;
    card.appendChild(poster);

    const header = document.createElement("h3");
    header.textContent = movie.title;
    card.appendChild(header);

    const year = document.createElement("p");
    year.textContent = movie.release_date ? movie.release_date.slice(0, 4) : "Unknown year";
    card.appendChild(year);

    const rating = document.createElement("p");
    rating.textContent = movie.vote_average.toFixed(1) + "/10";
    card.appendChild(rating);

    const details = document.createElement("a");
    details.textContent = "View Details";
    details.href = `details.html?id=${movie.id}`;
    details.className = "details-btn";

    card.appendChild(details);

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Remove from Favourites";
    removeButton.className = "remove-btn";

    removeButton.addEventListener("click", () => {
        favourites = favourites.filter(item => item.id !== movie.id);
        saveData();
        loadFavourites();
        });

    card.appendChild(removeButton);
        favouriteMovies.appendChild(card);
    });
}
loadFavourites();

const sortFavourites = document.getElementById("sortFavourites");

if (sortFavourites) {
    sortFavourites.addEventListener("change", loadFavourites);
}

let searchMovies = [];
let currentPage = 1;

async function searchForMovies() {
    const query = document.getElementById("movieSearch").value.trim();
    const year = document.getElementById("year").value;

    if (!query) return;

    const parameters = {
        query: query,
        language: "en-US",
        page: currentPage
    };

    if (year) {
        parameters.primary_release_year = year;
    }
//-----
    const data = await fetchMovies("/search/movie", parameters);

if (currentPage === 1) {
    searchMovies = data.results;
} else {
    searchMovies = searchMovies.concat(data.results);
}

document.getElementById("loadMore").hidden =
    currentPage >= data.total_pages;

displaySearchResults();
}

const searchForm = document.getElementById("searchForm");

if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        currentPage = 1;
        searchForMovies();
    });
}

function displaySearchResults() {
    const searchResults = document.getElementById("searchResults");
    if (!searchResults) return;

    searchResults.innerHTML = "";

    const genre = document.getElementById("genre").value;
const sortBy = document.getElementById("sortMovies").value;

let filteredMovies = [...searchMovies];

if (genre) {
    filteredMovies = filteredMovies.filter(movie =>
        movie.genre_ids.includes(Number(genre))
    );
}

if (sortBy === "title") {
    filteredMovies.sort((a, b) => a.title.localeCompare(b.title));
} else if (sortBy === "newest") {
    filteredMovies.sort((a, b) => new Date(b.release_date) - new Date(a.release_date));
} else if (sortBy === "oldest") {
    filteredMovies.sort((a, b) => new Date(a.release_date) - new Date(b.release_date));
} else if (sortBy === "rating") {
    filteredMovies.sort((a, b) => b.vote_average - a.vote_average);
}

document.getElementById("resultsCount").textContent =
    `${filteredMovies.length} movies found`;

filteredMovies.forEach(movie => {

    const card = document.createElement("article");
    card.className = "movie-card";

    const poster = document.createElement("img");
    poster.src = `${IMAGE_URL}${movie.poster_path}`;
    poster.alt = movie.title;
    card.appendChild(poster);

    const header = document.createElement("h3");
    header.textContent = movie.title;
    card.appendChild(header);

    const year = document.createElement("p");
    year.textContent = movie.release_date ? movie.release_date.slice(0, 4) : "Unknown year";
    card.appendChild(year);

    const rating = document.createElement("p");
    rating.textContent = movie.vote_average.toFixed(1) + "/10";
    card.appendChild(rating);

    const details = document.createElement("a");
    details.textContent = "View Details";
    details.href = `details.html?id=${movie.id}`;
    details.className = "details-btn";
    card.appendChild(details);

    const actions = document.createElement("div");
    actions.className = "movie-actions";

    const watchlistButton = document.createElement("button");
    watchlistButton.type = "button";
    watchlistButton.textContent = "+ Watchlist";
    watchlistButton.className = "watchlist-btn";

    watchlistButton.addEventListener("click", () => {
        if (watchlist.some(item => item.id === movie.id)) {
        alert("Movie is already in your watchlist!");
        return;
}
        watchlist.push(movie);
        saveData();
        alert("Movie added to watchlist!");
    });

    const favouriteButton = document.createElement("button");
    favouriteButton.type = "button";
    favouriteButton.textContent = "♡ Favourite";
    favouriteButton.className = "favourite-btn";

    favouriteButton.addEventListener("click", () => {
        if (favourites.some(item => item.id === movie.id)) {
            alert("Movie is already in your favourites!");
            return;
        }
        favourites.push(movie);
        saveData();
        alert("Movie added to favourites!");
    });

    actions.appendChild(watchlistButton);
    actions.appendChild(favouriteButton);
    card.appendChild(actions);
    searchResults.appendChild(card);
    });
}
const sortMovies = document.getElementById("sortMovies");

if (sortMovies) {
    sortMovies.addEventListener("change", displaySearchResults);
}

const genreFilter = document.getElementById("genre");

if (genreFilter) {
    genreFilter.addEventListener("change", displaySearchResults);
}
if (searchForm) {
    searchForm.addEventListener("reset", () => {
        searchMovies = [];
        currentPage = 1;
        document.getElementById("searchResults").innerHTML = "";
        document.getElementById("resultsCount").textContent = "0 movies found";
        document.getElementById("sortMovies").value = "default";
        document.getElementById("loadMore").hidden = true;
    });
}
const loadMore = document.getElementById("loadMore");

if (loadMore) {
    loadMore.addEventListener("click", () => {
        currentPage++;
        searchForMovies();
    });
}