// Exécute: cscript //nologo _gen-codes.js  (Windows)
var state = 0xc001d00d >>> 0;
var codes = {};
var list = [];
while (list.length < 100) {
  state = (imul(state, 1664525) + 1013904223) >>> 0;
  var n = 1000 + (state % 9000);
  var s = ("0000" + n).slice(-4);
  if (!codes[s]) {
    codes[s] = 1;
    list.push(s);
  }
}
WScript.Echo(list.join("\r\n"));

function imul(a, b) {
  a = a | 0;
  b = b | 0;
  var ah = (a >>> 16) & 0xffff;
  var al = a & 0xffff;
  var bh = (b >>> 16) & 0xffff;
  var bl = b & 0xffff;
  return ((al * bl) + (((ah * bl + al * bh) << 16) >>> 0)) | 0;
}
