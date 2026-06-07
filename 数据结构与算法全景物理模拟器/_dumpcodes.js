global.window = {};
require('./codes/code-3-linear.js');
var L = window.CODE_DATA.linear;
var keys = process.argv.slice(2);
if (keys.length === 0) keys = Object.keys(L);
keys.forEach(function(k){
  console.log('================ ' + k + ' ================');
  var c = L[k];
  c.split('\n').forEach(function(s, i){ console.log((i+1) + ': ' + s); });
  console.log('---- total lines: ' + c.split('\n').length + ' ----');
  console.log('');
});
