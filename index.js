require('dotenv').config();
const express = require('express');
const cors = require('cors');
const app = express();

// Basic Configuration
const port = process.env.PORT || 3000;

app.use(cors());

app.use('/public', express.static(`${process.cwd()}/public`));

app.get('/', function(req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

// Your first API endpoint
app.get('/api/hello', function(req, res) {
  res.json({ greeting: 'hello API' });
});
app.post('/api/shorturl', function(req, res) {
  const url = req.body.url;
  const dns = require('dns');
  try{
    const urlObj = new URL(url);
    const hostname = urlObj.hostname;
    dns.lookup(hostname, (err, address, family) =>{
      if(err)
        res.json({ error: 'invalid url' });
      else
        res.json({ original_url: url, short_url: 1 });
    })
  }
  catch{
    res.json({ error: 'invalid url' });
    return;
    
  }
});


app.listen(port, function() {
  console.log(`Listening on port ${port}`);
});
