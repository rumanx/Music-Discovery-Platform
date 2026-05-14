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

// RapidAPI key: set once in Chrome DevTools → Console:
// localStorage.setItem('rapidApiKey', 'YOUR_KEY'); location.reload()
const rapidApiKey =
  typeof localStorage !== "undefined"
    ? localStorage.getItem("rapidApiKey") || ""
    : "";

const options = {
  method: "GET",
  headers: {
    "X-RapidAPI-Key": rapidApiKey,
    "X-RapidAPI-Host": "deezerdevs-deezer.p.rapidapi.com",
  },
};

async function fetchSongs(query="arijit") {

  loader.classList.remove("hidden");

  try{

    const response = await fetch(API_URL + query, options);

    const data = await response.json();

    displaySongs(data.data);

  }
  catch(error){
    console.log(error);
  }

  loader.classList.add("hidden");
}

function displaySongs(songs){

  songsContainer.innerHTML = "";

  songs.forEach(song => {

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