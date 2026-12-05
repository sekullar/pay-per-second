const solc = require('solc'); const fs = require('fs');
const src = fs.readFileSync('contracts/PayPerSecond.sol','utf8');
const out = JSON.parse(solc.compile(JSON.stringify({language:'Solidity',sources:{'PayPerSecond.sol':{content:src}},settings:{optimizer:{enabled:true,runs:200},outputSelection:{'*':{'*':['abi','evm.bytecode.object']}}}})));
(out.errors||[]).forEach(e=>console.log(e.severity,e.formattedMessage));
const c = out.contracts && out.contracts['PayPerSecond.sol'].PayPerSecond;
if(c){ fs.mkdirSync('build',{recursive:true}); fs.writeFileSync('build/PayPerSecond.abi.json',JSON.stringify(c.abi,null,2)); console.log('OK bytecode bytes:',c.evm.bytecode.object.length/2); }
