global.window = {};
require('./codes/code-5-treesheaps.js');
var keys = process.argv.slice(2);
if (keys.length === 0) keys = Object.keys(window.CODE_DATA.treesheaps);
keys.forEach(function(k) {
    var c = window.CODE_DATA.treesheaps[k];
    if (c === undefined) { console.log('=== ' + k + ' (NOT FOUND) ==='); return; }
    var lines = c.split('\n');
    console.log('=== ' + k + ' (共 ' + lines.length + ' 行) ===');
    lines.forEach(function(s, i) { console.log((i + 1) + ': ' + s); });
    console.log('');
});
