const playlists = [
  {
    id: "neon-night",
    name: "Noite Neon",
    description: "Batidas sintéticas e refrões imaginários para uma madrugada iluminada por letreiros.",
    followers: "238 mil curtidas",
    palette: ["#8b5cf6", "#0f172a"],
    tracks: [
      { title: "Horizonte em LED", artist: "Luna Arcade", album: "Cidade Violeta", duration: 214 },
      { title: "Eco Digital", artist: "Nova Metrica", album: "Pixels em Fuga", duration: 188 },
      { title: "Passarela 404", artist: "Atlas Neon", album: "Erro Bonito", duration: 201 },
      { title: "Taxi para Marte", artist: "Mila Cobalto", album: "Pós-Chuva", duration: 232 },
      { title: "Rua Sem Sono", artist: "Prisma Norte", album: "Semáforos", duration: 176 }
    ]
  },
  {
    id: "urban-waves",
    name: "Vibrações Urbanas",
    description: "Ritmos fictícios, graves elegantes e versos para acompanhar a cidade em movimento.",
    followers: "412 mil curtidas",
    palette: ["#f97316", "#1f2937"],
    tracks: [
      { title: "Concreto e Sol", artist: "Rian Vale", album: "Centro Expandido", duration: 207 },
      { title: "Linha Azul", artist: "Dora Sky", album: "Metropolitano", duration: 193 },
      { title: "Sinal Aberto", artist: "Kai Ventura", album: "Trânsito Lunar", duration: 221 },
      { title: "Graffiti no Ar", artist: "Clara Quadro", album: "Muros Falam", duration: 199 },
      { title: "Manhã de Asfalto", artist: "Nilo 22", album: "Primeiro Trem", duration: 184 }
    ]
  },
  {
    id: "cloud-acoustic",
    name: "Acústico das Nuvens",
    description: "Cordas suaves, vozes íntimas e uma atmosfera leve para desacelerar sem sair do ritmo.",
    followers: "156 mil curtidas",
    palette: ["#38bdf8", "#0f172a"],
    tracks: [
      { title: "Janela do Céu", artist: "Elisa Monte", album: "Vento Claro", duration: 240 },
      { title: "Café no Varal", artist: "Tom Leste", album: "Casa Azul", duration: 217 },
      { title: "Mapa da Brisa", artist: "Ayla Serra", album: "Rascunho de Sol", duration: 205 },
      { title: "Sombra de Algodão", artist: "Bento Coral", album: "Domingo Calmo", duration: 194 },
      { title: "Tarde em Papel", artist: "Nina Porto", album: "Cartas Abertas", duration: 229 }
    ]
  },
  {
    id: "focus-loop",
    name: "Loop de Foco",
    description: "Texturas instrumentais e energia discreta para mergulhar no trabalho sem perder o flow.",
    followers: "301 mil curtidas",
    palette: ["#22c55e", "#0b1a12"],
    tracks: [
      { title: "Código Silencioso", artist: "Ponto Zero", album: "Sessão Infinita", duration: 262 },
      { title: "Cursor em Transe", artist: "Mosaico", album: "Padrão Vivo", duration: 248 },
      { title: "Pulso Modular", artist: "Helena Frame", album: "Núcleo", duration: 236 },
      { title: "Notas em Cache", artist: "Theo Prisma", album: "Buffer", duration: 224 },
      { title: "Mapa Minimal", artist: "Rosa Delta", album: "Traço Fino", duration: 215 }
    ]
  }
];

const state = {
  playlistIndex: 0,
  trackIndex: 0,
  isPlaying: false,
  currentTime: 0,
  volume: 70,
  rafId: null,
  lastTick: 0
};

