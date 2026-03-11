import React, { useState, useEffect, useRef, useCallback } from 'react';
import './App.css';

const POCKETBASE_URL = 'http://127.0.0.1:8090';
const GAMES_COLLECTION = 'games';
const UTENTI_COLLECTION = 'utenti';
const SESSIONS_COLLECTION = 'sessions';

const GAME_TAGS = [
  'RPG','Action','Adventure','Strategy','FPS','Indie',
  'Sports','Simulation','Multiplayer','Single Player',
  'Puzzle','Horror','Racing','Fighting','Platformer','Stealth'
];

const PLATFORMS = [
  { value: 'all', label: 'Tutte le piattaforme' },
  { value: 'PC', label: '🖥 PC' },
  { value: 'PlayStation', label: '🎮 PlayStation' },
  { value: 'Xbox', label: '🟩 Xbox' },
  { value: 'Nintendo', label: '🔴 Nintendo' },
  { value: 'Mobile', label: '📱 Mobile' },
  { value: 'Other', label: '🕹 Altro' },
];

const GAME_STATUSES = [
  { value: 'not_started', label: 'Non iniziato', icon: '⏸', color: '#888' },
  { value: 'playing',     label: 'In corso',      icon: '▶', color: '#4f8cff' },
  { value: 'completed',   label: 'Completato',    icon: '✓', color: '#2ecc71' },
  { value: 'abandoned',   label: 'Abbandonato',   icon: '✗', color: '#e74c3c' },
  { value: 'wishlist',    label: 'Wishlist',       icon: '♡', color: '#f1c40f' },
];

const PlayniteLogo = () => (
  <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
    <rect width="32" height="32" rx="8" fill="#4f8cff"/>
    <path d="M8 8h6a6 6 0 0 1 0 12H8V8z" fill="white"/>
    <circle cx="22" cy="22" r="4" fill="white" opacity="0.85"/>
  </svg>
);

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = {
  search:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>,
  library:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
  heart:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>,
  chart:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  friends:  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  logout:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  grid:     <svg viewBox="0 0 24 24" fill="currentColor"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
  list:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>,
  sun:      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>,
  moon:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>,
  clock:    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  steam:    <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12c0 4.82 3.4 8.87 8 9.8V18.5c-1.06-.37-2-.97-2.74-1.74l-2.13.87A9.96 9.96 0 0 1 2 12C2 6.48 6.48 2 12 2zm0 2a8 8 0 1 1 0 16A8 8 0 0 1 12 4zm-1 3v5.41l-3.3 3.3 1.41 1.41L13 13.24V7h-2z"/></svg>,
  plus:     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
  folder:   <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>,
};

