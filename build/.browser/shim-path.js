function normalize(p) { var out = []; String(p).split('/').forEach(function (part) { if (!part || part === '.') return; if (part === '..') out.pop(); else out.push(part); }); return (String(p).charAt(0) === '/' ? '/' : '') + out.join('/'); }
module.exports = {
  sep: '/',
  join: function () { return normalize(Array.prototype.filter.call(arguments, Boolean).join('/')); },
  resolve: function () { return normalize('/' + Array.prototype.filter.call(arguments, Boolean).join('/')); },
  basename: function (p, ext) { var b = String(p).split('/').pop(); if (ext && b.slice(-ext.length) === ext) b = b.slice(0, -ext.length); return b; },
  dirname: function (p) { var i = String(p).lastIndexOf('/'); return i <= 0 ? (i === 0 ? '/' : '.') : String(p).slice(0, i); },
  extname: function (p) { var b = String(p).split('/').pop(); var i = b.lastIndexOf('.'); return i > 0 ? b.slice(i) : ''; },
  relative: function (from, to) { return to; },
  isAbsolute: function (p) { return String(p).charAt(0) === '/'; }
};