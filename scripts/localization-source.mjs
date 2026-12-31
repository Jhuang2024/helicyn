// JSX whitespace as rendered by the React JSX transform.
export function jsxText(raw) {
  const lines = raw.replace(/\r\n?/g,'\n').split('\n');
  let lastNonEmpty=0;
  for (let i=0;i<lines.length;i++) if (/[^ \t]/.test(lines[i])) lastNonEmpty=i;
  let value='';
  for (let i=0;i<lines.length;i++) {
    let line=lines[i].replace(/\t/g,' ');
    if (i!==0) line=line.replace(/^ +/,'');
    if (i!==lines.length-1) line=line.replace(/ +$/,'');
    if (line) value+=line+(i!==lastNonEmpty?' ':'');
  }
  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp|mdash|ndash|rarr|larr|hellip);/gi,(all,e)=>{
    if (e[0]==='#') {
      const hex=e[1].toLowerCase()==='x';
      return String.fromCodePoint(parseInt(e.slice(hex?2:1),hex?16:10));
    }
    return {amp:'&',lt:'<',gt:'>',quot:'"',apos:"'",nbsp:'\u00a0',mdash:'—',ndash:'–',rarr:'→',larr:'←',hellip:'…'}[e]??all;
  });
}
