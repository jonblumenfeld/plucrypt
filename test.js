const P=require('./plu-cipher.js');
const msgs=["Can you use this cryptographic method to write out this sentence?","Don't panic: it's \"fine\" - really; yes!","The quick brown fox jumps over the lazy dog."];
for(const m of msgs){for(let i=0;i<200;i++){for(const o of [{}, {group:0},{nullRate:0,organicRate:0},{nullRate:.9,organicRate:1}]){const c=P.encrypt(m,o);const d=P.decrypt(c);if(d!==m.toUpperCase())throw new Error('mismatch '+c+' => '+d);}}}
console.log(P.encrypt(msgs[0]));
console.log(P.encrypt(msgs[0],{group:0,nullRate:0}));
console.log(P.decrypt(P.encrypt(msgs[0],{spaces:'drop',punctuation:'drop'})));
try{P.encrypt("Meet at 5")}catch(e){console.log('ok:',e.message)}
console.log(P.encrypt("Café  naïve",{nullRate:0,group:0}), P.decrypt(P.encrypt("Café  naïve")));
console.log('all round trips pass');
