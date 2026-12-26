// đo độ mượt: bước nhảy vận tốc giữa hai khung 60 Hz và độ trượt chân khi chạm đất
const s=require('fs').readFileSync(__dirname+'/../dinh-may.js','utf8').split('// ----- chương trình tô bóng')[0]+'\ntinhTruoc();return{dang,may,TIEP,goc_,tra,dat}})()';
const M=eval(s.replace(/^[\s\S]*?\(\(\)=>\{/,'(()=>{'));
const D={dau:[3,[1.6,1.87,0]],sung:[3,[.14,2.7,.4]],'mông':[0,[-.9,1.5,0]],ngực:[1,[.7,1.3,0]],đuôi:[4,[-1.1,1.79,0]],râu:[21,[1.31,1.44,0]],'móng TT':[8,[.6,.03,.2]],'móng TP':[16,[.6,.03,-.2]],'móng ST':[12,[-.75,.03,.2]],'móng SP':[20,[-.75,.03,-.2]]};
const h=1/60,T=[];for(let t=0;t<=2.75;t+=h){const d=M.dang(t);T.push(Object.fromEntries(Object.entries(D).map(([k,[b,p]])=>[k,M.dat(d.B[b],p)])))}
for(const k in D){const a=[];for(let i=2;i<T.length;i++)a.push([Math.hypot(...[0,1,2].map(j=>T[i][k][j]-2*T[i-1][k][j]+T[i-2][k][j]))/h,i*h]);a.sort((x,y)=>y[0]-x[0]);console.log(k.padEnd(8),'đổi vận tốc lớn nhất/khung:',a.slice(0,4).map(x=>x[0].toFixed(1)+'@'+x[1].toFixed(2)).join(' '))}
const fb=[8,16,12,20],fp=[[.572,.175,.2],[.572,.175,-.2],[-.8,.17,.2],[-.8,.17,-.2]];
M.TIEP.forEach((L,i)=>console.log('chân',i,L.filter(c=>c[1]>0).map(c=>{let m=0,p0=null,sl=0;for(let t=Math.max(0,c[0]);t<=Math.min(2.7,c[1]);t+=.01){const p=M.dat(M.dang(t).B[fb[i]],fp[i]);m=Math.max(m,Math.hypot(p[0]-c[2],p[1]-c[3]))}return c[0].toFixed(2)+': lệch '+m.toFixed(2)}).join(' | ')));
let mx=0,mt;let pe,ve;for(let t=0;t<=3;t+=h){const m=M.may(t,.47),e=m.e;if(pe){const v=e.map((x,i)=>x-pe[i]);if(ve){const a=Math.hypot(...v.map((x,i)=>x-ve[i]))/h;if(a>mx){mx=a;mt=t}}ve=v}pe=e}console.log('máy quay: đổi vận tốc lớn nhất',mx.toFixed(2),'@',mt.toFixed(2));
