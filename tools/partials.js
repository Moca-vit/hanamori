// ==========================================================
// ヘッダー・フッターを、各ページの HTML に直接書き込む（JS で後から差し込むと、回線が遅いときに表示が遅れるため）
//
// 使い方（ナビ・フッターのリンクや SNS を js/data/site.js で変えたら、HANAMORI のフォルダで実行する）：
//   osascript -l JavaScript tools/partials.js
//
// - 中身は js/modules/header.js の headerHTML / footerHTML をそのまま使う（作りを2か所に持たない）
// - フッターの手前に、site.js の nextRead で決めた「次に読むページ」も書き込む（<!-- next:start -->〜<!-- next:end -->）
// - 書き込む場所は <!-- header:start -->〜<!-- header:end --> と <!-- footer:start -->〜<!-- footer:end -->。
//   まだ書き込んでいないページは <div data-include="header"></div> / <div data-include="footer"></div> を置き換える
// ==========================================================
ObjC.import("Foundation");

var window = this;
var fm = $.NSFileManager.defaultManager;
var ROOT = fm.currentDirectoryPath.js;

function read(p) { return $.NSString.stringWithContentsOfFileEncodingError(ROOT + "/" + p, $.NSUTF8StringEncoding, null).js; }
function write(p, s) { $(s).writeToFileAtomicallyEncodingError(ROOT + "/" + p, true, $.NSUTF8StringEncoding, null); }
function list(dir) {
  return ObjC.deepUnwrap(fm.contentsOfDirectoryAtPathError(ROOT + "/" + dir, null))
    .filter(function (f) { return /\.html$/.test(f); })
    .map(function (f) { return (dir === "." ? "" : dir + "/") + f; });
}

// header.js が使う document / location の代わり（ページごとに中身を差し替える）
var captured = {};
var document = {
  body: { dataset: { root: "./" } },
  querySelector: function (sel) {
    if (sel === '[data-include="header"]') return captured.header = {};
    if (sel === '[data-include="footer"]') return captured.footer = {};
    return null;
  },
  querySelectorAll: function () { return []; },
  getElementById: function () { return null; },
  addEventListener: function () {}
};
var location = { pathname: "/index.html" };

(0, eval)(read("js/data/site.js"));
(0, eval)(read("js/modules/utils.js"));
(0, eval)(read("js/modules/header.js"));

var pages = list(".").concat(list("html"), list("html/products"));
var done = [];
pages.forEach(function (page) {
  var html = read(page);
  var m = html.match(/<body[^>]*data-root="([^"]*)"/);
  document.body.dataset.root = m ? m[1] : "./";
  location.pathname = "/" + page;
  captured = {};
  HANAMORI.header.init();
  var changed = false;
  [["header", captured.header], ["footer", captured.footer]].forEach(function (pair) {
    var name = pair[0];
    var block = "<!-- " + name + ":start（tools/partials.js で書き込み。直接編集しない） -->\n  " + pair[1].outerHTML + "\n  <!-- " + name + ":end -->";
    var marked = new RegExp("<!-- " + name + ":start[\\s\\S]*?<!-- " + name + ":end -->");
    var placeholder = '<div data-include="' + name + '"></div>';
    if (marked.test(html)) { html = html.replace(marked, function () { return block; }); changed = true; }
    else if (html.indexOf(placeholder) !== -1) { html = html.replace(placeholder, function () { return block; }); changed = true; }
  });
  // 次に読むページ（site.js の nextRead）：フッターの手前に書き込む。対象でないページからは取り除く
  var next = HANAMORI.header.nextHTML();
  var nextMarked = /\n?\s*<!-- next:start[\s\S]*?<!-- next:end -->/;
  if (nextMarked.test(html)) { html = html.replace(nextMarked, ""); changed = true; }
  if (next) {
    html = html.replace(/(\s*)<!-- footer:start/, function (all, sp) { return sp + "<!-- next:start（tools/partials.js で書き込み。直接編集しない） -->" + sp + next + sp + "<!-- next:end -->" + sp + "<!-- footer:start"; });
    changed = true;
  }
  if (changed) { write(page, html); done.push(page); }
});
done.length + " pages: " + done.join(", ");
