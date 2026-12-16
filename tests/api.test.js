const request = require('supertest');
const app = require('../app');
const { sequelize, Image } = require('../models');
const cache = require('../cache');

beforeAll(async () => {
  await sequelize.sync({ force: true });
  await app.locals.sessionStore.sync();
  await Image.bulkCreate([
    { title: 'Sunset over the sea', url: '/images/sunset.png' },
    { title: 'A very serious cat', url: '/images/cat.png' },
  ]);
});
beforeEach(() => cache.flushAll());
afterAll(() => sequelize.close());

const register = (agent, username = 'ivan') =>
  agent.post('/auth/register').send({ username, password: 'correct-horse' });

test('lists images and caches the result', async () => {
  const first = await request(app).get('/images');
  expect(first.body).toHaveLength(2);
  expect(first.headers['x-cache']).toBe('MISS');
  const second = await request(app).get('/images');
  expect(second.headers['x-cache']).toBe('HIT');
});

test('serves the image files', async () => {
  const res = await request(app).get('/images/cat.png');
  expect(res.status).toBe(200);
  expect(res.headers['content-type']).toBe('image/png');
});

test('returns 404 for an unknown image', async () => {
  expect((await request(app).get('/images/999')).status).toBe(404);
});

test('registration validates input and never returns the password hash', async () => {
  expect((await request(app).post('/auth/register').send({ username: 'ab', password: 'correct-horse' })).status).toBe(400);
  expect((await request(app).post('/auth/register').send({ username: 'abc', password: 'short' })).status).toBe(400);
  const res = await register(request.agent(app), 'marko');
  expect(res.status).toBe(201);
  expect(res.body.passwordHash).toBeUndefined();
  expect((await register(request.agent(app), 'marko')).status).toBe(409);
});

test('a guest cannot add a caption', async () => {
  const res = await request(app).post('/images/1/captions').send({ text: 'Hello' });
  expect(res.status).toBe(401);
});

test('a logged-in user can caption an image and sees it on the image', async () => {
  const agent = request.agent(app);
  await register(agent, 'ana');
  await agent.get('/images/1'); // stavi sliku u cache
  const created = await agent.post('/images/1/captions').send({ text: 'Golden hour' });
  expect(created.status).toBe(201);
  const image = await agent.get('/images/1');
  expect(image.headers['x-cache']).toBe('MISS'); // cache je očišćen nakon novog opisa
  expect(image.body.captions.map((c) => [c.text, c.author.username])).toContainEqual(['Golden hour', 'ana']);
});

test('login, me and logout', async () => {
  const agent = request.agent(app);
  await register(request.agent(app), 'petra');
  expect((await agent.post('/auth/login').send({ username: 'petra', password: 'wrong-password' })).status).toBe(401);
  expect((await agent.post('/auth/login').send({ username: 'petra', password: 'correct-horse' })).status).toBe(200);
  expect((await agent.get('/auth/me')).body.username).toBe('petra');
  expect((await agent.post('/auth/logout')).status).toBe(204);
  expect((await agent.get('/auth/me')).status).toBe(401);
  expect((await agent.post('/images/2/captions').send({ text: 'Nope' })).status).toBe(401);
});

test('rejects an empty caption', async () => {
  const agent = request.agent(app);
  await register(agent, 'luka');
  expect((await agent.post('/images/1/captions').send({ text: '   ' })).status).toBe(400);
});
