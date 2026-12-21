require('dotenv').config();

const path = require('path');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('./models/User');

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;
const JWT_SECRET = process.env.JWT_SECRET || 'fallback_dev_secret_change_me';

if (!MONGODB_URI) {
  console.error('Ошибка: переменная окружения MONGODB_URI не задана!');
  process.exit(1);
}

app.use(cors());
app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, 'public')));

// Хелпер: безопасная сериализация прогресса
function formatProgress(progress) {
  const obj = progress && typeof progress.toObject === 'function'
    ? progress.toObject()
    : (progress || {});

  let upgradesObj = {};
  if (obj.upgrades instanceof Map) {
    upgradesObj = Object.fromEntries(obj.upgrades);
  } else if (obj.upgrades && typeof obj.upgrades === 'object') {
    upgradesObj = obj.upgrades;
  }

  return {
    coins: Math.max(0, Math.floor(Number(obj.coins) || 0)),
    totalCoinsEarned: Math.max(0, Math.floor(Number(obj.totalCoinsEarned) || 0)),
    zombiesKilled: Math.max(0, Math.floor(Number(obj.zombiesKilled) || 0)),
    totalClicks: Math.max(0, Math.floor(Number(obj.totalClicks) || 0)),
    wave: Math.max(1, Math.floor(Number(obj.wave) || 1)),
    clickDamage: Math.max(1, Math.floor(Number(obj.clickDamage) || 1)),
    autoDamage: Math.max(0, Math.floor(Number(obj.autoDamage) || 0)),
    upgrades: upgradesObj,
    lastSavedAt: obj.lastSavedAt || new Date(),
  };
}

function signToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), username: user.username },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
}

// Middleware проверки JWT
function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = payload.userId;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Сессия истекла. Войдите снова.' });
  }
}

// Проверка состояния сервера и БД
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    dbConnected: mongoose.connection.readyState === 1,
  });
});

// Регистрация
app.post('/api/auth/register', async (req, res) => {
  try {
    const rawUsername = String(req.body.username || '').trim();
    const password = String(req.body.password || '');

    if (rawUsername.length < 3 || rawUsername.length > 24) {
      return res.status(400).json({ error: 'Логин должен быть от 3 до 24 символов' });
    }
    if (!/^[a-zA-Zа-яА-ЯёЁ0-9_-]+$/.test(rawUsername)) {
      return res.status(400).json({
        error: 'Логин может содержать только буквы, цифры, "_" и "-"',
      });
    }
    if (password.length < 4 || password.length > 64) {
      return res.status(400).json({ error: 'Пароль должен быть от 4 до 64 символов' });
    }

    const usernameLower = rawUsername.toLowerCase();
    const existing = await User.findOne({ usernameLower });
    if (existing) {
      return res.status(409).json({ error: 'Такой логин уже занят' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username: rawUsername,
      usernameLower,
      passwordHash,
      progress: {},
    });

    const token = signToken(user);
    return res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        username: user.username,
        progress: formatProgress(user.progress),
      },
    });
  } catch (err) {
    if (err && err.code === 11000) {
      return res.status(409).json({ error: 'Такой логин уже занят' });
    }
    console.error('Register error:', err);
    return res.status(500).json({ error: 'Ошибка сервера при регистрации' });
  }
});

// Вход
app.post('/api/auth/login', async (req, res) => {
  try {
    const rawUsername = String(req.body.username || '').trim();
    const password = String(req.body.password || '');

    if (!rawUsername || !password) {
      return res.status(400).json({ error: 'Введите логин и пароль' });
    }

    const user = await User.findOne({ usernameLower: rawUsername.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    const token = signToken(user);
    return res.json({
      token,
      user: {
        id: user._id.toString(),
        username: user.username,
        progress: formatProgress(user.progress),
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Ошибка сервера при входе' });
  }
});

// Получить текущего пользователя и его прогресс
app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Аккаунт не найден' });
    }

    return res.json({
      user: {
        id: user._id.toString(),
        username: user.username,
        progress: formatProgress(user.progress),
      },
    });
  } catch (err) {
    console.error('Me error:', err);
    return res.status(500).json({ error: 'Ошибка загрузки профиля' });
  }
});

// Получить прогресс
app.get('/api/progress', authMiddleware, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ error: 'Аккаунт не найден' });
    }
    return res.json({ progress: formatProgress(user.progress) });
  } catch (err) {
    console.error('Get progress error:', err);
    return res.status(500).json({ error: 'Ошибка загрузки прогресса' });
  }
});

// Сохранить прогресс
async function handleSaveProgress(req, res) {
  try {
    const body = req.body || {};

    const sanitizeInt = (val, min = 0, fallback = 0) => {
      const n = Number(val);
      if (!Number.isFinite(n)) return fallback;
      return Math.max(min, Math.floor(n));
    };

    const nextProgress = {
      coins: sanitizeInt(body.coins, 0, 0),
      totalCoinsEarned: sanitizeInt(body.totalCoinsEarned, 0, 0),
      zombiesKilled: sanitizeInt(body.zombiesKilled, 0, 0),
      totalClicks: sanitizeInt(body.totalClicks, 0, 0),
      wave: sanitizeInt(body.wave, 1, 1),
      clickDamage: sanitizeInt(body.clickDamage, 1, 1),
      autoDamage: sanitizeInt(body.autoDamage, 0, 0),
      lastSavedAt: new Date(),
    };

    if (body.upgrades && typeof body.upgrades === 'object' && !Array.isArray(body.upgrades)) {
      const cleanUpgrades = {};
      for (const [k, v] of Object.entries(body.upgrades)) {
        if (typeof k === 'string' && k.length <= 40) {
          cleanUpgrades[k] = sanitizeInt(v, 0, 0);
        }
      }
      nextProgress.upgrades = cleanUpgrades;
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { $set: { progress: nextProgress } },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'Аккаунт не найден' });
    }

    return res.json({
      ok: true,
      progress: formatProgress(user.progress),
    });
  } catch (err) {
    console.error('Save progress error:', err);
    return res.status(500).json({ error: 'Ошибка сохранения прогресса' });
  }
}

app.post('/api/progress', authMiddleware, handleSaveProgress);
app.put('/api/progress', authMiddleware, handleSaveProgress);

// Отдаём index.html для любых прочих маршрутов
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

async function start() {
  try {
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log('MongoDB успешно подключена!');

    app.listen(PORT, () => {
      console.log(`Сервер "Бабки против Зомби" запущен на порту ${PORT}`);
    });
  } catch (err) {
    console.error('Не удалось подключиться к MongoDB:', err.message);
    process.exit(1);
  }
}

start();
