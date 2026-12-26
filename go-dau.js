// Bỏ dấu kiểu Telex cho một từ, dùng khi bàn phím điện thoại không ra dấu: goDau('caapj') = 'cập'.
// Từ không thành âm tiết tiếng Việt, hoặc viết hoa toàn bộ như mã file, thì giữ nguyên.
{
const TONE={s:'\u0301',f:'\u0300',r:'\u0309',x:'\u0303',j:'\u0323'},HAT={a:'â',e:'ê',o:'ô'},HORN={a:'ă',o:'ơ',u:'ư'};
const VOWELS=new Set('a ă â e ê i o ô ơ u ư y ai ao au ay âu ây eo êu ia iê iu oa oă oe oi oo ôi ơi ua uâ uê ui uô uơ uy ưa ươ ưi ưu yê iêu oai oao oay oeo uây uôi uya uyê uyu ươi ươu yêu'.split(' '));
const OK=/^(ngh|ng|nh|gh|gi|kh|ph|th|tr|ch|qu|[bcdđghklmnprstvx])?([aăâeêioôơuưy]+)(ch|ng|nh|[cmnpt])?$/;
function split(s){let m=OK.exec(s);if(!m)return null;if(!VOWELS.has(m[2]))return null;return[m[1]||'',m[2],m[3]||'']}
window.goDau=word=>{
  if(!/^[a-z]+$/i.test(word)||(word.length>1&&word===word.toUpperCase()))return word;
  let s='',tone='';
  for(const c of word.toLowerCase()){
    const hasV=/[aăâeêioôơuưy]/.test(s);
    if(TONE[c]&&hasV){if(tone===c){tone='';s+=c}else tone=c;continue}
    if(c==='z'&&tone){tone='';continue}
    if(HAT[c]){const i=s.lastIndexOf(HAT[c]),k=s.lastIndexOf(c);
      if(i>=0){s=s.slice(0,i)+c+s.slice(i+1)+c;continue}
      if(k>=0&&/^[iuy]?[a-z]*$/.test(s.slice(k+1))){s=s.slice(0,k)+HAT[c]+s.slice(k+1);continue}}
    if(c==='w'){const u=s.lastIndexOf('uo');if(u>=0){s=s.slice(0,u)+'ươ'+s.slice(u+2);continue}
      const ua=s.search(/ua$/);let k=ua>=0&&!/qua$/.test(s)?ua:-1;if(k<0)for(let i=s.length-1;i>=0;i--)if(HORN[s[i]]&&!(s[i]==='u'&&HORN[s[i-1]]&&s[i-1]!=='a')){k=i;break}
      if(k>=0){s=s.slice(0,k)+HORN[s[k]]+s.slice(k+1);continue}}
    if(c==='d'&&s[0]==='d'){s='đ'+s.slice(1);continue}
    if(c==='d'&&s[0]==='đ'){s='d'+s.slice(1)+'d';continue}
    s+=c;
  }
  const p=split(s);if(!p)return /(.)\1\1/i.test(word)?word.replace(/(.)\1\1/i,'$1$1'):word;
  let[a,v,b]=p;
  if(tone){let i=-1;for(let k=0;k<v.length;k++)if('ăâêôơư'.includes(v[k]))i=k;
    if(i<0)i=v.length===1?0:b||v.length===3?(v.length===3?1:v.length-1):0;
    v=v.slice(0,i)+(v[i]+TONE[tone]).normalize('NFC')+v.slice(i+1)}
  const r=a+v+b;return word[0]===word[0].toUpperCase()?r[0].toUpperCase()+r.slice(1):r;
};
}