const playlistList = document.getElementById("playlist-list");
const playlistCount = document.getElementById("playlist-count");
const hero = document.getElementById("hero");
const highlightGrid = document.getElementById("highlight-grid");
const trackList = document.getElementById("track-list");
const trackSummary = document.getElementById("track-summary");
const playerCover = document.getElementById("player-cover");
const playerTitle = document.getElementById("player-title");
const playerArtist = document.getElementById("player-artist");
const playBtn = document.getElementById("play-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const progressBar = document.getElementById("progress-bar");
const currentTimeEl = document.getElementById("current-time");
const durationTimeEl = document.getElementById("duration-time");
const volumeBar = document.getElementById("volume-bar");
const volumeLabel = document.getElementById("volume-label");

function getCurrentPlaylist() {
  return playlists[state.playlistIndex];
}

function getCurrentTrack() {
  return getCurrentPlaylist().tracks[state.trackIndex];
}

function formatTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(safeSeconds / 60);
  const remainder = safeSeconds % 60;
  return `${minutes}:${String(remainder).padStart(2, "0")}`;
}

function formatDurationSummary(tracks) {
  const totalSeconds = tracks.reduce((sum, track) => sum + track.duration, 0);
  const totalMinutes = Math.round(totalSeconds / 60);
  return `${tracks.length} músicas • ${totalMinutes} min`;
}

function gradientStyle(palette) {
  return `linear-gradient(135deg, ${palette[0]}, ${palette[1]})`;
}

function renderSidebar() {
  playlistCount.textContent = `${playlists.length} coleções`;
  playlistList.innerHTML = playlists
    .map((playlist, index) => {
      const activeClass = index === state.playlistIndex ? "playlist-card playlist-card--active" : "playlist-card";
      return `
        <button class="${activeClass}" type="button" data-playlist-index="${index}">
          <div class="playlist-card__art" style="background:${gradientStyle(playlist.palette)}"></div>
          <div class="playlist-card__meta">
            <strong>${playlist.name}</strong>
            <span>${playlist.tracks.length} faixas</span>
          </div>
        </button>
      `;
    })
    .join("");
}

function renderHero() {
  const playlist = getCurrentPlaylist();
  hero.style.background = `linear-gradient(135deg, ${playlist.palette[0]}99, rgba(10, 10, 10, 0.18))`;
  hero.innerHTML = `
    <div class="hero__cover" style="background:${gradientStyle(playlist.palette)}"></div>
    <div class="hero__meta">
      <p class="eyebrow">Playlist em destaque</p>
      <h2>${playlist.name}</h2>
      <p>${playlist.description}</p>
      <div class="hero__stats">
        <span class="chip">${playlist.followers}</span>
        <span class="chip">${formatDurationSummary(playlist.tracks)}</span>
      </div>
      <div class="hero__actions">
        <button id="hero-play" class="hero__play" type="button">Tocar playlist</button>
        <span class="chip">Artistas 100% fictícios</span>
      </div>
    </div>
  `;

  document.getElementById("hero-play").addEventListener("click", () => {
    state.trackIndex = 0;
    state.currentTime = 0;
    state.isPlaying = true;
    syncPlayer();
    startPlayback();
    renderTrackList();
  });
}

function renderHighlights() {
  highlightGrid.innerHTML = playlists
    .map(
      (playlist, index) => `
        <button class="highlight-card" type="button" data-highlight-index="${index}">
          <div class="highlight-card__art" style="background:${gradientStyle(playlist.palette)}"></div>
          <div class="highlight-card__meta">
            <strong>${playlist.name}</strong>
            <span>${playlist.description}</span>
          </div>
        </button>
      `
    )
    .join("");
}

function renderTrackList() {
  const playlist = getCurrentPlaylist();
  trackSummary.textContent = formatDurationSummary(playlist.tracks);
  trackList.innerHTML = playlist.tracks
    .map((track, index) => {
      const isActive = index === state.trackIndex ? "track-row track-row--active" : "track-row";
      return `
        <button class="${isActive}" type="button" data-track-index="${index}">
          <span>${String(index + 1).padStart(2, "0")}</span>
          <div class="track-row__title">
            <strong>${track.title}</strong>
            <span>${track.artist}</span>
          </div>
          <span>${track.album}</span>
          <span>${formatTime(track.duration)}</span>
        </button>
      `;
    })
    .join("");
}

function updateProgressUI() {
  const track = getCurrentTrack();
  const progress = track.duration ? (state.currentTime / track.duration) * 100 : 0;
  progressBar.value = Math.min(progress, 100);
  currentTimeEl.textContent = formatTime(state.currentTime);
  durationTimeEl.textContent = formatTime(track.duration);
}

