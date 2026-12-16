const express = require('express');
const bcrypt = require('bcrypt');
const { User } = require('../models');

const router = express.Router();
const SALT_ROUNDS = 10;

router.post('/register', async (req, res) => {
  const { username, password } = req.body;
  if (typeof username !== 'string' || username.length < 3) return res.status(400).json({ error: 'username must have at least 3 characters' });
  if (typeof password !== 'string' || password.length < 8) return res.status(400).json({ error: 'password must have at least 8 characters' });
  if (await User.findOne({ where: { username } })) return res.status(409).json({ error: 'Username is taken' });

  const user = await User.create({ username, passwordHash: await bcrypt.hash(password, SALT_ROUNDS) });
  req.session.userId = user.id;
  res.status(201).json(user);
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ where: { username: username ?? '' } });
  const ok = user && await bcrypt.compare(String(password ?? ''), user.passwordHash);
  if (!ok) return res.status(401).json({ error: 'Incorrect username or password' });

  // Nova sesija nakon prijave (zaštita od session fixation).
  req.session.regenerate((err) => {
    if (err) return res.status(500).json({ error: 'Could not log in' });
    req.session.userId = user.id;
    res.json(user);
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.status(204).send();
  });
});

router.get('/me', async (req, res) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
  res.json(await User.findByPk(req.session.userId));
});

module.exports = router;
