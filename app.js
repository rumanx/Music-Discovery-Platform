// app.js

const songsContainer = document.getElementById("songsContainer");
const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");

const audio = document.getElementById("audio");
const playBtn = document.getElementById("playBtn");

const cover = document.getElementById("cover");
const title = document.getElementById("title");
const artist = document.getElementById("artist");

const loader = document.getElementById("loader");

let currentSong = null;

const API_URL = "https://deezerdevs-deezer.p.rapidapi.com/search?q=";

// Optional override: localStorage.setItem('rapidApiKey', 'other_key'); location.reload()
const rapidApiKey =
  (typeof localStorage !== "undefined" &&
    localStorage.getItem("rapidApiKey")) ||
  "6143f1ecd8msh602a0c8ddc64896p12bbdejsn7501525df94b";

const options = {
  method: "GET",
  headers: {
    "X-RapidAPI-Key": rapidApiKey,
    "X-RapidAPI-Host": "deezerdevs-deezer.p.rapidapi.com",
  },
};

function clearSongsContainer() {
  songsContainer.innerHTML = "";
}

function showApiSetupMessage() {
  clearSongsContainer();
  const wrap = document.createElement("div");
  wrap.className = "app-message app-message--error";
  const p = document.createElement("p");
  p.textContent =
    "RapidAPI key missing. Open Chrome DevTools (F12) → Console, run the line below, then reload.";
  wrap.appendChild(p);
  const pre = document.createElement("pre");
  pre.textContent =
    "localStorage.setItem('rapidApiKey', 'YOUR_RAPIDAPI_KEY'); location.reload()";
  wrap.appendChild(pre);
  songsContainer.appendChild(wrap);
}

function showSongsNotice(message, isError) {
  clearSongsContainer();
  const el = document.createElement("div");
  el.className = "app-message" + (isError ? " app-message--error" : "");
  el.textContent = message;
  songsContainer.appendChild(el);
}

async function fetchSongs(query = "arijit") {
  clearSongsContainer();

  if (!rapidApiKey.trim()) {
    showApiSetupMessage();
    return;
  }

  loader.classList.remove("hidden");

  try {
    const response = await fetch(
      API_URL + encodeURIComponent(query),
      options
    );
    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    if (response.status === 401) {
      showSongsNotice(
        "Unauthorized (401). Check your RapidAPI key and that the Deezer API is subscribed on your RapidAPI account, then update rapidApiKey in localStorage and reload.",
        true
      );
      return;
    }

    if (!response.ok) {
      showSongsNotice(
        `Request failed (${response.status}). See Network tab for details.`,
        true
      );
      return;
    }

    const tracks = Array.isArray(data.data) ? data.data : [];
    if (tracks.length === 0) {
      showSongsNotice("No results for that search.", false);
      return;
    }

    displaySongs(tracks);
  } catch (error) {
    console.error(error);
    showSongsNotice(
      "Network error. Confirm you are on http://127.0.0.1 or localhost (not file://) and try again.",
      true
    );
  } finally {
    loader.classList.add("hidden");
  }
}

function displaySongs(songs) {
  songsContainer.innerHTML = "";

  if (!Array.isArray(songs)) {
    showSongsNotice("Unexpected API response. Check the Console and Network tab.", true);
    return;
  }

  songs.forEach((song) => {

    const card = document.createElement("div");

    card.classList.add("song-card");

    card.innerHTML = `
      <img src="${song.album.cover_medium}" alt="">
      
      <div class="song-content">
        <h3>${song.title}</h3>
        <p>${song.artist.name}</p>
      </div>
    `;

    card.addEventListener("click", () => {
      playSong(song);
    });

    songsContainer.appendChild(card);

  });

}

function playSong(song){

  currentSong = song;

  audio.src = song.preview;

  cover.src = song.album.cover_medium;

  title.innerText = song.title;

  artist.innerText = song.artist.name;

  audio.play();

  playBtn.innerText = "⏸";

}

playBtn.addEventListener("click", () => {

  if(!currentSong) return;

  if(audio.paused){

    audio.play();

    playBtn.innerText = "⏸";

  } else {

    audio.pause();

    playBtn.innerText = "▶";

  }

});

searchBtn.addEventListener("click", () => {

  const query = searchInput.value.trim();

  if(query !== ""){
    fetchSongs(query);
  }

});

searchInput.addEventListener("keypress", (e) => {

  if(e.key === "Enter"){

    const query = searchInput.value.trim();

    if(query !== ""){
      fetchSongs(query);
    }

  }

});

fetchSongs();