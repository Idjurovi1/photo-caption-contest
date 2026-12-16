const express = require('express');
const path = require('path');
const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const swaggerUi = require('swagger-ui-express');
const YAML = require('yamljs');
const { sequelize } = require('./models');

const app = express();
const production = process.env.NODE_ENV === 'production';

if (production) app.set('trust proxy', 1);
app.use(express.json());
// Datoteke slika (/images/cat.png); redirect: false da GET /images ide na API rutu.
app.use('/images', express.static(path.join(__dirname, 'public', 'images'), { redirect: false }));

const store = new SequelizeStore({ db: sequelize });
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-only-secret',
  store,
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: production, maxAge: 1000 * 60 * 60 * 24 },
}));
app.locals.sessionStore = store;

app.get('/', (req, res) => res.json({ name: 'Photo Caption Contest API', docs: '/api-docs' }));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(YAML.load(path.join(__dirname, 'openapi.yaml'))));
app.use('/auth', require('./routes/auth'));
app.use('/images', require('./routes/images'));

app.use((err, req, res, next) => {
  if (err.name === 'SequelizeValidationError') return res.status(400).json({ error: err.errors.map((e) => e.message).join(', ') });
  console.error(err);
  res.status(500).json({ error: 'Something went wrong' });
});

module.exports = app;
