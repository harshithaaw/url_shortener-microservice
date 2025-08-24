require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dns = require('dns');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
// IMPORTANT for FCC form POSTs (application/x-www-form-urlencoded)
app.use(express.urlencoded({ extended: false }));
app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', (req, res) => {
  res.sendFile(process.cwd() + '/views/index.html');
});

app.get('/api/hello', (req, res) => {
  res.json({ greeting: 'hello API' });
});

// In-memory store
const idToUrl = new Map();
const urlToId = new Map();
let nextId = 1;

function isHttpUrl(str) {
  try {
    const u = new URL(str);
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

app.post('/api/shorturl', (req, res) => {
  const original = req.body.url;

  // 1) Basic format must be http(s)
  if (!isHttpUrl(original)) {
    return res.json({ error: 'invalid url' });
  }

  // 2) DNS check the hostname
  const { hostname } = new URL(original);
  dns.lookup(hostname, (err) => {
    if (err) return res.json({ error: 'invalid url' });

    // 3) Reuse id if same URL submitted again
    if (urlToId.has(original)) {
      const id = urlToId.get(original);
      return res.json({ original_url: original, short_url: id });
    }

    // 4) Create and store new id
    const id = nextId++;
    idToUrl.set(id, original);
    urlToId.set(original, id);
    return res.json({ original_url: original, short_url: id });
  });
});

// Redirect by id
app.get('/api/shorturl/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || !idToUrl.has(id)) {
    return res.json({ error: 'No short URL found for the given input' });
  }
  return res.redirect(idToUrl.get(id)); // 302
});

app.listen(port, () => {
  console.log(`Listening on port ${port}`);
});
