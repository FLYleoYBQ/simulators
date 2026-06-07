global.window = {};
require('./codes/code-5-treesheaps.js');
var o = window.CODE_DATA.treesheaps;
var keys = process.argv.slice(2);
keys.forEach(function(k){
    console.log('===== ' + k + ' =====');
    var lines = o[k].replace(/\r\n/g,'\n').split('\n');
    lines.forEach(function(ln, i){
        console.log((i+1) + ': ' + ln);
    });
    console.log('');
});
