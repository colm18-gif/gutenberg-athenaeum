#!/usr/bin/env node
// Sculpts Clio, the kittens, the librarian, and Crusoe with his dog, goats and parrot, Jonathan the tortoise, and the Galápagos' sea lion and iguanas, Montserrat's mountain chicken and Tristan's sheep and Norfolk's cattle, into assets/figures/*.bin.gz, which residents.js reads.
//   node scripts/figures/make.mjs [clio|librarian|kitten|crusoe|dog|goat|parrot|tortoise|sealion|iguana|frog|sheep|cow] [coarseness, 1]
// Made coarser than 1.5, a figure is a second, lighter one beside the first (assets/figures/<name>-light.bin.gz): `make.mjs tortoise 1.7` is the tortoise phones are given.
import {writeFileSync,mkdirSync} from 'node:fs';import {gzipSync} from 'node:zlib';import {pack} from './sculpt.mjs';
const only=process.argv[2],q=+process.argv[3]||1;mkdirSync(new URL('../../assets/figures/',import.meta.url),{recursive:true});
for(const name of ['clio','librarian','kitten','crusoe','dog','goat','parrot','tortoise','sealion','iguana','frog','sheep','cow'])if(!only||only===name){const t=Date.now(),m=await import(`./${name}.mjs`),f=m.default(q),r=pack(f),z=gzipSync(r.buffer,{level:9});writeFileSync(new URL(`../../assets/figures/${name}${q>1.5?'-light':''}.bin.gz`,import.meta.url),z);console.log(name,r.n,'points',r.tris,'faces',Math.round(z.length/1024)+' KB',f.parts.map(p=>p.name+':'+p.P.length).join(' '),((Date.now()-t)/1000).toFixed(1)+' s')}
