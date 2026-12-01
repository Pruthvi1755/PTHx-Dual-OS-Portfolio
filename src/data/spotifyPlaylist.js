const SPOTIFY_MEDIA_CACHE_KEY = "win95_spotify_media_cache_v2";

function encodeSvgDataUri(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

export function createRetroAlbumCover(title, artist, palette = ["#14045c", "#1db954"]) {
  const [bg, accent] = palette;
  const safeTitle = String(title || "Track").slice(0, 22).replace(/[&<>"]/g, "");
  const safeArtist = String(artist || "Artist").slice(0, 24).replace(/[&<>"]/g, "");

  return encodeSvgDataUri(`
    <svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
      <rect width="180" height="180" fill="${bg}"/>
      <rect x="8" y="8" width="164" height="164" fill="none" stroke="${accent}" stroke-width="4"/>
      <circle cx="90" cy="68" r="34" fill="#111" stroke="${accent}" stroke-width="3"/>
      <circle cx="90" cy="68" r="10" fill="${accent}"/>
      <circle cx="90" cy="68" r="3" fill="#111"/>
      <text x="90" y="128" fill="#ffffff" font-family="Arial, sans-serif" font-size="13" font-weight="bold" text-anchor="middle">${safeTitle}</text>
      <text x="90" y="148" fill="${accent}" font-family="Arial, sans-serif" font-size="11" text-anchor="middle">${safeArtist}</text>
    </svg>
  `);
}

const RAW_SONGS = [
  { title: "Blinding Lights", artist: "The Weeknd", album: "After Hours", year: 2019, playcount: 4820, palette: ["#4a0e17", "#ff4757"] },
  { title: "As It Was", artist: "Harry Styles", album: "Harry's House", year: 2022, playcount: 4310, palette: ["#1b3b6f", "#ffd166"] },
  { title: "Die With a Smile", artist: "Lady Gaga & Bruno Mars", album: "Single", year: 2024, playcount: 4190, palette: ["#182c4d", "#ff6b6b"] },
  { title: "Save Your Tears", artist: "The Weeknd", album: "After Hours", year: 2020, playcount: 3940, palette: ["#2c0735", "#e056fd"] },
  { title: "STAY", artist: "The Kid LAROI & Justin Bieber", album: "F*CK LOVE 3", year: 2021, playcount: 3760, palette: ["#102a43", "#38bdf8"] },
  { title: "Heat Waves", artist: "Glass Animals", album: "Dreamland", year: 2020, playcount: 3680, palette: ["#3d1e6d", "#ff8c42"] },
  { title: "BIRDS OF A FEATHER", artist: "Billie Eilish", album: "HIT ME HARD AND SOFT", year: 2024, playcount: 3510, palette: ["#0b2545", "#56cfe1"] },
  { title: "Beautiful Things", artist: "Benson Boone", album: "Fireworks & Rollerblades", year: 2024, playcount: 3420, palette: ["#3a1f0d", "#f4a261"] },
  { title: "Ghost", artist: "Justin Bieber", album: "Justice", year: 2021, playcount: 3290, palette: ["#16222a", "#72efdd"] },
  { title: "Until I Found You", artist: "Stephen Sanchez", album: "Angel Face", year: 2021, playcount: 3180, palette: ["#3c1518", "#f2e8cf"] },
  { title: "Levitating", artist: "Dua Lipa", album: "Future Nostalgia", year: 2020, playcount: 3120, palette: ["#240046", "#ff9e00"] },
  { title: "Flowers", artist: "Miley Cyrus", album: "Endless Summer Vacation", year: 2023, playcount: 2990, palette: ["#2b2d42", "#ffd60a"] },
  { title: "golden hour", artist: "JVKE", album: "this is what ____ feels like", year: 2022, playcount: 2870, palette: ["#5c2c06", "#ffb703"] },
  { title: "The Night We Met", artist: "Lord Huron", album: "Strange Trails", year: 2017, playcount: 2810, palette: ["#0d1b2a", "#90e0ef"] },
  { title: "INDUSTRY BABY", artist: "Lil Nas X & Jack Harlow", album: "MONTERO", year: 2021, playcount: 2740, palette: ["#590d22", "#ff758f"] },
  { title: "Espresso", artist: "Sabrina Carpenter", album: "Short n' Sweet", year: 2024, playcount: 2680, palette: ["#3d2b1f", "#e9c46a"] },
  { title: "Too Sweet", artist: "Hozier", album: "Unreal Unearth: Unheard", year: 2024, playcount: 2590, palette: ["#1d2d22", "#a7c957"] },
  { title: "Ordinary", artist: "Alex Warren", album: "Single", year: 2025, playcount: 2450, palette: ["#1e293b", "#cbd5e1"] },
  { title: "Anti-Hero", artist: "Taylor Swift", album: "Midnights", year: 2022, playcount: 2390, palette: ["#1a1b41", "#ba94d1"] },
  { title: "drivers license", artist: "Olivia Rodrigo", album: "SOUR", year: 2021, playcount: 2320, palette: ["#311847", "#d8b4fe"] },
  { title: "Counting Stars", artist: "OneRepublic", album: "Native (Classic)", year: 2013, playcount: 2260, palette: ["#1b263b", "#fca311"] },
  { title: "Starboy", artist: "The Weeknd & Daft Punk", album: "Starboy (Classic)", year: 2016, playcount: 2210, palette: ["#3c0919", "#ef233c"] },
  { title: "Someone You Loved", artist: "Lewis Capaldi", album: "Divinely Uninspired", year: 2018, playcount: 2150, palette: ["#212529", "#74c0fc"] },
  { title: "Believer", artist: "Imagine Dragons", album: "Evolve (Classic)", year: 2017, playcount: 2090, palette: ["#231942", "#e0aaff"] },
  { title: "Viva La Vida", artist: "Coldplay", album: "Viva La Vida (Old Nostalgic)", year: 2008, playcount: 2040, palette: ["#370617", "#faa307"] },
];

export const BUILTIN_TRACKS = RAW_SONGS.map((song, idx) => ({
  rank: idx + 1,
  title: song.title,
  artist: song.artist,
  album: `${song.album} (${song.year})`,
  year: song.year,
  playcount: song.playcount,
  image: createRetroAlbumCover(song.title, song.artist, song.palette),
  previewUrl: null,
  url: `https://open.spotify.com/search/${encodeURIComponent(`${song.title} ${song.artist}`)}`,
}));

export function buildPlaylistStats(tracks = BUILTIN_TRACKS) {
  const artistCounts = new Map();
  const albumList = [];

  tracks.forEach((track) => {
    const prev = artistCounts.get(track.artist) || { name: track.artist, playcount: 0, image: track.image };
    prev.playcount += track.playcount || 100;
    if (!prev.image && track.image) prev.image = track.image;
    artistCounts.set(track.artist, prev);

    albumList.push({
      name: track.album,
      artist: track.artist,
      playcount: track.playcount,
      image: track.image,
      url: track.url,
    });
  });

  const sortedArtists = [...artistCounts.values()]
    .sort((a, b) => b.playcount - a.playcount)
    .map((item, idx) => ({ ...item, rank: idx + 1 }));

  return {
    isBuiltinPlaylist: true,
    user: {
      name: "Pruthvi T S",
      playcount: tracks.reduce((sum, t) => sum + (t.playcount || 0), 0),
      country: "India (Built-in Classics)",
      registered: "2025-01-01",
    },
    recentTracks: tracks,
    topTracksWeek: tracks.slice(0, 12),
    topTracksMonth: tracks,
    topTracksAllTime: [...tracks].sort((a, b) => (b.playcount || 0) - (a.playcount || 0)),
    topArtistsWeek: sortedArtists,
    topArtistsMonth: sortedArtists,
    topArtistsAllTime: sortedArtists,
    topAlbumsWeek: albumList.slice(0, 15).map((a, idx) => ({ ...a, rank: idx + 1 })),
    topAlbumsMonth: albumList.map((a, idx) => ({ ...a, rank: idx + 1 })),
    topAlbumsAllTime: albumList.map((a, idx) => ({ ...a, rank: idx + 1 })),
    weeklyTrackChart: tracks.slice(0, 20),
    friends: [
      {
        rank: 1,
        name: "Pruthvi1755",
        realname: "Pruthvi T S",
        country: "Bengaluru, IN",
        playcount: 4820,
        url: "https://github.com/Pruthvi1755",
      },
    ],
  };
}

function readCachedMediaMap() {
  try {
    const raw = localStorage.getItem(SPOTIFY_MEDIA_CACHE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function writeCachedMediaMap(cacheMap) {
  try {
    localStorage.setItem(SPOTIFY_MEDIA_CACHE_KEY, JSON.stringify(cacheMap));
  } catch {
    // ignore storage quota errors
  }
}

export async function fetchTrackMedia(track) {
  const key = `${track.title}::${track.artist}`;
  const cache = readCachedMediaMap();
  if (cache[key]) {
    return cache[key];
  }

  try {
    const term = encodeURIComponent(`${track.title} ${track.artist}`);
    const response = await fetch(
      `https://itunes.apple.com/search?term=${term}&entity=song&limit=1`
    );
    if (!response.ok) return null;
    const json = await response.json();
    const hit = Array.isArray(json?.results) ? json.results[0] : null;
    if (!hit) return null;

    const media = {
      image: hit.artworkUrl100
        ? hit.artworkUrl100.replace("100x100bb", "300x300bb")
        : track.image,
      previewUrl: hit.previewUrl || null,
    };
    const nextCache = { ...readCachedMediaMap(), [key]: media };
    writeCachedMediaMap(nextCache);
    return media;
  } catch {
    return null;
  }
}

export function applyCachedMediaToTracks(tracks = BUILTIN_TRACKS) {
  const cache = readCachedMediaMap();
  return tracks.map((track) => {
    const hit = cache[`${track.title}::${track.artist}`];
    if (!hit) return track;
    return {
      ...track,
      image: hit.image || track.image,
      previewUrl: hit.previewUrl || track.previewUrl,
    };
  });
}
