const express = require('express');
const { Image, Caption, User } = require('../models');
const cache = require('../cache');
const requireAuth = require('../middleware/auth');

const router = express.Router();

router.get('/', async (req, res) => {
  let images = cache.get('images');
  res.set('X-Cache', images ? 'HIT' : 'MISS');
  if (!images) {
    images = (await Image.findAll({ order: [['id', 'ASC']] })).map((i) => i.toJSON());
    cache.set('images', images);
  }
  res.json(images);
});

router.get('/:id', async (req, res) => {
  const key = `image:${req.params.id}`;
  let image = cache.get(key);
  res.set('X-Cache', image ? 'HIT' : 'MISS');
  if (!image) {
    const found = await Image.findByPk(req.params.id, {
      include: [{
        model: Caption,
        as: 'captions',
        include: [{ model: User, as: 'author', attributes: ['id', 'username'] }],
      }],
      order: [[{ model: Caption, as: 'captions' }, 'createdAt', 'ASC']],
    });
    if (!found) return res.status(404).json({ error: 'Image not found' });
    image = found.toJSON();
    cache.set(key, image);
  }
  res.json(image);
});

router.post('/:id/captions', requireAuth, async (req, res) => {
  const text = typeof req.body.text === 'string' ? req.body.text.trim() : '';
  if (!text || text.length > 280) return res.status(400).json({ error: 'Caption must be 1-280 characters' });
  const image = await Image.findByPk(req.params.id);
  if (!image) return res.status(404).json({ error: 'Image not found' });

  const caption = await Caption.create({ text, imageId: image.id, userId: req.session.userId });
  cache.del(`image:${image.id}`); // slika sad ima novi opis, pa izbaci staru verziju iz cachea
  res.status(201).json(caption);
});

module.exports = router;