function syncPlayer() {
  const playlist = getCurrentPlaylist();
  const track = getCurrentTrack();
  playerTitle.textContent = track.title;
  playerArtist.textContent = `${track.artist} • ${playlist.name}`;
  playerCover.style.background = gradientStyle(playlist.palette);
  playBtn.innerHTML = state.isPlaying ? "&#10074;&#10074;" : "&#9654;";
  playBtn.setAttribute("aria-label", state.isPlaying ? "Pausar" : "Tocar");
  volumeLabel.textContent = `Volume ${state.volume}%`;
  volumeBar.value = state.volume;
  updateProgressUI();
}

function stopPlayback() {
  if (state.rafId) {
    cancelAnimationFrame(state.rafId);
    state.rafId = null;
  }
}

function stepPlayback(timestamp) {
  if (!state.isPlaying) {
    state.lastTick = 0;
    return;
  }

  if (!state.lastTick) {
    state.lastTick = timestamp;
  }

  const deltaSeconds = (timestamp - state.lastTick) / 1000;
  state.lastTick = timestamp;
  state.currentTime += deltaSeconds;

  const track = getCurrentTrack();
  if (state.currentTime >= track.duration) {
    goToNextTrack();
    return;
  }

  updateProgressUI();
  state.rafId = requestAnimationFrame(stepPlayback);
}

function startPlayback() {
  stopPlayback();
  state.lastTick = 0;
  state.rafId = requestAnimationFrame(stepPlayback);
}

function playTrack(index) {
  state.trackIndex = index;
  state.currentTime = 0;
  state.isPlaying = true;
  renderTrackList();
  syncPlayer();
  startPlayback();
}

function togglePlayback() {
  state.isPlaying = !state.isPlaying;
  syncPlayer();
  if (state.isPlaying) {
    startPlayback();
  } else {
    stopPlayback();
  }
}

function goToNextTrack() {
  const playlist = getCurrentPlaylist();
  state.trackIndex = (state.trackIndex + 1) % playlist.tracks.length;
  state.currentTime = 0;
  renderTrackList();
  syncPlayer();
  if (state.isPlaying) {
    startPlayback();
  }
}

function goToPrevTrack() {
  const playlist = getCurrentPlaylist();
  const rewindInstead = state.currentTime > 3;
  if (rewindInstead) {
    state.currentTime = 0;
  } else {
    state.trackIndex = (state.trackIndex - 1 + playlist.tracks.length) % playlist.tracks.length;
    state.currentTime = 0;
    renderTrackList();
  }
  syncPlayer();
  if (state.isPlaying) {
    startPlayback();
  }
}

function selectPlaylist(index) {
  state.playlistIndex = index;
  state.trackIndex = 0;
  state.currentTime = 0;
  state.isPlaying = false;
  stopPlayback();
  renderApp();
}

function bindEvents() {
  playlistList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-playlist-index]");
    if (!button) return;
    selectPlaylist(Number(button.dataset.playlistIndex));
  });

  highlightGrid.addEventListener("click", (event) => {
    const button = event.target.closest("[data-highlight-index]");
    if (!button) return;
    selectPlaylist(Number(button.dataset.highlightIndex));
  });

  trackList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-track-index]");
    if (!button) return;
    playTrack(Number(button.dataset.trackIndex));
  });

  playBtn.addEventListener("click", togglePlayback);
  prevBtn.addEventListener("click", goToPrevTrack);
  nextBtn.addEventListener("click", goToNextTrack);

  progressBar.addEventListener("input", () => {
    const track = getCurrentTrack();
    state.currentTime = (Number(progressBar.value) / 100) * track.duration;
    updateProgressUI();
  });

  volumeBar.addEventListener("input", () => {
    state.volume = Number(volumeBar.value);
    volumeLabel.textContent = `Volume ${state.volume}%`;
  });
}

function renderApp() {
  renderSidebar();
  renderHero();
  renderHighlights();
  renderTrackList();
  syncPlayer();
}

bindEvents();
renderApp();
