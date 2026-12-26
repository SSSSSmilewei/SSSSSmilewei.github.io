// 读起来更顺的两处整理，只动生成的页面，不动写的 .md：
// 1. 正文开头又写了一遍文章标题（# 标题）：去掉，连同紧挨着它的分割线
// 2. 歌词和诗：一行一段连着好几行时，收成一整块（.verse），原文里多空的行当作分节
const text = (n) => n.value ?? (n.children ?? []).map(text).join('');
const wide = (s) => [...s].reduce((a, c) => a + (c.codePointAt(0) > 0x2e7f ? 2 : 1), 0); // 汉字算两格
const HEAVY = new Set(['link', 'image', 'inlineCode', 'html']);
const isLine = (n) => n.type === 'paragraph' && n.position.start.line === n.position.end.line && !n.children.some((c) => HEAVY.has(c.type)) && wide(text(n)) <= 72;
const MIN = 6; // 少于六行多半只是几句短话

export default function reading() {
  return (tree, file) => {
    const title = file.data.astro?.frontmatter?.title?.trim(), kids = tree.children;
    const at = kids.findIndex((n) => n.type === 'heading');
    if (at >= 0 && kids[at].depth === 1 && text(kids[at]).trim() === title) kids.splice(at, 1);

    // 短句多但不是歌词的文章，在开头写 verse: false 就不收
    if (file.data.astro?.frontmatter?.verse === false) return;

    const out = [];
    for (let i = 0; i < kids.length;) {
      let j = i; while (j < kids.length && isLine(kids[j])) j++;
      const run = kids.slice(i, j), mean = run.reduce((a, n) => a + wide(text(n)), 0) / run.length;
      if (run.length < MIN || mean > 44) { out.push(...kids.slice(i, Math.max(j, i + 1))); i = Math.max(j, i + 1); continue; }
      run.forEach((n, k) => { if (k && n.position.start.line - run[k - 1].position.end.line > 2) n.data = { ...n.data, hProperties: { className: ['stanza'] } }; });
      out.push({ type: 'blockquote', data: { hName: 'div', hProperties: { className: ['verse'] } }, children: run });
      i = j;
    }
    tree.children = out;
  };
}
