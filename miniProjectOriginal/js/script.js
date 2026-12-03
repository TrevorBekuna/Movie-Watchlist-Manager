// Arrays for storing movie data

let watchlist = JSON.parse(localStorage.getItem("watchlist")) || [];

let favourites = JSON.parse(localStorage.getItem("favourites")) || [];

let ratings = JSON.parse(localStorage.getItem("ratings")) || [];


// Function to save data to local storage
function saveData() { // Opening bracket

    localStorage.setItem("watchlist", JSON.stringify(watchlist));
    localStorage.setItem("favourites", JSON.stringify(favourites));
    localStorage.setItem("ratings", JSON.stringify(ratings));

}
// TMDB API configuration

const BASE_URL = "https://api.themoviedb.org/3";
const IMAGE_URL = "https://image.tmdb.org/t/p/w500";


// Function to retrieve movie data from TMDB

async function fetchMovies(endpoint, parameters = {}) {

    const url = new URL(BASE_URL + endpoint);

    url.searchParams.set("api_key", API_KEY);

    Object.entries(parameters).forEach(([key, value]) => {
        url.searchParams.set(key, value);
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Failed to load movies");
    }

    const data = await response.json();

    return data;
}

// Test the TMDB API connection

async function testAPI() {
    try {
        const data = await fetchMovies("/movie/popular");
        console.log(data.results);
    } catch (error) {
        console.error("API connection failed:", error);
    }
}
// Display featured movies on the Home page

async function loadFeaturedMovies() {

    const container = document.getElementById("featuredMovies");

    if (!container) return;

    try {
        const data = await fetchMovies("/movie/popular");

        container.innerHTML = "";

        data.results.slice(0, 6).forEach(movie => {

            const card = document.createElement("article");
            card.className = "movie-card";

            const poster = document.createElement("img");

            if (movie.poster_path) {
                poster.src = IMAGE_URL + movie.poster_path;
                poster.alt = movie.title + " poster";
                card.appendChild(poster);
            }

            const title = document.createElement("h3");
            title.textContent = movie.title;

            const releaseDate = document.createElement("p");
            releaseDate.textContent = "Released: " + movie.release_date;

            card.appendChild(title);
            card.appendChild(releaseDate);

            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = "Unable to load movies.";
        console.error(error);
    }
}

document.addEventListener("DOMContentLoaded", loadFeaturedMovies);


// Display upcoming movies on the Home page

async function loadRecentMovies() {

    const container = document.getElementById("recentMovies");

    if (!container) return;

    try {
        const data = await fetchMovies("/movie/upcoming");

        container.innerHTML = "";

        data.results.slice(0, 6).forEach(movie => {

            const card = document.createElement("article");
            card.className = "movie-card";

            const poster = document.createElement("img");

            if (movie.poster_path) {
                poster.src = IMAGE_URL + movie.poster_path;
                poster.alt = movie.title + " poster";
                card.appendChild(poster);
            }

            const title = document.createElement("h3");
            title.textContent = movie.title;

            const releaseDate = document.createElement("p");
            releaseDate.textContent = "Released: " + movie.release_date;

            card.appendChild(title);
            card.appendChild(releaseDate);

            container.appendChild(card);
        });

    } catch (error) {
        container.textContent = "Unable to load movies.";
        console.error(error);
    }
}

document.addEventListener("DOMContentLoaded", loadRecentMovies);


// Search for movies using TMDB

async function searchMovies(event) {

    event.preventDefault();

    const query = document.getElementById("movieSearch").value.trim();

    if (query === "") return;

    try {
        const data = await fetchMovies("/search/movie", {
            query: query
        });

        displaySearchResults(data.results);

    } catch (error) {
        console.error("Search failed:", error);
    }
}


// Connect the search form

const searchForm = document.getElementById("searchForm");

if (searchForm) {
    searchForm.addEventListener("submit", searchMovies);
}


// Display movie search results

function displaySearchResults(movies) {

    const container = document.getElementById("searchResults");
    const resultsCount = document.getElementById("resultsCount");

    container.innerHTML = "";

    resultsCount.textContent = movies.length + " movies displayed";

    if (movies.length === 0) {
        container.textContent = "No movies found.";
        return;
    }

    movies.forEach(movie => {

        const card = document.createElement("article");
        card.className = "movie-card";

        const poster = document.createElement("img");

        if (movie.poster_path) {
            poster.src = IMAGE_URL + movie.poster_path;
            poster.alt = movie.title + " poster";
            card.appendChild(poster);
        }

        const title = document.createElement("h3");
        title.textContent = movie.title;

        const releaseDate = document.createElement("p");
        releaseDate.textContent = "Released: " + 
            (movie.release_date || "Unknown");

        const rating = document.createElement("p");
        rating.textContent = "Rating: " + movie.vote_average + "/10";
        card.appendChild(title);
        card.appendChild(releaseDate);
        card.appendChild(rating);

        // Create favourites button

        const favouriteButton = document.createElement("button");

        favouriteButton.textContent = "Add to Favourites";

        favouriteButton.addEventListener("click", function() {
            addToFavourites(movie);
        });

        card.appendChild(favouriteButton);

        container.appendChild(card);

    }); // Closes the forEach loop

} // Closes displaySearchResults


// Add a movie to favourites

function addToFavourites(movie) {

    const exists = favourites.some(item => item.id === movie.id);

    if (exists) {
        alert("This movie is already in your favourites.");
        return;
    }

    favourites.push(movie);

    saveData();

    alert(movie.title + " added to favourites!");
}


// Display saved favourite movies

function displayFavourites() {

    const container = document.getElementById("favouriteMovies");

    if (!container) return;

    const count = document.getElementById("favouritesCount");
    const emptyMessage = document.getElementById("emptyFavourites");

    container.innerHTML = "";

    count.textContent = favourites.length + " favourite movies";

    emptyMessage.hidden = favourites.length > 0;

    favourites.forEach(movie => {

        const card = document.createElement("article");
        card.className = "movie-card";

        const poster = document.createElement("img");

        if (movie.poster_path) {
            poster.src = IMAGE_URL + movie.poster_path;
            poster.alt = movie.title + " poster";
            card.appendChild(poster);
        }

        const title = document.createElement("h3");
        title.textContent = movie.title;

        const releaseDate = document.createElement("p");
        releaseDate.textContent = "Released: " +
            (movie.release_date || "Unknown");

        const rating = document.createElement("p");
        rating.textContent = "Rating: " + movie.vote_average + "/10";

               card.appendChild(title);
        card.appendChild(releaseDate);
        card.appendChild(rating);

        // Create remove button

        const removeButton = document.createElement("button");

        removeButton.textContent = "Remove from Favourites";
        removeButton.className = "remove-btn";

        removeButton.addEventListener("click", function() {
            removeFromFavourites(movie.id);
        });

        card.appendChild(removeButton);

        container.appendChild(card);

    });
}

document.addEventListener("DOMContentLoaded", displayFavourites);


// Remove a movie from favourites

function removeFromFavourites(movieId) {

    favourites = favourites.filter(movie => movie.id !== movieId);

    saveData();

    displayFavourites();
}