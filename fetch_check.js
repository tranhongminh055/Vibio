const https = require('https');
https.get('https://vibio-6d50b.web.app', (res) => {
  let data = '';
  res.on('data', c => data += c);
  res.on('end', () => {
    const m = data.match(/src="(\/assets\/index-[^"]+\.js)"/);
    if (m) {
      https.get('https://vibio-6d50b.web.app' + m[1], (res2) => {
        let js = '';
        res2.on('data', c => js += c);
        res2.on('end', () => {
          console.log('Has yo5h:', js.includes('vibio-yo5h.onrender.com'));
          console.log('Has localhost:', js.includes('localhost:3001'));
        });
      });
    } else {
      console.log('No JS found');
    }
  });
});
