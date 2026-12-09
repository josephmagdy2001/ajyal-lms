export function getUserScopeId(user) {
  if (!user) return 'guest';
  return String(user.id || user.student_code || user.email || 'user');
}

export function getScopedStorageKey(baseKey, user) {
  return `${baseKey}_${getUserScopeId(user)}`;
}

export function readScopedJson(baseKey, user, fallback = []) {
  try {
    const raw = localStorage.getItem(getScopedStorageKey(baseKey, user));
    if (raw !== null) return JSON.parse(raw);
  } catch {}
  return fallback;
}

export function writeScopedJson(baseKey, user, value) {
  try {
    localStorage.setItem(getScopedStorageKey(baseKey, user), JSON.stringify(value));
  } catch {}
}

export function getFavoritesForUser(user) {
  if (user && Array.isArray(user.favorite_games)) {
    return user.favorite_games;
  }
  return readScopedJson('ajyal_game_favorites', user, []);
}

export function saveFavoritesForUser(user, favorites) {
  writeScopedJson('ajyal_game_favorites', user, favorites);
}