function App() {
  // ── Auth
  const [utente, setUtente]   = useState(null);
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState({ page: true, search: false, library: false, detail: false });
  const [error, setError]     = useState('');
  const [toast, setToast]     = useState(null);

  // ── Navigation
  const [activeTab, setActiveTab] = useState('search');
  const [theme, setTheme]         = useState(() => localStorage.getItem('pn_theme') || 'dark');

  // ── Search
  const [searchTerm, setSearchTerm]     = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const searchInputRef  = useRef(null);
  const typingTimeout   = useRef(null);
  const prevTabRef      = useRef(null);

  // ── Library
  const [myLibrary, setMyLibrary]       = useState([]);
  const [sortBy, setSortBy]             = useState('addedAt');
  const [filterTag, setFilterTag]       = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPlatform, setFilterPlatform] = useState('all');
  const [viewMode, setViewMode]         = useState('grid');
  const [libSearch, setLibSearch]       = useState('');
  const [selectedGames, setSelectedGames] = useState([]);
  const localLibRef = useRef([]);

  // ── Game detail / modal
  const [detailGame, setDetailGame]     = useState(null); // full detail panel
  const [addModal, setAddModal]         = useState(null); // quick add from search
  const [pendingTags, setPendingTags]   = useState([]);
  const [pendingStatus, setPendingStatus] = useState('not_started');
  const [pendingPlatform, setPendingPlatform] = useState('PC');
  const [editReview, setEditReview]     = useState('');
  const [editNotes, setEditNotes]       = useState('');
  const [editRating, setEditRating]     = useState(0);
  const [editStatus, setEditStatus]     = useState('not_started');
  const [editHours, setEditHours]       = useState(0);
  const [editCompletion, setEditCompletion] = useState(0);
  const [editPlatform, setEditPlatform] = useState('PC');
  const [editTags, setEditTags]         = useState([]);

  // ── Sessions (diario di gioco)
  const [sessions, setSessions]         = useState([]);
  const [newSessionHours, setNewSessionHours] = useState('');
  const [newSessionNote, setNewSessionNote]   = useState('');
  const [newSessionDate, setNewSessionDate]   = useState(new Date().toISOString().slice(0,10));

  // ── Collections
  const [collections, setCollections]   = useState(() => {
    try { return JSON.parse(localStorage.getItem('pn_collections') || '[]'); } catch { return []; }
  });
  const [showCollModal, setShowCollModal] = useState(false);
  const [newCollName, setNewCollName]   = useState('');
  const [activeCollection, setActiveCollection] = useState(null);

  // ── Friends / social
  const [friendSearch, setFriendSearch] = useState('');
  const [friendResult, setFriendResult] = useState(null);
  const [friendLoading, setFriendLoading] = useState(false);

  // ── Steam import
  const [steamId, setSteamId]           = useState('');
  const [steamLoading, setSteamLoading] = useState(false);

  // ─── THEME ────────────────────────────────────────────────────────────────
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('pn_theme', theme);
  }, [theme]);

  // ─── INIT ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    const t = setTimeout(() => setLoading(p => ({ ...p, page: false })), 700);
    autoLogin();
    return () => { clearTimeout(t); if (typingTimeout.current) clearTimeout(typingTimeout.current); };
  }, []);

  useEffect(() => {
    if (utente) {
      // Passa l'ID esplicitamente per evitare race condition con localStorage
      loadLibrary(utente.id);
      fetchHomeGames();
    }
  // eslint-disable-next-line
  }, [utente]);

  useEffect(() => {
    if (activeTab === 'search' && prevTabRef.current !== 'search') searchInputRef.current?.focus();
    prevTabRef.current = activeTab;
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('pn_collections', JSON.stringify(collections));
  }, [collections]);

  // ─── TOAST ────────────────────────────────────────────────────────────────
  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 2800);
  }, []);

  // ─── AUTH ─────────────────────────────────────────────────────────────────
  const autoLogin = () => {
    try {
      const id = localStorage.getItem('pn_user_id');
      const u  = localStorage.getItem('pn_username');
      if (id && u) {
        setUtente({ id, username: u });
        // Nota: loadLibrary verrà chiamata dall'useEffect [utente] con l'ID corretto
      }
    } catch (_) {}
  };

  const quickLogin = async (uname) => {
    setLoading(p => ({ ...p, page: true }));
    try {
      let userId = null;
      // Prima cerca l'utente esistente, poi crea solo se non esiste
      const lr = await fetch(`${POCKETBASE_URL}/api/collections/${UTENTI_COLLECTION}/records?filter=username='${uname}'&perPage=1`);
      if (lr.ok) { const d = await lr.json(); if (d.items?.length) userId = d.items[0].id; }
      if (!userId) {
        const cr = await fetch(`${POCKETBASE_URL}/api/collections/${UTENTI_COLLECTION}/records`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: uname, email: `${uname}@gamelibrary.app` })
        });
        if (cr.ok) userId = (await cr.json()).id;
        else throw new Error('login fail');
      }
      localStorage.setItem('pn_user_id', userId);
      localStorage.setItem('pn_username', uname);
      setUtente({ id: userId, username: uname });
      showToast(`Benvenuto, ${uname}!`);
    } catch {
      const userId = `local_${Date.now()}`;
      localStorage.setItem('pn_user_id', userId);
      localStorage.setItem('pn_username', uname);
      setUtente({ id: userId, username: uname });
      showToast(`Benvenuto, ${uname}! (offline)`, 'warning');
    } finally { setLoading(p => ({ ...p, page: false })); }
  };

  const logout = () => {
    localStorage.removeItem('pn_user_id'); localStorage.removeItem('pn_username');
    setUtente(null); setMyLibrary([]); setSearchResults([]); setSearchTerm('');
  };

  const isOffline = (u) => u?.id?.startsWith('local_');

  // ─── LIBRARY ──────────────────────────────────────────────────────────────
  const loadLibrary = useCallback(async (forceUserId) => {
    setLoading(p => ({ ...p, library: true }));
    try {
      // Usa l'ID passato direttamente (evita stale closure su localStorage)
      const id = forceUserId || localStorage.getItem('pn_user_id');
      if (!id) return;
      if (id.startsWith('local_')) { setMyLibrary([...localLibRef.current]); return; }
      const r = await fetch(`${POCKETBASE_URL}/api/collections/${GAMES_COLLECTION}/records?filter=userId='${id}'&sort=-addedAt&perPage=500`);
      if (r.ok) setMyLibrary((await r.json()).items || []);
      else setMyLibrary([]);
    } catch (_) { setMyLibrary([]); }
    finally { setLoading(p => ({ ...p, library: false })); }
  }, []);

  const addToLibrary = async (game, { tags = [], status = 'not_started', platform = 'PC' } = {}) => {
    if (!utente) { showToast('Login prima', 'warning'); return; }
    if (isInLib(game)) { showToast('Già in libreria', 'warning'); return; }
    const title = String(game.external || game.name || game.title || 'Sconosciuto');
    const data = {
      gameId: String(game.gameID || game.steamAppID || Date.now()),
      title, thumb: game.thumb || '', cheapest: parseFloat(game.cheapest) || 0,
      steamAppID: game.steamAppID ? Number(game.steamAppID) : null,
      normalPrice: parseFloat(game.normalPrice) || 0,
      tags, status, platform,
      hoursPlayed: 0, completion: 0,
      userId: utente.id, review: '', notes: '', rating: 0,
      addedAt: new Date().toISOString(), lastPlayedAt: null,
    };
    if (isOffline(utente)) {
      const entry = { ...data, id: `local_${Date.now()}` };
      localLibRef.current = [entry, ...localLibRef.current];
      setMyLibrary([...localLibRef.current]);
      showToast(`"${title}" aggiunto!`); return;
    }
    setLoading(p => ({ ...p, library: true }));
    try {
      const r = await fetch(`${POCKETBASE_URL}/api/collections/${GAMES_COLLECTION}/records`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data)
      });
      if (!r.ok) {
        let p = null; try { p = await r.json(); } catch (_) {}
        if (p?.data?.userId?.code === 'validation_missing_rel_records')
          showToast('PocketBase: cambia userId da Relation a Text', 'error');
        else showToast(p?.message || 'Errore', 'error');
        return;
      }
      await loadLibrary(); showToast(`"${title}" aggiunto!`);
    } catch { showToast('Errore', 'error'); }
    finally { setLoading(p => ({ ...p, library: false })); }
  };

  const updateGame = async (id, fields) => {
    if (isOffline(utente)) {
      localLibRef.current = localLibRef.current.map(g => g.id === id ? { ...g, ...fields } : g);
      setMyLibrary([...localLibRef.current]); showToast('Salvato!'); return;
    }
    try {
      const r = await fetch(`${POCKETBASE_URL}/api/collections/${GAMES_COLLECTION}/records/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(fields)
      });
      if (r.ok) { await loadLibrary(); showToast('Salvato!'); }
      else showToast('Errore aggiornamento', 'error');
    } catch { showToast('Errore', 'error'); }
  };

  const removeGame = async (id) => {
    if (!window.confirm('Rimuovere questo gioco?')) return;
    try {
      const r = await fetch(`${POCKETBASE_URL}/api/collections/${GAMES_COLLECTION}/records/${id}`, { method: 'DELETE' });
      if (r.ok) { await loadLibrary(); showToast('Rimosso'); }
    } catch { showToast('Errore', 'error'); }
  };

  const bulkRemove = async () => {
    if (!selectedGames.length || !window.confirm(`Rimuovere ${selectedGames.length} giochi?`)) return;
    await Promise.allSettled(selectedGames.map(id =>
      fetch(`${POCKETBASE_URL}/api/collections/${GAMES_COLLECTION}/records/${id}`, { method: 'DELETE' })
    ));
    await loadLibrary(); setSelectedGames([]); showToast('Rimossi');
  };

  const isInLib = useCallback((game) => {
    const gid = String(game.gameID || game.steamAppID || '');
    const gt  = (game.external || game.name || game.title || '').toLowerCase().trim();
    return myLibrary.some(g => (gid && g.gameId === gid) || (gt && g.title?.toLowerCase().trim() === gt));
  }, [myLibrary]);

  // ─── SESSIONS ─────────────────────────────────────────────────────────────
  const loadSessions = async (gameId) => {
    if (isOffline(utente)) return;
    try {
      const r = await fetch(`${POCKETBASE_URL}/api/collections/${SESSIONS_COLLECTION}/records?filter=gameId='${gameId}'&sort=-date&perPage=50`);
      if (r.ok) setSessions((await r.json()).items || []);
    } catch (_) { setSessions([]); }
  };

  const addSession = async (gameId) => {
    const hrs = parseFloat(newSessionHours);
    if (!hrs || hrs <= 0) { showToast('Inserisci ore valide', 'warning'); return; }
    const sessionData = {
      gameId, userId: utente.id,
      hours: hrs, note: newSessionNote.trim(),
      date: newSessionDate,
    };
    try {
      const r = await fetch(`${POCKETBASE_URL}/api/collections/${SESSIONS_COLLECTION}/records`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(sessionData)
      });
      if (r.ok) {
        // Aggiorna le ore totali del gioco
        const game = myLibrary.find(g => g.id === gameId);
        if (game) await updateGame(gameId, {
          hoursPlayed: (game.hoursPlayed || 0) + hrs,
          lastPlayedAt: newSessionDate,
        });
        await loadSessions(gameId);
        setNewSessionHours(''); setNewSessionNote('');
        setNewSessionDate(new Date().toISOString().slice(0,10));
        showToast(`+${hrs}h registrate!`);
      }
    } catch { showToast('Errore sessione', 'error'); }
  };

  const deleteSession = async (sessionId, gameId, hours) => {
    try {
      const r = await fetch(`${POCKETBASE_URL}/api/collections/${SESSIONS_COLLECTION}/records/${sessionId}`, { method: 'DELETE' });
      if (r.ok) {
        const game = myLibrary.find(g => g.id === gameId);
        if (game) await updateGame(gameId, { hoursPlayed: Math.max(0, (game.hoursPlayed || 0) - hours) });
        await loadSessions(gameId);
        showToast('Sessione rimossa');
      }
    } catch { showToast('Errore', 'error'); }
  };

  // ─── COLLECTIONS ──────────────────────────────────────────────────────────
  const createCollection = () => {
    if (!newCollName.trim()) return;
    const c = { id: Date.now(), name: newCollName.trim(), gameIds: [] };
    setCollections(prev => [...prev, c]);
    setNewCollName(''); setShowCollModal(false);
    showToast(`Collezione "${c.name}" creata!`);
  };

  const toggleGameInCollection = (collId, gameId) => {
    setCollections(prev => prev.map(c => c.id === collId
      ? { ...c, gameIds: c.gameIds.includes(gameId) ? c.gameIds.filter(id => id !== gameId) : [...c.gameIds, gameId] }
      : c
    ));
  };

  const deleteCollection = (collId) => {
    setCollections(prev => prev.filter(c => c.id !== collId));
    if (activeCollection === collId) setActiveCollection(null);
  };

  // ─── FRIENDS ──────────────────────────────────────────────────────────────
  const searchFriend = async () => {
    if (!friendSearch.trim()) return;
    setFriendLoading(true); setFriendResult(null);
    try {
      const r = await fetch(`${POCKETBASE_URL}/api/collections/${UTENTI_COLLECTION}/records?filter=username='${friendSearch.trim()}'&perPage=1`);
      if (!r.ok) throw new Error();
      const d = await r.json();
      if (!d.items?.length) { setFriendResult({ notFound: true }); return; }
      const friend = d.items[0];
      const gr = await fetch(`${POCKETBASE_URL}/api/collections/${GAMES_COLLECTION}/records?filter=userId='${friend.id}'&sort=-addedAt&perPage=200`);
      const games = gr.ok ? (await gr.json()).items || [] : [];
      setFriendResult({ username: friend.username, id: friend.id, games });
    } catch { setFriendResult({ error: true }); }
    finally { setFriendLoading(false); }
  };

  // ─── STEAM IMPORT ─────────────────────────────────────────────────────────
  const importFromSteam = async () => {
    if (!steamId.trim()) return;
    setSteamLoading(true);
    try {
      // Usa l'API pubblica di Steam tramite proxy CORS
      const r = await fetch(`https://api.allorigins.win/get?url=${encodeURIComponent(`https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?steamid=${steamId}&include_appinfo=1&format=json`)}`);
      if (!r.ok) throw new Error();
      const raw = await r.json();
      const data = JSON.parse(raw.contents);
      const games = data?.response?.games || [];
      if (!games.length) { showToast('Nessun gioco trovato o profilo privato', 'warning'); return; }
      let added = 0;
      for (const g of games.slice(0, 50)) {
        const steamGame = {
          gameID: String(g.appid), steamAppID: g.appid,
          external: g.name, name: g.name,
          thumb: `https://media.steampowered.com/steamcommunity/public/images/apps/${g.appid}/${g.img_icon_url}.jpg`,
          cheapest: 0,
        };
        if (!isInLib(steamGame)) {
          await addToLibrary(steamGame, { platform: 'PC', status: g.playtime_forever > 0 ? 'playing' : 'not_started' });
          added++;
          await new Promise(r => setTimeout(r, 80)); // throttle
        }
      }
      showToast(`Importati ${added} giochi da Steam!`);
    } catch { showToast('Errore import Steam. Verifica che il profilo sia pubblico.', 'error'); }
    finally { setSteamLoading(false); }
  };

  // ─── SEARCH / HOME ────────────────────────────────────────────────────────
  const fetchHomeGames = useCallback(async () => {
    setLoading(p => ({ ...p, search: true }));
    try {
      const [r1, r2] = await Promise.allSettled([
        fetch('https://www.cheapshark.com/api/1.0/deals?pageSize=60&sortBy=DealRating'),
        fetch('https://www.cheapshark.com/api/1.0/deals?pageSize=60&sortBy=Recent'),
      ]);
      const all = [];
      if (r1.status === 'fulfilled' && r1.value.ok) all.push(...(await r1.value.json() || []));
      if (r2.status === 'fulfilled' && r2.value.ok) all.push(...(await r2.value.json() || []));
      const seen = new Set(); const unique = [];
      for (const d of all) {
        const k = (d.title || '').toLowerCase().trim();
        if (k && !seen.has(k)) {
          seen.add(k);
          unique.push({ gameID: d.gameID, external: d.title, cheapest: d.salePrice, thumb: d.thumb, steamAppID: d.steamAppID || null, normalPrice: d.normalPrice, savings: d.savings });
        }
        if (unique.length >= 48) break;
      }
      if (unique.length) setSearchResults(unique);
    } catch (_) {}
    finally { setLoading(p => ({ ...p, search: false })); }
  }, []);

  const searchGames = useCallback(async (q) => {
    if (!q.trim()) { fetchHomeGames(); return; }
    setLoading(p => ({ ...p, search: true })); setError('');
    try {
      const r = await fetch(`https://www.cheapshark.com/api/1.0/games?title=${encodeURIComponent(q)}&limit=24`);
      if (r.ok) {
        const data = await r.json();
        data?.length ? setSearchResults(data) : (setError('Nessun risultato'), setSearchResults([]));
      } else { setError('Nessun risultato'); setSearchResults([]); }
    } catch (e) { setError(e.message); }
    finally { setLoading(p => ({ ...p, search: false })); }
  }, [fetchHomeGames]);

  const handleSearch = (e) => {
    const v = e.target.value; setSearchTerm(v); setError('');
    if (typingTimeout.current) clearTimeout(typingTimeout.current);
    if (!v.trim()) { fetchHomeGames(); return; }
    typingTimeout.current = setTimeout(() => searchGames(v), 300);
  };

  // ─── OPEN DETAIL ──────────────────────────────────────────────────────────
  const openDetail = (game, fromLib = false) => {
    setDetailGame({ ...game, fromLib });
    if (fromLib) {
      setEditReview(game.review || '');
      setEditNotes(game.notes || '');
      setEditRating(game.rating || 0);
      setEditStatus(game.status || 'not_started');
      setEditHours(game.hoursPlayed || 0);
      setEditCompletion(game.completion || 0);
      setEditPlatform(game.platform || 'PC');
      setEditTags(game.tags || []);
      loadSessions(game.id);
    } else {
      setPendingTags([]); setPendingStatus('not_started'); setPendingPlatform('PC');
    }
  };

  const openAddModal = (game) => {
    setAddModal(game);
    setPendingTags([]); setPendingStatus('not_started'); setPendingPlatform('PC');
  };

  const saveDetail = async () => {
    await updateGame(detailGame.id, {
      review: editReview.trim(), notes: editNotes.trim(),
      rating: Math.min(10, Math.max(0, editRating)),
      status: editStatus, hoursPlayed: Math.max(0, editHours),
      completion: Math.min(100, Math.max(0, editCompletion)),
      platform: editPlatform, tags: editTags,
    });
    setDetailGame(null);
  };

  // ─── FILTERED LIBRARY ─────────────────────────────────────────────────────
  const filteredLib = myLibrary
    .filter(g => {
      if (filterTag !== 'all' && !g.tags?.includes(filterTag)) return false;
      if (filterStatus !== 'all' && g.status !== filterStatus) return false;
      if (filterPlatform !== 'all' && g.platform !== filterPlatform) return false;
      if (libSearch && !g.title?.toLowerCase().includes(libSearch.toLowerCase())) return false;
      if (activeCollection !== null) {
        const coll = collections.find(c => c.id === activeCollection);
        if (coll && !coll.gameIds.includes(g.id)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'title')   return (a.title||'').localeCompare(b.title||'');
      if (sortBy === 'rating')  return (b.rating||0) - (a.rating||0);
      if (sortBy === 'hours')   return (b.hoursPlayed||0) - (a.hoursPlayed||0);
      if (sortBy === 'price')   return (a.cheapest||0) - (b.cheapest||0);
      if (sortBy === 'completion') return (b.completion||0) - (a.completion||0);
      if (sortBy === 'lastPlayed') return new Date(b.lastPlayedAt||0) - new Date(a.lastPlayedAt||0);
      return new Date(b.addedAt) - new Date(a.addedAt);
    });

  // ─── STATS ────────────────────────────────────────────────────────────────
  const stats = (() => {
    const total = myLibrary.length;
    const byStatus = {};
    GAME_STATUSES.forEach(s => { byStatus[s.value] = myLibrary.filter(g => g.status === s.value).length; });
    const totalHours = myLibrary.reduce((s, g) => s + (g.hoursPlayed||0), 0);
    const rated = myLibrary.filter(g => g.rating > 0);
    const avgRating = rated.length ? (rated.reduce((s,g) => s+g.rating,0)/rated.length).toFixed(1) : 'N/A';
    const tagDist = {}; myLibrary.forEach(g => g.tags?.forEach(t => { tagDist[t]=(tagDist[t]||0)+1; }));
    const platDist = {}; myLibrary.forEach(g => { const p=g.platform||'PC'; platDist[p]=(platDist[p]||0)+1; });
    const avgCompletion = total ? Math.round(myLibrary.reduce((s,g)=>s+(g.completion||0),0)/total) : 0;
    const totalValue = myLibrary.reduce((s,g) => s+parseFloat(g.cheapest||0),0);
    return { total, byStatus, totalHours, avgRating, tagDist, platDist, avgCompletion, totalValue };
  })();

  const stInfo = (v) => GAME_STATUSES.find(s=>s.value===v) || GAME_STATUSES[0];

  // ─── LOADING ──────────────────────────────────────────────────────────────
  if (loading.page) return (
    <div className="pn-loading-bg">
      <div className="pn-logo-splash"><PlayniteLogo /><span>Playnite Library</span></div>
      <div className="pn-loading-spinner" style={{marginTop:28}}></div>
    </div>
  );

  // ─── LOGIN ────────────────────────────────────────────────────────────────
  if (!utente) return (
    <div className="pn-login-bg">
      <div className="pn-login-card">
        <div className="pn-login-logo"><PlayniteLogo /></div>
        <h2>Playnite Library</h2>
        <p className="pn-login-sub">La tua libreria di giochi personale</p>
        <form onSubmit={e=>{e.preventDefault();if(username.trim())quickLogin(username.trim());}} className="pn-login-form">
          <input type="text" placeholder="Username" value={username} onChange={e=>setUsername(e.target.value)} required autoFocus maxLength={32}/>
          <button type="submit" disabled={!username.trim()}>Accedi</button>
        </form>
      </div>
    </div>
  );

  // ─── MAIN APP ─────────────────────────────────────────────────────────────
  return (
    <div className="pn-root">

      {/* ══ SIDEBAR ══ */}
      <aside className="pn-sidebar">
        <div className="pn-sidebar-brand">
          <PlayniteLogo />
          <span className="pn-sidebar-brand-text">Playnite</span>
        </div>

        <nav className="pn-sidebar-nav">
          {[
            { id:'search',   label:'Scopri',      icon: Icon.search  },
            { id:'library',  label:'Libreria',    icon: Icon.library, badge: myLibrary.length },
            { id:'wishlist', label:'Wishlist',     icon: Icon.heart,  badge: myLibrary.filter(g=>g.status==='wishlist').length || 0 },
            { id:'sessions', label:'Sessioni',    icon: Icon.clock   },
            { id:'friends',  label:'Amici',       icon: Icon.friends },
            { id:'stats',    label:'Statistiche', icon: Icon.chart   },
          ].map(item => (
            <button key={item.id} className={activeTab===item.id?'active':''} onClick={()=>setActiveTab(item.id)} title={item.label}>
              {item.icon}<span>{item.label}</span>
              {item.badge > 0 && <span className="pn-nav-badge">{item.badge}</span>}
            </button>
          ))}
        </nav>

        {/* Status counters */}
        <div className="pn-sidebar-statuses">
          {GAME_STATUSES.filter(s=>s.value!=='wishlist').map(s=>(
            <div key={s.value} className="pn-sidebar-status-item" style={{'--status-color':s.color}}
              onClick={()=>{setActiveTab('library');setFilterStatus(s.value);}}>
              <span className="pn-sidebar-status-icon">{s.icon}</span>
              <span className="pn-sidebar-status-label">{s.label}</span>
              <span className="pn-sidebar-status-count">{stats.byStatus[s.value]||0}</span>
            </div>
          ))}
        </div>

        {/* Collections */}
        {collections.length > 0 && (
          <div className="pn-sidebar-collections">
            <div className="pn-sidebar-section-title">
              Collezioni
              <button className="pn-icon-btn" onClick={()=>setShowCollModal(true)}>{Icon.plus}</button>
            </div>
            {collections.map(c=>(
              <div key={c.id} className={`pn-sidebar-coll-item${activeCollection===c.id?' active':''}`}
                onClick={()=>{setActiveTab('library');setActiveCollection(activeCollection===c.id?null:c.id);}}>
                {Icon.folder}<span>{c.name}</span>
                <span className="pn-sidebar-status-count">{c.gameIds.length}</span>
              </div>
            ))}
          </div>
        )}

        <div className="pn-sidebar-bottom">
          <button className="pn-theme-btn" onClick={()=>setTheme(t=>t==='dark'?'light':'dark')} title="Cambia tema">
            {theme==='dark' ? Icon.sun : Icon.moon}
          </button>
          <div className="pn-sidebar-user">
            <div className="pn-avatar">{utente.username[0].toUpperCase()}</div>
            <span className="pn-sidebar-username" title={utente.username}>{utente.username}</span>
            <button className="pn-logout-btn" onClick={logout} title="Logout">{Icon.logout}</button>
          </div>
        </div>
      </aside>

      {/* ══ MAIN ══ */}
      <main className="pn-main">

        {/* ── SCOPRI ── */}
        {activeTab==='search' && <>
          <header className="pn-header">
            <h1>Scopri Giochi</h1>
            <div className="pn-searchbar">
              <span className="pn-search-icon">{Icon.search}</span>
              <input ref={searchInputRef} type="text" placeholder="Cerca un gioco..."
                value={searchTerm} onChange={handleSearch}
                onKeyDown={e=>{
                  if(e.key==='Escape'){setSearchTerm('');fetchHomeGames();}
                  if(e.key==='Enter'){clearTimeout(typingTimeout.current);searchGames(searchTerm);}
                }}
              />
              {searchTerm && <button className="pn-clear-btn" onClick={()=>{setSearchTerm('');fetchHomeGames();}}>×</button>}
            </div>
          </header>
          <section className="pn-content">
            {loading.search && <div className="pn-loading-row"><div className="pn-loading-spinner small"/></div>}
            {error && <div className="pn-error">{error}</div>}
            <div className="pn-game-grid">
              {searchResults.map(game=>{
                const inLib = isInLib(game);
                return (
                  <div key={game.gameID||game.external} className="pn-game-card" onClick={()=>openDetail(game,false)}>
                    <div className="pn-game-cover" style={{backgroundImage:game.thumb?`url(${game.thumb})`:'none'}}>
                      {game.savings && parseFloat(game.savings)>1 && <span className="pn-savings-badge">-{Math.round(parseFloat(game.savings))}%</span>}
                      {inLib && <span className="pn-in-library-badge">✓</span>}
                    </div>
                    <div className="pn-game-info">
                      <div className="pn-game-title">{game.external||game.name}</div>
                      <div className="pn-game-price">
                        {game.cheapest?`$${parseFloat(game.cheapest).toFixed(2)}`:'Free'}
                        {game.normalPrice && parseFloat(game.normalPrice)>parseFloat(game.cheapest||0) && <span className="pn-normal-price">${parseFloat(game.normalPrice).toFixed(2)}</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </>}

        {/* ── LIBRERIA ── */}
        {activeTab==='library' && <>
          <header className="pn-header">
            <h1>
              {activeCollection !== null
                ? collections.find(c=>c.id===activeCollection)?.name || 'Collezione'
                : 'La Mia Libreria'}
              <span className="pn-header-count">{filteredLib.length} giochi</span>
            </h1>
            <div className="pn-header-actions">
              <div className="pn-lib-search">
                {Icon.search}
                <input type="text" placeholder="Filtra..." value={libSearch} onChange={e=>setLibSearch(e.target.value)}/>
              </div>
              <div className="pn-view-toggle">
                <button className={viewMode==='grid'?'active':''} onClick={()=>setViewMode('grid')}>{Icon.grid}</button>
                <button className={viewMode==='list'?'active':''} onClick={()=>setViewMode('list')}>{Icon.list}</button>
              </div>
              <button className="pn-btn-ghost" onClick={()=>setShowCollModal(true)} title="Nuova collezione">{Icon.folder}</button>
            </div>
          </header>

          <div className="pn-lib-toolbar">
            <div className="pn-lib-filters">
              <select value={filterStatus} onChange={e=>setFilterStatus(e.target.value)}>
                <option value="all">Tutti gli stati</option>
                {GAME_STATUSES.map(s=><option key={s.value} value={s.value}>{s.icon} {s.label}</option>)}
              </select>
              <select value={filterTag} onChange={e=>setFilterTag(e.target.value)}>
                <option value="all">Tutti i tag</option>
                {GAME_TAGS.map(t=><option key={t} value={t}>{t}</option>)}
              </select>
              <select value={filterPlatform} onChange={e=>setFilterPlatform(e.target.value)}>
                {PLATFORMS.map(p=><option key={p.value} value={p.value}>{p.label}</option>)}
              </select>
              <select value={sortBy} onChange={e=>setSortBy(e.target.value)}>
                <option value="addedAt">Data aggiunta</option>
                <option value="lastPlayed">Ultima sessione</option>
                <option value="title">Titolo A-Z</option>
                <option value="rating">Voto</option>
                <option value="hours">Ore giocate</option>
                <option value="completion">Completamento</option>
                <option value="price">Prezzo</option>
              </select>
            </div>
            <div className="pn-lib-actions">
              {selectedGames.length>0 && <>
                <span className="pn-selected-count">{selectedGames.length} sel.</span>
                <button className="pn-btn-danger" onClick={bulkRemove}>Rimuovi</button>
                <button className="pn-btn-ghost" onClick={()=>setSelectedGames([])}>✕</button>
              </>}
              {activeCollection!==null && <button className="pn-btn-ghost" onClick={()=>setActiveCollection(null)}>← Tutte</button>}
              <button className="pn-btn-ghost" onClick={()=>setSelectedGames(selectedGames.length===myLibrary.length?[]:myLibrary.map(g=>g.id))}>
                {selectedGames.length===myLibrary.length?'Deselezione':'Sel. tutto'}
              </button>
            </div>
          </div>

          <section className="pn-content">
            {loading.library && <div className="pn-loading-row"><div className="pn-loading-spinner small"/></div>}
            {!loading.library && myLibrary.length===0 && (
              <div className="pn-empty-library"><div className="pn-empty-icon">📚</div><h3>Libreria vuota</h3><p>Vai su "Scopri" e aggiungi i tuoi preferiti.</p></div>
            )}
            {!loading.library && filteredLib.length===0 && myLibrary.length>0 && (
              <div className="pn-empty">Nessun gioco corrisponde ai filtri.</div>
            )}

            {viewMode==='grid' ? (
              <div className="pn-game-grid">
                {filteredLib.map(game=>{
                  const st=stInfo(game.status);
                  return (
                    <div key={game.id} className={`pn-game-card lib-card${selectedGames.includes(game.id)?' selected':''}`} onClick={()=>openDetail(game,true)}>
                      <input type="checkbox" className="pn-checkbox" checked={selectedGames.includes(game.id)} onChange={()=>{}}
                        onClick={e=>{e.stopPropagation();setSelectedGames(p=>p.includes(game.id)?p.filter(i=>i!==game.id):[...p,game.id]);}}/>
                      <div className="pn-game-cover" style={{backgroundImage:game.thumb?`url(${game.thumb})`:'none'}}>
                        <span className="pn-status-badge" style={{'--c':st.color}}>{st.icon}</span>
                        {game.completion>0 && (
                          <div className="pn-completion-bar">
                            <div className="pn-completion-fill" style={{width:`${game.completion}%`}}/>
                          </div>
                        )}
                      </div>
                      <div className="pn-game-info">
                        <div className="pn-game-title">{game.title}</div>
                        <div className="pn-game-meta-row">
                          {game.rating>0 && <span className="pn-star-rating">{'★'.repeat(Math.round(game.rating/2))}{'☆'.repeat(5-Math.round(game.rating/2))}</span>}
                          {game.hoursPlayed>0 && <span className="pn-hours">{game.hoursPlayed}h</span>}
                          {game.platform && <span className="pn-platform-chip">{PLATFORMS.find(p=>p.value===game.platform)?.label?.split(' ')[0]||game.platform}</span>}
                        </div>
                        {game.tags?.length>0 && <div className="pn-game-tags-list">{game.tags.slice(0,2).map(t=><span key={t} className="pn-tag-chip">{t}</span>)}</div>}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="pn-list-view">
                {filteredLib.map(game=>{
                  const st=stInfo(game.status);
                  return (
                    <div key={game.id} className={`pn-list-row${selectedGames.includes(game.id)?' selected':''}`} onClick={()=>openDetail(game,true)}>
                      <input type="checkbox" className="pn-checkbox-list" checked={selectedGames.includes(game.id)} onChange={()=>{}}
                        onClick={e=>{e.stopPropagation();setSelectedGames(p=>p.includes(game.id)?p.filter(i=>i!==game.id):[...p,game.id]);}}/>
                      <div className="pn-list-cover" style={{backgroundImage:game.thumb?`url(${game.thumb})`:'none'}}/>
                      <div className="pn-list-title">{game.title}</div>
                      <span className="pn-list-status" style={{'--c':st.color}}>{st.icon} {st.label}</span>
                      <span className="pn-list-platform">{game.platform||'PC'}</span>
                      <span className="pn-list-hours">{game.hoursPlayed>0?`${game.hoursPlayed}h`:'—'}</span>
                      <span className="pn-list-completion">{game.completion>0?`${game.completion}%`:'—'}</span>
                      <span className="pn-list-rating">{game.rating>0?`⭐ ${game.rating}/10`:'—'}</span>
                      <button className="pn-list-remove" onClick={e=>{e.stopPropagation();removeGame(game.id);}}>✕</button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>}

        {/* ── WISHLIST ── */}
        {activeTab==='wishlist' && <>
          <header className="pn-header"><h1>Wishlist <span className="pn-header-count">{myLibrary.filter(g=>g.status==='wishlist').length}</span></h1></header>
          <section className="pn-content">
            {myLibrary.filter(g=>g.status==='wishlist').length===0
              ? <div className="pn-empty-library"><div className="pn-empty-icon">♡</div><h3>Wishlist vuota</h3><p>Aggiungi giochi con stato "Wishlist".</p></div>
              : <div className="pn-game-grid">
                  {myLibrary.filter(g=>g.status==='wishlist').map(game=>(
                    <div key={game.id} className="pn-game-card lib-card" onClick={()=>openDetail(game,true)}>
                      <div className="pn-game-cover" style={{backgroundImage:game.thumb?`url(${game.thumb})`:'none'}}>
                        <span className="pn-status-badge" style={{'--c':'#f1c40f'}}>♡</span>
                      </div>
                      <div className="pn-game-info">
                        <div className="pn-game-title">{game.title}</div>
                        <div className="pn-game-price">{game.cheapest?`$${parseFloat(game.cheapest).toFixed(2)}`:'N/A'}</div>
                        {game.platform && <div className="pn-game-meta-row"><span className="pn-platform-chip">{game.platform}</span></div>}
                      </div>
                    </div>
                  ))}
                </div>
            }
          </section>
        </>}

        {/* ── SESSIONI ── */}
        {activeTab==='sessions' && <>
          <header className="pn-header">
            <h1>Diario di Gioco</h1>
            <div className="pn-header-actions">
              <div className="pn-steam-import">
                <input type="text" placeholder="Steam ID (64-bit)..." value={steamId} onChange={e=>setSteamId(e.target.value)} style={{width:180}}/>
                <button className="pn-btn-ghost" onClick={importFromSteam} disabled={steamLoading||!steamId.trim()}>
                  {steamLoading?'Import...':'↓ Import Steam'}
                </button>
              </div>
            </div>
          </header>
          <section className="pn-content">
            <div className="pn-sessions-layout">
              <div className="pn-sessions-list-panel">
                <h3>Sessioni recenti</h3>
                {myLibrary.filter(g=>g.hoursPlayed>0).sort((a,b)=>new Date(b.lastPlayedAt||0)-new Date(a.lastPlayedAt||0)).map(game=>(
                  <div key={game.id} className="pn-session-game-row" onClick={()=>openDetail(game,true)}>
                    <div className="pn-list-cover" style={{backgroundImage:game.thumb?`url(${game.thumb})`:'none'}}/>
                    <div>
                      <div className="pn-list-title">{game.title}</div>
                      <div className="pn-hours" style={{fontSize:'0.8rem'}}>{game.hoursPlayed}h totali{game.lastPlayedAt?` · ${game.lastPlayedAt}`:''}</div>
                    </div>
                  </div>
                ))}
                {myLibrary.filter(g=>g.hoursPlayed>0).length===0 && <div className="pn-empty">Nessuna sessione registrata.</div>}
              </div>
              <div className="pn-sessions-stats-panel">
                <h3>Riepilogo</h3>
                <div className="pn-stat-card" style={{marginBottom:14}}>
                  <div className="pn-stat-value">{stats.totalHours}h</div>
                  <div className="pn-stat-label">Ore totali di gioco</div>
                </div>
                <div className="pn-stat-card">
                  <div className="pn-stat-value">{stats.avgCompletion}%</div>
                  <div className="pn-stat-label">Completamento medio</div>
                </div>
                <h3 style={{marginTop:20}}>Top 5 giochi</h3>
                {[...myLibrary].sort((a,b)=>(b.hoursPlayed||0)-(a.hoursPlayed||0)).slice(0,5).map((g,i)=>(
                  <div key={g.id} className="pn-top-game-row">
                    <span className="pn-top-rank">#{i+1}</span>
                    <span className="pn-list-title">{g.title}</span>
                    <span className="pn-hours">{g.hoursPlayed}h</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </>}

        {/* ── AMICI ── */}
        {activeTab==='friends' && <>
          <header className="pn-header"><h1>Amici</h1></header>
          <section className="pn-content">
            <div className="pn-friends-search">
              <div className="pn-lib-search" style={{maxWidth:360}}>
                {Icon.search}
                <input type="text" placeholder="Cerca username amico..." value={friendSearch}
                  onChange={e=>setFriendSearch(e.target.value)}
                  onKeyDown={e=>{if(e.key==='Enter')searchFriend();}}/>
              </div>
              <button className="pn-btn-primary" onClick={searchFriend} disabled={friendLoading||!friendSearch.trim()}>
                {friendLoading?'Ricerca...':'Cerca'}
              </button>
            </div>

            {friendResult?.notFound && <div className="pn-empty">Utente non trovato.</div>}
            {friendResult?.error && <div className="pn-error">Errore nella ricerca. La collection utenti potrebbe non essere pubblica.</div>}
            {friendResult && !friendResult.notFound && !friendResult.error && (
              <div className="pn-friend-profile">
                <div className="pn-friend-header">
                  <div className="pn-avatar" style={{width:48,height:48,fontSize:'1.3rem'}}>{friendResult.username[0].toUpperCase()}</div>
                  <div>
                    <h2 style={{margin:0}}>{friendResult.username}</h2>
                    <span style={{color:'var(--text-muted)',fontSize:'0.88rem'}}>{friendResult.games.length} giochi in libreria</span>
                  </div>
                </div>

                {/* Confronto */}
                {myLibrary.length>0 && (() => {
                  const commonTitles = myLibrary.filter(mg => friendResult.games.some(fg => fg.title?.toLowerCase()===mg.title?.toLowerCase()));
                  const friendCompleted = friendResult.games.filter(g=>g.status==='completed').length;
                  const myCompleted = myLibrary.filter(g=>g.status==='completed').length;
                  return (
                    <div className="pn-compare-section">
                      <h3>Confronto</h3>
                      <div className="pn-compare-row">
                        <div className="pn-compare-cell">
                          <div className="pn-stat-value" style={{fontSize:'1.5rem'}}>{myLibrary.length}</div>
                          <div className="pn-stat-label">I tuoi giochi</div>
                        </div>
                        <div className="pn-compare-vs">VS</div>
                        <div className="pn-compare-cell">
                          <div className="pn-stat-value" style={{fontSize:'1.5rem'}}>{friendResult.games.length}</div>
                          <div className="pn-stat-label">Giochi di {friendResult.username}</div>
                        </div>
                      </div>
                      <div className="pn-compare-row" style={{marginTop:10}}>
                        <div className="pn-compare-cell"><div className="pn-stat-value" style={{fontSize:'1.5rem',color:'#2ecc71'}}>{myCompleted}</div><div className="pn-stat-label">Tuoi completati</div></div>
                        <div className="pn-compare-vs">·</div>
                        <div className="pn-compare-cell"><div className="pn-stat-value" style={{fontSize:'1.5rem',color:'#2ecc71'}}>{friendCompleted}</div><div className="pn-stat-label">Suoi completati</div></div>
                      </div>
                      {commonTitles.length>0 && (
                        <div style={{marginTop:14}}>
                          <h4 style={{color:'var(--text-muted)',margin:'0 0 8px'}}>🎮 {commonTitles.length} giochi in comune</h4>
                          <div className="pn-common-games">{commonTitles.map(g=><span key={g.id} className="pn-tag-chip">{g.title}</span>)}</div>
                        </div>
                      )}
                    </div>
                  );
                })()}

                <h3 style={{marginTop:20}}>Libreria di {friendResult.username}</h3>
                <div className="pn-game-grid">
                  {friendResult.games.slice(0,24).map(game=>{
                    const st=stInfo(game.status);
                    return (
                      <div key={game.id} className="pn-game-card">
                        <div className="pn-game-cover" style={{backgroundImage:game.thumb?`url(${game.thumb})`:'none'}}>
                          <span className="pn-status-badge" style={{'--c':st.color}}>{st.icon}</span>
                        </div>
                        <div className="pn-game-info">
                          <div className="pn-game-title">{game.title}</div>
                          {game.rating>0 && <div className="pn-star-rating" style={{fontSize:'0.8rem'}}>{'★'.repeat(Math.round(game.rating/2))}</div>}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </>}

        {/* ── STATISTICHE ── */}
        {activeTab==='stats' && <>
          <header className="pn-header"><h1>Statistiche</h1></header>
          <section className="pn-content">
            <div className="pn-stats-grid">
              {[
                {v:stats.total,      l:'Giochi totali'},
                {v:`${stats.totalHours}h`, l:'Ore di gioco'},
                {v:stats.avgRating,  l:'Voto medio'},
                {v:`${stats.avgCompletion}%`, l:'Completamento medio'},
                {v:`$${stats.totalValue.toFixed(0)}`, l:'Valore libreria'},
              ].map((s,i)=>(
                <div key={i} className="pn-stat-card big">
                  <div className="pn-stat-value">{s.v}</div>
                  <div className="pn-stat-label">{s.l}</div>
                </div>
              ))}
            </div>

            <div className="pn-stats-section">
              <h3>Stato dei giochi</h3>
              <div className="pn-status-bars">
                {GAME_STATUSES.map(s=>{
                  const count=stats.byStatus[s.value]||0;
                  return (
                    <div key={s.value} className="pn-status-bar-row">
                      <span className="pn-status-bar-label" style={{color:s.color}}>{s.icon} {s.label}</span>
                      <div className="pn-status-bar-track"><div className="pn-status-bar-fill" style={{width:`${stats.total?count/stats.total*100:0}%`,background:s.color}}/></div>
                      <span className="pn-status-bar-count">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:14}}>
              {Object.keys(stats.tagDist).length>0 && (
                <div className="pn-stats-section">
                  <h3>Generi</h3>
                  {Object.entries(stats.tagDist).sort(([,a],[,b])=>b-a).map(([tag,count])=>(
                    <div key={tag} className="pn-tag-dist-row">
                      <span className="pn-tag-chip">{tag}</span>
                      <div className="pn-status-bar-track"><div className="pn-status-bar-fill" style={{width:`${count/stats.total*100}%`,background:'#4f8cff'}}/></div>
                      <span className="pn-status-bar-count">{count}</span>
                    </div>
                  ))}
                </div>
              )}
              {Object.keys(stats.platDist).length>0 && (
                <div className="pn-stats-section">
                  <h3>Piattaforme</h3>
                  {Object.entries(stats.platDist).sort(([,a],[,b])=>b-a).map(([plat,count])=>(
                    <div key={plat} className="pn-tag-dist-row">
                      <span className="pn-tag-chip">{PLATFORMS.find(p=>p.value===plat)?.label||plat}</span>
                      <div className="pn-status-bar-track"><div className="pn-status-bar-fill" style={{width:`${count/stats.total*100}%`,background:'#7c5cf6'}}/></div>
                      <span className="pn-status-bar-count">{count}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {stats.total===0 && <div className="pn-empty-library"><div className="pn-empty-icon">📊</div><h3>Nessun dato</h3><p>Aggiungi giochi alla libreria.</p></div>}
          </section>
        </>}

      </main>

      {/* ══ DETAIL PANEL / MODAL ══ */}
      {detailGame && (
        <div className="pn-modal" onClick={e=>{if(e.target===e.currentTarget)setDetailGame(null);}}>
          <div className="pn-modal-content large">
            <button className="pn-close-btn" onClick={()=>setDetailGame(null)}>×</button>

            <div className="pn-modal-hero" style={{backgroundImage:detailGame.thumb?`url(${detailGame.thumb})`:'none'}}>
              <div className="pn-modal-hero-overlay"/>
              <h2 className="pn-modal-hero-title">{detailGame.title||detailGame.external||detailGame.name}</h2>
            </div>

            {detailGame.fromLib ? (
              <div className="pn-modal-body">
                {/* Playnite-style Play/More row */}
                <div className="pn-play-row" style={{padding:'12px 0 0',margin:'0 0 -4px'}}>
                  <button className="pn-btn-primary" style={{minWidth:90}}>▶ Gioca</button>
                  <button className="pn-btn-more">Altro</button>
                </div>

                {/* Info grid stile Playnite */}
                <div className="pn-info-grid">
                  <span className="pn-info-label">Ore giocate</span>
                  <span className="pn-info-value accent">{detailGame.hoursPlayed > 0 ? `${detailGame.hoursPlayed}h` : 'Mai giocato'}</span>
                  <span className="pn-info-label">Piattaforma</span>
                  <span className="pn-info-value accent">{detailGame.platform || 'PC'}</span>
                  <span className="pn-info-label">Completamento</span>
                  <span className="pn-info-value green">{detailGame.completion > 0 ? `${detailGame.completion}%` : '—'}</span>
                  {detailGame.tags?.length > 0 && <>
                    <span className="pn-info-label">Generi</span>
                    <span className="pn-info-value accent">{detailGame.tags.join(', ')}</span>
                  </>}
                  {detailGame.rating > 0 && <>
                    <span className="pn-info-label">Voto</span>
                    <span className="pn-info-value accent">{'★'.repeat(Math.round(detailGame.rating/2))} {detailGame.rating}/10</span>
                  </>}
                </div>

                {/* Stato + Piattaforma */}
                <div className="pn-modal-section">
                  <label className="pn-modal-label">Stato</label>
                  <div className="pn-status-selector">
                    {GAME_STATUSES.map(s=>(
                      <button key={s.value} className={`pn-status-btn${editStatus===s.value?' active':''}`}
                        style={{'--c':s.color}} onClick={()=>setEditStatus(s.value)}>{s.icon} {s.label}</button>
                    ))}
                  </div>
                </div>

                <div className="pn-modal-section">
                  <label className="pn-modal-label">Piattaforma</label>
                  <div className="pn-platform-selector">
                    {PLATFORMS.filter(p=>p.value!=='all').map(p=>(
                      <button key={p.value} className={`pn-status-btn${editPlatform===p.value?' active':''}`}
                        style={{'--c':'#4f8cff'}} onClick={()=>setEditPlatform(p.value)}>{p.label}</button>
                    ))}
                  </div>
                </div>

                {/* Ore + Completamento + Rating */}
                <div className="pn-modal-section pn-modal-row">
                  <div>
                    <label className="pn-modal-label">Ore di gioco</label>
                    <input type="number" min={0} value={editHours} onChange={e=>setEditHours(Math.max(0,Number(e.target.value)))} className="pn-modal-input-sm"/>
                  </div>
                  <div>
                    <label className="pn-modal-label">Completamento %</label>
                    <input type="number" min={0} max={100} value={editCompletion} onChange={e=>setEditCompletion(Math.min(100,Math.max(0,Number(e.target.value))))} className="pn-modal-input-sm"/>
                  </div>
                  <div>
                    <label className="pn-modal-label">Voto (0–10)</label>
                    <div className="pn-star-input">
                      {[2,4,6,8,10].map(v=>(
                        <button key={v} className={`pn-star-btn${editRating>=v?' lit':''}`} onClick={()=>setEditRating(editRating===v?0:v)}>★</button>
                      ))}
                      <span className="pn-star-num">{editRating>0?`${editRating}/10`:'—'}</span>
                    </div>
                  </div>
                </div>

                {/* Tags */}
                <div className="pn-modal-section">
                  <label className="pn-modal-label">Tag</label>
                  <div className="pn-tags-grid">
                    {GAME_TAGS.map(tag=>(
                      <button key={tag} className={`pn-tag-btn${editTags.includes(tag)?' active':''}`}
                        onClick={()=>setEditTags(p=>p.includes(tag)?p.filter(t=>t!==tag):[...p,tag])}>{tag}</button>
                    ))}
                  </div>
                </div>

                {/* Recensione */}
                <div className="pn-modal-section">
                  <label className="pn-modal-label">Recensione</label>
                  <textarea value={editReview} onChange={e=>setEditReview(e.target.value)} placeholder="La tua recensione pubblica..." maxLength={1000} className="pn-modal-textarea"/>
                </div>

                {/* Note private */}
                <div className="pn-modal-section">
                  <label className="pn-modal-label">🔒 Note private</label>
                  <textarea value={editNotes} onChange={e=>setEditNotes(e.target.value)} placeholder="Note, promemoria, strategie..." maxLength={2000} className="pn-modal-textarea" style={{minHeight:60}}/>
                </div>

                {/* Sessioni */}
                <div className="pn-modal-section">
                  <label className="pn-modal-label">Registra sessione</label>
                  <div className="pn-session-form">
                    <input type="number" min={0.5} step={0.5} placeholder="Ore" value={newSessionHours} onChange={e=>setNewSessionHours(e.target.value)} className="pn-modal-input-sm" style={{width:70}}/>
                    <input type="date" value={newSessionDate} onChange={e=>setNewSessionDate(e.target.value)} className="pn-modal-input-sm"/>
                    <input type="text" placeholder="Note (opz.)" value={newSessionNote} onChange={e=>setNewSessionNote(e.target.value)} className="pn-modal-textarea" style={{minHeight:'auto',padding:'8px 10px',flex:1}}/>
                    <button className="pn-btn-primary" onClick={()=>addSession(detailGame.id)}>+</button>
                  </div>
                  {sessions.length>0 && (
                    <div className="pn-sessions-history">
                      {sessions.map(s=>(
                        <div key={s.id} className="pn-session-row">
                          <span className="pn-session-date">{s.date}</span>
                          <span className="pn-session-hours">{s.hours}h</span>
                          {s.note && <span className="pn-session-note">{s.note}</span>}
                          <button className="pn-list-remove" onClick={()=>deleteSession(s.id,detailGame.id,s.hours)}>✕</button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Collections */}
                {collections.length>0 && (
                  <div className="pn-modal-section">
                    <label className="pn-modal-label">Collezioni</label>
                    <div className="pn-tags-grid">
                      {collections.map(c=>(
                        <button key={c.id} className={`pn-tag-btn${c.gameIds.includes(detailGame.id)?' active':''}`}
                          onClick={()=>toggleGameInCollection(c.id,detailGame.id)}>{Icon.folder} {c.name}</button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pn-modal-footer">
                  <button className="pn-btn-danger" onClick={()=>{removeGame(detailGame.id);setDetailGame(null);}}>Rimuovi</button>
                  <button className="pn-btn-primary" onClick={saveDetail} disabled={loading.library}>
                    {loading.library?'Salvataggio...':'Salva'}
                  </button>
                </div>
              </div>
            ) : (
              /* ── AGGIUNGI DA RICERCA ── */
              <div className="pn-modal-body">
                {/* Price + Play row stile Playnite */}
                <div className="pn-play-row" style={{padding:'12px 0 0',margin:'0 0 -4px'}}>
                  <div style={{display:'flex',alignItems:'center',gap:8}}>
                    <span style={{fontSize:'1.3rem',fontWeight:800,color:'var(--accent)'}}>
                      {detailGame.cheapest ? `$${parseFloat(detailGame.cheapest).toFixed(2)}` : 'Free'}
                    </span>
                    {detailGame.normalPrice && parseFloat(detailGame.normalPrice) > parseFloat(detailGame.cheapest||0) && (
                      <span style={{fontSize:'0.8rem',color:'var(--text-dim)',textDecoration:'line-through'}}>
                        ${parseFloat(detailGame.normalPrice).toFixed(2)}
                      </span>
                    )}
                  </div>
                </div>
                <div className="pn-modal-section">
                  <label className="pn-modal-label">Prezzo</label>
                  <div className="pn-modal-price">
                    {detailGame.cheapest?`$${parseFloat(detailGame.cheapest).toFixed(2)}`:'Gratis'}
                    {detailGame.normalPrice && parseFloat(detailGame.normalPrice)>parseFloat(detailGame.cheapest||0) && (
                      <span className="pn-normal-price">${parseFloat(detailGame.normalPrice).toFixed(2)}</span>
                    )}
                  </div>
                </div>
                <div className="pn-modal-section">
                  <label className="pn-modal-label">Aggiungi come</label>
                  <div className="pn-status-selector">
                    {GAME_STATUSES.map(s=>(
                      <button key={s.value} className={`pn-status-btn${pendingStatus===s.value?' active':''}`}
                        style={{'--c':s.color}} onClick={()=>setPendingStatus(s.value)}>{s.icon} {s.label}</button>
                    ))}
                  </div>
                </div>
                <div className="pn-modal-section">
                  <label className="pn-modal-label">Piattaforma</label>
                  <div className="pn-platform-selector">
                    {PLATFORMS.filter(p=>p.value!=='all').map(p=>(
                      <button key={p.value} className={`pn-status-btn${pendingPlatform===p.value?' active':''}`}
                        style={{'--c':'#4f8cff'}} onClick={()=>setPendingPlatform(p.value)}>{p.label}</button>
                    ))}
                  </div>
                </div>
                <div className="pn-modal-section">
                  <label className="pn-modal-label">Tag</label>
                  <div className="pn-tags-grid">
                    {GAME_TAGS.map(tag=>(
                      <button key={tag} className={`pn-tag-btn${pendingTags.includes(tag)?' active':''}`}
                        onClick={()=>setPendingTags(p=>p.includes(tag)?p.filter(t=>t!==tag):[...p,tag])}>{tag}</button>
                    ))}
                  </div>
                </div>
                <div className="pn-modal-footer">
                  <button className="pn-btn-primary full-width"
                    disabled={isInLib(detailGame)||loading.library}
                    onClick={()=>{addToLibrary(detailGame,{tags:pendingTags,status:pendingStatus,platform:pendingPlatform});setDetailGame(null);}}>
                    {isInLib(detailGame)?'✓ Già in libreria':'+ Aggiungi alla libreria'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ══ MODAL NUOVA COLLEZIONE ══ */}
      {showCollModal && (
        <div className="pn-modal" onClick={e=>{if(e.target===e.currentTarget)setShowCollModal(false);}}>
          <div className="pn-modal-content" style={{maxWidth:360}}>
            <button className="pn-close-btn" onClick={()=>setShowCollModal(false)}>×</button>
            <div className="pn-modal-body">
              <h3 style={{margin:'0 0 14px',color:'var(--text-primary)'}}>Nuova Collezione</h3>
              <div className="pn-modal-section">
                <input type="text" placeholder="Nome collezione..." value={newCollName}
                  onChange={e=>setNewCollName(e.target.value)}
                  onKeyDown={e=>{if(e.key==='Enter')createCollection();}}
                  className="pn-modal-textarea" style={{minHeight:'auto',padding:'10px 12px'}} autoFocus/>
              </div>
              {collections.length>0 && (
                <div className="pn-modal-section">
                  <label className="pn-modal-label">Collezioni esistenti</label>
                  {collections.map(c=>(
                    <div key={c.id} style={{display:'flex',alignItems:'center',justifyContent:'space-between',padding:'6px 0',borderBottom:'1px solid var(--border)'}}>
                      <span>{c.name} <span style={{color:'var(--text-muted)',fontSize:'0.8rem'}}>({c.gameIds.length})</span></span>
                      <button className="pn-list-remove" onClick={()=>deleteCollection(c.id)}>✕</button>
                    </div>
                  ))}
                </div>
              )}
              <div className="pn-modal-footer" style={{paddingTop:14,borderTop:'1px solid var(--border)',marginTop:14}}>
                <button className="pn-btn-ghost" onClick={()=>setShowCollModal(false)}>Annulla</button>
                <button className="pn-btn-primary" onClick={createCollection} disabled={!newCollName.trim()}>Crea</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ══ TOAST ══ */}
      {toast && (
        <div className={`pn-notification ${toast.type}`} role="status">{toast.msg}</div>
      )}
    </div>
  );
}

export default App;