'use strict';

const images = [
  ['Sunset over the sea', 'sunset'],
  ['Snowy mountains', 'mountains'],
  ['A very serious cat', 'cat'],
  ['City at night', 'city-night'],
  ['Morning coffee', 'coffee'],
];

module.exports = {
  async up(queryInterface) {
    const now = new Date();
    await queryInterface.bulkInsert('Images', images.map(([title, file]) => ({
      title,
      url: `/images/${file}.png`,
      createdAt: now,
      updatedAt: now,
    })));
  },

  async down(queryInterface) {
    await queryInterface.bulkDelete('Images', null, {});
  },
};
