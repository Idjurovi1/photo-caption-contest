# Photo Caption Contest API

Back-end za natjecanje u opisivanju fotografija. Korisnici se registriraju i prijave, a prijavljeni mogu dodavati opise (captions) slikama. Codecademy Back-End Engineer portfolio projekt.

**Stack:** Node, Express 5, PostgreSQL, Sequelize (ORM, migracije, seederi), bcrypt, express-session (sesije u bazi), node-cache, Swagger.

## Pokretanje
```
npm install
npm run db:migrate        # tablice Users, Images, Captions
npm run db:seed:once      # 5 slika (samo ako ih još nema)
npm start                 # http://localhost:3000, dokumentacija na /api-docs
npm test
```
Lokalna baza se podešava u `config/config.js` (ili varijablama `DB_USER`, `DB_PASSWORD`, `DB_HOST`). U produkciji se koristi `DATABASE_URL`.

## Endpointi
| Metoda | Ruta | Opis |
|---|---|---|
| POST | `/auth/register` | registracija `{ username, password }` (lozinka bcrypt) |
| POST | `/auth/login` | prijava, postavlja kolačić sesije |
| POST | `/auth/logout` | odjava |
| GET | `/auth/me` | trenutni korisnik |
| GET | `/images` | sve slike (cache) |
| GET | `/images/:id` | slika s opisima i autorima (cache) |
| POST | `/images/:id/captions` | novi opis, samo za prijavljene |

Slike se poslužuju kao datoteke na `/images/<ime>.png`.

## Cache
`node-cache` drži popis slika i pojedine slike 5 minuta. Header `X-Cache` pokazuje `HIT` ili `MISS`. Kad netko doda opis, ta se slika izbaci iz cachea da se novi opis odmah vidi.

## Sigurnost
- Lozinke se spremaju samo kao bcrypt hash, koji se nikad ne vraća klijentu.
- Kolačić sesije je `httpOnly`, `sameSite=lax` i u produkciji `secure`.
- Nakon prijave sesija se regenerira (zaštita od session fixation).

Slike su originalne, generirane za ovaj projekt.
