fetch('https://cloudflare-dns.com/dns-query?name=api.themoviedb.org&type=A', {
  headers: { 'accept': 'application/dns-json' }
})
.then(r => r.json())
.then(d => console.log(d.Answer))
.catch(e => console.error(e));
