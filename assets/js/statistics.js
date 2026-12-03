export function numbers(raw){const t=String(raw).trim();return t?t.split(/[\s;]+/).map(x=>/^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(x)?Number(x.replace(',','.')):NaN):[];}
function requireCondition(value,message){if(!value)throw Error(message);}
const sum=a=>a.reduce((x,n)=>x+n,0);
export function describe(values){
 requireCondition(values.length>=2&&values.length<=500&&values.every(x=>Number.isFinite(x)&&Math.abs(x)<=1e9),'Ingresa de 2 a 500 valores numéricos de magnitud razonable.');
 const n=values.length, avg=sum(values)/n, ordered=[...values].sort((a,b)=>a-b);
 const variance=sum(values.map(x=>(x-avg)**2))/(n-1);
 return {n,avg,median:(ordered[Math.floor((n-1)/2)]+ordered[Math.floor(n/2)])/2,sd:Math.sqrt(variance),variance,min:ordered[0],max:ordered.at(-1)};
}
export function sus(values){
 requireCondition(values.length===10&&values.every(x=>Number.isInteger(x)&&x>=1&&x<=5),'Ingresa exactamente diez valores enteros del 1 al 5.');
 const contributions=values.map((x,i)=>i%2?5-x:x-1);
 return {contributions,total:sum(contributions)*2.5};
}
export function rate(num,den){
 requireCondition(Number.isSafeInteger(num)&&Number.isSafeInteger(den)&&den>0&&num>=0&&num<=den,'Ingresa enteros con denominador positivo y numerador entre cero y el denominador.');
 return 100*num/den;
}
// Continued fraction for the regularized incomplete beta, used for t and F tails.
function logGamma(z){
 const a=[676.5203681218851,-1259.1392167224028,771.3234287776531,-176.6150291621406,12.507343278686905,-0.1385710952657201,9.984369578019572e-6,1.5056327351493116e-7];
 if(z<.5)return Math.log(Math.PI)-Math.log(Math.sin(Math.PI*z))-logGamma(1-z);
 z-=1;let x=.9999999999998099;for(let i=0;i<a.length;i++)x+=a[i]/(z+i+1);
 const t=z+a.length-.5;return .5*Math.log(2*Math.PI)+(z+.5)*Math.log(t)-t+Math.log(x);
}
function fraction(a,b,x){
 const floor=1e-30;let c=1,d=1-(a+b)*x/(a+1);if(Math.abs(d)<floor)d=floor;d=1/d;let h=d;
 for(let i=1;i<=200;i++){
  const i2=2*i;
  for(const k of [i*(b-i)*x/((a+i2-1)*(a+i2)),-(a+i)*(a+b+i)*x/((a+i2)*(a+i2+1))]){
   d=1+k*d;c=1+k/c;if(Math.abs(d)<floor)d=floor;if(Math.abs(c)<floor)c=floor;d=1/d;
   const factor=d*c;h*=factor;
   if(k<0&&Math.abs(factor-1)<1e-13)return h;
  }
 }
 return h;
}
function beta(x,a,b){
 if(x<=0)return 0;if(x>=1)return 1;
 if(x>=(a+1)/(a+b+2))return 1-beta(1-x,b,a);
 return Math.min(1,Math.max(0,Math.exp(logGamma(a+b)-logGamma(a)-logGamma(b)+a*Math.log(x)+b*Math.log1p(-x))*fraction(a,b,x)/a));
}
function tTail(t,df){return beta(df/(df+t*t),df/2,.5);}
export function pooled(nD,mD,sD,nR,mR,sR){
 requireCondition([nD,nR].every(n=>Number.isInteger(n)&&n>=2&&n<=1000)&&[mD,mR,sD,sR].every(x=>Number.isFinite(x)&&x>=0&&x<=100),'Usa tamaños enteros entre 2 y 1000 y medias y DE dentro de 0–100.');
 const df=nD+nR-2, sp=Math.sqrt(((nD-1)*sD*sD+(nR-1)*sR*sR)/df);
 requireCondition(sp>0,'La desviación agrupada debe ser mayor que cero.');
 const delta=mR-mD,se=sp*Math.sqrt(1/nD+1/nR),t=delta/se;
 let lo=0,hi=20;
 for(let i=0;i<55;i++){const m=(lo+hi)/2;if(tTail(m,df)>.05)lo=m;else hi=m;}
 const critical=(lo+hi)/2;
 return {delta,sp,se,t,df,p:tTail(t,df),lower:delta-critical*se,upper:delta+critical*se,d:delta/sp};
}
export function levene(groups){
 requireCondition(groups.length===2&&groups.every(g=>g.length>=2),'Ingresa dos grupos con al menos dos valores cada uno.');
 const transformed=groups.map(g=>{const {median}=describe(g);return g.map(x=>Math.abs(x-median));});
 const n=transformed.flat().length, overall=sum(transformed.flat())/n;
 const groupMeans=transformed.map(g=>sum(g)/g.length);
 const between=sum(transformed.map((g,i)=>g.length*(groupMeans[i]-overall)**2));
 const within=sum(transformed.map((g,i)=>sum(g.map(x=>(x-groupMeans[i])**2))));
 requireCondition(within>0,'La variación interna de las desviaciones es nula; no se puede estimar F.');
 const df2=n-2, f=between/(within/df2);
 return {f,df2,p:beta(df2/(df2+f),df2/2,.5)};
}
export function cronbach(rows){
 requireCondition(rows.length>=2&&rows.length<=500,'Ingresa de 2 a 500 filas, una por participante hipotético.');
 const scaled=rows.map(row=>sus(row).contributions);
 const varieties=Array.from({length:10},(_,i)=>describe(scaled.map(row=>row[i])).variance);
 const total=describe(scaled.map(sum)).variance;
 requireCondition(total>0,'La varianza del total debe ser mayor que cero.');
 return {n:rows.length,alpha:10/9*(1-sum(varieties)/total)};
}
