const app = require('./app');

const PORT = process.env.PORT || 3000;

// Tablica za sesije se stvori sama; tablice modela rade migracije (npm run db:migrate).
app.locals.sessionStore.sync()
  .then(() => app.listen(PORT, () => console.log(`Caption Contest API on http://localhost:${PORT}`)))
  .catch((err) => { console.error(err); process.exit(1); });
