/**
 * Клиент API для авторизации и сохранения прогресса в MongoDB.
 */
window.GameAPI = (function () {
  const TOKEN_KEY = 'babki_zombie_token_v1';

  function getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  }

  function setToken(token) {
    try {
      if (token) {
        localStorage.setItem(TOKEN_KEY, token);
      } else {
        localStorage.removeItem(TOKEN_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }

  async function request(path, options = {}) {
    const token = getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const res = await fetch(path, {
      ...options,
      headers,
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      const err = new Error(data.error || 'Ошибка запроса к серверу');
      err.status = res.status;
      throw err;
    }
    return data;
  }

  async function register(username, password) {
    const data = await request('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setToken(data.token);
    return data.user;
  }

  async function login(username, password) {
    const data = await request('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setToken(data.token);
    return data.user;
  }

  async function getMe() {
    if (!getToken()) return null;
    try {
      const data = await request('/api/auth/me');
      return data.user;
    } catch (err) {
      if (err.status === 401 || err.status === 404) {
        setToken(null);
      }
      return null;
    }
  }

  async function saveProgress(progress, keepalive = false) {
    const token = getToken();
    if (!token) return null;

    const payload = JSON.stringify({
      coins: progress.coins,
      totalCoinsEarned: progress.totalCoinsEarned,
      zombiesKilled: progress.zombiesKilled,
      totalClicks: progress.totalClicks,
      wave: progress.wave,
      clickDamage: progress.clickDamage,
      autoDamage: progress.autoDamage,
      upgrades: progress.upgrades || {},
    });

    if (keepalive) {
      try {
        fetch('/api/progress', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: payload,
          keepalive: true,
        });
      } catch {
        // ignore unload errors
      }
      return null;
    }

    const data = await request('/api/progress', {
      method: 'POST',
      body: payload,
    });
    return data.progress;
  }

  function logout() {
    setToken(null);
  }

  return {
    getToken,
    register,
    login,
    getMe,
    saveProgress,
    logout,
  };
})();
