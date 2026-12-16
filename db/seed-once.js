// Pokreni seeder slika samo ako je tablica Images prazna (sigurno za ponovni deploy).
const { execSync } = require('child_process');
const { Image, sequelize } = require('../models');

(async () => {
  const count = await Image.count();
  await sequelize.close();
  if (count === 0) execSync('npx sequelize-cli db:seed:all', { stdio: 'inherit' });
  else console.log(`Images already seeded (${count}), skipping.`);
})();
