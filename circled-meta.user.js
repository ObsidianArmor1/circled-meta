// ==UserScript==
// @name         Circled Meta
// @namespace    circled-meta
// @version      0.2.45
// @description  See the metas in each round of the Circled Meta maps, and where in the world they point.
// @match        https://www.geoguessr.com/*
// @run-at       document-start
// @noframes
// @sandbox      DOM
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_xmlhttpRequest
// @connect      huggingface.co
// @updateURL    https://raw.githubusercontent.com/ObsidianArmor1/circled-meta/main/circled-meta.user.js
// @downloadURL  https://raw.githubusercontent.com/ObsidianArmor1/circled-meta/main/circled-meta.user.js
// ==/UserScript==

/*
# Third-party notices

src/pin.js adapts how it finds GeoGuessr's results map from GeoGuessr Meta Trainer.

MIT License

Copyright (c) 2026 ObsidianArmor1

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

That project's own notices:

# Third-party notices

The userscript loads the [GeoGuessr Event Framework](https://github.com/miraclewhips/geoguessr-event-framework)
at a pinned revision. Copyright (c) 2023 miraclewhips. Licensed under the MIT
License.

Its Google Maps `MVCObject` capture approach is adapted from
[GeoGuessr Path Logger Plus](https://greasyfork.org/en/scripts/564743-geoguessr-path-logger-plus/code).
Copyright (c) 2026 Odinman9847. Licensed under the MIT License.

Live Challenge discovery follows the route/resource-tracking approach used by
[Learnable Meta](https://github.com/likeon/learnable-meta). Licensed under the
MIT License.

Permission is hereby granted, free of charge, to any person obtaining a copy of
this software and associated documentation files (the "Software"), to deal in
the Software without restriction, including without limitation the rights to
use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of
the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/

const CIRCLED_META_WORKER = "(()=>{var st=\"https://streetviewpixels-pa.googleapis.com/v1\",v=Math.PI/180,k=512,ot=2576,Mt=4784,G=28;function nt(t){let n=null;for(let e=1;e<=ot/G;e++){let o=Math.min(Math.round(e/t),ot/G);o>=1&&e*o<=Mt&&(!n||e*o>n.c*n.r)&&(n={c:e,r:o})}return{w:n.c*G,h:n.r*G}}var yt=t=>2*Math.atan(2**(1-Math.max(0,t)))/v,gt=[\"north\",\"northeast\",\"east\",\"southeast\",\"south\",\"southwest\",\"west\",\"northwest\"],at=t=>gt[Math.round((t%360+360)%360/45)%8];function xt(t,n){let[e,o]=[15,90].map(c=>2*Math.atan(Math.tan(c/2*v)*n)/v);return Math.min(o,Math.max(e,yt(t)))}function bt({mode:t,heading:n,pitch:e,zoom:o,aspect:c,size:l,back:h,fov:y}){if(t===\"nmpz\"){let d=c||(l?l.w/l.h:1.7777777777777777),b=Math.min(2.4,Math.max(.6,d)),S={label:`Facing ${at(n)} (the player's fixed view)`,yaw:n,pitch:e,fov:y??xt(o,d),...l??nt(b)};return h?[S,{...S,yaw:(n+180)%360}]:[S]}return[0,1,2,3].map(d=>{let b=(n+d*90)%360;return{label:`Facing ${at(b)}${d?\"\":\" (where the player starts)\"}`,yaw:b,pitch:0,fov:90,...nt(1)}})}var K=5;function $t(t,n=1){let e=t.w/2/Math.tan(t.fov/2*v)*2*Math.PI;for(let o=3;o<K;o++)if(k*2**o*n>=e*.95)return o;return K}function ct(t,n){let e=t.w/2/Math.tan(t.fov/2*v),o=Math.sin(t.pitch*v),c=Math.cos(t.pitch*v),l=(t.yaw-n)*v,h=Math.sin(l),y=Math.cos(l),[d,b]=(t.lean??[0,0]).map(r=>r*v),S=Math.sin(d),E=Math.cos(d),$=Math.sin(b),z=Math.cos(b);return(r,f,p)=>{let g=r+.5-t.w/2,P=t.h/2-f-.5,a=e*c-P*o,i=e*o+P*c,M=g*y+a*h,m=a*y-g*h,s=m*E+i*S,u=i*E-m*S,A=M*z+u*$,x=u*z-M*$,I=Math.atan2(A,s)/(2*Math.PI)+.5;p[0]=I-Math.floor(I),p[2]=Math.sqrt(A*A+s*s),p[1]=.5-Math.atan2(x,p[2])/Math.PI}}function It(t,n,e,o){let c=ct(t,n),l=[0,0],h=new Set,y=24;for(let d=0;d<=t.h+y;d+=y)for(let b=0;b<=t.w+y;b+=y){c(Math.min(b,t.w-1),Math.min(d,t.h-1),l);let S=l[0]*e,E=l[1]*o;if(l[2]<y*2)for(let $=0;$*k<e;$++)h.add(`${$},${l[1]<.5?0:Math.floor((o-1)/k)}`);for(let $ of[-24,24])for(let z of[-24,24]){let r=Math.floor((S+$+e)%e/k),f=Math.floor(Math.min(o-1,Math.max(0,E+z))/k);h.add(`${r},${f}`)}}return h}var rt=t=>new Uint32Array(t.buffer,t.byteOffset,t.length/4);function it(t,n,e,o,c){let{w:l,h}=t,y=new Uint32Array(l*h),{px:d,stride:b}=e,S=ct(t,n),E=[0,0],$=16711935,z=l/2/Math.tan(t.fov/2*v),r=Math.min(8,Math.max(1,Math.floor(z/80))),f=Math.ceil(l/r)+1,p=a=>{let i=new Float64Array(f),M=new Float64Array(f),m=new Uint8Array(f);for(let s=0;s<f;s++)S(s*r,a,E),i[s]=E[0]*o,M[s]=E[1]*c,m[s]=E[2]<z*.3?1:0;return{x:i,y:M,odd:m}},g=(a,i,M)=>{a-=.5,i-=.5,a<0?a+=o:a>=o&&(a-=o),i=i<0?0:i>c-1.001?c-1.001:i;let m=a|0,s=i|0,u=(a-m)*256|0,A=(i-s)*256|0,x=256-u,I=256-A,C=(s-e.y0)*b,O=m+1>=o?0:m+1,T=d[C+m],U=d[C+O],R=d[C+b+m],D=d[C+b+O],_=Math.imul(T&$,x)+Math.imul(U&$,u)+8388736>>>8&$,j=Math.imul(R&$,x)+Math.imul(D&$,u)+8388736>>>8&$,L=(T>>>8&255)*x+(U>>>8&255)*u,N=(R>>>8&255)*x+(D>>>8&255)*u;y[M]=4278190080|Math.imul(_,I)+Math.imul(j,A)+8388736>>>8&$|L*I+N*A+32768>>>16<<8},P=p(0);for(let a=0;a<h;a+=r){let i=p(a+r);for(let M=a;M<Math.min(h,a+r);M++){let m=(M-a)/r;for(let s=0;s<f-1;s++){let u=s*r,A=Math.min(l,u+r);if(P.odd[s]|P.odd[s+1]|i.odd[s]|i.odd[s+1]){for(let j=u;j<A;j++)S(j,M,E),g(E[0]*o,E[1]*c,M*l+j);continue}let x=P.x[s],I=j=>j-x>o/2?j-o:x-j>o/2?j+o:j,C=x+(I(i.x[s])-x)*m,O=I(P.x[s+1]),T=O+(I(i.x[s+1])-O)*m,U=P.y[s]+(i.y[s]-P.y[s])*m,R=P.y[s+1]+(i.y[s+1]-P.y[s+1])*m,D=(T-C)/r,_=(R-U)/r;for(let j=u,L=C,N=U,V=M*l+u;j<A;j++,L+=D,N+=_,V++)g(L,N,V)}}P=i}return new Uint8ClampedArray(y.buffer)}function Pt({data:t,width:n,height:e}){let o=h=>{for(let y=0;y<n;y+=4){let d=(h*n+y)*4;if(t[d]+t[d+1]+t[d+2]>30)return!0}return!1},c=e-1;for(;c>0&&!o(c);)c--;let l=(c+1)/e;for(let h of[1,.8125])if(Math.abs(l-h)<.02)return h;return l}var At=45;function Et(t,n,e,o,c){let y={w:48,h:48,yaw:c,pitch:0,fov:90},d=new Float32Array(2304*3),b=o.width/48,S=o.height/48;for(let a=0;a<48;a++)for(let i=0;i<48;i++){let M=0,m=[0,0,0];for(let s=Math.floor(a*S);s<(a+1)*S&&s<o.height;s++)for(let u=Math.floor(i*b);u<(i+1)*b&&u<o.width;u++){let A=(s*o.width+u)*4;m[0]+=o.data[A],m[1]+=o.data[A+1],m[2]+=o.data[A+2],M++}for(let s=0;s<3;s++)d[(a*48+i)*3+s]=m[s]/M}let E=(a,i)=>{let M=it({...y,lean:i},a,t,n,e),m=0;for(let s=0;s<2304;s++)for(let u=0;u<3;u++)m+=Math.abs(M[s*4+u]-d[s*3+u]);return m/(2304*3)},$=[];for(let a=0;a<360;a+=2)$.push({at:[a,0,0],error:E(a,[0,0])});$.sort((a,i)=>a.error-i.error);let z=({at:a,error:i})=>{for(let M=4;M>.2;M/=2)for(let m=!0,s=0;m&&s<8;s++){m=!1;for(let u=0;u<3;u++)for(let A of[-M,M]){let x=a.map((C,O)=>O===u?C+A:C);if(u&&Math.abs(x[u])>At)continue;let I=E(x[0],[x[1],x[2]]);I<i&&(a=x,i=I,m=!0)}}return{at:a,error:i}},r=(a,i)=>Math.abs((a-i+540)%360-180),f=[],p=null;for(let a of $){if(f.some(M=>r(M,a.at[0])<16))continue;f.push(a.at[0]);let i=z(a);if((!p||i.error<p.error)&&(p=i),p.error<14||f.length>=5)break}let[g,...P]=p.at;return{center:(g%360+360)%360,lean:P,error:p.error}}async function X(t){for(let n=0;;n++)try{let e=await fetch(t,{signal:AbortSignal.timeout(1e4),credentials:\"omit\"});if(e.ok)return await createImageBitmap(await e.blob());throw e.status<500&&e.status!==429?Object.assign(new Error(`Street View returned ${e.status}`),{final:!0,missing:e.status===404,refused:e.status===400}):new Error(`Street View returned ${e.status}`)}catch(e){if(e.final||n>=2)throw e;await new Promise(o=>setTimeout(o,300*2**n))}}var Z=(t,n)=>{let e=new OffscreenCanvas(t,n);return[e,e.getContext(\"2d\",{willReadFrequently:!0})]},J=(t,n,e,o)=>`${st}/tile?cb_client=apiv3&panoid=${encodeURIComponent(t)}&nbt=1&fover=2&zoom=${n}&x=${e}&y=${o}`;async function St(t){let n=new Uint8Array(await t.arrayBuffer()),e=\"\";for(let o=0;o<n.length;o+=32768)e+=String.fromCharCode(...n.subarray(o,o+32768));return btoa(e)}async function lt(t){let{pano:n,heading:e}=t;if(!n)throw new Error(\"This round has no panorama ID, so there are no images to fetch.\");let o=performance.now(),c=()=>Math.round(performance.now()-o),l={},h=bt(t),y=new Map,d=(r,f)=>{let p=`${r}/${f}`;if(!y.has(p)){let g=X(J(n,r,...f.split(\",\")));g.catch(()=>{}),y.set(p,g)}return y.get(p)},b=(r,f,p=K)=>{let g=Math.min(p,Math.max(t.mode===\"nmpz\"?4:0,...h.map(i=>$t(i,f)))),P=Math.floor(k*2**g*f),a=Math.floor(k*2**(g-1)*f);return{z:g,W:P,H:a,tiles:[...new Set(h.flatMap(i=>[...It(i,r,P,a)]))]}},S=Promise.all([X(J(n,1,0,0)),X(J(n,1,1,0)),X(`${st}/thumbnail?cb_client=apiv3&panoid=${encodeURIComponent(n)}&w=280&h=280&pitch=0&thumbfov=90&yaw=${e}`)]),E=[1,.8125].map(r=>b(e,r)),$=(r,f)=>{let[p,g]=f.split(\",\");return p<2**r*.8125&&g<2**(r-1)*.8125};for(let{z:r,tiles:f}of E)for(let p of f)$(r,p)&&d(r,p);let z=y.size;try{let[r,f,p]=await S.catch(w=>{throw Object.assign(w,{withdrawn:w.missing,uploaded:w.refused})});l.small=c();let[,g]=Z(1024,512);g.drawImage(r,0,0),g.drawImage(f,512,0);let P=g.getImageData(0,0,1024,512),a=Pt(P);if(a===1)for(let w of E[0].tiles)d(E[0].z,w);let[,i]=Z(p.width,p.height);i.drawImage(p,0,0);let M=w=>({size:w,...Et({px:rt(P.data),stride:1024,y0:0},Math.floor(1024*w),Math.floor(512*w),i.getImageData(0,0,p.width,p.height),e)}),m=M(a);if(m.error>=14){for(let w of[1,.8125])if(w>a){let F=M(w);F.error<m.error*.8&&(m=F)}}let{center:s,lean:u,error:A}=m;if(a=m.size,A>30)throw new Error(\"Couldn't line up this panorama's images.\");l.lined=c(),h=h.map(w=>({...w,lean:u}));let x=b(s,a);for(;x.z>3;)try{await Promise.all(x.tiles.map(w=>d(x.z,w)));break}catch(w){if(!w.refused&&!w.missing)throw w;x=b(s,a,x.z-1)}let{z:I,W:C,H:O,tiles:T}=x,U=T.map(w=>w.split(\",\").map(Number)),R=U.map(([,w])=>w),D=Math.min(...R),_=(Math.max(...R)-D+1)*k,j=Math.ceil(C/k)*k,[,L]=Z(j,_);await Promise.all(U.map(async([w,F],q)=>L.drawImage(await d(I,T[q]),w*k,(F-D)*k,k,k))),l.tiles=c();let N={px:rt(L.getImageData(0,0,j,_).data),stride:j,y0:D*k},V=await Promise.all(h.map(async w=>{let[F,q]=Z(w.w,w.h);return q.putImageData(new ImageData(it(w,s,N,C,O),w.w,w.h),0,0),{label:w.label,data:await St(await F.convertToBlob({type:\"image/jpeg\",quality:.9}))}}));return l.done=c(),V.meta={center:s,lean:u,matchError:+A.toFixed(1),coverage:a,tileZoom:I,tiles:U.length,late:y.size-z,ms:l,views:h.map(({label:w,yaw:F,pitch:q,fov:mt,w:wt,h:dt})=>({label:w,yaw:F,pitch:q,fov:+mt.toFixed(1),w:wt,h:dt}))},V}finally{for(let r of y.values())r.then(f=>f.close(),()=>{})}}var W=new Map,ht=0,et=t=>new Promise((n,e)=>{W.set(++ht,{ok:n,no:e}),postMessage({t:\"file\",id:ht,name:t})}),jt=12,B=new Map;function ut(t,n){let e=B.get(t);if(e)return e;let o=n();for(B.set(t,o),o.catch(()=>{B.get(t)===o&&B.delete(t)});B.size>jt*2;)B.delete(B.keys().next().value);return o}async function pt(t){let e=[...new Uint8Array(await crypto.subtle.digest(\"SHA-256\",new TextEncoder().encode(t))).slice(0,8)].map(o=>o.toString(16).padStart(2,\"0\")).join(\"\");return`rounds/${e.slice(0,2)}/${e}.json`}var H=({pano:t})=>t?ut(`round ${t}`,async()=>et(await pt(t))):Promise.resolve(null),ft=({pano:t,heading:n,pitch:e,zoom:o},{w:c,h:l,lined:h})=>ut(`photo ${t} ${c}x${l}`,async()=>(await lt({mode:\"nmpz\",pano:t,heading:n,pitch:e,zoom:o,size:{w:c,h:l},fov:h.fov}))[0].data);function Y(t,n){let e=t?.picture;if(!e?.lined||!(n>0))return t;let o=e.w,c=Math.round(o/Math.min(2.8,Math.max(4/3,n))),l=Math.min(1,c/e.h),h=(o-e.w*l)/2,y=(c-e.h*l)/2,d=(r,f,p,g)=>Math.round(r<=4?0:r>=f-4?g:p+r*l),b=r=>d(r,e.w,h,o),S=r=>d(r,e.h,y,c),E=r=>r&&[b(r[0]),S(r[1]),b(r[2]),S(r[3])],$=r=>r.map((f,p)=>{let g=[b(f[0]),S(f[1])],P=[0,1].filter(I=>f[I]<=4||f[I]>=[e.w,e.h][I]-4);if(P.length!==1)return g;let[a]=P,i=1-a,M=[o,c],m=[h,y],s=I=>[h+I[0]*l,y+I[1]*l],u=s(f),A=[r.at(p-1),r[(p+1)%r.length]].filter(I=>Math.abs(I[a]-f[a])>4).map(s)[0];if(!A)return g;let x=(g[a]-u[a])/(u[a]-A[a])*(u[i]-A[i]);return Math.abs(x)<2*m[a]+1&&(g[i]=Math.round(Math.min(M[i],Math.max(0,u[i]+x)))),g}),z=t.lesson.clues.map(r=>({...r,box:E(r.box),closer:E(r.closer),...r.trace&&{trace:{points:$(r.trace.points)}}}));return{...t,lesson:{...t.lesson,clues:z},picture:{...e,w:o,h:c,lined:{...e.lined,fov:Math.atan(Math.tan(e.lined.fov*Math.PI/360)/l)*360/Math.PI}}}}var Q=new Map;async function kt(t,n){let e=await caches.open(\"circled-meta\").catch(()=>null),o=new URL(`/circled-meta/${t}`,self.origin).href,c=await(await e?.match(o))?.text();if(!c){if(n||(c=(await et(t))?.gz,!c))return null;if(e)try{for(let h of await e.keys())h.url.split(\"-\").slice(0,-1).join(\"-\")===o.split(\"-\").slice(0,-1).join(\"-\")&&await e.delete(h);await e.put(o,new Response(c))}catch{}}let l=Uint8Array.from(atob(c),h=>h.charCodeAt(0));return JSON.parse(await new Response(new Blob([l]).stream().pipeThrough(new DecompressionStream(\"gzip\"))).text())}function tt(t,n){let e=Q.get(t);if(e)return n?e:e.then(c=>c??tt(t));let o=kt(t,n).catch(()=>null).then(c=>(c||Q.delete(t),c));return Q.set(t,o),o}var zt=(...t)=>new Promise((n,e)=>{let o=t.length,c=l=>{(l||!--o)&&n(l??null)};for(let l of t)l.then(c,h=>--o?0:e(h))}),Ct=({box:t,view:n,trace:e})=>t?{box:t,view:n,...e&&{trace:e}}:null,vt={async prepare({round:t}){let n=Y(await H(t),t.shape);return n?.picture.lined&&await ft(t,n.picture),!0},async spots({round:t,pack:n}){let e=async()=>{let c=t.pano&&await tt(n),l=c?.[(await pt(t.pano)).slice(10,26)];return l?{...l,ready:!0}:null},o=async()=>{let c=await H(t);return c&&{spots:c.lesson.clues.map(Ct),picture:c.picture}};return await(n?zt(e(),o()):o())??{none:!0}},async outlines({name:t,had:n}){return await tt(t,n),!0},async round({round:t}){return Y(await H(t),t.shape)??{none:!0}},async photo({round:t}){let n=Y(await H(t),t.shape);return n&&{...n.picture,data:await ft(t,n.picture)}},maps:()=>et(\"maps.json\")};typeof postMessage==\"function\"&&addEventListener(\"message\",async({data:t})=>{if(t.t===\"answer\"){let n=W.get(t.id);return W.delete(t.id),t.error?n?.no(new Error(t.error)):n?.ok(t.value)}try{postMessage({t:\"reply\",id:t.id,value:await vt[t.m.type](t.m)})}catch(n){postMessage({t:\"reply\",id:t.id,value:{error:String(n?.message??n)}})}});})();\n";
const CIRCLED_META_PAGE = "// Runs in the page. Passes on copies of the game data GeoGuessr itself loads.\n// For solo games it never makes requests of its own: loading a game again on the\n// results screen could start the next round. A Live Challenge moves on by itself,\n// so there it also looks for itself, in case a message was missed.\n(() => {\n  if (window.__circledMetaWatching) return;\n  window.__circledMetaWatching = true;\n  const GAME = /\\/api\\/v3\\/games(?:\\/[0-9a-zA-Z]+)?(?:\\?|$)/;\n  // A challenge link's game, when it is joined or loaded again.\n  const LINK = /\\/api\\/v3\\/challenges\\/([0-9a-zA-Z]+)(?:\\/game)?(?:\\?|$)/;\n  const LINK_PAGE = /^\\/(?:[a-z]{2}(?:-[a-z]{2})?\\/)?challenge\\/([0-9a-zA-Z]+)\\/?$/;\n  const CHALLENGE = /^https:\\/\\/game-server\\.geoguessr\\.com\\/api\\/live-challenge\\/([0-9a-zA-Z-]+)(\\/[^?]*)?(\\?.*)?$/;\n  const PARTY = /^\\/(?:[a-z]{2}(?:-[a-z]{2})?\\/)?(?:party(?:\\/|$)|live-challenge\\/([0-9a-zA-Z-]+))/;\n  const original = window.fetch;\n  const tell = (message) => window.postMessage({ source: \"circled-meta-challenge\", ...message }, location.origin);\n  let id = \"\", over = false, heard = 0, me = \"\", asking = false;\n\n  // GeoGuessr's own requests say which challenge this page is in. Other scripts\n  // that check on a challenge add a query, and may still be on an older one.\n  function noticed(url) {\n    const m = CHALLENGE.exec(url);\n    if (m && !m[3]) follow(m[1]);\n    return m;\n  }\n  function follow(next) {\n    if (!next || next === id) return;\n    id = next; over = false; heard = 0;\n    if (!me) original.call(window, \"/api/v3/profiles\", { credentials: \"include\" }).then((r) => (r.ok ? r.json() : null)).then((p) => {\n      me = p?.user?.id ?? p?.id ?? \"\"; if (me) tell({ me });\n    }).catch(() => {});\n  }\n  // The party itself: whether it is in a game, and the map picked for the next one.\n  // GeoGuessr announces every change to it, and the page's own changes are noticed.\n  const CHANGES = /\\/api\\/v4\\/parties\\/v2\\/(?:game-settings|game-type|settings|start)/;\n  let lobby = \"\", asked = 0;\n  function heardParty(p) {\n    if (!p || typeof p !== \"object\" || !(\"gameState\" in p)) return;\n    const next = { waiting: p.gameState === \"NoGame\", game: p.lobbyId ?? null, type: p.gameType ?? \"\", map: p.gameSettings?.mapSlug ?? null };\n    if (JSON.stringify(next) === lobby) return;\n    lobby = JSON.stringify(next);\n    window.postMessage({ source: \"circled-meta-lobby\", party: next }, location.origin);\n  }\n  const active = () => original.call(window, \"/api/v4/parties/v2/active\", { credentials: \"include\", cache: \"no-store\" }).then((r) => (r.status === 200 ? r.json() : null)).catch(() => null);\n  function askParty(after) { const n = ++asked; setTimeout(async () => { const p = await active(); if (n === asked) heardParty(p); }, after); }\n  // After a game's results, in case the party's return to its lobby went by unheard.\n  window.addEventListener(\"message\", (e) => { if (e.source === window && e.origin === location.origin && e.data?.source === \"circled-meta-ask-party\" && PARTY.test(location.pathname)) askParty(300); });\n  let onParty = false;\n  function arrive() {\n    const here = PARTY.test(location.pathname);\n    if (here && !onParty) { lobby = \"\"; askParty(0); }\n    onParty = here;\n  }\n\n  // Whether the party is open to anyone is only known to the party itself. Asked\n  // again each round, as the host can open it up in between.\n  let known = \"\";\n  function ask(from, round) {\n    if (from !== id || known === `${from}/${round}`) return;\n    known = `${from}/${round}`;\n    active().then((p) => {\n      heardParty(p);\n      if (known !== `${from}/${round}`) return;\n      tell({ id: from, party: p && { round, community: p.isCommunity, hostless: p.isHostLess, game: p.lobbyId ?? null, host: p.owner?.userId ?? null } });\n    });\n  }\n  function state(from, data, how) {\n    if (!data || !Array.isArray(data.rounds)) return;\n    if (PARTY.test(location.pathname) && Number.isInteger(data.currentRoundNumber) && data.status !== \"Finished\") ask(from, data.currentRoundNumber);\n    if (from === id) { heard = Date.now(); over = data.status === \"Finished\"; }\n    tell({ id: from, state: data, how, ...(me && { me }) });\n  }\n  // Where the player guessed, from the guess as it is sent.\n  function sent(from, body) {\n    try {\n      const b = JSON.parse(body), at = [b, b?.guess, b?.coordinate, b?.answer, b?.answer?.coordinate, b?.coordinateAnswerPayload?.coordinate, b?.answer?.coordinateAnswerPayload?.coordinate]\n        .find((x) => Number.isFinite(x?.lat) && Number.isFinite(x?.lng));\n      if (at) tell({ id: from, sent: { lat: at.lat, lng: at.lng, roundNumber: Number(b.roundNumber) || null } });\n    } catch {}\n  }\n\n  window.fetch = async function (...args) {\n    let m = null;\n    const page = LINK_PAGE.exec(location.pathname)?.[1]; // Where the request was made from.\n    try {\n      const url = typeof args[0] === \"string\" ? args[0] : args[0]?.url ?? String(args[0]), body = args[1]?.body;\n      m = noticed(url);\n      if (m && typeof body === \"string\") sent(m[1], body);\n      else if (m && args[0] instanceof Request && args[0].method !== \"GET\") args[0].clone().text().then((text) => sent(m[1], text), () => {});\n    } catch {}\n    const response = await original.apply(this, args);\n    try {\n      const url = typeof args[0] === \"string\" ? args[0] : args[0]?.url ?? String(args[0]);\n      if (response.ok && CHANGES.test(url)) askParty(300);\n      const link = LINK.exec(url)?.[1];\n      if (response.ok && (link || GAME.test(url))) {\n        response.clone().json().then(\n          (game) => {\n            if (link && !(Array.isArray(game?.rounds) && game.player)) return; // About the challenge, not a game.\n            const challenge = game?.type === \"challenge\" && (link ?? page);\n            window.postMessage({ source: \"circled-meta\", game: challenge ? { ...game, challenge } : game }, location.origin);\n          },\n          () => {},\n        );\n      }\n      if (response.ok && m && !m[2]) response.clone().json().then((data) => state(m[1], data, \"page\"), () => {});\n    } catch {}\n    return response;\n  };\n\n  const { open, send } = XMLHttpRequest.prototype;\n  XMLHttpRequest.prototype.open = function (method, url, ...rest) {\n    try { const m = noticed(String(url)); if (m) this.__circledMeta = m; } catch {}\n    return open.call(this, method, url, ...rest);\n  };\n  XMLHttpRequest.prototype.send = function (body) {\n    if (this.__circledMeta && typeof body === \"string\") sent(this.__circledMeta[1], body);\n    return send.call(this, body);\n  };\n\n  // GeoGuessr announces each step of a challenge over a socket. Only listened to.\n  window.WebSocket = new Proxy(window.WebSocket, { construct(Socket, args, as) {\n    const socket = Reflect.construct(Socket, args, as);\n    socket.addEventListener(\"message\", (e) => {\n      if (typeof e.data !== \"string\") return;\n      if (e.data.includes('\"PartyUpdated\"')) { try { const { code, payload } = JSON.parse(e.data); if (code === \"PartyUpdated\") { asked++; heardParty(typeof payload === \"string\" ? JSON.parse(payload) : payload); } } catch {} return; }\n      if (!e.data.includes(\"liveChallenge\")) return;\n      try {\n        const { gameId, code, liveChallenge } = JSON.parse(e.data);\n        if (typeof gameId !== \"string\" || !liveChallenge) return;\n        follow(gameId);\n        if (liveChallenge.state) state(gameId, liveChallenge.state, code);\n        if (liveChallenge.leaderboards) tell({ id: gameId, state: { leaderboards: liveChallenge.leaderboards }, how: code });\n      } catch {}\n    });\n    return socket;\n  } });\n\n  setInterval(async () => {\n    arrive();\n    const here = PARTY.exec(location.pathname);\n    if (here?.[1]) follow(here[1]);\n    if (!here || !id || over || asking || Date.now() - heard < 1800) return;\n    asking = true;\n    const from = id;\n    try {\n      const r = await original.call(window, `https://game-server.geoguessr.com/api/live-challenge/${from}?circledMeta=1`, { credentials: \"include\", cache: \"no-store\" });\n      if (r.ok) state(from, await r.json(), \"check\");\n      else heard = Date.now() + 8000; // Not every few seconds if it isn't allowed.\n    } catch { heard = Date.now() + 8000; }\n    asking = false;\n  }, 1000);\n})();\n\n// Runs in the page. Draws Claude's guess on GeoGuessr's own results map.\n// The ways of finding that map (watching Google Maps objects and looking\n// through React's data) come from GeoGuessr Meta Trainer (MIT, (c) 2026\n// ObsidianArmor1), whose capture is adapted from GeoGuessr Path Logger Plus\n// (MIT, (c) 2026 Odinman9847). Full notices: THIRD_PARTY_NOTICES.md\n(() => {\n  if (window.__circledMetaPin) return;\n  window.__circledMetaPin = true;\n  const maps = new Set();\n  const drawn = new Map(); // map -> { shapes, all }\n  const shaded = new Map(); // map -> the clue areas drawn on it\n  let wanted = null, timer = 0, reported = \"\";\n  let areas = null, unsure = 0;\n  const PARTY = /^\\/(?:[a-z]{2}(?:-[a-z]{2})?\\/)?(?:party|live-challenge)(?:\\/|$)/;\n  const views = new Map(); // map -> { on, center, zoom }: what it is zoomed to, and its view before that\n\n  const isMap = (m) => { try { return Boolean(m) && [\"setZoom\", \"getBounds\", \"getDiv\", \"fitBounds\"].every((f) => typeof m[f] === \"function\"); } catch { return false; } };\n  const track = (m) => { if (isMap(m)) maps.add(m); };\n\n  const hook = setInterval(() => {\n    const MVC = window.google?.maps?.MVCObject;\n    if (!MVC) return;\n    clearInterval(hook);\n    const original = MVC.prototype.set;\n    MVC.prototype.set = function (...args) {\n      const result = original.apply(this, args);\n      if (typeof this.setZoom === \"function\") track(this);\n      return result;\n    };\n  }, 50);\n\n  function fromReact(element) {\n    const name = Object.keys(element).find((k) => k.startsWith(\"__reactFiber\"));\n    for (let f = name && element[name], depth = 0; f && depth < 12; f = f.return, depth++) {\n      const s = f.memoizedState, e = f.updateQueue?.lastEffect;\n      const found = [f.stateNode, f.memoizedProps?.map, s?.current?.instance, s?.memoizedState?.current?.instance, e?.deps?.[0], e?.next?.deps?.[0]].find(isMap);\n      if (found) return found;\n    }\n    return null;\n  }\n\n  // Every map big enough to be a results map. The final summary can use a\n  // different map from the round before it, so none is singled out.\n  function resultsMaps() {\n    for (const el of document.querySelectorAll('[data-qa=\"result-map\"], [data-qa=\"results-map\"], [class*=\"result-map\"], [class*=\"results-map\"], .gm-style')) {\n      for (let e = el, up = 0; e && up < 4; e = e.parentElement, up++) { const m = fromReact(e); if (m) { track(m); break; } }\n    }\n    return [...maps].filter((m) => {\n      const div = m.getDiv?.();\n      if (!div?.isConnected) { maps.delete(m); remove(m); unshade(m); views.delete(m); loose.delete(m); lying.delete(m); return false; }\n      const r = div.getBoundingClientRect();\n      return r.width > 250 && r.height > 180;\n    });\n  }\n\n  // Claude's logo on a pin, with its rays evened out most of the way: as Anthropic\n  // draws it, it looks lopsided in a pin. The panel has the same one.\n  const ICON = \"data:image/svg+xml,\" + encodeURIComponent(`<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"40\" height=\"52\" viewBox=\"0 0 40 52\"><path d=\"M20 2C10.3 2 3 9.4 3 18.7 3 30 13.5 37.5 20 50 26.5 37.5 37 30 37 18.7 37 9.4 29.7 2 20 2Z\" fill=\"#D97757\" stroke=\"#fff\" stroke-width=\"2.5\"/><path fill=\"#fff\" d=\"M11.97 21.62L16.82 19.44L16.91 19.22L17.05 19.45L16.84 19.44L16.12 19.37L13.65 19.23L11.51 19.07L9.44 18.87L8.92 18.71L8.49 17.79L8.56 17.34L9.03 16.93L9.66 17.02L11.04 17.18L13.12 17.42L14.63 17.57L16.86 17.94L17.21 17.95L17.30 18.10L17.19 18.02L17.10 17.93L15.01 16.47L12.75 14.93L11.56 14.04L10.93 13.59L10.61 13.18L10.47 12.30L11.04 11.69L11.82 11.76L12.01 11.82L12.80 12.44L14.49 13.79L16.70 15.45L17.02 15.72L17.55 15.64L17.57 15.58L17.44 15.34L16.40 13.21L15.30 11.03L14.81 10.12L14.68 9.60L14.64 9.45L14.62 9.30L14.60 9.15L14.59 8.99L15.15 8.21L15.46 8.14L16.22 8.33L16.53 8.66L17.01 9.89L17.78 11.81L18.97 14.44L19.32 15.22L19.51 15.93L19.58 16.15L19.60 15.82L19.60 15.68L19.71 14.08L19.91 12.12L20.10 9.59L20.17 8.88L20.51 8.02L21.22 7.55L21.78 7.81L22.24 8.45L22.19 8.86L21.94 10.60L21.44 13.32L21.11 15.15L21.44 15.32L21.66 15.07L22.55 13.84L24.02 11.87L24.67 11.08L25.42 10.20L25.89 9.77L26.73 9.64L27.26 10.52L26.91 11.56L25.95 12.84L25.16 13.93L24.02 15.53L23.45 16.38L23.54 16.49L23.72 16.44L26.41 15.42L27.87 14.92L29.62 14.34L30.49 14.63L30.65 15.02L30.47 15.89L28.63 16.66L26.45 17.46L23.23 18.77L23.20 18.80L23.23 19.14L24.76 19.20L25.41 19.21L27.00 19.14L29.98 19.22L30.79 19.66L31.29 20.22L31.25 20.67L30.09 21.29L28.46 21.01L24.65 20.33L23.34 20.09L23.35 19.92L23.34 20.05L24.45 21.08L26.51 22.77L29.07 24.99L29.16 25.64L28.76 26.25L28.39 26.26L26.10 24.78L25.22 24.08L23.24 22.58L23.10 22.61L22.71 23.18L23.09 23.88L25.12 27.69L25.18 28.78L25.01 29.11L24.44 29.24L23.83 29.03L22.63 26.92L21.41 24.59L20.59 22.41L20.45 22.50L19.72 29.66L19.41 30.03L18.69 30.29L18.09 29.84L17.77 29.10L18.11 27.64L18.51 25.74L18.83 24.23L19.12 22.35L19.30 21.73L19.29 21.68L19.28 21.73L17.87 23.61L15.73 26.44L14.01 28.17L13.57 28.31L12.79 27.87L12.82 27.20L13.21 26.64L15.57 23.74L16.98 21.93L17.91 20.91L17.80 20.67L17.75 20.66L11.20 24.17L10.08 24.21L9.63 23.70L9.75 22.96L10.00 22.75Z\"/></svg>`);\n\n  function remove(map) {\n    for (const shape of drawn.get(map)?.shapes ?? []) try { shape.setMap(null); } catch {}\n    drawn.delete(map);\n  }\n  const clear = () => { for (const m of [...drawn.keys()]) remove(m); };\n\n  // The map after a party's round is a fraction of the size of the one after a solo round.\n  const small = (map) => { const { clientWidth: w, clientHeight: h } = map.getDiv(); return w < 1000 || h < 500; };\n\n  function pin(G, map, position) {\n    class Pin extends G.OverlayView {\n      onAdd() {\n        this.img = document.createElement(\"img\");\n        this.img.src = ICON; this.img.alt = \"Claude's guess\"; this.img.dataset.circledMetaPin = \"\";\n        // Lets clicks through to whatever is under the pin.\n        const k = this.k = small(map) ? 0.7 : 1;\n        this.img.style.cssText = `position:absolute;width:${34 * k}px;height:${44 * k}px;max-width:none;pointer-events:none;user-select:none;z-index:900`;\n        (this.getPanes().floatPane ?? this.getPanes().overlayLayer).appendChild(this.img);\n      }\n      draw() {\n        const p = this.getProjection()?.fromLatLngToDivPixel(position);\n        if (p && this.img) { this.img.style.left = `${p.x - 17 * this.k}px`; this.img.style.top = `${p.y - 42 * this.k}px`; }\n      }\n      onRemove() { this.img?.remove(); this.img = null; }\n    }\n    const overlay = new Pin(); overlay.setMap(map);\n    return overlay;\n  }\n\n  function place(map, pins, all) {\n    const G = window.google.maps, shapes = [], view = map.getBounds?.();\n    drawn.set(map, { shapes, all });\n    let bounds = null;\n    for (const { lat, lng, answer } of pins) {\n      const position = new G.LatLng(lat, lng);\n      shapes.push(pin(G, map, position));\n      if (answer && G.Polyline) shapes.push(new G.Polyline({\n        map, clickable: false, zIndex: 1, strokeOpacity: 0,\n        path: [position, new G.LatLng(answer.lat, answer.lng)],\n        icons: [{ icon: { path: \"M 0,-1 0,1\", strokeColor: \"#D97757\", strokeOpacity: 1, strokeWeight: 3, scale: 4.5 }, offset: small(map) ? \"8px\" : \"10px\", repeat: \"24px\" }], // Dashes as long and as far apart as the player's. It starts a little away from the tip of the pin, as the player's does. An offset over `repeat` would wrap around.\n      }));\n      if (view && !view.contains(position)) bounds = (bounds ?? new G.LatLngBounds(view.getSouthWest(), view.getNorthEast())).extend(position);\n    }\n    if (bounds && !areas?.spot && !flights.has(map)) map.fitBounds(bounds); // A round being looked back at is about to be flown to.\n    Object.assign(drawn.get(map), { pins, until: Date.now() + 4000 });\n  }\n\n  // GeoGuessr moves the map itself when a result appears, and that can leave a pin\n  // out of view again. Once the map has come to rest, it is fitted once more. After\n  // the player has touched it, or a few seconds, it is left alone.\n  function settle(map) {\n    const had = drawn.get(map), view = map.getBounds?.(), c = map.getCenter?.();\n    if (!had?.until || !view || !c || flights.has(map) || (views.get(map)?.on ?? \"full\") !== \"full\") return;\n    if (Date.now() > had.until) { had.until = 0; return; }\n    const at = `${c.lat()},${c.lng()},${map.getZoom()}`, still = at === had.at;\n    had.at = at;\n    const G = window.google.maps, out = still ? had.pins.map((p) => new G.LatLng(p.lat, p.lng)).filter((p) => !view.contains(p)) : [];\n    if (out.length) map.fitBounds(out.reduce((b, p) => b.extend(p), new G.LatLngBounds(view.getSouthWest(), view.getNorthEast())));\n  }\n  for (const kind of [\"pointerdown\", \"wheel\"]) addEventListener(kind, (e) => {\n    for (const [map, had] of drawn) if (map.getDiv?.()?.contains(e.target)) {\n      had.until = 0; flights.get(map)?.stop();\n      if (kind === \"wheel\") steps(map);\n    }\n  }, { capture: true, passive: true });\n  // GeoGuessr goes back to whole zoom steps at a touch, which would make the map jump after a drag. This comes right after that.\n  addEventListener(\"pointerdown\", (e) => { for (const map of loose.keys()) if (map.getDiv?.()?.contains(e.target)) smooth(map); }, { passive: true });\n\n  function unshade(map, softly) {\n    for (const layer of shaded.get(map) ?? []) try { if (softly) layer.leave(); else layer.setMap(null); } catch {}\n    shaded.delete(map);\n  }\n  // Areas and names come up and go softly, so that one clue's give way to the next one's.\n  const SOFT = 220;\n  const arrive = (el, gone) => { if (gone) el.style.opacity = 0; else el.animate?.([{ opacity: 0 }, { opacity: 1 }], { duration: SOFT, easing: \"ease-in-out\" }); };\n  function depart(overlay, els) {\n    for (const el of els) { const now = Number(getComputedStyle(el).opacity); el.animate?.([{ opacity: now }, { opacity: 0 }], { duration: SOFT * now, easing: \"ease-in-out\", fill: \"forwards\" }); }\n    setTimeout(() => { try { overlay.setMap(null); } catch {} }, SOFT);\n  }\n\n  // Rounds off the corners, so the shapes look as rough as they are.\n  function soften(points) {\n    for (let n = 0; n < 4; n++) points = points.flatMap(([a, b], i) => {\n      const [c, d] = points[(i + 1) % points.length], mix = (x, y, t) => x + (y - x) * t;\n      return [[mix(a, c, 0.2), mix(b, d, 0.2)], [mix(a, c, 0.8), mix(b, d, 0.8)]];\n    });\n    return points;\n  }\n  // A shape's line on the flat map of the world, which is 256 wide. One that crosses the line\n  // where the map wraps around goes on past its edge.\n  function lineOf(G, flat, shape) {\n    const span = (l) => Math.max(...l) - Math.min(...l), lngs = shape.map((p) => p[1]), over = lngs.map((o) => (o < 0 ? o + 360 : o)), wraps = span(lngs) > 180 && span(over) < 180;\n    return soften(shape.map(([a, o], i) => [a, wraps ? over[i] : o])).map(([a, o]) => ({ x: 128 + o * 256 / 360, y: flat.fromLatLngToPoint(new G.LatLng(a, 0)).y }));\n  }\n\n  // Areas often share a border or a whole outline, and one line would hide the other there. So where a line\n  // runs along one before it, it moves inward just enough to lie beside it. `gap` is how far that is on the flat map.\n  function sideBySide(parts, gap) {\n    const done = [];\n    for (const { i, points, left, right, top, bottom } of parts) {\n      const close = done.filter((o) => o.i !== i && o.left < right + gap && o.right > left - gap && o.top < bottom + gap && o.bottom > top - gap);\n      let line = points;\n      if (close.length) {\n        const long = points.reduce((sum, p, n) => { const q = points[(n + 1) % points.length]; return sum + Math.hypot(q.x - p.x, q.y - p.y); }, 0), step = long / 160;\n        const fine = points.flatMap((p, n) => { const q = points[(n + 1) % points.length], k = Math.max(1, Math.ceil(Math.hypot(q.x - p.x, q.y - p.y) / step)); return Array.from({ length: k }, (_, m) => ({ x: p.x + (q.x - p.x) * m / k, y: p.y + (q.y - p.y) * m / k })); });\n        const n = fine.length, way = Math.sign(fine.reduce((sum, p, k) => { const q = fine[(k + 1) % n]; return sum + p.x * q.y - q.x * p.y; }, 0)) || 1;\n        const along = fine.map((_, k) => { const a = fine[(k + n - 1) % n], b = fine[(k + 1) % n], l = Math.hypot(b.x - a.x, b.y - a.y) || 1; return [(b.x - a.x) / l, (b.y - a.y) / l]; });\n        const move = fine.map((p, k) => {\n          const [tx, ty] = along[k], nx = -ty * way, ny = tx * way; let far = 0;\n          for (const { line: other } of close) {\n            let least = gap * gap, beside = null;\n            for (let m = 0; m < other.length; m++) {\n              const a = other[m], b = other[(m + 1) % other.length], dx = b.x - a.x, dy = b.y - a.y, size = dx * dx + dy * dy; if (!size) continue;\n              const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / size)), x = a.x + t * dx - p.x, y = a.y + t * dy - p.y, d = x * x + y * y;\n              if (d < least && Math.abs(dx * tx + dy * ty) > 0.85 * Math.sqrt(size)) { least = d; beside = x * nx + y * ny; }\n            }\n            if (beside !== null) far = Math.max(far, beside + gap);\n          }\n          return far;\n        });\n        // It leaves the other line gradually, not with a step.\n        if (move.some(Boolean)) line = fine.map((p, k) => { let sum = 0; for (let m = -4; m <= 4; m++) sum += move[(k + m + n) % n]; const [tx, ty] = along[k], by = sum / 9; return { x: p.x - ty * way * by, y: p.y + tx * way * by }; });\n      }\n      done.push({ i, line, left, right, top, bottom });\n    }\n    return done.map((o) => o.line);\n  }\n\n  // Where the names go, as on the clue page: each beside its area and joined to it by a short line, clear\n  // of each other, the pins, and what lies over the map. All of them are placed together. Everything is in\n  // pixels of the map. An area is { rim, holds }: the parts of its outline in sight, and whether it is around\n  // the whole view. A name is { w, h, was }, with where it is now. One without an edge to point at stands\n  // in a column at the top right, and one whose area is out of sight is left out.\n  const RIM = 9;\n  function arranged({ w, h, areas, sizes, solid, spikes, path }) {\n    const k = (sizes[0]?.h ?? 28) / 28;\n    const inside = (x, y, r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h, wide = (r) => ({ x: r.x - 7, y: r.y - 7, w: r.w + 14, h: r.h + 14 });\n    const share = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));\n    const over = (a, b) => 14 * share(a, b) / Math.min(a.w * a.h, b.w * b.h);\n    const cuts = ([a, b, c, d], r) => {\n      let from = 0, till = 1;\n      for (const [p, q, least, most] of [[a, c - a, r.x, r.x + r.w], [b, d - b, r.y, r.y + r.h]]) {\n        if (Math.abs(q) < 1e-6) { if (p <= least || p >= most) return false; continue; }\n        const u = (least - p) / q, v = (most - p) / q; from = Math.max(from, Math.min(u, v)); till = Math.min(till, Math.max(u, v));\n      }\n      return till - from > 1e-3;\n    };\n    const side = (a, b, c, d, e, f) => Math.sign((c - a) * (f - b) - (d - b) * (e - a));\n    const cross = (p, q) => side(...p, q[0], q[1]) !== side(...p, q[2], q[3]) && side(...q, p[0], p[1]) !== side(...q, p[2], p[3]);\n    const blocked = [...solid, ...spikes.map(([x, y]) => ({ x: x - 20 * k, y: y - 52 * k, w: 40 * k, h: 68 * k }))];\n    const boxes = areas.map(({ rim }) => { if (!rim.length) return null; const xs = rim.map((p) => p[0]), ys = rim.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(12, Math.max(...xs) - x), h: Math.max(12, Math.max(...ys) - y) }; });\n    const little = boxes.filter((b) => b && b.w * b.h < 90000 * k * k);\n    const cells = new Map(); // The outlines, by the part of the map they are in.\n    for (const { rim } of areas) for (const p of rim) { const at = (p[0] >> 5) * 1000 + (p[1] >> 5); if (cells.has(at)) cells.get(at).push(p); else cells.set(at, [p]); }\n    const under = (r) => { let n = 0; for (let x = r.x >> 5; x <= (r.x + r.w) >> 5; x++) for (let y = r.y >> 5; y <= (r.y + r.h) >> 5; y++) for (const p of cells.get(x * 1000 + y) ?? []) if (inside(p[0], p[1], r)) n++; return n; };\n    const line = (r, [x, y]) => [Math.min(r.x + r.w - 10 * k, Math.max(r.x + 10 * k, x)), Math.min(r.y + r.h / 2 + 6 * k, Math.max(r.y + r.h / 2 - 6 * k, y)), x, y];\n    const away = (r, [x, y]) => Math.hypot(Math.max(0, x - r.x - r.w, r.x - x), Math.max(0, y - r.y - r.h, r.y - y));\n    const options = areas.map(({ rim }, i) => {\n      if (!rim.length) return null;\n      const { w: W, h: H, was } = sizes[i], box = boxes[i], step = Math.max(1, Math.floor(rim.length / 48)), few = rim.filter((_, n) => n % step === 0), spots = [];\n      for (const [x, y] of few) for (const g of [16 * k, 34 * k]) spots.push([x - W / 2, y - H - g], [x - W / 2, y + g], [x + g, y - H / 2], [x - W - g, y - H / 2], [x + g, y - H - g / 2], [x + g, y + g / 2], [x - W - g, y - H - g / 2], [x - W - g, y + g / 2]);\n      const near = 220 * k; for (let x = box.x - near - W; x <= box.x + box.w + near; x += 36 * k) for (let y = box.y - near; y <= box.y + box.h + near; y += 26 * k) if (x > 8 && y > 8 && x < w - W - 8 && y < h - H - 8) spots.push([x, y]);\n      const rate = (r) => {\n        r.far = away(r, r.on); r.line = line(r, r.on);\n        r.cost += r.far / (130 * k) + (r.far < 14 * k ? 0.6 * (1 - r.far / (14 * k)) : 0) + 0.035 * under(r) + 0.2 * Math.max(0, r.y - box.y) / h; // Rather near the top.\n        for (const b of blocked) { r.cost += over(r, b); if (cuts(r.line, b)) r.cost += 0.25; }\n        for (const b of little) r.cost += 2.5 * share(r, b) / (b.w * b.h);\n        if (path && cuts(path, r)) r.cost += 0.15;\n        return r;\n      };\n      const places = spots.map(([x, y]) => {\n        const r = { x: Math.min(w - W - 8, Math.max(8, x)), y: Math.min(h - H - 8, Math.max(8, y)), w: W, h: H }, cx = r.x + W / 2, cy = r.y + H / 2; let least = Infinity;\n        for (const q of few) { const c = away(r, q) + 0.12 * Math.hypot(q[0] - cx, q[1] - cy); if (c < least) { least = c; r.on = q; } }\n        // It stays where it is unless somewhere else is clearly better, or every small move of the map would shuffle the names.\n        r.cost = was ? 0.7 + Math.min(0.6, Math.hypot(r.x - was.x, r.y - was.y) / 600) : 0;\n        return rate(r);\n      });\n      if (was?.on && was.x > 4 && was.y > 4 && was.x < w - W - 4 && was.y < h - H - 4 && was.on[0] > 0 && was.on[0] < w && was.on[1] > 0 && was.on[1] < h) places.push(rate({ x: was.x, y: was.y, w: W, h: H, on: was.on, cost: 0 }));\n      return places.sort((a, b) => a.cost - b.cost).slice(0, 400);\n    });\n    const between = (a, b) => over(a, b) + (share(wide(a), b) ? 0.3 : 0) + (cuts(a.line, wide(b)) ? 0.8 : 0) + (cuts(b.line, wide(a)) ? 0.8 : 0) + (cross(a.line, b.line) ? 0.8 : 0);\n    let down = 14; const column = areas.map(({ rim, holds }, i) => {\n      if (rim.length || !holds) return null;\n      const { w: W, h: H } = sizes[i], r = { x: w - W - 14, y: down, w: W, h: H, line: [0, 0, 0, 0], loose: true };\n      for (let b; (b = solid.find((s) => share(wide(r), s)));) r.y = b.y + b.h + 8;\n      down = r.y + H + 6; return r;\n    });\n    const ids = areas.flatMap((a, i) => (a.rim.length ? [i] : [])), n = ids.length; let best = column, least = Infinity;\n    // Where each one goes depends on the ones before it, so every one gets to be first, both ways around.\n    for (let first = 0; first < n; first++) for (const way of n > 2 ? [1, -1] : [1]) {\n      const at = [...column];\n      for (let round = 0, moved = true; moved && round < 6; round++) {\n        moved = false;\n        for (let m = 0; m < n; m++) {\n          const i = ids[((first + way * m) % n + n) % n]; let pick = null, low = Infinity;\n          for (const r of options[i]) {\n            if (r.cost >= low) break;\n            let c = r.cost; for (let j = 0; j < at.length && c < low; j++) if (at[j] && j !== i) c += between(r, at[j]);\n            if (c < low - 1e-9) { low = c; pick = r; }\n          }\n          if (pick !== at[i]) { at[i] = pick; moved = true; }\n        }\n      }\n      const cost = ids.reduce((sum, i, m) => sum + at[i].cost + ids.slice(m + 1).reduce((s, j) => s + between(at[i], at[j]), 0), 0);\n      if (cost < least) { least = cost; best = at; }\n    }\n    return best;\n  }\n\n  // What lies over the map, in its own pixels: our panel, GeoGuessr's bar, and its and Google's buttons.\n  function solids(map) {\n    const div = map.getDiv(), m = div.getBoundingClientRect(), rects = [];\n    if (areas?.box) { const [left, top, right, bottom] = areas.box; rects.push({ left, top, right, bottom }); }\n    for (const e of document.querySelectorAll('button, a[href], .gmnoprint, [class*=\"_listItemWrapper_\"]')) {\n      let r = e.getBoundingClientRect(); if (!r.width || !r.height || r.width > m.width * 0.6 || r.height > m.height * 0.6) continue;\n      // The bar is what the buttons at the bottom stand in. Nothing can go below it either.\n      if (r.top > m.top + m.height * 0.6 && !div.contains(e)) { for (let up = e.parentElement; up && up !== document.body && !up.contains(div); up = up.parentElement) { const b = up.getBoundingClientRect(); if (b.width > m.width * 0.8 || b.height > m.height * 0.4) break; if (b.width >= r.width) r = b; } r = { left: r.left, top: r.top, right: r.right, bottom: m.bottom }; }\n      rects.push(r);\n    }\n    return rects.map((r) => ({ x: Math.round(r.left - m.left) - 8, y: Math.round(r.top - m.top) - 8, w: Math.round(r.right - r.left) + 16, h: Math.round(r.bottom - r.top) + 16 })).filter((r) => r.x < m.width && r.y < m.height && r.x + r.w > 0 && r.y + r.h > 0);\n  }\n\n  // Each clue's title beside its area. It looks the same as on the clue page, to be recognized. A small map\n  // has only the numbers. They move with the map, and once it has been still for a moment, those that are\n  // in the way or whose spot is out of sight get a better place.\n  const DARK = \"#0c0a14\";\n  function names(G, map, list) {\n    const flat = map.getProjection(), lines = list.map(({ shapes }) => shapes.map((s) => lineOf(G, flat, s))), now = current();\n    const dots = [now, now?.answer, now?.me].map((p) => p && flat.fromLatLngToPoint(new G.LatLng(p.lat, p.lng)));\n    const svg = (name) => document.createElementNS(\"http://www.w3.org/2000/svg\", name), turned = (v) => ((v % 256) + 256) % 256;\n    class Names extends G.OverlayView {\n      onAdd() {\n        const pane = this.getPanes().floatPane ?? this.getPanes().overlayLayer;\n        this.ties = svg(\"svg\"); this.ties.style.cssText = \"position:absolute;left:0;top:0;width:1px;height:1px;overflow:visible;pointer-events:none;z-index:799\";\n        this.joins = list.map(({ color }) => { const g = svg(\"g\"); for (const [c, wide, o] of [[DARK, 5, 0.38], [color, 2.5, 1]]) { const p = svg(\"path\"); p.style.cssText = `fill:none;stroke:${c};stroke-width:${wide};stroke-opacity:${o};stroke-linecap:round`; g.append(p); } this.ties.append(g); return g; });\n        this.els = list.map(() => {\n          const d = document.createElement(\"div\"); d.dataset.circledMetaArea = \"\";\n          d.style.cssText = `position:absolute;transform:translate(-50%,-50%);box-sizing:border-box;white-space:nowrap;text-align:center;pointer-events:none;z-index:800`;\n          return d;\n        });\n        pane.append(this.ties, ...this.els); for (const el of [this.ties, ...this.els]) arrive(el, this.gone);\n        // Dragging the map doesn't redraw it, so a name can be left out of sight.\n        const made = Date.now(); let first = !flights.has(map);\n        this.idle = map.addListener?.(\"idle\", () => {\n          // GeoGuessr may still be moving the map when the areas are drawn.\n          if (first && Date.now() - made < 1500) this.arrange(true);\n          first = false; this.soon();\n        });\n        this.moves = map.addListener?.(\"bounds_changed\", () => { this.show(); this.soon(700); }); // The idle one can take seconds to come.\n      }\n      soon(ms = 350) { clearTimeout(this.rest); this.rest = setTimeout(() => this.arrange(), ms); }\n      dress() {\n        const bare = list.length > 1 && small(map); if (this.bare === bare) return false;\n        this.bare = bare; const tall = this.tall = bare ? 20 : 28;\n        list.forEach(({ label, color, n }, i) => {\n          const d = this.els[i], number = n && document.createElement(\"i\");\n          if (number) { number.textContent = n; number.style.cssText = bare ? \"font-style:normal\" : `display:inline-block;min-width:17px;margin-right:6px;border-radius:4px;background:${color};color:#1e1a2c;font:700 12px/17px system-ui,sans-serif;text-align:center`; }\n          d.replaceChildren(...(number ? [number] : []), ...(bare ? [] : [label]));\n          Object.assign(d.style, { height: `${tall}px`, minWidth: `${tall}px`, padding: bare ? \"0 3px\" : \"0 9px 0 5px\", font: `700 ${bare ? 12 : 13}px/${tall - 4}px ${bare ? \"\" : \"GeoGuessr,\"}system-ui,sans-serif` },\n            bare ? { background: color, color: \"#1e1a2c\", border: \"2px solid #1e1a2c\", borderRadius: \"12px\" } : { background: \"rgba(30,26,44,.94)\", color: \"#fff\", border: `2px solid ${color}`, borderRadius: \"8px\" });\n        });\n        return true;\n      }\n      whoseAt(px, py) { return this.els?.findIndex((el, i) => { if (!this.spots?.[i]) return false; const b = el.getBoundingClientRect(); return px >= b.left && px <= b.right && py >= b.top && py <= b.bottom; }) ?? -1; }\n      light(i) { this.els?.forEach((el, n) => { el.style.zIndex = n === i ? 801 : 800; el.style.filter = n === i ? \"brightness(1.35)\" : \"\"; }); }\n      leave() { this.gone = true; depart(this, this.els ? [this.ties, ...this.els] : []); }\n      draw() { if (!this.getProjection() || !this.els) return; if (!this.spots) this.arrange(true); this.show(); }\n      show() {\n        const to = this.getProjection(), middle = map.getCenter?.(); if (!to || !middle || !this.spots || !this.els) return;\n        const c = flat.fromLatLngToPoint(middle), o = to.fromLatLngToDivPixel(middle), size = to.getWorldWidth() / 256, { clientWidth: w, clientHeight: h } = map.getDiv();\n        this.spots.forEach((s, i) => {\n          const el = this.els[i], ends = [...this.joins[i].children]; el.style.visibility = s ? \"\" : \"hidden\"; if (!s || s.loose) for (const p of ends) p.removeAttribute(\"d\");\n          if (!s) return;\n          const on = s.loose ? [o.x - w / 2, o.y - h / 2] : [o.x + (turned(s.on.x - c.x + 128) - 128) * size, o.y + (s.on.y - c.y) * size], x = on[0] + s.dx, y = on[1] + s.dy;\n          el.style.left = `${x}px`; el.style.top = `${y}px`; if (s.loose) return;\n          const d = `M${(on[0] + s.end[0]).toFixed(1)} ${(on[1] + s.end[1]).toFixed(1)}L${on[0].toFixed(1)} ${on[1].toFixed(1)}`; for (const p of ends) p.setAttribute(\"d\", d);\n        });\n      }\n      // In the view the map is flying to, or else has. A name placed for the view on the way would have to move again after landing.\n      arrange(anew) {\n        const { center, zoom } = flights.get(map)?.to ?? { center: map.getCenter?.(), zoom: map.getZoom?.() }; if (!center || !this.els) return;\n        if (this.dress()) anew = true;\n        const p = flat.fromLatLngToPoint(center), c = { x: turned(p.x), y: p.y }, size = 2 ** zoom, { clientWidth: w, clientHeight: h } = map.getDiv(), before = this.spots;\n        const solid = solids(map), at = (q) => [(turned(q.x - c.x + 128) - 128) * size + w / 2, (q.y - c.y) * size + h / 2], seen = (x, y) => x > 6 && x < w - 6 && y > 6 && y < h - 6;\n        const areas = lines.map((shapes) => {\n          const rims = shapes.map(() => []), spot = dots[1] ?? dots[0]; let holds = false;\n          shapes.forEach((line, part) => { for (const turn of [-256, 0, 256]) {\n            const on = line.map((q) => [(q.x + turn - c.x) * size + w / 2, (q.y - c.y) * size + h / 2]); holds ||= globalThis.CircledMetaShapes.inside(on, w / 2, h / 2);\n            on.forEach(([ax, ay], i) => {\n              const [bx, by] = on[(i + 1) % on.length]; if (Math.max(ax, bx) < 0 || Math.min(ax, bx) > w || Math.max(ay, by) < 0 || Math.min(ay, by) > h) return;\n              const n = Math.min(3000, Math.ceil(Math.hypot(bx - ax, by - ay) / RIM)) || 1;\n              for (let k = 0; k < n; k++) { const x = ax + (bx - ax) * k / n, y = ay + (by - ay) * k / n; if (seen(x, y) && Math.abs(x - w / 2) < 128 * size) { holds = true; if (!solid.some((r) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h)) rims[part].push([x, y]); } }\n            });\n          } });\n          // One in several places is named where the round was, if that is in sight.\n          const home = shapes.findIndex((line, part) => rims[part].length && [-256, 0, 256].some((turn) => globalThis.CircledMetaShapes.inside(line.map((q) => [q.x + turn, q.y]), spot.x, spot.y)));\n          return { rim: home >= 0 ? rims[home] : rims.flat(), holds };\n        });\n        const sizes = this.els.map((el, i) => {\n          const W = el.offsetWidth || 120, s = before?.[i]; let was = null;\n          if (s && !anew) { const on = s.loose ? [0, 0] : at(s.on); was = { x: on[0] + s.dx - W / 2, y: on[1] + s.dy - this.tall / 2, on: s.loose ? null : on }; }\n          return { w: W, h: this.tall, was };\n        });\n        const [guess, answer, me] = dots.map((q) => q && at(q)), spikes = [guess, answer, me].filter(Boolean);\n        const old = this.getProjection() && this.els.map((el) => [parseFloat(el.style.left), parseFloat(el.style.top)]);\n        this.spots = arranged({ w, h, areas, sizes, solid, spikes, path: me && answer && [...me, ...answer] }).map((r) => {\n          if (!r) return null;\n          const x = r.x + r.w / 2, y = r.y + r.h / 2; if (r.loose) return { loose: true, dx: x, dy: y };\n          const [u, v] = r.on; return { on: { x: c.x + (u - w / 2) / size, y: c.y + (v - h / 2) / size }, dx: x - u, dy: y - v, end: [r.line[0] - u, r.line[1] - v] };\n        });\n        this.show(); if (!before || flights.has(map)) return;\n        // It glides to its new place, or comes up there if it was out of sight.\n        this.spots.forEach((s, i) => {\n          if (!s) return; const el = this.els[i], dx = old[i][0] - parseFloat(el.style.left), dy = old[i][1] - parseFloat(el.style.top), far = Math.hypot(dx, dy); if (before[i] && far < 1) return;\n          const how = { duration: 350, easing: \"ease-in-out\" }, up = [{ opacity: 0 }, { opacity: 1 }];\n          el.animate?.(before[i] && far < 500 ? [{ transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))` }, { transform: \"translate(-50%,-50%)\" }] : up, how); this.joins[i].animate?.([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], how);\n        });\n      }\n      onRemove() { clearTimeout(this.rest); this.idle?.remove?.(); this.moves?.remove?.(); this.els?.forEach((el) => el.remove()); this.ties?.remove(); this.els = null; }\n    }\n    const overlay = new Names(); overlay.setMap(map);\n    return overlay;\n  }\n\n  // The areas themselves. Google Maps can draw them too, but it takes so long to change\n  // one that the map would stutter. They lie under GeoGuessr's pins.\n  // A soft dark line sets pale colors off from the map.\n  function outlines(G, map, list, one) {\n    const flat = map.getProjection(), thin = small(map), SVG = \"http://www.w3.org/2000/svg\";\n    const parts = list.flatMap(({ color, missed, shapes }, i) => shapes.map((s) => {\n      const points = lineOf(G, flat, s), all = (k, f) => f(...points.map((p) => p[k]));\n      return { i, color, missed, points, left: all(\"x\", Math.min), right: all(\"x\", Math.max), top: all(\"y\", Math.min), bottom: all(\"y\", Math.max) };\n    }));\n    class Outlines extends G.OverlayView {\n      onAdd() {\n        const el = this.el = document.createElementNS(SVG, \"svg\"); el.dataset.circledMetaAreas = \"\";\n        el.style.cssText = \"position:absolute;max-width:none;overflow:hidden;pointer-events:none\";\n        this.fill = ({ missed }, lit) => ((one ? 0.28 : 0.18) + (lit ? 0.16 : 0)) / (missed ? 2 : 1);\n        this.under = parts.map(({ missed }) => {\n          const path = (css) => { const d = document.createElementNS(SVG, \"path\"); d.style.cssText = `fill:none;stroke-linejoin:round;${css}`; el.append(d); return d; }, all = [];\n          for (const [wide, o] of [[7, 0.1], [5, 0.28]]) all.push(path(`stroke:${DARK};stroke-width:${thin ? wide - 1 : wide};stroke-opacity:${o}`));\n          return all;\n        });\n        this.paths = parts.map((part) => {\n          const { color, missed } = part;\n          const d = document.createElementNS(SVG, \"path\");\n          d.style.cssText = `fill:${color};fill-opacity:${this.fill(part)};transition:fill-opacity .12s;stroke:${color};stroke-linejoin:round;` + (missed ? `stroke-width:${thin ? 2 : 3}` : `stroke-width:${thin ? 2 : 2.5};stroke-opacity:.95`);\n          el.append(d); return d;\n        });\n        this.getPanes().mapPane.appendChild(el);\n        arrive(el, this.gone);\n        this.moves = map.addListener?.(\"bounds_changed\", () => this.draw()); // Dragging doesn't always redraw it.\n      }\n      draw() {\n        const to = this.getProjection(), middle = map.getCenter?.(); if (!to || !middle || !this.el) return;\n        // A map that has gone around the world keeps counting, so its middle can be several worlds away.\n        const p = flat.fromLatLngToPoint(middle), c = { x: (p.x % 256 + 256) % 256, y: p.y }, o = to.fromLatLngToDivPixel(middle), size = to.getWorldWidth() / 256, { clientWidth: w, clientHeight: h } = map.getDiv();\n        const at = `${o.x},${o.y},${c.x},${c.y},${size},${w},${h}`; if (at === this.at) return; this.at = at;\n        Object.assign(this.el.style, { left: `${o.x - w / 2}px`, top: `${o.y - h / 2}px`, width: `${w}px`, height: `${h}px` });\n        const x = (v) => (v - c.x) * size + w / 2, y = (v) => (v - c.y) * size + h / 2;\n        this.now = { x, y, w, h };\n        if (this.size !== size) { this.size = size; this.lines = sideBySide(parts, (thin ? 4 : 5) / size); this.dash(size); }\n        parts.forEach((p, i) => {\n          // The world repeats sideways when the map is wide enough.\n          const seen = y(p.bottom) > -9 && y(p.top) < h + 9 ? [-256, 0, 256].filter((turn) => x(p.right + turn) > -9 && x(p.left + turn) < w + 9) : [];\n          const d = seen.map((turn) => `M${this.lines[i].map((q) => `${x(q.x + turn).toFixed(1)} ${y(q.y).toFixed(1)}`).join(\"L\")}Z`).join(\"\");\n          if (d || this.paths[i].getAttribute(\"d\")) for (const path of [...this.under[i], this.paths[i]]) path.setAttribute(\"d\", d);\n        });\n      }\n      // Dashes stay where they are on the map while it zooms, or they would run along the outline. On the way\n      // in to the next whole step each one parts in two, so at every step they are as long as at the last.\n      dash(size) {\n        const [on, off] = thin ? [7, 3] : [11, 4], k = size / 2 ** Math.floor(Math.log2(size) + 1e-6), half = (on + off) * k / 2, gap = off * (k - 1);\n        const css = (gap < 0.05 ? [on * k, off * k] : [half - gap, gap, half - off, off]).map((v) => v.toFixed(3)).join(\" \");\n        parts.forEach((p, i) => { if (p.missed) for (const path of [...this.under[i], this.paths[i]]) path.style.strokeDasharray = css; });\n      }\n      // Which clue's area is at this spot of the map, or -1. The smallest wins, or a wide one would be in the\n      // way of those within it. One that is wider than the whole view has no outline to click there.\n      whoseAt(px, py) {\n        if (!this.now) return -1;\n        const { x, y, w, h } = this.now, { inside, enters } = globalThis.CircledMetaShapes;\n        return parts.flatMap((p) => [-256, 0, 256].flatMap((turn) => {\n          const line = p.points.map((q) => [x(q.x + turn), y(q.y)]);\n          if (!inside(line, px, py) || (!one && !enters(line, w, h))) return [];\n          return [{ i: p.i, size: Math.abs(line.reduce((sum, [a, b], n) => { const [c, d] = line[(n + 1) % line.length]; return sum + a * d - c * b; }, 0)) }];\n        })).sort((a, b) => a.size - b.size)[0]?.i ?? -1;\n      }\n      light(i) { this.paths?.forEach((d, n) => { d.style.fillOpacity = this.fill(parts[n], parts[n].i === i); }); }\n      leave() { this.gone = true; depart(this, this.el ? [this.el] : []); }\n      onRemove() { this.moves?.remove?.(); this.el?.remove(); this.el = null; }\n    }\n    const overlay = new Outlines(); overlay.setMap(map);\n    return overlay;\n  }\n\n  // Where each clue is found, for the round just played.\n  function shade(map) {\n    if (areas.bare) return;\n    const G = window.google.maps, { list, only } = areas, one = Number.isInteger(only) && list[only], show = one ? [one] : list;\n    if (map.getProjection?.()) shaded.set(map, [outlines(G, map, show, one), names(G, map, show)]);\n  }\n\n  // A click on an area or its name picks that clue, like its button in the panel, and one\n  // outside the picked area shows all of them again. A drag never does this, and a double\n  // click still zooms the map, so a click waits a moment to see whether it becomes one.\n  // GeoGuessr's own pins and buttons are left alone.\n  const DOUBLE = 250;\n  let press = null, waiting = 0, under = null; // `under`: { map, i, el, was }, what the pointer is on.\n  function hit(e) { // { map, i }: which one is there, or -1. Null: not on a map with areas.\n    if (!areas || !(e.target instanceof Element)) return null;\n    for (const [map, [shapes, titles]] of shaded) {\n      const div = map.getDiv?.(); if (!div?.contains(e.target)) continue;\n      if (e.target.closest('a, button, input, area, [role=\"button\"], .gmnoprint') || (e.target !== under?.el && getComputedStyle(e.target).cursor === \"pointer\")) return null;\n      const r = div.getBoundingClientRect(), name = titles.whoseAt(e.clientX, e.clientY);\n      return { map, i: name >= 0 ? name : shapes.whoseAt(e.clientX - r.left, e.clientY - r.top) };\n    }\n    return null;\n  }\n  function hover(at, el) {\n    if (at?.map === under?.map && at?.i === under?.i && (el ?? undefined) === under?.el) return;\n    if (under) { under.el.style.cursor = under.was; for (const layer of shaded.get(under.map) ?? []) layer.light(-1); }\n    under = at && { ...at, el, was: el.style.cursor };\n    if (at) { el.style.cursor = \"pointer\"; for (const layer of shaded.get(at.map) ?? []) layer.light(at.i); }\n  }\n  const picks = (at) => at && at.i >= 0 && !Number.isInteger(areas?.only); // The open one can't be picked again.\n  addEventListener(\"pointerdown\", (e) => {\n    const again = waiting || (press?.done && e.timeStamp - press.done < 350); clearTimeout(waiting); waiting = 0;\n    const at = e.button || !e.isPrimary || again ? null : hit(e);\n    press = at && { ...at, x: e.clientX, y: e.clientY, round: areas.round };\n  }, { capture: true, passive: true });\n  addEventListener(\"pointermove\", (e) => {\n    if (press && !press.done && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 4) press = null;\n    if (!shaded.size && !under) return;\n    const at = e.buttons ? null : hit(e); hover(picks(at) ? at : null, picks(at) ? e.target : null);\n  }, { capture: true, passive: true });\n  addEventListener(\"pointerup\", (e) => {\n    const p = press; if (!p || p.done) return;\n    p.done = e.timeStamp;\n    if (!picks(p) && (p.i >= 0 || !Number.isInteger(areas?.only))) return;\n    waiting = setTimeout(() => {\n      waiting = 0; if (areas?.round !== p.round) return;\n      hover(null); window.postMessage({ source: \"circled-meta-areas-pick\", round: p.round, pick: p.i }, location.origin);\n    }, DOUBLE);\n  }, { capture: true, passive: true });\n  addEventListener(\"pointercancel\", () => { press = null; }, { capture: true, passive: true });\n  addEventListener(\"wheel\", () => { clearTimeout(waiting); waiting = 0; }, { capture: true, passive: true });\n\n  // Google Maps only animates a short move, and jumps for a longer one. This moves\n  // the map the same way every time: out, across and back in, along the path by van\n  // Wijk and Nuij. Touching the map stops it. Sent somewhere else on the way, it keeps\n  // its speed and bends over to the new path, or it would halt at every key.\n  const flights = new Map(); // map -> { to, stop }\n  // GeoGuessr's map only stops at whole zoom steps, each twice as close as the last. A\n  // clue's view stops in between, so that every area gets the same size.\n  const loose = new Map(); // map -> how GeoGuessr had this\n  function smooth(map) {\n    if (!loose.has(map)) loose.set(map, map.get?.(\"isFractionalZoomEnabled\") ?? false);\n    map.setOptions?.({ isFractionalZoomEnabled: true });\n  }\n  function steps(map) {\n    if (loose.has(map)) map.setOptions?.({ isFractionalZoomEnabled: loose.get(map) });\n    loose.delete(map);\n  }\n  function fly(map, to) {\n    const push = flights.get(map)?.stop();\n    const G = window.google.maps, flat = map.getProjection?.(), c = map.getCenter?.(), z0 = map.getZoom?.(), width = map.getDiv().clientWidth;\n    smooth(map);\n    if (!map.moveCamera || !flat || !c || !Number.isFinite(z0) || !width) { map.setCenter(to.center); map.setZoom(to.zoom); return; }\n    const a = flat.fromLatLngToPoint(c), b = flat.fromLatLngToPoint(to.center), dx = ((b.x - a.x + 384) % 256 + 256) % 256 - 128, dy = b.y - a.y; // The short way around the world.\n    const w0 = width / 2 ** z0, w1 = width / 2 ** to.zoom, far = Math.hypot(dx, dy), k = 1.4;\n    let long, at; // How long the path is, and { along: 0 to 1, w: how much of the world is in view } at a point on it.\n    if (far < w0 / 1000) { long = Math.abs(Math.log(w1 / w0)) / k; at = (s) => ({ along: long ? s / long : 1, w: w0 * Math.exp(Math.sign(w1 - w0) * k * s) }); }\n    else {\n      const turn = (w, sign) => { const q = (w1 * w1 - w0 * w0 + sign * k ** 4 * far * far) / (2 * w * k * k * far); return Math.log(Math.sqrt(q * q + 1) - q); };\n      const r0 = turn(w0, 1), r1 = turn(w1, -1); long = (r1 - r0) / k;\n      at = (s) => ({ along: w0 * (Math.cosh(r0) * Math.tanh(k * s + r0) - Math.sinh(r0)) / (k * k * far), w: w0 * Math.cosh(r0) / Math.cosh(k * s + r0) });\n    }\n    const end = () => { flights.delete(map); map.moveCamera({ center: to.center, zoom: to.zoom }); if (Number.isInteger(to.zoom)) steps(map); };\n    if (long < 0.01 || document.hidden || matchMedia(\"(prefers-reduced-motion: reduce)\").matches) return end();\n    const ms = Math.min(1100, Math.max(400, long * 480)); // About the pace of the clue page. Any faster, and a big move is a blur.\n    const least = Math.min(z0, to.zoom, Math.log2(width / 256)); // No further out than the whole world.\n    // The speed it already has: as much as goes the new way speeds up its start, and the rest dies out.\n    const next = at(long / 1000), start = [k * dx * next.along / w0, k * dy * next.along / w0, Math.log(next.w / w0) / k].map((v) => v * 1000 / long);\n    const speed = push ? [k * push.x / w0, k * push.y / w0, push.w / k] : [0, 0, 0], ahead = Math.max(0, Math.min(2.4, speed.reduce((sum, v, i) => sum + v * start[i], 0) * ms / long));\n    const rest = speed.map((v, i) => v - start[i] * ahead * long / ms);\n    let began = push?.now ?? 0, frame = 0, was = null, moving = null;\n    const done = () => { cancelAnimationFrame(frame); clearTimeout(late); flights.delete(map); return moving; };\n    const late = setTimeout(() => { done(); end(); }, ms + 1500); // The page can be hidden midway, which stops its frames.\n    flights.set(map, { to, stop: done });\n    const step = (now) => {\n      began ||= now;\n      const gone = Math.max(0, now - began), t = Math.min(1, gone / ms); if (t === 1) { done(); return end(); }\n      const { along, w } = at(long * (ahead * t * (1 - t) ** 2 + t * t * (3 - 2 * t))), left = gone < 260 ? gone * (1 - gone / 260) ** 2 : 0;\n      const wide = Math.min(w * Math.exp(rest[2] * k * left), width / 2 ** least), is = { now, x: a.x + dx * along + rest[0] * w / k * left, y: a.y + dy * along + rest[1] * w / k * left, w: Math.log(wide) };\n      if (was && now > was.now) moving = { now, x: (is.x - was.x) / (now - was.now), y: (is.y - was.y) / (now - was.now), w: (is.w - was.w) / (now - was.now) };\n      was = is;\n      map.moveCamera({ center: flat.fromPointToLatLng(new G.Point(is.x, is.y)), zoom: Math.log2(width / wide) });\n      frame = requestAnimationFrame(step);\n    };\n    frame = requestAnimationFrame(step);\n  }\n  // The names make room when the panel or a button comes over the map, or leaves.\n  const lying = new Map();\n  function makeRoom(map) { const now = JSON.stringify(solids(map)); if (lying.has(map) && lying.get(map) !== now) shaded.get(map)?.[1].soon(); lying.set(map, now); }\n  // What lies over the map's edges: our panel on the left when it's open, and GeoGuessr's bar at the bottom.\n  function covered(map) {\n    const m = map.getDiv().getBoundingClientRect(), left = (areas?.left ?? 0) - m.left;\n    const bar = [...document.querySelectorAll('[data-qa=\"close-round-result\"], [data-qa=\"play-again-button\"]')].map((e) => e.getBoundingClientRect()).find((r) => r.height && r.top > m.top + m.height / 2 && r.top < m.bottom);\n    return { left: left > 0 && left < m.width * 0.4 ? left : 0, bottom: bar ? m.bottom - bar.top + 12 : 0 };\n  }\n  // The view that shows all of an area at the same size every time, in the middle of\n  // the part of the map that nothing covers. A tiny area stays small, so the towns\n  // and borders around it still show where it is.\n  const CLOSEST = 10;\n  function fitting(map, bounds) {\n    const G = window.google.maps, flat = map.getProjection?.(); if (!flat) return null;\n    const sw = flat.fromLatLngToPoint(bounds.getSouthWest()), ne = flat.fromLatLngToPoint(bounds.getNorthEast()), { clientWidth: w, clientHeight: h } = map.getDiv();\n    const { left, bottom } = covered(map), edge = 0.1 * Math.min(w - left, h - bottom);\n    const wide = ne.x < sw.x ? ne.x - sw.x + 256 : ne.x - sw.x, tall = sw.y - ne.y;\n    const fit = Math.min(Math.log2(Math.max(1, w - left - 2 * edge) / Math.max(wide, 1e-6)), Math.log2(Math.max(1, h - bottom - 2 * edge) / Math.max(tall, 1e-6)), CLOSEST);\n    const zoom = Math.max(map.get?.(\"minZoom\") ?? 0, Math.log2(h / 256), fit), px = 1 / 2 ** zoom;\n    return { center: flat.fromPointToLatLng(new G.Point(sw.x + wide / 2 - (left / 2) * px, (sw.y + ne.y) / 2 + (bottom / 2) * px)), zoom };\n  }\n  function flyTo(map, bounds) { const to = fitting(map, bounds); if (to) fly(map, to); else map.fitBounds(bounds); }\n\n  const boundsOf = (points) => {\n    const G = window.google.maps, lats = points.map((p) => p[0]), span = (l) => Math.max(...l) - Math.min(...l);\n    let lngs = points.map((p) => p[1]);\n    const over = lngs.map((o) => (o < 0 ? o + 360 : o)); // Fiji lies on both sides of the line where the map wraps around.\n    if (span(lngs) > 180 && span(over) < 180) lngs = over;\n    return new G.LatLngBounds(new G.LatLng(Math.min(...lats), Math.min(...lngs)), new G.LatLng(Math.max(...lats), Math.max(...lngs)));\n  };\n  // The round the map is about: the latest, unless the player is looking back.\n  const current = () => (areas?.spot && wanted.find(({ answer }) => answer?.lat === areas.spot.lat && answer.lng === areas.spot.lng)) || wanted.at(-1);\n  const answerPoint = () => [current()].flatMap(({ answer }) => (answer ? [[answer.lat, answer.lng]] : []));\n\n  // Zooms to one clue, to all of them, or back to how GeoGuessr had the map.\n  // Only acts when that changes, so the player can still move the map freely.\n  function focus(map) {\n    const { list, only, view } = areas, one = Number.isInteger(only) && list[only];\n    const v = views.get(map) ?? { on: \"full\" };\n    views.set(map, v);\n    const points = [...(one ? [one] : list).flatMap((a) => a.shapes.flat()), ...answerPoint(), ...(areas.spot ? [[current().lat, current().lng]] : [])];\n    const on = one ? `clue ${only}` : view === \"areas\" ? \"areas\" : \"full\";\n    if (on === v.on) return;\n    if (v.on === \"full\") { const to = flights.get(map)?.to; v.center = to?.center ?? map.getCenter?.(); v.zoom = to?.zoom ?? map.getZoom?.(); }\n    v.on = on;\n    if (on === \"full\") restore(map, v); else flyTo(map, boundsOf(points));\n    window.postMessage({ source: \"circled-meta-areas-view\", round: areas.round, on }, location.origin);\n  }\n  function restore(map, v) {\n    if (v.center) try { fly(map, { center: v.center, zoom: v.zoom }); } catch {}\n  }\n\n  // Which screen this is, from GeoGuessr's own buttons. The map can't tell: the\n  // last round's map can happen to show every round's location too.\n  function screen() {\n    // A party has no map of all its rounds, so zooming out isn't one either.\n    if (PARTY.test(location.pathname)) return \"round\";\n    const shows = (name) => [...document.querySelectorAll(`[data-qa=\"${name}\"]`)].some((e) => e.getClientRects().length);\n    if (/^\\/(?:[a-z]{2}(?:-[a-z]{2})?\\/)?results\\//.test(location.pathname)) return \"summary\"; // An earlier game, opened again.\n    // A challenge link's last screen has no such button, but it has the final score,\n    // which is hidden while the breakdown is open.\n    const final = document.querySelector('[data-qa=\"final-result-score\"], [data-qa=\"dc-end-continue\"]');\n    return final || shows(\"play-again-button\") ? \"summary\" : shows(\"close-round-result\") ? \"round\" : \"\";\n  }\n  // Only for when GeoGuessr has renamed its buttons.\n  function showsEveryRound(map) {\n    const view = map.getBounds?.(), G = window.google.maps;\n    return Boolean(view) && wanted.every(({ answer }) => answer && view.contains(new G.LatLng(answer.lat, answer.lng)));\n  }\n\n  // After a party's round the map is a narrow strip in the middle of the page. It is\n  // made as wide as the window, and as tall as leaves the points and the button\n  // below it in view. The map to guess on is never centred, so it is left alone.\n  let grown = null, big = false, closer = null; // { map, was: [[element, style]], size }\n  function shrink() {\n    if (!grown) return;\n    for (const [el, style] of grown.was) el.setAttribute(\"style\", style);\n    grown = null;\n  }\n  function grow(map) {\n    const size = `${innerWidth}x${innerHeight}`;\n    // GeoGuessr moves the same map to its next screen. The boxes around it are others there.\n    if (grown && (grown.map !== map || grown.size !== size || grown.was.some(([el]) => !el.isConnected || !el.contains(map.getDiv())))) shrink();\n    if (grown || !big || !PARTY.test(location.pathname)) return;\n    const div = map.getDiv(), r = div.getBoundingClientRect(), wide = innerWidth - 48, tall = Math.round(Math.max(r.height, innerHeight - 390));\n    if (r.width < 450 || r.width > 1000 || r.width >= wide || Math.abs(r.left + r.width / 2 - document.documentElement.clientWidth / 2) > 60) return;\n    const centre = map.getCenter?.(), chain = [div], was = [], set = (el, styles) => { was.push([el, el.getAttribute(\"style\") ?? \"\"]); for (const [k, v] of Object.entries(styles)) el.style.setProperty(k, v, \"important\"); };\n    // The boxes that only wrap the map grow with it, even with a little padding, as\n    // on the last screen. One left behind would let the map cover what's below it.\n    for (let e = div.parentElement; e && e !== document.body; e = e.parentElement) { const b = e.getBoundingClientRect(); if (Math.abs(b.width - r.width) > 40 || Math.abs(b.height - r.height) > 4) break; chain.push(e); }\n    const outer = chain.at(-1);\n    const extra = chain.map((el) => Math.round(el.getBoundingClientRect().width - r.width));\n    for (const [i, el] of chain.entries()) set(el, { width: `${wide + extra[i]}px`, \"box-sizing\": \"border-box\", height: `${tall}px`, \"max-width\": \"none\", \"max-height\": \"none\", \"min-width\": \"0\", \"flex-shrink\": \"0\", ...(el === outer && getComputedStyle(el).position === \"static\" && { position: \"relative\" }) });\n    // Anything narrower around it mustn't cut it off.\n    for (let e = outer.parentElement; e && e !== document.body; e = e.parentElement) if (e.getBoundingClientRect().width < wide && getComputedStyle(e).overflowX !== \"visible\") set(e, { overflow: \"visible\" });\n    const off = (document.documentElement.clientWidth - wide - extra.at(-1)) / 2 - outer.getBoundingClientRect().left;\n    if (Math.abs(off) > 1) outer.style.setProperty(\"margin-left\", `${(parseFloat(getComputedStyle(outer).marginLeft) || 0) + off}px`, \"important\");\n    const still = (document.documentElement.clientWidth - wide - extra.at(-1)) / 2 - outer.getBoundingClientRect().left;\n    if (Math.abs(still) > 1) outer.style.setProperty(\"translate\", `${still}px`, \"important\"); // A layout that centres it takes back part of the margin.\n    grown = { map, was, size };\n    const now = div.getBoundingClientRect();\n    window.postMessage({ source: \"circled-meta-pin-placed\", info: JSON.stringify({ grown: [r, now].map((b) => [b.left, b.top, b.width, b.height].map(Math.round)), window: [innerWidth, innerHeight] }) }, location.origin);\n    // Closer in where the extra room allows it. Only once a round: after that, the\n    // map is wherever the player has moved it. A little of the empty edge can go.\n    const more = Math.floor(Math.log2(Math.min(now.width / r.width, now.height / r.height)) + 0.25);\n    if (centre) try { map.setCenter(centre); if (closer !== map && more > 0) map.setZoom(map.getZoom() + more); } catch {}\n    closer = map;\n  }\n\n  // Maps can appear, or be replaced, after the guess arrives.\n  function keepPlaced() {\n    if (!wanted) return;\n    try {\n      if (!window.google?.maps?.OverlayView) return;\n      const found = resultsMaps(), seen = screen();\n      if (seen || !found.length) unsure = 0; else unsure ||= Date.now();\n      const guessing = unsure && Date.now() - unsure > 1500;\n      for (const map of found) grow(map);\n      for (const map of found) {\n        const had = drawn.get(map), zoomed = views.has(map) && views.get(map).on !== \"full\";\n        const summary = wanted.length > 1 && (seen ? seen === \"summary\" : Boolean(had?.all || (guessing && !zoomed && showsEveryRound(map))));\n        const all = summary || wanted.length === 1;\n        const one = all ? null : current();\n        if (!had || had.all !== all || had.one !== one) { remove(map); place(map, one ? [one] : wanted, all); drawn.get(map).one = one; }\n        // The summary is about the whole game, so one round's areas would be in the\n        // way, unless the player picked that round.\n        if (summary && !areas?.spot) {\n          unshade(map); views.delete(map);\n          if (areas && !areas.over) { areas.over = true; window.postMessage({ source: \"circled-meta-areas-view\", round: areas.round, on: \"none\" }, location.origin); }\n          if (zoomed) map.fitBounds(boundsOf(wanted.flatMap((p) => [[p.lat, p.lng], ...(p.answer ? [[p.answer.lat, p.answer.lng]] : [])])));\n        } else if (areas) { if (!shaded.has(map)) shade(map); focus(map); makeRoom(map); }\n        settle(map);\n      }\n      // For the troubleshooting log: which maps were found, without locations.\n      const info = JSON.stringify(found.map((m) => { const d = m.getDiv(), r = d.getBoundingClientRect(); return { size: [Math.round(r.width), Math.round(r.height)], className: String(d.className).slice(0, 80), parent: String(d.parentElement?.className).slice(0, 80), pins: drawn.get(m)?.all ? wanted.length : 1, screen: seen, areas: shaded.has(m) }; }));\n      if (info !== reported) { reported = info; window.postMessage({ source: \"circled-meta-pin-placed\", info }, location.origin); }\n    } catch (e) { console.warn(\"Circled Meta couldn't draw its pins:\", e); clearInterval(timer); }\n  }\n\n  const point = (p) => (Number.isFinite(p?.lat) && Number.isFinite(p?.lng) ? { lat: p.lat, lng: p.lng } : null);\n  addEventListener(\"message\", (e) => {\n    if (e.source !== window || e.origin !== location.origin || e.data?.source !== \"circled-meta-areas\") return;\n    const list = Array.isArray(e.data.list) ? e.data.list : [], spot = point(e.data.spot);\n    const next = e.data.round && (list.length || spot) ? { round: e.data.round, only: e.data.only, view: e.data.view, left: Number(e.data.left) || 0, box: Array.isArray(e.data.box) ? e.data.box : null, list, spot, bare: e.data.bare === true } : null;\n    if (!next || (areas?.spot && next.round !== areas.round)) for (const [m, v] of views) if (v.on !== \"full\") restore(m, v);\n    if (!next || next.round !== areas?.round) views.clear();\n    const same = (key) => JSON.stringify(next?.[key]) === JSON.stringify(areas?.[key]), stays = next && same(\"round\");\n    if (next?.bare) hover(null);\n    if (!stays || !same(\"only\") || !same(\"list\") || !same(\"bare\")) for (const m of [...shaded.keys()]) unshade(m, stays);\n    areas = next;\n    keepPlaced();\n  });\n  addEventListener(\"message\", (e) => {\n    if (e.source !== window || e.origin !== location.origin || e.data?.source !== \"circled-meta-pin\") return;\n    clear(); clearInterval(timer); wanted = null; reported = \"\"; unsure = 0;\n    big = e.data.big === true;\n    const pins = (Array.isArray(e.data.pins) ? e.data.pins : []).filter(point).map((p) => ({ ...point(p), answer: point(p.answer), me: point(p.me) }));\n    if (!pins.length || !big) shrink();\n    if (!pins.length) closer = null;\n    if (!pins.length) return;\n    wanted = pins;\n    keepPlaced();\n    timer = setInterval(keepPlaced, 500);\n  });\n})();\n\n// Shapes drawn around things in a photo, and how the view turns to them. Both the clue page and the outlines\n// during a round use these, and they run in separate places, so each loads this.\n// So do the clue page and the map with how a clue's rank looks.\n(() => {\n  // The same shape, `by` wider all around.\n  function outward(points, by) {\n    const pts = points.filter((q, i) => { const o = points[(i + points.length - 1) % points.length]; return Math.hypot(q[0] - o[0], q[1] - o[1]) > 0.5; }), n = pts.length;\n    if (n < 3) return points;\n    const way = pts.reduce((sum, [x, y], i) => { const [u, v] = pts[(i + 1) % n]; return sum + x * v - u * y; }, 0) > 0 ? 1 : -1;\n    const side = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [way * (b[1] - a[1]) / l, -way * (b[0] - a[0]) / l]; };\n    return pts.flatMap((q, i) => {\n      const a = side(pts[(i + n - 1) % n], q), b = side(q, pts[(i + 1) % n]), dot = a[0] * b[0] + a[1] * b[1], both = [a[0] + b[0], a[1] + b[1]], to = ([x, y], far) => [q[0] + x * far, q[1] + y * far];\n      // A sharp corner is cut off, or it would stick out far. One that points inward can't be.\n      if (dot < 0.5 && way * (a[0] * b[1] - a[1] * b[0]) < 0) return [to(both, by * 1.6 / (Math.hypot(...both) || 1))];\n      if (dot >= -0.2) return [to(both, by / (1 + dot))];\n      const long = Math.hypot(...both), tip = long > 1e-6 ? both.map((v) => v / long) : [-way * a[1], way * a[0]];\n      return [to(a, by), to(tip, by * 1.26), to(b, by)];\n    });\n  }\n  // The part of a closed shape that is in front of a camera. A wide thing can reach behind\n  // the player while much of it is in view. Its points are directions, and `ahead` says how\n  // far in front one is. What is cut off there is always far outside the view.\n  function inFront(points, ahead, least = 0.05) {\n    return points.flatMap((b, i) => {\n      const a = points[(i + points.length - 1) % points.length], from = ahead(a) - least, to = ahead(b) - least;\n      const cross = (from < 0) !== (to < 0) ? [a.map((v, k) => v + (b[k] - v) * from / (from - to))] : [];\n      return to < 0 ? cross : [...cross, b];\n    });\n  }\n  // Whether a spot is inside a closed line.\n  const inside = (line, px, py) => line.reduce((is, [ax, ay], i) => { const [bx, by] = line[(i + 1) % line.length]; return (ay > py) !== (by > py) && px < (bx - ax) * (py - ay) / (by - ay) + ax ? !is : is; }, false);\n  // Whether any side of a closed shape can be seen in a view this big.\n  const enters = (line, w, h) => line.some(([ax, ay], i) => {\n    const [bx, by] = line[(i + 1) % line.length]; let from = 0, to = 1;\n    for (const [a, d, most] of [[ax, bx - ax, w], [ay, by - ay, h]]) {\n      if (!d) { if (a < 0 || a > most) return false; continue; }\n      const p = -a / d, q = (most - a) / d; from = Math.max(from, Math.min(p, q)); to = Math.min(to, Math.max(p, q));\n    }\n    return from <= to;\n  });\n  // Where the number of an outline can go: at `want` if it is in the clear there, or else\n  // at the nearest place along the line, rather above it than below. `covers` and `numbers`\n  // are boxes to keep off. Inside one of the `others`, it would look like that one's number.\n  // How good a place is: 0 is all clear, 1 is in another outline, 2 is on another number.\n  const over = (a, b, room = 0) => a.x < b.x + b.w + room && a.x + a.w > b.x - room && a.y < b.y + b.h + room && a.y + a.h > b.y - room;\n  const framed = (line) => { const xs = line.map((p) => p[0]), ys = line.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys); return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y, line }; };\n  function lost(box, { covers, numbers, others }, room = 0) {\n    if (covers.some((o) => over(box, o, room))) return 3;\n    if (numbers.some((o) => over(box, o, room))) return 2;\n    // A corner that just reaches into one is fine.\n    return others.some((o) => over(box, o) && [0.1, 0.5, 0.9].flatMap((u) => [0.1, 0.5, 0.9].map((v) => inside(o.line, box.x + u * box.w, box.y + v * box.h))).filter(Boolean).length > (room ? 0 : 2)) ? 1 : 0;\n  }\n  function numberSpot(want, line, { w, h }, size, span, gap, taken) {\n    const box = ([x, y]) => ({ x, y, w: span, h: size }), now = lost(box(want), taken); if (!now) return { at: want, bad: 0 };\n    const best = []; // For each of 0, 1 and 2.\n    line.forEach(([ax, ay], i) => {\n      const [bx, by] = line[(i + 1) % line.length], steps = Math.min(200, Math.ceil(Math.hypot(bx - ax, by - ay) / 12)) || 1;\n      for (let n = 0; n < steps; n++) {\n        const px = ax + (bx - ax) * n / steps, py = ay + (by - ay) * n / steps; if (px < 0 || px > w || py < 0 || py > h) continue;\n        // Beside a slope it has to stand off a little more to miss the line.\n        for (const below of [false, true]) for (let off = gap; off <= gap + size; off += 4) {\n          const x = px - span / 2, y = py + (below ? off : -off - size), far = Math.hypot(x - want[0], y - want[1]) + (below ? 60 : 0);\n          if (far >= (best[0]?.far ?? Infinity) || x < 4 || y < 4 || x > w - span - 4 || y > h - size - 4 || [0, span / 2, span].some((s) => inside(line, x + s, y) || inside(line, x + s, y + size))) continue;\n          const bad = lost(box([x, y]), taken, 4);\n          if (bad < 3 && far < (best[bad]?.far ?? Infinity)) best[bad] = { at: [x, y], on: [px, py], below, off, far, bad };\n          break;\n        }\n      }\n    });\n    // It only moves for something better than where it is, and never far just to get out of\n    // another outline: a thing that lies almost wholly in a bigger one keeps its number close.\n    if (best[0]?.far > 250 && (now === 1 || best[1])) best[0] = null;\n    return best.slice(0, now).find(Boolean) ?? { at: want, bad: now };\n  }\n  // A closed line through points, with its corners rounded a little: where each\n  // corner's curve starts and ends, and the corner itself.\n  function corners(pts, most) {\n    const n = pts.length, to = (a, b) => { const t = Math.min(0.5, most / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1)); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };\n    return pts.map((p, i) => [to(p, pts[(i + n - 1) % n]), p, to(p, pts[(i + 1) % n])]);\n  }\n  function rounded(pts, most) {\n    const at = (p) => p.map((v) => v.toFixed(1)).join(\" \");\n    return `${corners(pts, most).map(([from, p, to], i) => `${i ? \"L\" : \"M\"}${at(from)}Q${at(p)} ${at(to)}`).join(\"\")}Z`;\n  }\n  // That line as many short straight ones.\n  const smoothed = (pts, most) => corners(pts, most).flatMap(([a, p, b]) => [0, 0.25, 0.5, 0.75, 1].map((t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * p[k] + t * t * b[k])));\n  // Spots all along it, about `step` apart, for what has to end on it.\n  function along(pts, most, step = 12) {\n    const line = smoothed(pts, most), long = line.map(([x, y], i) => { const [u, v] = line[(i + 1) % line.length]; return Math.hypot(u - x, v - y); }), whole = long.reduce((a, b) => a + b, 0), n = Math.max(12, Math.ceil(whole / step)), out = [];\n    for (let i = 0, gone = 0, q = 0; q < n && i < line.length; i++) {\n      const a = line[i], b = line[(i + 1) % line.length];\n      for (; q < n && whole * q / n < gone + long[i]; q++) { const t = (whole * q / n - gone) / long[i]; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }\n      gone += long[i];\n    }\n    return out.length ? out : pts;\n  }\n  const clamp = (v, least, most) => Math.max(least, Math.min(most, v));\n  const turn = (from, to) => ((to - from + 540) % 360) - 180; // The short way round.\n  // Moves towards something `gap` away: it speeds up and slows down smoothly, also\n  // when it is sent somewhere else on the way. Returns what is left, and the speed.\n  function ease(gap, speed, ms, pace) {\n    const rate = speed - gap / pace, left = Math.exp(-ms / pace);\n    return [-(rate * ms - gap) * left, (speed - rate * ms / pace) * left];\n  }\n  // The way from one view to another, as a camera would fly it: it draws back until\n  // both are about in sight, crosses over, and closes in. After \"Smooth and\n  // efficient zooming and panning\" by van Wijk and Nuij. `at(ms)` is where it is.\n  const BEND = 1.9; // Higher draws back further.\n  function flight(from, to, most, shape = 1) { // `shape`: how much wider than tall the view is.\n    const start = { yaw: from.yaw, pitch: from.pitch }, yaw = turn(from.yaw, to.yaw), pitch = to.pitch - from.pitch, far = Math.hypot(yaw, pitch * shape), a = from.fov, b = to.fov, k = BEND ** 2;\n    let long, spot;\n    if (far < 0.5) { long = Math.abs(Math.log(b / a)) / BEND; spot = (s) => [long ? s / long : 1, a * Math.exp(Math.sign(b - a) * BEND * s)]; }\n    else {\n      const r = (w, sign) => -Math.asinh((b * b - a * a + sign * k * k * far * far) / (2 * w * k * far)), r0 = r(a, 1), r1 = r(b, -1);\n      long = (r1 - r0) / BEND; spot = (s) => [a / k / far * (Math.cosh(r0) * Math.tanh(BEND * s + r0) - Math.sinh(r0)), a * Math.cosh(r0) / Math.cosh(BEND * s + r0)];\n    }\n    const ms = clamp(260 * BEND * long, 450, 1100);\n    return { ms, at(t) {\n      const part = clamp(t / ms, 0, 1); if (part === 1) return { yaw: to.yaw, pitch: to.pitch, fov: to.fov };\n      const [way, fov] = spot(long * part * (1 + part * (3 - 2 * part)) / 2);\n      return { yaw: (start.yaw + yaw * way + 360) % 360, pitch: start.pitch + pitch * way, fov: Math.min(fov, Math.max(most, a, b)) };\n    } };\n  }\n  // How near a flight is to its end, from 0 to 1, over the last part of it.\n  const nearing = ({ ms, gone }) => { const part = clamp(1 - (ms - gone) / 500, 0, 1); return part * part * (3 - 2 * part); };\n  // The darkness around the open clue. Going from one clue to another it stays, and\n  // only the light moves: it goes out in the one as it comes up in the other. For that\n  // each has a layer that covers all but itself. Together they are always as dark.\n  function darkness() {\n    let level = 0; const parts = new Map(); // How dark it is, and each clue's part in the light, from 0 to 1.\n    return {\n      // `near`: how much of it there should be by now for the clue `on`, if any.\n      step(on, near, ms) {\n        if (!level) parts.clear();\n        if (on === null) { level = Math.max(0, level - ms / 200); return level > 0; }\n        const was = parts.get(on) ?? 0, others = [...parts.keys()].some((k) => k !== on), part = others ? Math.max(was, Math.min(near, was + ms / 300)) : 1;\n        for (const [k, v] of parts) if (part === 1) parts.delete(k); else parts.set(k, v * (1 - part) / (1 - was));\n        parts.set(on, part); level = Math.max(level, Math.min(near, level + ms / 300));\n        return level < near || part < near;\n      },\n      set(on) { parts.clear(); level = on === null ? 0 : 1; if (level) parts.set(on, 1); },\n      get level() { return level; },\n      share: (k) => level * (parts.get(k) ?? 0),\n      layers: () => (level ? [...parts].filter(([, v]) => v).map(([k, v]) => [k, 1 - (1 - 0.42 * level) ** v]) : []),\n    };\n  }\n  // `shade`: whether the picture darkens around the chosen clue at all, the player's own choice.\n  globalThis.CircledMetaShapes = { shade: true, nearing, darkness, outward, inFront, inside, enters, framed, lost, numberSpot, rounded, smoothed, along, ease, flight };\n})();\n\n// Runs in the page. During a round, outlines the things worth looking at on\n// GeoGuessr's own Street View, without saying what they are or what they mean.\n(() => {\n  if (window.__circledMetaSpots) return;\n  window.__circledMetaSpots = true;\n  const { outward, inFront, inside, enters, framed, lost, numberSpot, rounded, ease, flight, nearing, darkness } = globalThis.CircledMetaShapes;\n  const RAD = Math.PI / 180, NS = \"http://www.w3.org/2000/svg\";\n  const views = new Set(); // Every Street View on the page, the last one changed at the end.\n  let view = null; // The one the round is played in.\n  let now = null; // { round, moving, fixed, pano, zoom, spots: [{ color, outline, middle, traced }] }\n  let picked = -1, last = -1, back = null, goal = null, then = 0, speed = [0, 0, 0]; // The one asked for, where the player was looking before, and where the view is turning to.\n  let aimed = null, dark = darkness(), before = 0; // Where the one asked for is, and how dark it is around it.\n  let since = 0; // When this round's outlines came.\n  let glow = null, born = []; // What brightens the outlined things, and since when each has been there.\n  let layer = null, frame = 0, drawn = \"\", told = \"\", over = [], measured = \"\"; // `over`: what covers parts of the view.\n\n  let latest = null;\n  const isView = (v) => { try { return [\"getPov\", \"getZoom\", \"getPano\"].every((f) => typeof v[f] === \"function\"); } catch { return false; } };\n  const hook = setInterval(() => {\n    const MVC = window.google?.maps?.MVCObject;\n    if (!MVC) return;\n    clearInterval(hook);\n    const original = MVC.prototype.set;\n    let deep = 0; // How many of these are going on inside each other.\n    MVC.prototype.set = function (...args) {\n      deep++;\n      try { return original.apply(this, args); } finally {\n        deep--;\n        if (this !== latest && (views.has(this) || isView(this))) { latest = this; views.delete(this); views.add(this); }\n        if (deep && now && this === view && (args[0] === \"pov\" || args[0] === \"zoom\")) follow();\n      }\n    };\n  }, 50);\n  // When the player drags or zooms, Street View turns itself, in the middle of a change of\n  // its own, and shows that in the same frame. The frame's drawing here is already done by\n  // then, so the outlines are drawn once more, or they would always be a frame behind.\n  // When it is told to turn from outside, it shows that a frame later, and draw() is in time.\n  let following = false;\n  function follow() {\n    if (following) return; following = true;\n    queueMicrotask(() => { following = false; if (now && !goal) outlines(); });\n  }\n\n  // Where the live view is on the page and how it is turned. Without one there is\n  // nothing to outline: the round is still loading, or the player has left it.\n  // Street View shows between 15 and 90 degrees from top to bottom.\n  const within = (wide, w, h) => { const [least, most] = [15, 90].map((v) => 2 * Math.atan(Math.tan(v / 2 * RAD) * w / h) / RAD); return Math.min(most, Math.max(least, wide)); };\n  // The element it was made in is one of its own properties.\n  const places = new WeakMap();\n  function placeOf(v) {\n    if (!places.has(v)) { const at = [v.container, ...Object.values(v)].find((e) => e instanceof Element && e.querySelector(\".gm-style\")); if (at) places.set(v, at); }\n    return places.get(v);\n  }\n  // Every map has a hidden Street View of its own, the guess map too, and that one\n  // changes as well. The round's is the biggest that shows, and isn't in a map.\n  const inMap = (at) => Boolean(at.closest('[data-qa*=\"guess-map\"], [class*=\"guessMap\"], [class*=\"guess-map\"]'));\n  const hidden = (v) => { try { return v.getVisible?.() === false; } catch { return false; } };\n  function live() {\n    let best = null, most = 0;\n    for (const v of [...views].reverse()) {\n      try {\n        const at = placeOf(v), r = at?.isConnected && at.getBoundingClientRect();\n        if (at && !at.isConnected && views.size > 8) views.delete(v);\n        if (!r || r.width <= innerWidth * 0.4 || r.height <= innerHeight * 0.4 || inMap(at)) continue;\n        const size = r.width * r.height * (hidden(v) ? 0.001 : 1); if (size <= most) continue; // A hidden one only if there is nothing else.\n        const { heading, pitch } = v.getPov();\n        best = { v, at, pano: v.getPano(), loaded: v.getLocation?.()?.pano, w: r.width, h: r.height, yaw: heading, pitch, fov: within(2 * Math.atan(2 ** (1 - Math.max(0, v.getZoom() ?? 0))) / RAD, r.width, r.height) };\n        most = size;\n      } catch {}\n    }\n    view = best?.v ?? null;\n    return best;\n  }\n  function projector({ yaw, pitch, fov, w, h }) {\n    const s = Math.sin(yaw * RAD), c = Math.cos(yaw * RAD), sp = Math.sin(pitch * RAD), cp = Math.cos(pitch * RAD), f = w / 2 / Math.tan(fov / 2 * RAD);\n    return ([x, y, z]) => { const ahead = cp * s * x + sp * y + cp * c * z; return { ahead, x: w / 2 + (c * x - s * z) * f / ahead, y: h / 2 - (-sp * s * x + cp * y - sp * c * z) * f / ahead }; };\n  }\n\n  // Turning to an outline goes the way it does on the clue page. It keeps close behind\n  // the flight, so being sent elsewhere on the way is smooth too.\n  const short = (from, to) => ((to - from + 540) % 360 + 360) % 360 - 180;\n  const PACE = 40, wideAt = (zoom) => 2 * Math.atan(2 ** (1 - Math.max(0, zoom))) / RAD, zoomAt = (fov) => Math.max(0, 1 - Math.log2(Math.tan(fov / 2 * RAD)));\n  const toward = (c, to) => ({ ...to, flight: Object.assign(flight(c, { yaw: to.heading, pitch: to.pitch, fov: to.fov }, Math.min(100, within(180, c.w, c.h)), c.w / c.h), { gone: 0 }) });\n  // How far to zoom for an outline: until it fills half the width or half\n  // the height. A big one gets the round's own zoom, or a wider one if it needs that.\n  // This is the clue page's rule for a clue without a detail that Claude picked in it:\n  // here only the whole outline is shown, and what matters in it is for the player to find.\n  function fovFor({ outline, middle }, { w, h }) {\n    const seen = outline.map(projector({ yaw: middle.yaw, pitch: middle.pitch, fov: 90, w: 2, h: 2 })), [x, y] = [\"x\", \"y\"].map((k) => Math.max(...seen.map((q) => Math.abs(q[k] - 1))));\n    const filling = (across, down) => 2 * Math.atan(Math.max(x / across, y / down * w / h)) / RAD;\n    return within(Math.max(Math.min(Math.max(80, wideAt(now.zoom ?? 1)), filling(0.5, 0.5)), filling(0.75, 0.8)), w, h);\n  }\n  function glide(time) {\n    try {\n      const c = live(), ms = Math.max(0, Math.min(50, time - then)), to = goal.flight.at(goal.flight.gone += ms), gaps = [short(c.yaw, to.yaw), to.pitch - c.pitch, Math.log(to.fov / c.fov)];\n      const next = gaps.map((gap, i) => ease(gap, speed[i], ms, PACE));\n      then = time;\n      if (goal.flight.gone >= goal.flight.ms && gaps.every((g, i) => Math.abs(g) < [0.05, 0.05, 0.002][i]) && speed.every((v, i) => Math.abs(v) < [0.003, 0.003, 0.0001][i])) {\n        view.setPov({ heading: goal.heading, pitch: goal.pitch }); view.setZoom(goal.zoom ?? zoomAt(goal.fov)); goal = null; return;\n      }\n      speed = next.map(([, v]) => v);\n      view.setPov({ heading: c.yaw + gaps[0] - next[0][0], pitch: Math.max(-90, Math.min(90, c.pitch + gaps[1] - next[1][0])) });\n      view.setZoom(zoomAt(c.fov * Math.exp(gaps[2] - next[2][0])));\n    } catch { goal = null; }\n  }\n  // A number key. Again, it goes back to how things were.\n  function pick(n) {\n    const spot = now?.spots[n]; if (!spot) return;\n    const again = picked === n; picked = last = again ? -1 : n; drawn = null; then = performance.now(); if (!goal) speed = [0, 0, 0];\n    if (now.fixed) return;\n    const c = live(); if (!c?.pano || (now.moving && c.pano !== now.pano)) return;\n    if (again) { goal = back && toward(c, back); back = null; return; }\n    back ??= { heading: c.yaw, pitch: c.pitch, fov: c.fov, zoom: view.getZoom() };\n    aimed = { heading: spot.middle.yaw, pitch: Math.max(-90, Math.min(90, spot.middle.pitch)), fov: fovFor(spot, c) };\n    goal = toward(c, aimed);\n  }\n  // Tab and the arrows go through them, and after the last to none, as in the photo. A (0) goes\n  // back. Once the player has looked away, it goes on from the last one asked for.\n  function through(way) {\n    const n = now?.spots.length; if (!n) return;\n    const from = picked >= 0 ? picked : Math.min(last, n - 1), to = way ? (from + 1 + way + n + 1) % (n + 1) - 1 : -1;\n    if (to >= 0) { if (to !== picked) pick(to); return; }\n    if (picked >= 0) pick(picked); else if (way && last >= 0) pick(way > 0 ? 0 : n - 1); // Already looked away, so there is nothing to go back to.\n    else last = -1;\n  }\n  // The player's own turning always wins.\n  const letGo = () => { goal = back = null; if (now && !now.fixed && picked >= 0) { picked = -1; drawn = null; } };\n  addEventListener(\"wheel\", letGo, { capture: true, passive: true });\n  // A click on an outline or its number is the same as its number key, and one beside the\n  // open one goes back. A drag never does this. Where the player can move, a click already\n  // means going there, so it is left alone.\n  let press = null, clicked = { x: 0, y: 0, time: -Infinity }, spotsHit = []; // `spotsHit`: where each one is now: { i, line, box, size }.\n  // The view itself, or an empty sheet over all of it, but none of the buttons on it.\n  function onView(el) {\n    const at = view && placeOf(view); if (!at || !(el instanceof Element) || el.closest('a, button, input, [role=\"button\"], .gmnoprint') || inMap(el)) return null;\n    const r = at.getBoundingClientRect(); if (at.contains(el) || el.contains(at)) return r;\n    const b = el.getBoundingClientRect(), look = getComputedStyle(el);\n    return !el.childNodes.length && b.width >= r.width * .9 && b.height >= r.height * .9 && look.backgroundImage === \"none\" && /, 0\\)$|^transparent$/.test(look.backgroundColor) ? r : null;\n  }\n  function hit(e) { // Which one is there, or -1. Null: not on the view at all.\n    const r = now && !now.moving && spotsHit.length ? onView(e.target) : null; if (!r) return null;\n    const x = e.clientX - r.left, y = e.clientY - r.top, on = spotsHit.find(({ box: b }) => x >= b[0] && x <= b[0] + b[2] && y >= b[1] && y <= b[1] + b[3]);\n    // Zoomed in on one, any other whose outline shows can be picked too, however big it is there.\n    const near = picked >= 0 && !now.fixed;\n    return (on ?? spotsHit.filter((s) => s.line && (s.size < r.width * r.height * .5 || (near && s.i !== picked && enters(s.line, r.width, r.height))) && inside(s.line, x, y)).sort((a, b) => a.size - b.size)[0])?.i ?? -1;\n  }\n  addEventListener(\"pointerdown\", (e) => {\n    const on = e.button || !e.isPrimary ? null : hit(e); press = null;\n    if (on === null) return letGo();\n    // The second click of a double one does nothing, or it would undo the first.\n    const again = e.timeStamp - clicked.time < 350 && Math.hypot(e.clientX - clicked.x, e.clientY - clicked.y) < 8;\n    press = { x: e.clientX, y: e.clientY, on, again, picked, back }; if (!again) goal = null;\n  }, { capture: true, passive: true });\n  let pointing = null; // What has the hand for a cursor, while the pointer is on an outline.\n  const point = (el) => {\n    if (pointing?.el === (el ?? undefined)) return;\n    if (pointing) pointing.el.style.cursor = pointing.was;\n    pointing = el && { el, was: el.style.cursor }; if (el) el.style.cursor = \"pointer\";\n  };\n  addEventListener(\"pointermove\", (e) => {\n    if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) > 4) { press = null; letGo(); }\n    if (now || pointing) point(!e.buttons && (hit(e) ?? -1) >= 0 ? e.target : null);\n  }, { capture: true, passive: true });\n  addEventListener(\"pointerup\", (e) => {\n    const p = press; press = null; if (!p || p.again || !now) return;\n    clicked = { x: e.clientX, y: e.clientY, time: e.timeStamp };\n    if (!now.fixed) ({ picked, back } = p); // On the way somewhere, stopping has already let go of it.\n    if (p.on >= 0) pick(p.on); else if (picked >= 0) pick(picked);\n  }, { capture: true, passive: true });\n  addEventListener(\"pointercancel\", () => { press = null; }, { capture: true, passive: true });\n\n  function badge(n, color, x, y, size = 20, span = size) { // `span`: how wide it is.\n    const g = document.createElementNS(NS, \"g\"), box = document.createElementNS(NS, \"rect\"), text = document.createElementNS(NS, \"text\");\n    for (const [k, v] of Object.entries({ x, y, width: span, height: size, rx: size / 4, fill: color, stroke: \"rgba(0,0,0,.55)\", \"stroke-width\": 1 })) box.setAttribute(k, v);\n    for (const [k, v] of Object.entries({ x: x + span / 2, y: y + size * .725, \"text-anchor\": \"middle\", fill: \"#1e1a2c\", style: `font:700 ${size * .65}px system-ui,sans-serif` })) text.setAttribute(k, v);\n    // The slash has some room on both sides and sits a little higher, like on the clue page.\n    const [one, all] = String(n).split(\"/\"), part = (t, dy) => { const e = document.createElementNS(NS, \"tspan\"); e.textContent = t; e.setAttribute(\"dx\", \".1em\"); e.setAttribute(\"dy\", dy); return e; };\n    text.append(one, ...(all ? [part(\"/\", \"-.07em\"), part(all, \".07em\")] : [])); g.append(box, text); return g;\n  }\n  // What lies over the view, such as the scores and the guess map: everything beside\n  // it on the page, down to the parts that are small enough to be a thing of their own.\n  function covers({ at, w, h }) {\n    const from = at.getBoundingClientRect(), found = [{ x: 0, y: 140, w: 95, h: 80 }]; // Our own tab can't be seen from here.\n    const look = (el, deep) => {\n      if (el === layer || deep > 12 || found.length > 60 || !el.checkVisibility?.({ checkOpacity: true, checkVisibilityCSS: true })) return;\n      const b = el.getBoundingClientRect();\n      if (b.width * b.height > w * h * .12 || !(b.width * b.height)) for (const inner of el.children) look(inner, deep + 1);\n      else found.push({ x: b.left - from.left, y: b.top - from.top, w: b.width, h: b.height });\n    };\n    for (let el = at; el && el !== document.body; el = el.parentElement) for (const beside of el.parentElement?.children ?? []) if (beside !== el) look(beside, 0);\n    return found;\n  }\n  // A number that had to move stays with that place on its thing while the view turns, until\n  // something is in its way there too. Otherwise it would jump back and forth.\n  let kept = []; // For each: { bad, dir, dx, dy, below }, or only { bad, time } if there was nothing better.\n  function settle(i, item, c, project, taken) {\n    const { want, line, outline, size, span, gap } = item, was = kept[i], still = (at, bad) => lost({ x: at[0], y: at[1], w: span, h: size }, taken) <= bad;\n    if (was?.dir) {\n      const p = project(was.dir), at = [p.x + was.dx - span / 2, p.y + was.dy - (was.below ? 0 : size)];\n      if (p.ahead > 0.05 && at[0] >= 0 && at[1] >= 0 && at[0] <= c.w - span && at[1] <= c.h - size && still(at, was.bad)) return at;\n    } else if (was && still(want, was.bad) && performance.now() - was.time < 1000) return want;\n    const { at, on, below, off, bad } = numberSpot(want, line, c, size, span, gap, taken);\n    if (!on) { kept[i] = bad ? { bad, time: performance.now() } : null; return at; }\n    let best = null, least = Infinity; // The nearest place on the thing itself.\n    outline.forEach((a, k) => {\n      const b = outline[(k + 1) % outline.length], p = project(a), q = project(b); if (p.ahead <= 0.05 || q.ahead <= 0.05) return;\n      const dx = q.x - p.x, dy = q.y - p.y, t = Math.max(0, Math.min(1, ((on[0] - p.x) * dx + (on[1] - p.y) * dy) / (dx * dx + dy * dy || 1)));\n      const far = Math.hypot(p.x + dx * t - on[0], p.y + dy * t - on[1]); if (far >= least) return;\n      const s = t * p.ahead / (q.ahead + t * (p.ahead - q.ahead)), dir = a.map((v, j) => v + (b[j] - v) * s), r = project(dir); // The same place on the straight line between them.\n      least = far; best = { bad, dir, below, dx: on[0] - r.x, dy: on[1] - r.y + (below ? off : -off) };\n    });\n    kept[i] = best; return at;\n  }\n  // The highest a closed line gets between two places from left to right.\n  function highest(line, from, to) {\n    let least = null;\n    line.forEach(([ax, ay], i) => {\n      const [bx, by] = line[(i + 1) % line.length], [left, right] = [Math.max(from, Math.min(ax, bx)), Math.min(to, Math.max(ax, bx))];\n      if (left <= right) for (const x of [left, right]) least = Math.min(least ?? Infinity, ax === bx ? Math.min(ay, by) : ay + (by - ay) * (x - ax) / (bx - ax));\n    });\n    return least;\n  }\n  const shape = (d, attributes) => { const p = document.createElementNS(NS, \"path\"); p.setAttribute(\"d\", d); for (const [k, v] of Object.entries(attributes)) p.setAttribute(k, v); return p; };\n  function draw(time) {\n    frame = now ? requestAnimationFrame(draw) : 0;\n    outlines();\n    // Street View shows a turn one frame later, so the outlines are drawn before it.\n    if (now && goal && time) glide(time);\n  }\n  // The picture darkens around the one asked for. In a fixed view that is at once.\n  // Elsewhere it does so on the way there, and gets light again when the player looks away.\n  function fade(c) {\n    const time = performance.now(), ms = Math.min(50, time - before); before = time;\n    if (now.fixed) return dark.set(picked < 0 ? null : picked);\n    const there = picked >= 0 && c && aimed && Math.abs(short(c.yaw, aimed.heading)) < 2 && Math.abs(c.pitch - aimed.pitch) < 2 && Math.abs(Math.log(c.fov / aimed.fov)) < 0.03;\n    if (picked >= 0 && c && !goal && !there) { picked = -1; back = null; }\n    dark.step(picked < 0 || !c ? null : picked, goal ? nearing(goal.flight) : 1, ms);\n  }\n  function outlines() {\n    if (!now) return;\n    const c = live(), time = performance.now(), away = c?.pano && now.pano && (now.moving ? c.pano !== now.pano : (c.loaded ?? c.pano) !== now.pano && time - since < 1500), how = c ? \"live view\" : \"nothing\";\n    if (`${now.round}/${how}` !== told) { told = `${now.round}/${how}`; window.postMessage({ source: \"circled-meta-spots-on\", round: now.round, how }, location.origin); }\n    fade(away ? null : c);\n    // Once the player has moved on, the outlines wouldn't fit any more. They also wait\n    // while the round before is still in the view.\n    const age = now.spots.map((_, i) => Math.min(1, (time - (born[i] ??= now.ready ? -Infinity : time)) / 300)), bright = now.shade === false ? 0 : 1 - dark.level;\n    const id = !c || away ? \"\" : [age, c.w, c.h, c.yaw.toFixed(3), c.pitch.toFixed(3), c.fov.toFixed(3), now.spots.length, dark.layers(), now.shade].join();\n    if (layer && c && layer.parentNode !== c.at) c.at.append(glow, layer);\n    if (id === drawn) return;\n    drawn = id;\n    if (!id) { spotsHit = []; glow?.replaceChildren(); return layer?.replaceChildren(); }\n    if (!layer) { glow = document.createElementNS(NS, \"svg\"); glow.setAttribute(\"aria-hidden\", \"true\"); layer = document.createElementNS(NS, \"svg\"); layer.setAttribute(\"aria-hidden\", \"true\"); layer.dataset.circledMetaSpots = \"\"; c.at.append(glow, layer); }\n    layer.style.cssText = `position:absolute;left:0;top:0;width:${c.w}px;height:${c.h}px;z-index:5;pointer-events:none;overflow:hidden;fill:none;stroke-linejoin:round;stroke-linecap:round`;\n    // Outlined things are 30% brighter, less so the lighter they are: multiplying all of it would\n    // turn a white sign or a snowy peak into plain white. The rest isn't darkened: during the\n    // round, that is for the player to read.\n    glow.style.cssText = `${layer.style.cssText};mix-blend-mode:overlay`;\n    const sized = [now.round, c.w, c.h, now.spots.length, picked, dark.share(picked) === 1].join();\n    if (sized !== measured) { measured = sized; try { over = covers(c); } catch { over = []; } }\n    const project = projector(c), sides = { left: [], right: [] }, out = [];\n    const lights = [], hits = [], items = [];\n    const holes = new Map(); // Outlines in view of those it is darker around.\n    for (const [i, { color, outline, traced, middle, peak }] of now.spots.entries()) {\n      // The one asked for is drawn bolder too, and the others fade.\n      const share = dark.share(i), bold = 1 + .9 * share, size = 20 + 12 * share, dim = 1 - .85 * (dark.level - share);\n      // It also says how many there are, once that is known.\n      const says = now.done && share > .5 ? `${i + 1}/${now.spots.length}` : i + 1, span = size * (now.done ? 1 + .55 * share : 1);\n      const darken = (line) => { holes.set(i, line); if (bright > 0) lights.push(shape(line, { fill: \"#a6a6a6\", \"fill-opacity\": age[i] * age[i] * (3 - 2 * age[i]) * bright })); };\n      const stay = (v, most, long = size) => Math.max(4, Math.min(most - long - 4, v));\n      const points = inFront(outline, (d) => project(d).ahead).map(project), front = points.length > 2, xs = points.map((p) => p.x), ys = points.map((p) => p.y);\n      if (front && Math.max(...xs) > 20 && Math.min(...xs) < c.w - 20 && Math.max(...ys) > 20 && Math.min(...ys) < c.h - 20) {\n        const x = (Math.min(...xs) + Math.max(...xs)) / 2, y = (Math.min(...ys) + Math.max(...ys)) / 2, room = 6;\n        const wide = Math.max(...xs) - x || 1, tall = Math.max(...ys) - y || 1;\n        const grown = points.map((p) => [p.x + room * (p.x - x) / wide, p.y + room * (p.y - y) / tall]), d = `M${grown.map((q) => q.map((v) => v.toFixed(1)).join(\" \")).join(\"L\")}Z`;\n        const g = document.createElementNS(NS, \"g\"); g.setAttribute(\"opacity\", dim);\n        // A traced thing. Its shadow is two faint lines: a blurred one would have to\n        // be worked out again for every frame while the view turns.\n        // Its number stays with one point of it, its `peak`. The highest one in the view\n        // changes as that turns, and the number would keep jumping from one to the other.\n        if (traced) {\n          const around = outward(points.map((p) => [p.x, p.y]), room), line = rounded(around, 12), top = project(outline[peak]), behind = top.ahead <= 0.05;\n          const x = stay(behind ? ((top.x - c.w / 2) * top.ahead > 0 ? c.w : 0) : top.x - span / 2, c.w, span), y = highest(around, x, x + span) ?? (behind ? c.h / 2 : top.y - room);\n          darken(line);\n          g.append(shape(line, { stroke: \"rgba(0,0,0,.14)\", \"stroke-width\": 7 * bold }), shape(line, { stroke: \"rgba(0,0,0,.24)\", \"stroke-width\": 4 * bold }), shape(line, { stroke: color, \"stroke-width\": 2 * bold }));\n          items.push({ i, says, color, dim, want: [x, stay(y - size - 5, c.h)], line: around, outline, size, span, gap: 5, area: wide * tall * 4 });\n          out.push(g); continue;\n        }\n        // The number sits on the corner, outside the box unless that is off screen.\n        const left = Math.min(...xs) - room, top = Math.min(...ys) - room;\n        darken(d);\n        g.append(shape(d, { stroke: \"rgba(0,0,0,.55)\", \"stroke-width\": 5 * bold }), shape(d, { stroke: color, \"stroke-width\": 2.5 * bold }));\n        items.push({ i, says, color, dim, want: [stay(left - 1, c.w, span), stay(top - size - 2, c.h)], line: grown, outline, size, span, gap: 2, area: wide * tall * 4 });\n        out.push(g);\n      } else {\n        const turn = short(c.yaw, middle.yaw);\n        sides[turn < 0 ? \"left\" : \"right\"].push([color, i + 1]);\n      }\n    }\n    for (const [side, colors] of Object.entries(sides)) colors.forEach(([color, n], i) => {\n      const x = side === \"left\" ? 14 : c.w - 14, y = c.h / 2 + (i - (colors.length - 1) / 2) * 38, to = side === \"left\" ? 9 : -9, d = `M${x + to} ${y - 11}L${x} ${y}L${x + to} ${y + 11}`;\n      hits.push({ i: n - 1, box: [side === \"left\" ? 6 : c.w - 54, y - 15, 48, 30] });\n      out.push(shape(d, { stroke: \"rgba(0,0,0,.6)\", \"stroke-width\": 8 }), shape(d, { stroke: color, \"stroke-width\": 4 }), badge(n, color, side === \"left\" ? 30 : c.w - 50, y - 10));\n    });\n    // The numbers are over all the outlines, each clear of the others. The one asked for goes first.\n    items.sort((a, b) => (b.i === picked) - (a.i === picked) || a.i - b.i);\n    const lines = items.map((o) => framed(o.line)), arrows = hits.map(({ box: [x, y, w, h] }) => ({ x, y, w, h })), placed = [];\n    items.forEach((o, k) => {\n      const at = settle(o.i, o, c, project, { covers: over, numbers: [...arrows, ...placed], others: lines.filter((_, j) => j !== k) }), b = badge(o.says, o.color, ...at, o.size, o.span);\n      b.setAttribute(\"opacity\", o.dim); out.push(b); placed.push({ x: at[0], y: at[1], w: o.span, h: o.size });\n      hits.push({ i: o.i, line: o.line, box: [at[0] - 4, at[1] - 4, o.span + 8, o.size + 8], size: o.area });\n    });\n    // On the way there, the thing itself may not be in view yet.\n    if (goal || picked < 0 || holes.has(picked)) for (const [i, much] of now.shade === false ? [] : dark.layers()) out.unshift(shape(`M-9 -9H${c.w + 9}V${c.h + 9}H-9Z${holes.get(i) ?? \"\"}`, { fill: \"#000\", \"fill-opacity\": much, \"fill-rule\": \"evenodd\" }));\n    spotsHit = hits; glow.replaceChildren(...lights); layer.replaceChildren(...out);\n  }\n\n  addEventListener(\"message\", (e) => {\n    if (e.source !== window || e.origin !== location.origin || e.data?.source !== \"circled-meta-spots\") return;\n    const { round, spots } = e.data;\n    if (e.data.pick) return pick(e.data.pick - 1);\n    if (e.data.go) return through(e.data.go.way);\n    if (round !== now?.round) { picked = last = -1; dark = darkness(); goal = back = aimed = press = null; born = []; kept = []; since = performance.now(); }\n    now = round && Array.isArray(spots) && spots.length ? e.data : null;\n    drawn = null;\n    if (!now) { spotsHit = []; point(null); cancelAnimationFrame(frame); frame = 0; layer?.remove(); glow?.remove(); layer = glow = null; }\n    else if (!frame) draw();\n  });\n})();\n";
{
const { Math, Object, Array, Number, Boolean, String, Map, Set, Infinity, performance } = globalThis;
(() => {
  // src/game.js
  (() => {
    const soloToken = (path) => path.match(/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?game\/([0-9a-zA-Z]+)\/?$/)?.[1] ?? null;
    const partyPage = (path, id) => {
      const m = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(?:party(?:\/|$)|live-challenge\/([0-9a-zA-Z-]+))/.exec(path);
      return Boolean(m) && (!m[1] || m[1] === id);
    };
    const challengeToken = (path) => path.match(/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?challenge\/([0-9a-zA-Z]+)\/?$/)?.[1] ?? null;
    const resultsToken = (path) => path.match(/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?results\/([0-9a-zA-Z]+)\/?$/)?.[1] ?? null;
    const oldGame = (path, game) => {
      const t = resultsToken(path);
      return t && game?.state === "finished" && (game.token === t || game.type === "challenge" && game.challenge === t) ? game.token : null;
    };
    const mapPage = (path) => path.match(/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?maps\/([0-9a-zA-Z-]+)\/?$/)?.[1] ?? null;
    const gameHere = (path, game) => soloToken(path) ?? oldGame(path, game) ?? (game?.type === "challenge" && game.challenge && game.challenge === challengeToken(path) ? game.token : null) ?? (game?.type === "liveChallenge" && partyPage(path, game.token) ? game.token : null);
    function decodePano(id) {
      if (typeof id !== "string" || !id) return null;
      if (!/^(?:[0-9a-f]{2}){22,}$/i.test(id)) return id;
      return id.match(/../g).map((h) => String.fromCharCode(parseInt(h, 16))).join("");
    }
    const mapId = (game) => typeof game.map === "string" ? game.map : game.map?.id ?? null;
    function modeOf(game) {
      const { forbidMoving: move, forbidRotating: turn, forbidZooming: zoom } = game;
      return move && turn && zoom ? "nmpz" : move && !turn && !zoom ? "nomove" : "other";
    }
    function access(game, path) {
      const off = { live: false, review: false };
      const token = gameHere(path, game), party = game?.type === "liveChallenge", link = game?.type === "challenge" && !soloToken(path);
      if (!token || game?.token !== token || game.type !== "standard" && !party && !link) return off;
      const guesses = game.player?.guesses;
      if (!Array.isArray(guesses) || !Array.isArray(game.rounds) || !Number.isInteger(game.round)) return off;
      const guessed = guesses.length >= game.round;
      const finished = game.state === "finished";
      if (party) return {
        live: false,
        review: guessed,
        party,
        playing: !guessed && game.state === "started",
        // The one exception: outlines, among friends in a private party.
        outlines: Boolean(game.friends) && !guessed && game.state === "started",
        guessed,
        finished,
        round: game.round
      };
      if (link) return {
        live: false,
        review: guessed,
        playing: !guessed && game.state === "started",
        guessed,
        finished,
        round: game.round
      };
      return {
        live: game.state === "started" && !guessed,
        outlines: game.state === "started" && !guessed,
        review: guessed,
        guessed,
        finished,
        round: game.round
      };
    }
    function liveView(game) {
      const r = game.rounds[game.round - 1];
      return {
        key: `${game.token}:${game.round}`,
        round: game.round,
        mode: modeOf(game),
        map: mapId(game),
        pano: decodePano(r?.panoId),
        heading: Number(r?.heading) || 0,
        pitch: Number(r?.pitch) || 0,
        zoom: Number(r?.zoom) || 0
      };
    }
    function reviewView(game, round) {
      const guess = game.player.guesses[round - 1];
      const r = game.rounds[round - 1];
      if (!guess || !r) return null;
      const meters = guess.distanceInMeters ?? guess.distance?.meters?.amount;
      return {
        ...liveView({ ...game, round }),
        answer: { lat: r.lat, lng: r.lng, code: typeof r.streakLocationCode === "string" ? r.streakLocationCode : "" },
        guess: guess.timedOut && !guess.timedOutWithGuess ? null : { lat: guess.lat, lng: guess.lng },
        km: Number.isFinite(Number(meters)) && meters != null ? Math.round(Number(meters) / 1e3) : null,
        points: guess.roundScoreInPoints ?? guess.roundScore?.amount ?? null
      };
    }
    function distance(km, miles, rough) {
      const short = Math.round(km * (miles ? 1093.6133 : 1e3));
      if (!rough && short < (miles ? 1760 : 1e3)) return `${short.toLocaleString("en-US")} ${miles ? "yd" : "m"}`;
      const n = miles ? km / 1.609344 : km, said = n < 10 && !rough ? n.toFixed(1) : Math.round(n).toLocaleString("en-US");
      return `${rough && said === "0" ? "under 1" : said} ${!miles ? "km" : said === "1" || rough && said === "0" ? "mile" : "miles"}`;
    }
    function kmBetween(a, b) {
      const r = Math.PI / 180;
      const h = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2;
      return 12742 * Math.asin(Math.min(1, Math.sqrt(h)));
    }
    const revealing = (p) => p >= 100 && p <= 4900;
    const exactScores = (game) => game.player.guesses.some((g, i) => game.rounds[i] && revealing(g.roundScoreInPoints));
    function estimateScore(game, km) {
      let rate = null, bestGap = Infinity;
      game.player.guesses.forEach((g, i) => {
        const r = game.rounds[i], p = g.roundScoreInPoints;
        if (!r || !revealing(p)) return;
        const gap = Math.abs(p - 2e3);
        if (gap < bestGap) {
          bestGap = gap;
          rate = kmBetween(g, r) / Math.log(5e3 / p);
        }
      });
      const b = game.bounds;
      if (!rate && b?.min && b?.max) rate = kmBetween(b.min, b.max) / 10;
      return rate > 0 ? Math.round(5e3 * Math.exp(-km / rate)) : null;
    }
    function challenge() {
      let me = "", id = "", data = {}, how = {}, group = null;
      const mine = /* @__PURE__ */ new Map();
      const trust = { sent: 1, list: 2, board: 3 };
      function note(round, from, g, score) {
        if (!Number.isInteger(round) || !Number.isFinite(g?.lat) || !Number.isFinite(g?.lng) || trust[mine.get(round)?.from] > trust[from]) return;
        mine.set(round, { from, lat: g.lat, lng: g.lng, meters: Number.isFinite(g.distance) ? g.distance : null, score: score ?? null });
      }
      const spot = (r) => r?.question?.panoramaQuestionPayload?.panorama ?? r?.panorama ?? null;
      const over = (r) => /^(ended|finished|completed)$/i.test(r?.state ?? "") || data.status === "Finished";
      function hear(m) {
        if (typeof m.me === "string" && m.me) me = m.me;
        if (typeof m.id !== "string") return id ? game() : null;
        if ("party" in m) {
          if (m.id === id) group = m.party;
          return game();
        }
        if (m.sent) {
          if (m.id === id) note(m.sent.roundNumber ?? data.currentRoundNumber, "sent", m.sent);
          return game();
        }
        if (!m.state) return game();
        if (m.id !== id) {
          if (!Array.isArray(m.state.rounds)) return game();
          id = m.id;
          data = {};
          how = {};
          group = null;
          mine.clear();
        }
        const older = m.state.version < data.version || m.state.currentRoundNumber < data.currentRoundNumber;
        how[m.how] = (how[m.how] ?? 0) + 1;
        if (!older) data = { ...data, ...m.state };
        const board = m.state.leaderboards?.round;
        const at = me && Array.isArray(board?.entries) ? board.entries.findIndex((e) => e?.id === me) : -1;
        if (at >= 0 && board.guesses?.[at]) note(board.guesses[at].roundNumber ?? board.roundNumber, "board", board.guesses[at], board.guesses[at].score);
        for (const g of Array.isArray(m.state.guesses) ? m.state.guesses : []) if (!g?.playerId || g.playerId === me) note(g?.roundNumber, "list", g, g?.score);
        return game();
      }
      const friends = () => Boolean(group) && group.community === false && !group.hostless && group.round === data.currentRoundNumber && (group.game === id || Boolean(group.host) && group.host === data.hostId);
      function game() {
        if (!id || !Array.isArray(data.rounds) || !Number.isInteger(data.currentRoundNumber)) return null;
        const by = new Map(data.rounds.map((r, i) => [r?.roundNumber ?? i + 1, r])), all = Array.from({ length: data.currentRoundNumber }, (_, i) => by.get(i + 1));
        const now = by.get(data.currentRoundNumber)?.question?.panoramaQuestionPayload, limits = now?.movementOptions ?? data.options?.movementOptions ?? {};
        const rounds = all.map((r) => {
          const p = spot(r), right = r?.answer?.coordinateAnswerPayload?.coordinate;
          return p && (p.panoId || Number.isFinite(p.lat)) ? { panoId: p.panoId, lat: p.lat ?? right?.lat, lng: p.lng ?? right?.lng, heading: p.heading, pitch: p.pitch, zoom: p.zoom, streakLocationCode: p.countryCode } : null;
        });
        const guesses = [];
        for (const [i, r] of all.entries()) {
          if (!over(r) && i + 1 === data.currentRoundNumber) break;
          const g = mine.get(i + 1), there = rounds[i];
          guesses.push(!g ? { timedOut: true } : { lat: g.lat, lng: g.lng, distanceInMeters: g.meters ?? (Number.isFinite(there?.lat) ? kmBetween(g, there) * 1e3 : null), roundScoreInPoints: g.score });
        }
        return {
          token: id,
          type: "liveChallenge",
          state: data.status === "Finished" ? "finished" : "started",
          round: data.currentRoundNumber,
          map: now?.mapSlug || data.options?.mapSlug || null,
          mapName: now?.mapName || data.mapName || "",
          forbidMoving: Boolean(limits.forbidMoving),
          forbidRotating: Boolean(limits.forbidRotating),
          forbidZooming: Boolean(limits.forbidZooming),
          bounds: now?.mapBounds ?? data.mapBounds,
          rounds,
          friends: friends(),
          player: { guesses }
        };
      }
      const about = () => ({
        friends: friends(),
        group: group && { community: group.community, hostless: group.hostless, sameGame: group.game === id, sameHost: Boolean(group.host) && group.host === data.hostId, round: group.round },
        status: data.status,
        states: data.rounds?.map((r) => r?.state),
        types: data.rounds?.map((r) => r?.question?.type),
        keys: Object.keys(data),
        known: Boolean(me),
        how: Object.keys(how),
        guesses: [...mine].map(([n, g]) => `${n} ${g.from}`),
        board: data.leaderboards?.round && { round: data.leaderboards.round.roundNumber, entries: data.leaderboards.round.entries?.length, guesses: data.leaderboards.round.guesses?.length, guessKeys: Object.keys(data.leaderboards.round.guesses?.find(Boolean) ?? {}) },
        list: Array.isArray(data.guesses) ? Object.keys(data.guesses[0] ?? {}) : null
      });
      return { hear, about };
    }
    function findGame(data, token) {
      const queue = [data];
      for (let n = 0; queue.length && n < 2e4; n++) {
        const x = queue.shift();
        if (!x || typeof x !== "object") continue;
        if (x.token === token && Array.isArray(x.rounds) && x.player) return x;
        queue.push(...Object.values(x));
      }
      return null;
    }
    const newer = (a, b) => {
      if (![a, b].every((v) => /^\d+(\.\d+){1,3}$/.test(v))) return false;
      const x = a.split(".").map(Number), y = b.split(".").map(Number);
      for (let i = 0; i < 4; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) > (y[i] ?? 0);
      return false;
    };
    globalThis.CircledMetaGame = { mapPage, newer, modeOf, partyPage, soloToken, resultsToken, challengeToken, gameHere, challenge, decodePano, access, liveView, reviewView, distance, kmBetween, estimateScore, exactScores, findGame };
  })();

  // src/ranks.js
  globalThis.CircledMetaRankIcons = {
    Bronze: "data:image/webp;base64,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",
    Silver: "data:image/webp;base64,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",
    Gold: "data:image/webp;base64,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",
    Master: "data:image/webp;base64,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",
    Champion: "data:image/webp;base64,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"
  };

  // src/shapes.js
  (() => {
    function outward(points, by) {
      const pts = points.filter((q, i) => {
        const o = points[(i + points.length - 1) % points.length];
        return Math.hypot(q[0] - o[0], q[1] - o[1]) > 0.5;
      }), n = pts.length;
      if (n < 3) return points;
      const way = pts.reduce((sum, [x, y], i) => {
        const [u, v] = pts[(i + 1) % n];
        return sum + x * v - u * y;
      }, 0) > 0 ? 1 : -1;
      const side = (a, b) => {
        const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
        return [way * (b[1] - a[1]) / l, -way * (b[0] - a[0]) / l];
      };
      return pts.flatMap((q, i) => {
        const a = side(pts[(i + n - 1) % n], q), b = side(q, pts[(i + 1) % n]), dot = a[0] * b[0] + a[1] * b[1], both = [a[0] + b[0], a[1] + b[1]], to = ([x, y], far) => [q[0] + x * far, q[1] + y * far];
        if (dot < 0.5 && way * (a[0] * b[1] - a[1] * b[0]) < 0) return [to(both, by * 1.6 / (Math.hypot(...both) || 1))];
        if (dot >= -0.2) return [to(both, by / (1 + dot))];
        const long = Math.hypot(...both), tip = long > 1e-6 ? both.map((v) => v / long) : [-way * a[1], way * a[0]];
        return [to(a, by), to(tip, by * 1.26), to(b, by)];
      });
    }
    function inFront(points, ahead, least = 0.05) {
      return points.flatMap((b, i) => {
        const a = points[(i + points.length - 1) % points.length], from = ahead(a) - least, to = ahead(b) - least;
        const cross = from < 0 !== to < 0 ? [a.map((v, k) => v + (b[k] - v) * from / (from - to))] : [];
        return to < 0 ? cross : [...cross, b];
      });
    }
    const inside = (line, px, py) => line.reduce((is, [ax, ay], i) => {
      const [bx, by] = line[(i + 1) % line.length];
      return ay > py !== by > py && px < (bx - ax) * (py - ay) / (by - ay) + ax ? !is : is;
    }, false);
    const enters = (line, w, h) => line.some(([ax, ay], i) => {
      const [bx, by] = line[(i + 1) % line.length];
      let from = 0, to = 1;
      for (const [a, d, most] of [[ax, bx - ax, w], [ay, by - ay, h]]) {
        if (!d) {
          if (a < 0 || a > most) return false;
          continue;
        }
        const p = -a / d, q = (most - a) / d;
        from = Math.max(from, Math.min(p, q));
        to = Math.min(to, Math.max(p, q));
      }
      return from <= to;
    });
    const over = (a, b, room = 0) => a.x < b.x + b.w + room && a.x + a.w > b.x - room && a.y < b.y + b.h + room && a.y + a.h > b.y - room;
    const framed = (line) => {
      const xs = line.map((p) => p[0]), ys = line.map((p) => p[1]), x = Math.min(...xs), y = Math.min(...ys);
      return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y, line };
    };
    function lost(box, { covers, numbers, others }, room = 0) {
      if (covers.some((o) => over(box, o, room))) return 3;
      if (numbers.some((o) => over(box, o, room))) return 2;
      return others.some((o) => over(box, o) && [0.1, 0.5, 0.9].flatMap((u) => [0.1, 0.5, 0.9].map((v) => inside(o.line, box.x + u * box.w, box.y + v * box.h))).filter(Boolean).length > (room ? 0 : 2)) ? 1 : 0;
    }
    function numberSpot(want, line, { w, h }, size, span, gap, taken) {
      const box = ([x, y]) => ({ x, y, w: span, h: size }), now = lost(box(want), taken);
      if (!now) return { at: want, bad: 0 };
      const best = [];
      line.forEach(([ax, ay], i) => {
        const [bx, by] = line[(i + 1) % line.length], steps = Math.min(200, Math.ceil(Math.hypot(bx - ax, by - ay) / 12)) || 1;
        for (let n = 0; n < steps; n++) {
          const px = ax + (bx - ax) * n / steps, py = ay + (by - ay) * n / steps;
          if (px < 0 || px > w || py < 0 || py > h) continue;
          for (const below of [false, true]) for (let off = gap; off <= gap + size; off += 4) {
            const x = px - span / 2, y = py + (below ? off : -off - size), far = Math.hypot(x - want[0], y - want[1]) + (below ? 60 : 0);
            if (far >= (best[0]?.far ?? Infinity) || x < 4 || y < 4 || x > w - span - 4 || y > h - size - 4 || [0, span / 2, span].some((s) => inside(line, x + s, y) || inside(line, x + s, y + size))) continue;
            const bad = lost(box([x, y]), taken, 4);
            if (bad < 3 && far < (best[bad]?.far ?? Infinity)) best[bad] = { at: [x, y], on: [px, py], below, off, far, bad };
            break;
          }
        }
      });
      if (best[0]?.far > 250 && (now === 1 || best[1])) best[0] = null;
      return best.slice(0, now).find(Boolean) ?? { at: want, bad: now };
    }
    function corners(pts, most) {
      const n = pts.length, to = (a, b) => {
        const t = Math.min(0.5, most / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1));
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      };
      return pts.map((p, i) => [to(p, pts[(i + n - 1) % n]), p, to(p, pts[(i + 1) % n])]);
    }
    function rounded(pts, most) {
      const at = (p) => p.map((v) => v.toFixed(1)).join(" ");
      return `${corners(pts, most).map(([from, p, to], i) => `${i ? "L" : "M"}${at(from)}Q${at(p)} ${at(to)}`).join("")}Z`;
    }
    const smoothed = (pts, most) => corners(pts, most).flatMap(([a, p, b]) => [0, 0.25, 0.5, 0.75, 1].map((t) => [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * p[k] + t * t * b[k])));
    function along(pts, most, step = 12) {
      const line = smoothed(pts, most), long = line.map(([x, y], i) => {
        const [u, v] = line[(i + 1) % line.length];
        return Math.hypot(u - x, v - y);
      }), whole = long.reduce((a, b) => a + b, 0), n = Math.max(12, Math.ceil(whole / step)), out = [];
      for (let i = 0, gone = 0, q = 0; q < n && i < line.length; i++) {
        const a = line[i], b = line[(i + 1) % line.length];
        for (; q < n && whole * q / n < gone + long[i]; q++) {
          const t = (whole * q / n - gone) / long[i];
          out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
        gone += long[i];
      }
      return out.length ? out : pts;
    }
    const clamp = (v, least, most) => Math.max(least, Math.min(most, v));
    const turn = (from, to) => (to - from + 540) % 360 - 180;
    function ease(gap, speed, ms, pace) {
      const rate = speed - gap / pace, left = Math.exp(-ms / pace);
      return [-(rate * ms - gap) * left, (speed - rate * ms / pace) * left];
    }
    const BEND = 1.9;
    function flight(from, to, most, shape = 1) {
      const start = { yaw: from.yaw, pitch: from.pitch }, yaw = turn(from.yaw, to.yaw), pitch = to.pitch - from.pitch, far = Math.hypot(yaw, pitch * shape), a = from.fov, b = to.fov, k = BEND ** 2;
      let long, spot;
      if (far < 0.5) {
        long = Math.abs(Math.log(b / a)) / BEND;
        spot = (s) => [long ? s / long : 1, a * Math.exp(Math.sign(b - a) * BEND * s)];
      } else {
        const r = (w, sign) => -Math.asinh((b * b - a * a + sign * k * k * far * far) / (2 * w * k * far)), r0 = r(a, 1), r1 = r(b, -1);
        long = (r1 - r0) / BEND;
        spot = (s) => [a / k / far * (Math.cosh(r0) * Math.tanh(BEND * s + r0) - Math.sinh(r0)), a * Math.cosh(r0) / Math.cosh(BEND * s + r0)];
      }
      const ms = clamp(260 * BEND * long, 450, 1100);
      return { ms, at(t) {
        const part = clamp(t / ms, 0, 1);
        if (part === 1) return { yaw: to.yaw, pitch: to.pitch, fov: to.fov };
        const [way, fov] = spot(long * part * (1 + part * (3 - 2 * part)) / 2);
        return { yaw: (start.yaw + yaw * way + 360) % 360, pitch: start.pitch + pitch * way, fov: Math.min(fov, Math.max(most, a, b)) };
      } };
    }
    const nearing = ({ ms, gone }) => {
      const part = clamp(1 - (ms - gone) / 500, 0, 1);
      return part * part * (3 - 2 * part);
    };
    function darkness() {
      let level = 0;
      const parts = /* @__PURE__ */ new Map();
      return {
        // `near`: how much of it there should be by now for the clue `on`, if any.
        step(on, near, ms) {
          if (!level) parts.clear();
          if (on === null) {
            level = Math.max(0, level - ms / 200);
            return level > 0;
          }
          const was = parts.get(on) ?? 0, others = [...parts.keys()].some((k) => k !== on), part = others ? Math.max(was, Math.min(near, was + ms / 300)) : 1;
          for (const [k, v] of parts) if (part === 1) parts.delete(k);
          else parts.set(k, v * (1 - part) / (1 - was));
          parts.set(on, part);
          level = Math.max(level, Math.min(near, level + ms / 300));
          return level < near || part < near;
        },
        set(on) {
          parts.clear();
          level = on === null ? 0 : 1;
          if (level) parts.set(on, 1);
        },
        get level() {
          return level;
        },
        share: (k) => level * (parts.get(k) ?? 0),
        layers: () => level ? [...parts].filter(([, v]) => v).map(([k, v]) => [k, 1 - (1 - 0.42 * level) ** v]) : []
      };
    }
    globalThis.CircledMetaShapes = { shade: true, nearing, darkness, outward, inFront, inside, enters, framed, lost, numberSpot, rounded, smoothed, along, ease, flight };
  })();

  // src/viewer.js
  (() => {
    const RAD = Math.PI / 180, TILE = 512, TALLEST = 90, SHORTEST = 15, CLOSEST = 10;
    const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
    const fovForZoom = (zoom) => 2 * Math.atan(2 ** (1 - Math.max(0, zoom))) / RAD;
    function basis({ yaw, pitch }) {
      const s = Math.sin(yaw * RAD), c = Math.cos(yaw * RAD), sp = Math.sin(pitch * RAD), cp = Math.cos(pitch * RAD);
      return { right: [c, 0, -s], up: [-sp * s, cp, -sp * c], forward: [cp * s, sp, cp * c] };
    }
    function tilt(d, center, [nose, side] = [0, 0]) {
      const s = Math.sin(center * RAD), c = Math.cos(center * RAD), sn = Math.sin(nose * RAD), cn = Math.cos(nose * RAD), ss = Math.sin(side * RAD), cs = Math.cos(side * RAD);
      const right = d[0] * c - d[2] * s, ahead = d[0] * s + d[2] * c, z = ahead * cn + d[1] * sn, y = d[1] * cn - ahead * sn, x = right * cs + y * ss;
      return [x * c + z * s, y * cs - right * ss, z * c - x * s];
    }
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const focal = (fov, w) => w / 2 / Math.tan(fov / 2 * RAD);
    function toDirection(view, x, y) {
      const { right, up, forward } = basis(view), f = focal(view.fov, view.w), a = x - view.w / 2, b = view.h / 2 - y;
      const d = [0, 1, 2].map((i) => forward[i] * f + right[i] * a + up[i] * b), n = Math.hypot(...d);
      return d.map((v) => v / n);
    }
    function inPicture(view, x, y) {
      const on = x < 0 ? -1 : x > view.w ? 1 : 0;
      return toDirection(on ? { ...view, yaw: view.yaw + on * 90 } : view, x - on * view.w, y);
    }
    function toScreen(camera, d) {
      const { right, up, forward } = basis(camera), ahead = dot(d, forward), f = focal(camera.fov, camera.w) / ahead;
      return { x: camera.w / 2 + dot(d, right) * f, y: camera.h / 2 - dot(d, up) * f, ahead };
    }
    function aim(camera, d, x, y) {
      const across = x - camera.w / 2, up = camera.h / 2 - y, f = focal(camera.fov, camera.w), n = Math.hypot(across, up, f);
      const pitch = clamp((Math.asin(clamp(d[1] * n / Math.hypot(up, f), -1, 1)) - Math.atan2(up, f)) / RAD, -90, 90), s = Math.sin(pitch * RAD), c = Math.cos(pitch * RAD);
      return { yaw: ((Math.atan2(d[0], d[2]) - Math.atan2(across, c * f - s * up)) / RAD + 720) % 360, pitch };
    }
    const limits = ({ w, h }, shortest = SHORTEST) => [shortest, TALLEST].map((v) => 2 * Math.atan(Math.tan(v / 2 * RAD) * w / h) / RAD);
    function glide(fov, way, ms, [least, most]) {
      for (let left = ms; left > 0; left -= 4) {
        const room = way < 0 ? fov - least : most - fov;
        if (room < 0.05) return way < 0 ? least : most;
        fov += way * Math.min(room, 0.178 * Math.min(1, (room / 35) ** 0.6) * Math.min(4, left));
      }
      return fov;
    }
    function outline(view, [x0, y0, x1, y1]) {
      const corners = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], steps = 8;
      const line = corners.flatMap(([ax, ay], i) => {
        const [bx, by] = corners[(i + 1) % 4];
        return Array.from({ length: steps }, (_, n) => inPicture(view, ax + (bx - ax) * n / steps, ay + (by - ay) * n / steps));
      });
      if (x0 >= 0 && x1 <= view.w) return line;
      const camera = { yaw: facing(inPicture(view, (x0 + x1) / 2, view.h / 2)).yaw, pitch: 0, fov: 90, w: 2, h: 2 }, seen = line.map((d) => toScreen(camera, d));
      const height = (from) => seen.slice(from, from + steps + 1).reduce((sum, q) => sum + q.y, 0) / (steps + 1), left = seen[0].x, right = seen[steps].x, top = height(0), low = height(2 * steps);
      const straight = [[left, top], [right, top], [right, low], [left, low]];
      return straight.flatMap(([ax, ay], i) => {
        const [bx, by] = straight[(i + 1) % 4];
        return Array.from({ length: steps }, (_, n) => toDirection(camera, ax + (bx - ax) * n / steps, ay + (by - ay) * n / steps));
      });
    }
    const facing = (d) => ({ yaw: (Math.atan2(d[0], d[2]) / RAD + 360) % 360, pitch: Math.asin(clamp(d[1], -1, 1)) / RAD });
    const turn = (from, to) => (to - from + 540) % 360 - 180;
    function sharpEnough(camera, coverage, scale = 1) {
      const need = focal(camera.fov, camera.w) * scale * 2 * Math.PI;
      for (let z = 2; z < 5; z++) if (TILE * 2 ** z * coverage >= need * 0.9) return z;
      return 5;
    }
    const looked = [];
    function spotsOnScreen({ yaw, pitch, fov, w, h }, center, lean = [0, 0]) {
      const key = [yaw, pitch, fov, w, h, center, ...lean].join(), known = looked.find((l) => l.key === key);
      if (known) return known.spots;
      const nx = 24, ny = 14, f = focal(fov, w), spots = new Float64Array((nx + 1) * (ny + 1) * 3);
      const { right: r, up: u, forward: o } = basis({ yaw, pitch }), [R, U, F] = [r, u, o].map((d) => tilt(d, center, lean));
      for (let j = 0, n = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
        const a = w * (i / nx - 0.5), b = h * (0.5 - j / ny), x = F[0] * f + R[0] * a + U[0] * b, y = F[1] * f + R[1] * a + U[1] * b, z = F[2] * f + R[2] * a + U[2] * b;
        spots[n++] = (((Math.atan2(x, z) / RAD - center) / 360 + 0.5) % 1 + 1) % 1;
        spots[n++] = 0.5 - Math.atan2(y, Math.sqrt(x * x + z * z)) / Math.PI;
        spots[n++] = Math.hypot(i / nx - 0.5, j / ny - 0.5);
      }
      looked.unshift({ key, spots });
      looked.length = Math.min(looked.length, 4);
      return spots;
    }
    function visibleTiles(camera, center, coverage, z, lean) {
      const W = TILE * 2 ** z * coverage, H = W / 2, cols = Math.ceil(W / TILE), rows = Math.ceil(H / TILE), found = /* @__PURE__ */ new Map(), spots = spotsOnScreen(camera, center, lean);
      for (let n = 0; n < spots.length; n += 3) {
        const at = Math.min(rows - 1, Math.floor(spots[n + 1] * H / TILE)) * cols + Math.min(cols - 1, Math.floor(spots[n] * W / TILE)), away = spots[n + 2];
        if (!(found.get(at) <= away)) found.set(at, away);
      }
      return [...found].sort((a, b) => a[1] - b[1]).map(([at]) => `${z}/${at % cols}/${Math.floor(at / cols)}`);
    }
    const shared = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    const ROOM = 6, REACH = 12;
    const { outward, inFront, enters, rounded, smoothed, along, ease, flight, nearing, darkness } = globalThis.CircledMetaShapes;
    function traced(points, room = ROOM, round = 12) {
      const sides = points.map((q, i) => [points[(i + points.length - 1) % points.length], q]);
      const holds = (x, y) => sides.reduce((odd, [[ax, ay], [bx, by]]) => ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax ? !odd : odd, false);
      const nearest = (x, y) => {
        if (holds(x, y)) return { x, y, gap: 0 };
        let best = null;
        for (const [[ax, ay], [bx, by]] of sides) {
          const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1), px = ax + t * dx, py = ay + t * dy, gap = Math.hypot(x - px, y - py);
          if (!best || gap < best.gap) best = { x: px, y: py, gap };
        }
        return best;
      };
      const around = (list) => {
        const xs = list.map((p) => p[0]), ys = list.map((p) => p[1]), x = Math.min(...xs) - room, y = Math.min(...ys) - room;
        return { x, y, w: Math.max(...xs) + room - x, h: Math.max(...ys) + room - y };
      };
      const box = around(points), parts = [];
      const k = box.w > box.h ? 0 : 1, all = points.map((p) => p[k]), start = Math.min(...all), end = Math.max(...all), n = clamp(Math.ceil((end - start) / 30), 1, 16), size = (end - start) / n;
      for (let i = 0; i < n; i++) {
        const from = start + i * size, to = from + size, on = points.filter((p) => p[k] >= from && p[k] <= to);
        for (const [a, b] of sides) for (const v of [from, to]) if (a[k] > v !== b[k] > v) {
          const t = (v - a[k]) / (b[k] - a[k]);
          on.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
        if (on.length) parts.push(around(on));
      }
      return { ...box, parts, nearest, rim: along(room ? outward(points, room) : points, round) };
    }
    function onScreen(points, w, h) {
      for (const [k, edge, way] of [[0, 0, 1], [0, w, -1], [1, 0, 1], [1, h, -1]]) points = points.flatMap((b, i) => {
        const a = points[(i + points.length - 1) % points.length], from = (a[k] - edge) * way, to = (b[k] - edge) * way;
        const cross = from < 0 !== to < 0 ? [[a[0] + (b[0] - a[0]) * from / (from - to), a[1] + (b[1] - a[1]) * from / (from - to)]] : [];
        return to < 0 ? cross : [...cross, b];
      });
      return points;
    }
    const covered = (r, b) => !shared(r, b) ? 0 : b.parts ? b.parts.reduce((sum, p) => sum + shared(r, p), 0) : shared(r, b);
    const areaOf = (b) => Math.max(1, b.parts ? Math.min(b.w * b.h, b.parts.reduce((sum, p) => sum + p.w * p.h, 0)) : b.w * b.h);
    function gapTo(a, b) {
      if (!b.rim) return apart(a, b);
      let least = Infinity;
      const right = a.x + a.w, low = a.y + a.h;
      for (const [x, y] of b.rim) {
        const dx = x > right ? x - right : x < a.x ? a.x - x : 0, dy = y > low ? y - low : y < a.y ? a.y - y : 0, far = dx * dx + dy * dy;
        if (far < least) least = far;
      }
      return Math.sqrt(least);
    }
    const offRim = (a, [x, y]) => Math.hypot(Math.max(0, x - a.x - a.w, a.x - x), Math.max(0, y - a.y - a.h, a.y - y));
    const apart = (a, b) => Math.hypot(Math.max(0, b.x - a.x - a.w, a.x - b.x - b.w), Math.max(0, b.y - a.y - a.h, a.y - b.y - b.h));
    function lineTo(label, box) {
      if (box.rim) {
        const cx = label.x + label.w / 2, cy = label.y + label.h / 2;
        let best = null, least = Infinity;
        for (const q of box.rim) {
          const far = offRim(label, q) + 0.12 * Math.hypot(q[0] - cx, q[1] - cy);
          if (far < least) {
            best = q;
            least = far;
          }
        }
        return [clamp(best[0], label.x + 10, label.x + label.w - 10), clamp(best[1], label.y + 10, label.y + label.h - 10), ...best];
      }
      const x0 = clamp(box.x + box.w / 2, label.x, label.x + label.w), y0 = clamp(box.y + box.h / 2, label.y, label.y + label.h);
      return [x0, y0, clamp(x0, box.x, box.x + box.w), clamp(y0, box.y, box.y + box.h)];
    }
    function joint(label, line, { w, h }, was, ms) {
      const n = line.length, cx = label.x + label.w / 2, cy = label.y + label.h / 2, from = [0];
      const at = (i2, t) => {
        const [x, y] = line[i2], [u, v] = line[(i2 + 1) % n];
        return [x + (u - x) * t, y + (v - y) * t];
      };
      for (let i2 = 0; i2 < n; i2++) {
        const [x, y] = line[i2], [u, v] = line[(i2 + 1) % n];
        from.push(from[i2] + Math.hypot(u - x, v - y));
      }
      const whole = from[n] || 1, cost = (q) => offRim(label, q) + 0.12 * Math.hypot(q[0] - cx, q[1] - cy) + 4 * Math.hypot(Math.max(0, -q[0], q[0] - w), Math.max(0, -q[1], q[1] - h));
      const kept = [], least = (i2) => {
        if (kept[i2]) return kept[i2];
        let a = 0, b = 1;
        for (let k = 0; k < 16; k++) {
          const t2 = (b - a) / 3;
          if (cost(at(i2, a + t2)) <= cost(at(i2, b - t2))) b -= t2;
          else a += t2;
        }
        const t = (a + b) / 2;
        return kept[i2] = { s: (from[i2] + t * (from[i2 + 1] - from[i2])) / whole, cost: cost(at(i2, t)) };
      };
      const spot = (s2) => {
        let i2 = 0;
        while (i2 < n - 1 && from[i2 + 1] <= s2 * whole) i2++;
        return i2;
      };
      const ends = line.map(cost);
      let best = null;
      for (const i2 of ends.map((_, i3) => i3).sort((a, b) => ends[a] - ends[b])) if (!best || Math.min(ends[i2], ends[(i2 + 1) % n]) - 5.12 * (from[i2 + 1] - from[i2]) < best.cost) {
        const o = least(i2);
        if (!best || o.cost < best.cost) best = o;
      }
      let s = best.s, sliding = false;
      if (was) {
        let i2 = spot(was.s), near = least(i2);
        for (const way of [1, -1]) for (let k = 0; k < n; k++) {
          const j = (i2 + way + n) % n, o = least(j);
          if (o.cost > near.cost - 1e-6) break;
          i2 = j;
          near = o;
        }
        if (!was.sliding && near.cost < best.cost + 8) s = near.s;
        else {
          const gap = (best.s - was.s + 1.5) % 1 - 0.5, left = gap * Math.exp(-ms / 60);
          sliding = Math.abs(left) * whole > 1;
          s = sliding ? (best.s - left + 1) % 1 : best.s;
        }
      }
      const i = spot(s), long = from[i + 1] - from[i], end = at(i, long ? clamp((s * whole - from[i]) / long, 0, 1) : 0);
      return { s, sliding, end };
    }
    function runsThrough([x0, y0, x1, y1], b) {
      if (b.parts) return b.parts.some((p) => runsThrough([x0, y0, x1, y1], p));
      let from = 0, to = 1;
      for (const [p, d, low, high] of [[x0, x1 - x0, b.x, b.x + b.w], [y0, y1 - y0, b.y, b.y + b.h]]) {
        if (Math.abs(d) < 1e-6) {
          if (p <= low || p >= high) return false;
          continue;
        }
        const a = (low - p) / d, c = (high - p) / d;
        from = Math.max(from, Math.min(a, c));
        to = Math.min(to, Math.max(a, c));
      }
      return to - from > 1e-3;
    }
    const staying = (far) => far > 4 ? 0.04 + far / 400 : 0;
    function layout(items, screen, avoid = [], photo = null) {
      const GAP = 26, STEP = 24, right = screen.x + screen.w, low = screen.y + screen.h;
      const options = items.map(({ box, w, h, at, held }) => {
        const xs = [box.x + box.w / 2 - w / 2, box.x, box.x + box.w - w], ys = [box.y + box.h / 2 - h / 2, box.y, box.y + box.h - h], spots = at ? [[at.x, at.y]] : [];
        if (!held) for (const x of xs) spots.push([x, box.y - h - GAP], [x, box.y + box.h + GAP]);
        if (!held) for (const y of ys) spots.push([box.x + box.w + GAP, y], [box.x - w - GAP, y]);
        if (!held && box.rim) for (let i = 0, by = Math.max(1, Math.floor(box.rim.length / 40)); i < box.rim.length; i += by) {
          const [x, y] = box.rim[i];
          spots.push([x - w / 2, y - h - GAP], [x - w / 2, y + GAP], [x + GAP, y - h / 2], [x - w - GAP, y - h / 2]);
        }
        if (!held) {
          for (let i = 0, x = screen.x; x + w <= right; i++, x += STEP) for (let j = 0, y = screen.y; y + h <= low; j++, y += STEP) if (!((i | j) & 1) || gapTo({ x, y, w, h }, box) < 150) spots.push([x, y]);
        }
        return spots.map(([px, py]) => {
          const r = { x: clamp(px, screen.x, Math.max(screen.x, right - w)), y: clamp(py, screen.y, Math.max(screen.y, low - h)), w, h }, area = w * h;
          r.apart = gapTo(r, box);
          r.line = r.apart > 16 ? lineTo(r, box) : null;
          r.cost = r.apart / 200 + (r.apart < 20 ? 0.5 * (1 - r.apart / 20) : 0) + (at ? staying(Math.hypot(r.x - at.x, r.y - at.y)) : 0) + (photo ? 0.12 * shared(r, photo) / area : 0);
          for (const b of avoid) r.cost += 14 * shared(r, b) / Math.min(area, b.w * b.h);
          for (const { box: b } of items) {
            const o = covered(r, b);
            if (o) r.cost += (b === box ? 4 : 3) * (o / area + o / areaOf(b));
            if (r.line && b !== box && runsThrough(r.line, b)) r.cost += 0.3;
          }
          return r;
        }).sort((a, b) => a.cost - b.cost);
      });
      const roomy = (r) => ({ x: r.x - 8, y: r.y - 8, w: r.w + 16, h: r.h + 16 });
      const between = (a, b) => 14 * shared(a, b) / Math.min(a.w * a.h, b.w * b.h) + (shared(roomy(a), b) ? 0.25 : 0) + (a.line && runsThrough(a.line, b) ? 0.6 : 0) + (b.line && runsThrough(b.line, a) ? 0.6 : 0) + (a.line && b.line && crosses(a.line, b.line) ? 0.6 : 0);
      const pick = (i, others) => {
        let best2 = null, least2 = Infinity;
        for (const r of options[i]) {
          if (r.cost >= least2 - 1e-9) break;
          let cost = r.cost;
          for (const o of others) {
            cost += between(r, o);
            if (cost >= least2) break;
          }
          if (cost < least2 - 1e-9) {
            best2 = r;
            least2 = cost;
          }
        }
        return best2 ?? options[i][0];
      };
      let best = null, least = Infinity;
      const n = items.length, tries = items.some((i) => i.at) ? 1 : n;
      for (let first = 0; first < tries; first++) {
        const at = Array(n).fill(null);
        for (let round = 0, moved = true; moved && round < 6; round++) {
          moved = false;
          for (let k = 0; k < n; k++) {
            const i = (first + k) % n, next = pick(i, at.filter((r, j) => r && j !== i));
            if (next !== at[i]) {
              at[i] = next;
              moved = true;
            }
          }
        }
        const cost = at.reduce((sum, r, i) => sum + r.cost + at.slice(i + 1).reduce((m, o) => m + between(r, o), 0), 0);
        if (cost < least - 1e-9) {
          best = at;
          least = cost;
        }
      }
      return best ?? [];
    }
    const crosses = ([ax, ay, bx, by], [cx, cy, dx, dy]) => {
      const side = (px, py, qx, qy, rx, ry) => Math.sign((qx - px) * (ry - py) - (qy - py) * (rx - px));
      return side(ax, ay, bx, by, cx, cy) !== side(ax, ay, bx, by, dx, dy) && side(cx, cy, dx, dy, ax, ay) !== side(cx, cy, dx, dy, bx, by);
    };
    const fitIn = (items, screen, avoid, photo, more) => {
      const hides = (at, b) => covered(at, b) > 0.15 * Math.min(at.w * at.h, areaOf(b)), covers = (i) => items.some((o) => o !== i && (hides(i.at, o.box) || o.at && hides(i.at, o.at)));
      return layout(items.map((i) => ({ ...i, held: Boolean(i.at) && (Boolean(more) || !covers(i)) })), screen, avoid, photo);
    };
    function tie(r, box) {
      const one = (at, size, from, room) => at >= from + room ? [1, at - from - room] : at + size <= from ? [-1, at + size - from] : [0, (at + size / 2 - from) / Math.max(1, room)];
      return [one(r.x, r.w, box.x, box.w), one(r.y, r.h, box.y, box.h)];
    }
    function follow([across, down], box, { w, h }, screen) {
      const one = ([side, by], size, from, room, low, most) => clamp(side > 0 ? from + room + by : side < 0 ? from + by - size : from + room * by - size / 2, low, Math.max(low, low + most - size));
      return { x: one(across, w, box.x, box.w, screen.x, screen.w), y: one(down, h, box.y, box.h, screen.y, screen.h), w, h };
    }
    const VERTEX = `attribute vec2 at; uniform vec4 rect; uniform vec2 used; uniform vec3 right, up, forward; uniform vec2 zoom; uniform float center, layer; varying vec2 spot;
    void main() { vec2 p = mix(rect.xy, rect.zw, at); float a = (p.x - .5) * 6.283185307 + center, e = (.5 - p.y) * 3.141592654;
      vec3 d = vec3(cos(e) * sin(a), sin(e), cos(e) * cos(a)); float far = dot(d, forward); gl_Position = vec4(dot(d, right) * zoom.x, dot(d, up) * zoom.y, layer * far, far); spot = at * used; }`;
    const FRAGMENT = `precision mediump float; uniform sampler2D tile; varying vec2 spot; void main() { gl_FragColor = vec4(texture2D(tile, spot).rgb, 1.); }`;
    const GRID = 32, KEEP = 100, AT_ONCE = 12, WHOLE = 3, MOST = 21e5;
    function painter(canvas) {
      const gl = canvas.getContext("webgl", { alpha: false, antialias: false });
      if (!gl) throw new Error("This browser can't draw the panorama.");
      const program = gl.createProgram();
      for (const [type, code] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
        const s = gl.createShader(type);
        gl.shaderSource(s, code);
        gl.compileShader(s);
        gl.attachShader(program, s);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("This browser can't draw the panorama.");
      gl.useProgram(program);
      gl.enable(gl.DEPTH_TEST);
      const points = [], order = [];
      for (let j = 0; j <= GRID; j++) for (let i = 0; i <= GRID; i++) points.push(i / GRID, j / GRID);
      for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
        const a = j * (GRID + 1) + i, b = a + GRID + 1;
        order.push(a, b, a + 1, a + 1, b, b + 1);
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(order), gl.STATIC_DRAW);
      const at = gl.getAttribLocation(program, "at");
      gl.enableVertexAttribArray(at);
      gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
      const place = Object.fromEntries(["rect", "used", "right", "up", "forward", "zoom", "center", "layer"].map((n) => [n, gl.getUniformLocation(program, n)]));
      return {
        texture(bitmap) {
          const t = gl.createTexture();
          gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bitmap);
          gl.generateMipmap(gl.TEXTURE_2D);
          for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
          return t;
        },
        drop: (t) => gl.deleteTexture(t),
        draw(camera, center, coverage, tiles, lean) {
          const b = Object.fromEntries(Object.entries(basis(camera)).map(([k, d]) => [k, tilt(d, center, lean)])), f = focal(camera.fov, camera.w);
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.clearColor(0.06, 0.06, 0.07, 1);
          gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
          for (const k of ["right", "up", "forward"]) gl.uniform3fv(place[k], b[k]);
          gl.uniform2f(place.zoom, 2 * f / camera.w, 2 * f / camera.h);
          gl.uniform1f(place.center, center * RAD);
          for (const [key, texture] of tiles) {
            const [z, x, y] = key.split("/").map(Number), W = TILE * 2 ** z * coverage, H = W / 2;
            const right = Math.min(W, (x + 1) * TILE), low = Math.min(H, (y + 1) * TILE);
            gl.uniform1f(place.layer, 0.8 - z * 0.2);
            gl.uniform4f(place.rect, x * TILE / W, y * TILE / H, right / W, low / H);
            gl.uniform2f(place.used, right / TILE - x, low / TILE - y);
            gl.bindTexture(gl.TEXTURE_2D, texture);
            gl.drawElements(gl.TRIANGLES, order.length, gl.UNSIGNED_SHORT, 0);
          }
        },
        lost: () => gl.isContextLost(),
        stop: () => gl.getExtension("WEBGL_lose_context")?.loseContext()
      };
    }
    const STYLE = `.pano { position: absolute; inset: 0; overflow: hidden; user-select: none; -webkit-user-select: none; } .pano.turnable { touch-action: none; cursor: grab; } .pano.over { cursor: pointer; } .pano.held { cursor: grabbing; }
    .pano > canvas, .pano > svg { position: absolute; inset: 0; width: 100%; height: 100%; } .pano > .whole { object-fit: contain; } .pano > svg, .pano > .light { pointer-events: none; } .pano > .light.in { mix-blend-mode: overlay; }
    .pano path { fill: none; stroke-linejoin: round; } .pano .edge { stroke: rgba(0,0,0,.55); stroke-width: 6; } .pano .shade { stroke: rgba(0,0,0,.42); stroke-width: 5; filter: blur(2.5px); } .pano .soft { filter: blur(.45px); } .pano .link.soft { filter: blur(.45px) drop-shadow(0 0 2px rgba(0,0,0,.6)); }
    .pano:not(.still) .shade { stroke: rgba(0,0,0,.3); stroke-width: 4.5; filter: none; } .pano:not(.still) .soft, .pano:not(.still) .link.soft { filter: none; }
    .pano .label { position: absolute; left: 0; top: 0; width: max-content; max-width: min(calc(384px * var(--k, 1)), 80vw); box-sizing: border-box; padding: 8px 12px 9px; background: rgba(30,26,44,.94); color: #f1f1f3; border: 2px solid; border-radius: 10px; box-shadow: 0 4px 18px rgba(0,0,0,.4); pointer-events: none; font: calc(15px * var(--k, 1))/1.4 system-ui, sans-serif; text-wrap: pretty; } .pano .label[hidden] { display: none; }
    .pano .label b { display: block; font-size: calc(16px * var(--k, 1)); line-height: 1.3; color: #fff; } .pano .label b span { display: block; } .pano .label p { display: none; margin: 4px 0 0; } .pano .label.open { z-index: 1; } .pano .label.open p { display: block; animation: pano-new .15s ease-out; } .pano .label b i { display: inline-block; min-width: 1.25em; margin-right: 6px; border-radius: 4px; color: #1e1a2c; font: 700 .8em/1.25em system-ui, sans-serif; text-align: center; vertical-align: 1px; } .pano .label em { display: none; font-style: normal; } .pano .label.open em:not(:empty) { display: inline; } .pano .label em::before { content: "/"; position: relative; top: -.07em; margin: 0 .1em; } .pano .label.open i:has(em:not(:empty)) { padding: 0 .34em; }
    /* Centers the digits themselves. By line height, the browser's rounding puts them up to half a pixel off. */
    @supports (text-box: trim-both cap alphabetic) { .pano .label b i { line-height: 1; text-box: trim-both cap alphabetic; padding: .28em 0 .265em; } .pano .label.open i:has(em:not(:empty)) { padding: .28em .34em .265em; } }
    .pano .label.wider.open { max-width: min(calc(576px * var(--k, 1)), 80vw); }
    .pano .label canvas { display: none; border-radius: 5px; margin: 2px 0 8px; } .pano .label.open canvas { display: block; }
    .pano.pano.pano path.veil { fill: #000; fill-rule: evenodd; opacity: 0; transition: opacity .15s; animation: none; } .pano.pano.pano path.veil.lit { opacity: .42; }
    .pano.stepping .label:not(.now, .open), .pano.stepping path:not(.now) { opacity: .4; }
    .pano .label, .pano path:not(.veil) { transition: opacity .12s; } .pano .label.going { overflow: hidden; } .pano .label.going > * { width: var(--in); } .pano.only .label:not(.on), .pano.only path:not(.on) { opacity: .1; animation: none; } .pano.only.fly path.box:not(.on) { opacity: .6; } .pano.only.fly .label:not(.on), .pano.only.fly path:not(.box):not(.on) { opacity: 0; }
    .pano .label b { position: relative; font-family: GeoGuessr, system-ui, sans-serif; } .pano .label .rank { display: none; position: absolute; right: -2px; top: 0; width: calc(41px * var(--k, 1)); height: calc(41px * var(--k, 1)); } .pano .label.open .rank { display: block; } .pano .label.open b:has(.rank) { min-height: calc(41px * var(--k, 1)); padding-right: calc(48px * var(--k, 1)); } .pano .label .rank img { display: block; width: 100%; animation: pano-new .3s ease-out; }
    .pano .new { animation: pano-new .3s ease-out; } @keyframes pano-new { from { opacity: 0; } }
    .pano .side { position: absolute; display: flex; gap: 6px; pointer-events: none; } .pano .left, .pano .right { top: 80px; bottom: 80px; flex-direction: column; justify-content: center; } .pano .left { left: 12px; align-items: flex-start; } .pano .right { right: 12px; align-items: flex-end; }
    .pano .top, .pano .bottom { left: 240px; right: 240px; flex-wrap: wrap; justify-content: center; } .pano .top { top: 16px; } .pano .bottom { bottom: 16px; }
    .pop .pano .side button, .kept .pano .side button { position: static; display: flex; align-items: center; gap: 7px; padding: 4px 9px 4px 7px; border: 2px solid #665d82; border-radius: 10px; background: rgba(30,26,44,.94); color: #fff; font: 700 14px/1.5 GeoGuessr, system-ui, sans-serif; pointer-events: auto; cursor: pointer; } .pop .pano .side button:hover { background: #3a3354; } .pop .pano .right button, .kept .pano .right button { flex-direction: row-reverse; padding: 4px 7px 4px 9px; }
    .pano .side i { min-width: 20px; height: 20px; border-radius: 5px; background: var(--color); color: #1e1a2c; font: 700 13px/20px system-ui, sans-serif; text-align: center; } .pano .side .arrow { color: var(--color); font-weight: 700; font-size: 16px; line-height: 20px; } .pano .side .name { max-width: 170px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .pano .compass { position: absolute; left: 16px; bottom: 16px; width: 60px; height: 60px; pointer-events: none; font: 700 10px/1 system-ui, sans-serif; } .pano .compass text { fill: #a59fb8; text-anchor: middle; dominant-baseline: central; } .pano .compass text:first-of-type { fill: #fff; font-size: 13px; }`;
    const COMPASS = `<div class="compass" aria-hidden="true"><svg width="60" height="60"><circle cx="30" cy="30" r="29" fill="rgba(30,26,44,.88)" stroke="#665d82" stroke-width="2"/><g><polygon points="25.5,30 30,18 34.5,30" fill="#ff5a5f"/><polygon points="25.5,30 30,42 34.5,30" fill="#d9d6e3"/></g>${["N", "E", "S", "W"].map((t) => `<text>${t}</text>`).join("")}</svg></div>`;
    function turnCompass(el, yaw) {
      el.querySelector("g").setAttribute("transform", `rotate(${-yaw} 30 30)`);
      el.querySelectorAll("text").forEach((t, i) => {
        const at = (i * 90 - yaw) * Math.PI / 180;
        t.setAttribute("x", (30 + 21.5 * Math.sin(at)).toFixed(2));
        t.setAttribute("y", (30 - 21.5 * Math.cos(at)).toFixed(2));
      });
    }
    const SHEETS = '<canvas class="light" aria-hidden="true"></canvas><canvas class="light in" aria-hidden="true"></canvas>';
    const RINGS = Array.from({ length: 12 }, (_, i) => 2 * ((12 - i) / 12) ** 1.6);
    const soft = (t) => t * t * (3 - 2 * t);
    function lighting(el) {
      const [around, inside] = [...el.querySelectorAll(".light")].map((c) => c.getContext("2d"));
      let blank = true;
      return {
        // Those in `there` come up, and the others go. True while any still does.
        grow(pins, there, ms) {
          let going = false;
          for (const p of pins) {
            const to = there.includes(p) ? 1 : 0;
            p.glow = clamp((p.glow ?? 0) + (to ? ms : -ms) / 250, 0, 1);
            going ||= p.glow !== to;
          }
          return going;
        },
        draw(pins, W, H, much, reach) {
          if (!much && blank) return;
          blank = !much;
          for (const ink of [around, inside]) {
            ink.canvas.width = Math.round(W / 2);
            ink.canvas.height = Math.round(H / 2);
            ink.canvas.style.opacity = much;
            ink.scale(0.5, 0.5);
          }
          if (!much) return;
          const shapes = pins.flatMap((p) => {
            const d = p.box && p.glow && p.lines[0].getAttribute("d");
            return d ? [[new Path2D(d), soft(p.glow)]] : [];
          });
          const all = new Path2D(), groups = [[all, 1], ...shapes.filter(([, share]) => share < 1)];
          for (const [path, share] of shapes) if (share === 1) all.addPath(path);
          around.lineJoin = "round";
          inside.fillStyle = "#a6a6a6";
          for (const [path, share] of groups) {
            around.globalAlpha = 0.0185 * share;
            for (const wide of RINGS) {
              around.lineWidth = wide * reach;
              around.stroke(path);
            }
          }
          around.globalCompositeOperation = "destination-out";
          around.globalAlpha = 1;
          for (const [path, share] of shapes) {
            around.fill(path);
            inside.globalAlpha = share;
            inside.fill(path);
          }
        }
      };
    }
    const titleOf = (see) => {
      const [, thing, points] = /^(.*?)((?:→|leans ).*)$/.exec(see) ?? [null, see, ""];
      return [points ? thing.replace(/[\s,]+$/, "") : thing, points];
    };
    function card(clue, svg, labels, n) {
      const lines = ["edge", ""].map((kind) => {
        const p = document.createElementNS("http://www.w3.org/2000/svg", "path");
        if (kind) p.setAttribute("class", kind);
        else {
          p.style.stroke = clue.color;
          p.style.strokeWidth = 2;
        }
        p.classList.add("box");
        svg.append(p);
        return p;
      });
      const link = lines[1].cloneNode(), label = document.createElement("div"), see = document.createElement("b"), [thing, points] = titleOf(clue.see);
      link.classList.remove("box");
      link.style.strokeWidth = 2;
      link.classList.add("link");
      label.style.borderColor = clue.color;
      svg.append(link);
      label.className = "label";
      label.hidden = true;
      label.style.transition = "none";
      const number = document.createElement("i");
      number.textContent = n;
      number.style.background = clue.color;
      const total = document.createElement("em");
      number.append(total);
      see.append(number, thing);
      if (points) {
        const place = document.createElement("span");
        place.textContent = points;
        place.style.color = `color-mix(in srgb, ${clue.color} 75%, white)`;
        see.append(place);
      }
      const means = document.createElement("p");
      means.textContent = clue.means;
      label.append(see, means);
      labels.append(label);
      return { clue, lines, link, label, name: thing };
    }
    function renew(pins, clues, make, partial) {
      const same = (p, c) => p && ["see", "means", "color", "view"].every((k) => p.clue[k] === c[k]) && String(p.clue.box) === String(c.box) && String(p.clue.trace?.points) === String(c.trace?.points) && String(p.clue.closer) === String(c.closer);
      const next = clues.map((c, i) => same(pins[i], c) ? pins[i] : null);
      for (const p of pins) if (!next.includes(p)) for (const e of [...p.lines, p.link, p.label, p.button]) e?.remove();
      const all = next.map((p, i) => {
        if (p) return p;
        const made = make(clues[i], i);
        made.glow = pins[i]?.glow;
        if (pins.length) appear(made);
        return made;
      });
      all.forEach((p, i) => ranked(p, clues[i].rank, partial));
      const says = partial || all.length < 2 ? "" : String(all.length);
      for (const p of all) {
        const total = p.label.querySelector("em");
        if (total.textContent !== says) {
          total.textContent = says;
          p.big = null;
        }
      }
      return all;
    }
    function ranked(p, rank, partial) {
      let spot = p.label.querySelector(".rank");
      if (Boolean(spot) !== Boolean(rank || partial)) {
        p.size = p.big = p.at = null;
        if (spot) spot.remove();
        else {
          spot = document.createElement("div");
          spot.className = "rank";
          p.label.querySelector("b").append(spot);
        }
      }
      if (rank && !spot.firstChild) {
        const face = new Image();
        face.src = globalThis.CircledMetaRankIcons[rank];
        face.alt = rank;
        spot.append(face);
      }
    }
    function appear(p) {
      for (const e of [p.label, ...p.lines, p.link]) {
        e.classList.add("new");
        e.addEventListener("animationend", () => e.classList.remove("new"), { once: true });
      }
    }
    function sizeOf(p, open2) {
      const kept = open2 ? "big" : "size";
      if (p[kept]) return p[kept];
      const { hidden } = p.label, was = p.label.classList.contains("open");
      unstretch(p);
      p.label.hidden = false;
      p.label.classList.toggle("open", open2);
      p[kept] = { w: p.label.offsetWidth, h: p.label.offsetHeight };
      p.label.hidden = hidden;
      p.label.classList.toggle("open", was);
      return p[kept];
    }
    const unstretch = (p) => {
      p.label.classList.remove("going");
      p.label.style.width = p.label.style.height = "";
    };
    function grown(r, { w, h }, box, screen, avoid, others, was) {
      let best = null, least = Infinity, side = 0;
      for (const y of [r.y, r.y + r.h - h]) for (const x of [r.x, r.x + r.w - w, r.x + r.w / 2 - w / 2]) {
        const at = { x: clamp(x, screen.x, Math.max(screen.x, screen.x + screen.w - w)), y: clamp(y, screen.y, Math.max(screen.y, screen.y + screen.h - h)), w, h };
        let cost = 4 * covered(at, box) / Math.min(w * h, areaOf(box)) + (Math.abs(at.x - x) + Math.abs(at.y - y)) / 1e3 + Math.hypot(at.x - r.x, at.y - r.y) / 1e3 - (side === was ? 0.35 : 0);
        for (const b of avoid) cost += 6 * shared(at, b) / Math.min(w * h, b.w * b.h);
        for (const o of others) cost += 2 * shared(at, o) / (o.w * o.h);
        if (cost < least - 1e-9) {
          best = { ...at, side };
          least = cost;
        }
        side++;
      }
      return best;
    }
    function trace(p, points, k) {
      const d = rounded(outward(points, ROOM), 12 * k);
      p.lines.forEach((line, i) => {
        line.setAttribute("d", d);
        line.classList.add(i ? "soft" : "shade");
      });
      p.link.classList.add("soft");
      return traced(points, ROOM, 12 * k);
    }
    const putLabel = (p, r, box, pins, screen, avoid) => {
      const open2 = p.label.classList.contains("open");
      p.home = r;
      if (open2 && r.h < sizeOf(p, true).h) r = grown(r, sizeOf(p, true), box, screen, avoid, pins.filter((o) => o !== p && o.home && !o.label.hidden).map((o) => o.home), p.wasOpen ? p.grew : void 0);
      const now = performance.now(), ms = open2 !== p.wasOpen || open2 && r.side !== p.grew ? 160 : p.slide;
      p.grew = r.side;
      p.wasOpen = open2;
      p.slide = 0;
      p.label.style.transition = "";
      p.rect = r;
      if (ms && p.on) p.going = { x: p.on.x - r.x, y: p.on.y - r.y, w: p.on.w - r.w, h: p.on.h - r.h, from: now, ms };
      const t = p.going ? (now - p.going.from) / p.going.ms : 1, left = 1 - t * t * (3 - 2 * t);
      if (t < 1) {
        const { x, y, w, h } = p.going, full = r;
        r = { x: r.x + x * left, y: r.y + y * left, w: r.w + w * left, h: r.h + h * left };
        if (w || h) {
          p.label.classList.add("going");
          p.label.style.setProperty("--in", `${full.w - 27.5}px`);
          p.label.style.width = `${r.w.toFixed(1)}px`;
          p.label.style.height = `${r.h.toFixed(1)}px`;
        }
      } else if (p.going) {
        p.going = null;
        unstretch(p);
      }
      p.on = r;
      const grid = !p.going && p.label.closest(".still") ? devicePixelRatio || 1 : 10, on = (n) => +(Math.round(n * grid) / grid).toFixed(3);
      p.label.style.transform = `translate(${on(r.x)}px, ${on(r.y)}px)`;
      let [ax, ay, bx, by] = lineTo(r, box);
      if (box.drawn) {
        p.joint = { ...joint(r, box.drawn, box.window, p.joint, clamp(now - (p.joint?.now ?? 0), 0, 50)), now };
        [bx, by] = p.joint.end;
        ax = clamp(bx, r.x + 10, r.x + r.w - 10);
        ay = clamp(by, r.y + 10, r.y + r.h - 10);
      }
      p.link.setAttribute("d", (box.drawn ? offRim(r, [bx, by]) : gapTo(r, box)) > 1 ? `M${ax.toFixed(1)} ${ay.toFixed(1)}L${bx.toFixed(1)} ${by.toFixed(1)}` : "");
    };
    const settling = (pins) => pins.some((p) => p.going || p.joint?.sliding);
    const fitting = (w, h) => clamp(Math.min(w / 1600, h / 840), 0.86, 1.25), fit = (el, w, h) => {
      const k = fitting(w, h);
      el.style.setProperty("--k", k.toFixed(3));
      return k;
    };
    function under(pins, x, y, most, also = () => false) {
      const inside = (b) => b && x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h, size = (p) => areaOf(p.box), seen = pins.filter((p) => p.box), reached = (b) => b.nearest ? b.nearest(x, y).gap <= REACH : inside(b);
      const on = seen.filter((p) => !p.label.hidden && inside(p.rect));
      return on.find((p) => p.label.classList.contains("open")) ?? on[0] ?? seen.filter((p) => reached(p.box) && (size(p) < most || also(p))).sort((a, b) => size(a) - size(b))[0];
    }
    function peeking(el, find, show) {
      let last = null, on = null;
      const look = (held) => {
        const p = held && last && find(last) || null;
        if (p !== on) show(on = p);
      };
      const keys = (e) => {
        if (e.key === "Shift") look(e.type === "keydown");
      }, away = () => {
        last = null;
        look(false);
      };
      el.addEventListener("pointermove", (e) => {
        last = e;
        look(e.shiftKey);
      });
      el.addEventListener("pointerleave", away);
      for (const t of ["keydown", "keyup"]) addEventListener(t, keys, true);
      addEventListener("blur", away);
      return { away, stop() {
        for (const t of ["keydown", "keyup"]) removeEventListener(t, keys, true);
        removeEventListener("blur", away);
      } };
    }
    function only(el, pins, one, near) {
      const open2 = one ?? near ?? null;
      let changed = false;
      el.classList.toggle("only", Boolean(one));
      for (const p of pins) {
        for (const e of [p.label, p.link, ...p.lines]) e.classList.toggle("on", p === one);
        if (p.label.classList.contains("open") !== (p === open2)) {
          p.label.classList.toggle("open", p === open2);
          changed = true;
        }
      }
      return changed;
    }
    function resting(el, find, show) {
      let on = null, next = null, wait = 0;
      const to = (p, ms) => {
        if (p === next) return;
        next = p;
        clearTimeout(wait);
        if (p === on) return;
        wait = setTimeout(() => show(on = p), ms);
      };
      el.addEventListener("pointermove", (e) => {
        if (e.pointerType !== "touch") to(find(e) || null, 90);
      });
      el.addEventListener("pointerleave", () => to(null, 90));
      return { away() {
        clearTimeout(wait);
        on = next = null;
      }, stop() {
        clearTimeout(wait);
      } };
    }
    const tabbed = (from, back, n) => (from + 1 + (back ? -1 : 1) + n + 1) % (n + 1) - 1;
    const numberOf = (e) => Number(/^[1-9]$/.test(e.key) ? e.key : /^Digit([1-9])$/.exec(e.code)?.[1] ?? 0);
    async function tile(pano, key) {
      const [z, x, y] = key.split("/");
      const r = await fetch(`https://streetviewpixels-pa.googleapis.com/v1/tile?cb_client=apiv3&panoid=${encodeURIComponent(pano)}&nbt=1&fover=2&zoom=${z}&x=${x}&y=${y}`, { credentials: "omit", signal: AbortSignal.timeout(1e4) });
      if (!r.ok) throw new Error(String(r.status));
      return createImageBitmap(await r.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
    }
    const allTiles = (coverage, z) => {
      const W = TILE * 2 ** z * coverage, out = [];
      for (let y = 0; y < Math.ceil(W / 2 / TILE); y++) for (let x = 0; x < Math.ceil(W / TILE); x++) out.push(`${z}/${x}/${y}`);
      return out;
    };
    const photos = /* @__PURE__ */ new Map(), KEEP_PHOTOS = 3;
    function photoOf(picture) {
      let p = photos.get(picture.data);
      if (p) {
        photos.delete(picture.data);
        photos.set(picture.data, p);
        return p;
      }
      const img = new Image(), canvas = document.createElement("canvas");
      p = { canvas, sharp: /* @__PURE__ */ new Map(), making: /* @__PURE__ */ new Set(), shown: null, loaded: false };
      p.job = (async () => {
        img.src = `data:image/jpeg;base64,${picture.data}`;
        await img.decode();
        canvas.width = picture.w;
        canvas.height = picture.h;
        canvas.getContext("2d").drawImage(img, 0, 0, picture.w, picture.h);
        p.loaded = true;
      })();
      p.job.catch(() => {
        photos.delete(picture.data);
      });
      photos.set(picture.data, p);
      for (const key of photos.keys()) {
        if (photos.size <= KEEP_PHOTOS) break;
        photos.delete(key);
      }
      return p;
    }
    const scaleOf = (picture, W, H) => {
      const [a, b] = [W / picture.w, H / picture.h].sort((x, y) => x - y);
      return b / a < 1.04 ? b : a;
    };
    const SCREEN = 3840;
    const viewOf = ({ lined, w, h }) => lined && { yaw: lined.yaw, pitch: lined.pitch, fov: lined.fov, w, h };
    const WIDTH = 384, WIDER = 576, thin = (box) => Boolean(box) && box[2] - box[0] >= 3 * (box[3] - box[1]);
    function closeUp(clue, s, k, picture) {
      if (clue.closer === null) return null;
      const usual = enlarged(clue, s, k, picture, WIDTH);
      if (usual || !thin(clue.closer)) return usual;
      const wider = enlarged(clue, s, k, picture, WIDER);
      return wider && { ...wider, wider: true };
    }
    function enlarged({ box: whole, trace: trace2, closer }, s, k, picture, most) {
      const box = closer ?? whole, [x0, y0, x1, y1] = box, bw = x1 - x0, bh = y1 - y0, wide = Math.min(most * k, innerWidth * 0.8) - 28, high = (closer ? 260 : 124) * k, least = closer ? 1.5 : 2.2, around = closer ? 0.3 : 1;
      const w = Math.round(wide), dpr = Math.min(2, devicePixelRatio || 1), room = Math.min(bw, bh) * around, view = viewOf(picture);
      let scale = Math.min(8 * s, wide / (bw + room), high / (bh + room)), h = Math.round(Math.min(high, (bh + room) * scale)), camera = null, fine = dpr;
      if (view) {
        const line = outline(view, box);
        let middle = toDirection(view, (x0 + x1) / 2, (y0 + y1) / 2), size;
        for (let n = 0; n < 2; n++) {
          const flat = { ...facing(middle), fov: 90, w: 2, h: 2 }, seen = line.map((d2) => toScreen(flat, d2)), [a, b, c, d] = [Math.min(...seen.map((q) => q.x)), Math.min(...seen.map((q) => q.y)), Math.max(...seen.map((q) => q.x)), Math.max(...seen.map((q) => q.y))];
          size = [c - a, d - b];
          if (!n) middle = toDirection(flat, (a + c) / 2, (b + d) / 2);
        }
        const now = focal(view.fov, view.w) * s / dot(middle, basis(view).forward) ** 1.5, [across, down] = size, spare = Math.min(across, down) * around, f = Math.min(8 * now, wide / (across + spare), high / (down + spare));
        if (f < least * now) return null;
        h = Math.round(Math.min(high, (down + spare) * f));
        scale = Math.min(w / (bw + room), h / (bh + room));
        camera = { ...facing(middle), fov: 2 * Math.atan(w / 2 / f) / RAD, w, h };
        fine = Math.min(dpr, SCREEN / view.w * now / s / f);
      } else if (scale < least * s) return null;
      return { box, trace: trace2, w, h, dpr, fine, scale, camera, key: `${closer ?? trace2?.points ?? box}/${w}x${h}@${dpr}` };
    }
    function frame(ctx, points, color, dpr, trace2) {
      if (trace2) {
        const line = new Path2D(rounded(outward(points, ROOM * dpr), 12 * dpr));
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2 * dpr;
        ctx.shadowColor = "rgba(0,0,0,.6)";
        ctx.shadowBlur = 6 * dpr;
        ctx.stroke(line);
        ctx.restore();
        return;
      }
      ctx.lineJoin = "round";
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath();
      for (const [c, width] of [["rgba(0,0,0,.55)", 4], [color, 2]]) {
        ctx.strokeStyle = c;
        ctx.lineWidth = width * dpr;
        ctx.stroke();
      }
    }
    let bench = null;
    function easel() {
      if (!bench || bench.paint.lost()) {
        const page = document.createElement("canvas");
        bench = { page, paint: painter(page) };
      }
      return bench;
    }
    async function sharpen(picture, photo, wanted) {
      const { from, lined } = picture, todo = wanted.filter(({ key }) => !photo.sharp.has(key) && !photo.making.has(key));
      if (!from || !lined || !todo.length) return;
      for (const { key } of todo) photo.making.add(key);
      try {
        const view = viewOf(picture);
        const parts = await Promise.all(todo.map(async (one) => {
          const { camera, fine } = one, drawn = one.trace ? one.trace.points.map(([x, y]) => toDirection(view, x, y)) : outline(view, one.box);
          const keys = visibleTiles(camera, lined.center, lined.coverage, sharpEnough(camera, lined.coverage, fine), lined.lean);
          try {
            return { one, line: drawn, camera, keys, bitmaps: await Promise.all(keys.map((k) => tile(from, k))) };
          } catch {
            return null;
          }
        }));
        for (const part of parts) if (part) {
          const { page, paint } = easel();
          const { one: { w, h, dpr, fine, key, color, trace: trace2 }, line, camera, keys, bitmaps } = part;
          page.width = Math.max(1, Math.round(w * fine));
          page.height = Math.max(1, Math.round(h * fine));
          const tiles = bitmaps.map((b, i) => {
            const t = paint.texture(b);
            b.close();
            return [keys[i], t];
          });
          paint.draw(camera, lined.center, lined.coverage, tiles, lined.lean);
          const done = document.createElement("canvas");
          done.width = w * dpr;
          done.height = h * dpr;
          const ctx = done.getContext("2d");
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(page, 0, 0, done.width, done.height);
          for (const [, t] of tiles) paint.drop(t);
          frame(ctx, line.map((d) => {
            const q = toScreen(camera, d);
            return [q.x * dpr, q.y * dpr];
          }), color, dpr, trace2);
          photo.sharp.set(key, done);
          photo.shown?.(key, done);
          await new Promise((ok) => setTimeout(ok));
        }
      } catch {
      } finally {
        for (const { key } of todo) photo.making.delete(key);
      }
    }
    async function ready(picture, clues) {
      const photo = photoOf(picture), s = scaleOf(picture, innerWidth, innerHeight), k = fitting(innerWidth, innerHeight);
      try {
        await photo.job;
      } catch {
        return;
      }
      if (globalThis.requestIdleCallback) await new Promise((ok) => requestIdleCallback(ok, { timeout: 1500 }));
      await sharpen(picture, photo, clues.flatMap((c) => {
        const want = closeUp(c, s, k, picture);
        return want ? [{ ...want, color: c.color }] : [];
      }));
    }
    function openPhoto(picture, { corner = 62, failed } = {}) {
      const el = document.createElement("div"), photo = photoOf(picture);
      el.className = "pano still";
      const facing2 = picture.lined?.yaw, compass = Number.isFinite(facing2);
      el.innerHTML = `<style>${STYLE}</style>${SHEETS}<svg aria-hidden="true"></svg><div class="labels"></div>${compass ? COMPASS : ""}`;
      if (compass) turnCompass(el.querySelector(".compass"), facing2);
      const svg = el.querySelector("svg"), labels = el.querySelector(".labels");
      const veil = document.createElementNS("http://www.w3.org/2000/svg", "path");
      veil.setAttribute("class", "veil");
      svg.append(veil);
      photo.canvas.className = "whole";
      photo.canvas.setAttribute("role", "img");
      photo.canvas.setAttribute("aria-label", "The photo of this round");
      el.querySelector(".light").before(photo.canvas);
      let pins = [], over = false, due = 0, later = 0, laidFor = "", more = false, space = null, spot = null;
      let step = -1;
      let placed = -1;
      let picked = -1;
      let alone = null, near = null;
      const lights = lighting(el);
      let lit = 0, before = 0, lighter = 0;
      if (!photo.loaded) photo.job.then(() => draw(), () => {
        if (!over) failed?.();
      });
      photo.shown = (key, done) => {
        for (const p of pins) if (p.near && p.want.key === key) p.near.getContext("2d").drawImage(done, 0, 0);
      };
      function draw() {
        const W = el.clientWidth, H = el.clientHeight;
        if (over || !W || !H || !photo.loaded) return;
        const s = scaleOf(picture, W, H), k = fit(el, W, H), again = laidFor === `${W}x${H}`;
        spot = { x: (W - picture.w * s) / 2, y: (H - picture.h * s) / 2, w: picture.w * s, h: picture.h * s };
        laidFor = `${W}x${H}`;
        photo.canvas.style.objectFit = spot.x < 0 || spot.y < 0 ? "cover" : "";
        pins.forEach((p, i) => {
          if (again && p.box) return;
          p.at = p.size = p.big = null;
          const [x0, y0, x1, y1] = p.clue.box, x = spot.x + x0 * s - 5, y = spot.y + y0 * s - 5;
          p.box = { x, y, w: (x1 - x0) * s + 10, h: (y1 - y0) * s + 10 };
          if (p.clue.trace) p.box = trace(p, p.clue.trace.points.map(([px, py]) => [spot.x + px * s, spot.y + py * s]), k);
          else for (const line of p.lines) line.setAttribute("d", `M${x} ${y}h${p.box.w}v${p.box.h}h${-p.box.w}Z`);
          p.near?.remove();
          p.near = null;
          p.want = closeUp(p.clue, s, k, picture);
          if (p.want) {
            p.want.color = p.clue.color;
            p.near = cutOut(p.want);
            p.label.prepend(p.near);
          }
          p.label.classList.toggle("wider", Boolean(p.want?.wider));
        });
        if (!again) for (const p of pins) p.at = null;
        show();
        clearTimeout(later);
        later = setTimeout(() => sharpen(picture, photo, pins.flatMap((p) => p.want ? [p.want] : [])), 50);
      }
      function light(time) {
        const ms = clamp(time - before, 0, 50), there = pins.filter((p) => p.box), open2 = alone ?? pins[picked] ?? pins[step];
        before = time;
        const to = globalThis.CircledMetaShapes.shade !== false && there.length && !open2 ? 1 : 0;
        lit = clamp(lit + (to ? ms : -ms) / 200, 0, 1);
        const going = lights.grow(pins, there, ms);
        lighter = lit !== to || going ? requestAnimationFrame(light) : 0;
        lights.draw(pins, el.clientWidth, el.clientHeight, soft(lit), el.clientHeight / 60);
      }
      function show() {
        if (!lighter && !over) {
          before = performance.now();
          lighter = requestAnimationFrame(light);
        }
        if (!pins.length) {
          el.classList.remove("reading");
          el.classList.remove("stepping");
          veil.classList.remove("lit");
        }
        if (!pins.length || pins.some((p) => !p.box)) return;
        if (!pins.includes(near)) near = null;
        if (!pins[picked]) picked = -1;
        step = Math.min(step, pins.length - 1);
        el.classList.toggle("reading", at() >= 0);
        const one = alone ?? pins[picked] ?? null, active = one ?? near, W = el.clientWidth, H = el.clientHeight;
        el.classList.toggle("only", Boolean(one));
        el.classList.toggle("stepping", !one && step >= 0);
        const lit2 = one ?? pins[step];
        veil.classList.toggle("lit", Boolean(lit2) && globalThis.CircledMetaShapes.shade);
        if (lit2) veil.setAttribute("d", `M-9 -9H${W + 9}V${H + 9}H-9Z${lit2.lines[0].getAttribute("d")}`);
        pins.forEach((p, i) => {
          for (const e of [p.label, p.link, ...p.lines]) {
            e.classList.toggle("on", p === one);
            e.classList.toggle("now", i === step);
          }
          p.label.classList.toggle("open", i === step || p === active);
          if (p.label.hidden) {
            appear(p);
            p.label.hidden = false;
          }
        });
        const screen = { x: 10, y: 10, w: W - 20, h: H - 20 };
        space = [screen, [{ x: W - 230, y: 0, w: 230, h: corner }, { x: W / 2 - 125, y: H - 64, w: 250, h: 64 }, ...compass ? [{ x: 0, y: H - 86, w: 86, h: 86 }] : []]];
        const items = (open2) => pins.map((p, i) => ({ box: p.box, at: p.at, ...sizeOf(p, open2(i)) }));
        if (pins.some((p) => !p.at)) {
          fitIn(items(() => false), ...space, spot, more || Boolean(active)).forEach((r, i) => {
            pins[i].at = r;
          });
          placed = -1;
        }
        if (step >= 0 && placed !== step) layout(items((i) => i === step), ...space, spot).forEach((r, i) => {
          pins[i].aside = r;
        });
        placed = step;
        for (const p of pins) {
          const to = step < 0 ? p.at : p.aside;
          if (p.home && (p.home.x !== to.x || p.home.y !== to.y)) p.slide = 300;
        }
        put();
      }
      let gliding = 0;
      function put() {
        cancelAnimationFrame(gliding);
        if (over || pins.some((p) => !p.at || !p.box || step >= 0 && !p.aside)) return;
        for (const p of pins) putLabel(p, step < 0 ? p.at : p.aside, p.box, pins, ...space);
        if (settling(pins)) gliding = requestAnimationFrame(put);
      }
      function go(to) {
        if (to < -1 || to >= pins.length) return;
        step = to;
        picked = -1;
        alone = near = null;
        peek.away();
        rest.away();
        show();
      }
      const at = () => pins[picked] ? picked : step;
      const along2 = (back) => go(tabbed(at(), back, pins.length)), close = () => go(-1);
      function cutOut({ box: [x0, y0, x1, y1], trace: trace2, w, h, dpr, scale, key, color }) {
        const canvas = document.createElement("canvas"), ctx = canvas.getContext("2d"), have = photo.sharp.get(key);
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
        if (have) {
          ctx.drawImage(have, 0, 0);
          return canvas;
        }
        const at2 = (mid, size3, most) => Math.max(0, Math.min(most - size3, mid - size3 / 2)), sx = at2((x0 + x1) / 2, w / scale, picture.w), sy = at2((y0 + y1) / 2, h / scale, picture.h), size2 = scale * dpr;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(photo.canvas, sx, sy, w / scale, h / scale, 0, 0, canvas.width, canvas.height);
        const [a, b, c, d] = [(x0 - sx) * size2, (y0 - sy) * size2, (x1 - sx) * size2, (y1 - sy) * size2];
        frame(ctx, trace2 ? trace2.points.map(([x, y]) => [(x - sx) * size2, (y - sy) * size2]) : [[a, b], [c, b], [c, d], [a, d]], color, dpr, trace2);
        return canvas;
      }
      function setClues(clues, partial) {
        more = Boolean(partial);
        pins = renew(pins, clues, (c, i) => card(c, svg, labels, i + 1), partial);
        draw();
      }
      const pick = (i) => {
        picked = pins[i] ? i : -1;
        step = -1;
        show();
      };
      function pointed(e) {
        if (el.closest(".bare")) return -1;
        const open2 = pins.find((p) => p.rect && within(p.rect, e));
        return pins.indexOf(open2 ?? under(pins, e.clientX, e.clientY, el.clientWidth * el.clientHeight * 0.5));
      }
      const within = (b, e) => e.clientX >= b.x && e.clientX <= b.x + b.w && e.clientY >= b.y && e.clientY <= b.y + b.h;
      el.addEventListener("pointermove", (e) => el.classList.toggle("over", pointed(e) >= 0));
      const peek = peeking(el, (e) => pins[pointed(e)], (p) => {
        alone = p;
        show();
      });
      const rest = resting(el, (e) => pins[pointed(e)], (p) => {
        near = p;
        show();
      });
      el.addEventListener("click", (e) => {
        const i = pointed(e);
        pick(i === picked ? -1 : i);
      });
      let first = true;
      const size = new ResizeObserver(() => {
        if (first && pins[0]?.box) {
          first = false;
          return;
        }
        first = false;
        clearTimeout(due);
        due = setTimeout(draw, 60);
      });
      size.observe(el);
      return {
        el,
        setClues,
        rest: () => {
          peek.away();
          rest.away();
          alone = near = null;
          picked = -1;
          show();
        },
        // Which clue is picked or open, and opening one that was picked on the map.
        selected: at,
        select: (i) => {
          if (i !== step) go(pins[i] ? i : -1);
        },
        // The arrow keys go through the descriptions, and A closes the open one. Space and Enter are the game's.
        key(e) {
          if (e.key === "Tab") {
            if (!e.repeat && !el.closest(".bare")) along2(e.shiftKey);
            return true;
          }
          const does = pins.length > 0 && !el.closest(".bare") && { ArrowRight: () => along2(false), ArrowLeft: () => along2(true), a: close, A: close }[e.key];
          if (does) {
            if (!e.repeat) does();
            return true;
          }
          const n = numberOf(e);
          if (!n || !pins.length || more && !pins[n - 1]) return false;
          if (!e.repeat) pick(n - 1 === picked ? -1 : n - 1);
          return true;
        },
        close() {
          over = true;
          cancelAnimationFrame(lighter);
          cancelAnimationFrame(gliding);
          peek.stop();
          rest.stop();
          photo.shown = null;
          clearTimeout(due);
          clearTimeout(later);
          size.disconnect();
        }
      };
    }
    function open(picture, before, { corner = 62, gone } = {}) {
      const el = document.createElement("div");
      el.className = "pano turnable";
      el.innerHTML = `<style>${STYLE}</style><canvas role="img" aria-label="Panorama of this round"></canvas>${SHEETS}<svg aria-hidden="true"></svg><div class="labels"></div>${COMPASS}${["left", "right", "top", "bottom"].map((s) => `<div class="side ${s}" role="group" aria-label="Metas out of view, ${s}"></div>`).join("")}`;
      const canvas = el.querySelector("canvas"), svg = el.querySelector("svg"), paint = painter(canvas);
      const veils = document.createElementNS("http://www.w3.org/2000/svg", "g");
      svg.append(veils);
      const camera = before ?? { yaw: picture.start.heading, pitch: picture.start.pitch, fov: fovForZoom(picture.start.zoom) };
      const { center, coverage, lean } = picture, tiles = /* @__PURE__ */ new Map(), loading = /* @__PURE__ */ new Set(), failed = /* @__PURE__ */ new Map();
      const whole = [[1, 2], [WHOLE]].map((zooms) => zooms.flatMap((z) => allTiles(coverage, z))), base = new Set(whole.flat()), arrived = [];
      let sides = null;
      let pins = [], due = 0, over = false, goal = null, zoom = null, still = 0, then = 0, drag = null, press = null, planned = false, more = false, tidy = false, speed = [0, 0, 0], current = null, back = null, laid = "";
      async function load(key) {
        loading.add(key);
        try {
          const bitmap = await tile(picture.pano, key);
          if (over) bitmap.close();
          else if (whole[0].includes(key)) {
            use(key, bitmap);
          } else arrived.push([key, bitmap]);
        } catch {
          failed.set(key, (failed.get(key) ?? 0) + 1);
          loading.delete(key);
        }
        if (!over && !tiles.size && !arrived.length && whole[0].every((k) => failed.get(k) > 1)) return gone?.();
        refresh();
      }
      const use = (key, bitmap) => {
        tiles.set(key, paint.texture(bitmap));
        bitmap.close();
        loading.delete(key);
      };
      function takeIn() {
        arrived.sort((a, b) => a[0][0] - b[0][0]);
        for (const [key, bitmap] of arrived.splice(0, 2)) {
          use(key, bitmap);
          added++;
        }
        if (arrived.length) refresh();
      }
      const smooth = { frames: 0, late: [], canvas: "", drawn: 0 };
      let previous = 0, worked = 0, added = 0, painted = 0, laidFor = [0, 0];
      function frame2(now) {
        const start = performance.now();
        due = 0;
        if (previous && now - previous > 40 && smooth.late.length < 40) smooth.late.push([Math.round(now - previous), Math.round(worked), added, Math.round(painted)]);
        draw(now);
        worked = performance.now() - start;
        smooth.frames++;
        previous = due ? now : 0;
      }
      function draw(now) {
        added = 0;
        if (over || !el.isConnected) return;
        const w = el.clientWidth, h = el.clientHeight;
        if (!w || !h) return;
        const full = Math.min(2, devicePixelRatio || 1), light2 = now < still || goal || zoom || drag && now < still + 300, scale = light2 ? Math.min(full, Math.max(0.75, Math.sqrt(MOST / (w * h)))) : full;
        measure();
        if (w !== laidFor[0] || h !== laidFor[1]) {
          laidFor = [w, h];
          fit(el, w, h);
          sides = null;
          for (const p of pins) p.size = p.big = null;
        }
        if (canvas.width !== Math.round(w * scale) || canvas.height !== Math.round(h * scale)) {
          canvas.width = Math.round(w * scale);
          canvas.height = Math.round(h * scale);
        }
        const [closest, most] = limits(camera, CLOSEST);
        camera.fov = clamp(camera.fov, closest, most);
        const least = Math.min(limits(camera)[0], camera.fov);
        if (zoom) {
          const spot = toDirection(camera, zoom.x, zoom.y);
          camera.fov = glide(camera.fov, zoom.way, Math.min(50, Math.max(0, Math.min(now, zoom.until) - then)), [least, most]);
          Object.assign(camera, aim(camera, spot, zoom.x, zoom.y));
          if (now >= zoom.until) zoom = null;
          moved();
        }
        if (goal) {
          const ms = clamp(now - then, 0, 50), f = goal.flight, to = f ? f.at(f.gone += ms) : goal, yaw = turn(camera.yaw, to.yaw), pitch = to.pitch - camera.pitch;
          const gaps = [yaw, pitch, Math.log(to.fov / camera.fov)], next2 = gaps.map((g, i) => ease(g, speed[i], ms, goal.pace));
          const done = !(f && f.gone < f.ms) && Math.abs(yaw) < 0.05 && Math.abs(pitch) < 0.05 && Math.abs(gaps[2]) < 2e-3 && speed.every((v, i) => Math.abs(v) < [3e-3, 3e-3, 1e-4][i]);
          if (done) {
            Object.assign(camera, { yaw: camera.yaw + yaw, pitch: camera.pitch + pitch, fov: goal.fov });
            goal = null;
            refresh();
          } else {
            speed = next2.map(([, v]) => v);
            camera.yaw = (camera.yaw + yaw - next2[0][0] + 360) % 360;
            camera.pitch = clamp(camera.pitch + pitch - next2[1][0], -90, 90);
            camera.fov = clamp(camera.fov * Math.exp(gaps[2] - next2[2][0]), closest, most);
            moved();
          }
        }
        if (!goal) speed = [0, 0, 0];
        then = now;
        takeIn();
        const best = sharpEnough(camera, coverage, scale), wanted = [...whole[0]];
        for (let z = Math.max(WHOLE, best - 1); z <= best; z++) wanted.push(...visibleTiles(camera, center, coverage, z, lean));
        const next = /* @__PURE__ */ new Set([...wanted, ...whole[1]]);
        if (now >= still && best > WHOLE) for (const key of visibleTiles({ ...camera, fov: Math.min(130, camera.fov * 1.4) }, center, coverage, best, lean)) next.add(key);
        let extra = 0;
        for (const key of next) if (!base.has(key) && ++extra > KEEP) next.delete(key);
        for (const key of next) if (loading.size < AT_ONCE && !tiles.has(key) && !loading.has(key) && !((failed.get(key) ?? 0) > 1)) load(key);
        for (const key of next) if (tiles.has(key)) {
          const t = tiles.get(key);
          tiles.delete(key);
          tiles.set(key, t);
        }
        for (const [key, t] of tiles) {
          if (tiles.size <= KEEP + base.size) break;
          if (!base.has(key)) {
            paint.drop(t);
            tiles.delete(key);
          }
        }
        const inView = new Set(whole[0]), wider = { ...camera, fov: Math.min(150, camera.fov * 1.2) };
        for (let z = 3; z <= best + 1; z++) for (const key of visibleTiles(wider, center, coverage, z, lean)) inView.add(key);
        const drawn = [...tiles].filter(([key]) => inView.has(key)).sort((a, b) => b[0][0] - a[0][0]);
        const began = performance.now();
        paint.draw(camera, center, coverage, drawn, lean);
        painted = performance.now() - began;
        smooth.canvas = `${canvas.width}x${canvas.height}`;
        smooth.drawn = Math.max(smooth.drawn, drawn.length);
        const moving = now < still;
        annotate(w, h, moving);
        if (moving || light2 || settling(pins) || pins.some((p) => p.drift)) refresh();
        turnCompass(el.querySelector(".compass"), camera.yaw);
      }
      for (const key of whole[0]) load(key);
      const measure = () => {
        camera.w = el.clientWidth || innerWidth;
        camera.h = el.clientHeight || innerHeight;
      };
      measure();
      if (!before) camera.fov = clamp(camera.fov, ...limits(camera));
      const refresh = () => {
        due ||= requestAnimationFrame(frame2);
      };
      const moved = () => {
        still = performance.now() + 160;
        refresh();
      };
      const pad = 6;
      function find(p, view, w, h) {
        const points = inFront(p.outline, (d) => toScreen(view, d).ahead).map((d) => toScreen(view, d)), xs = points.map((q) => q.x), ys = points.map((q) => q.y);
        const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
        const visible = points.length > 2 && x1 > 0 && x0 < w && y1 > 0 && y0 < h;
        const left = Math.max(0, x0 - pad), top = Math.max(0, y0 - pad), box = { x: left, y: top, w: Math.min(w, x1 + pad) - left, h: Math.min(h, y1 + pad) - top };
        const part = p.clue.trace && visible ? onScreen(points.map((q) => [q.x, q.y]), w, h) : null;
        const shown = visible && !(part && part.length < 3) && (box.w * box.h > 0.03 * w * h || box.w * box.h > 0.3 * (x1 - x0 + 2 * pad) * (y1 - y0 + 2 * pad));
        if (!part || !shown) return { points, x0, x1, y0, y1, visible, box, shown };
        const shape = traced(part, ROOM, 12 * fitting(w, h)), seen = shape.rim.filter(([x, y]) => x > 0 && x < w && y > 0 && y < h), few = Math.ceil(seen.length / 36), rim = seen.filter((_, i) => i % few === 0);
        return { points, x0, x1, y0, y1, visible, box: { ...shape, ...rim.length && { rim }, drawn: smoothed(outward(points.map((q) => [q.x, q.y]), ROOM), 12 * fitting(w, h)), window: { w, h } }, shown };
      }
      const size = (p) => sizeOf(p, p === current);
      const inner = (w, h) => ({ x: 12, y: 12, w: w - 24, h: h - 24 });
      const taken = (w, h, view) => [{ x: w - 230, y: 0, w: 230, h: corner }, { x: w / 2 - 125, y: h - 64, w: 250, h: 64 }, { x: 0, y: h - 86, w: 86, h: 86 }, ...arrowSpots(), ...detail(view)];
      function detail(view) {
        const on = current?.closer?.outline.map((d) => toScreen(view, d)) ?? [];
        if (!on.length || on.some((q) => q.ahead < 0.05)) return [];
        const xs = on.map((q) => q.x), ys = on.map((q) => q.y), x = Math.min(...xs), y = Math.min(...ys);
        return [{ x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y }];
      }
      const again = (p, kept, box, w, h) => kept?.has(p) && { at: follow(kept.get(p), box, size(p), inner(w, h)), held: true };
      const places = () => new Map(pins.filter((p) => p.tied).map((p) => [p, p.tied]));
      function plan(kept) {
        const { w, h } = camera, end = { ...camera, ...goal }, there = pins.map((p) => ({ p, ...find(p, end, w, h) })).filter((o) => o.shown), now = performance.now();
        for (const p of pins) p.next = null;
        layout(there.map(({ p, box }) => ({ box, ...size(p), ...again(p, kept, box, w, h) })), inner(w, h), taken(w, h, end)).forEach((r, i) => {
          const { p, box } = there[i], tied = tie(r, box);
          if (p.at && p.tied && p.box) {
            const to = follow(tied, p.box, size(p), inner(w, h));
            p.drift = { x: p.at.x - to.x, y: p.at.y - to.y, from: now };
            p.tied = tied;
          } else p.next = tied;
        });
        planned = true;
        goal.pace = 40;
        goal.flight = Object.assign(flight(camera, goal, Math.min(100, limits(camera)[1]), w / h), { gone: 0 });
      }
      const DRIFT = 450;
      function drifted(p, r, now) {
        const t = p.drift ? (now - p.drift.from) / DRIFT : 1;
        if (t >= 1) {
          p.drift = null;
          return r;
        }
        const left = 1 - t * t * (3 - 2 * t);
        return { ...r, x: r.x + p.drift.x * left, y: r.y + p.drift.y * left };
      }
      function annotate(w, h, moving) {
        el.classList.toggle("still", !moving);
        el.classList.toggle("fly", Boolean(goal?.flight));
        const screen = inner(w, h), seen = [], time = performance.now();
        for (const p of pins) {
          const { points, x0, x1, y0, y1, visible, box, shown } = find(p, camera, w, h);
          const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
          const path = !visible ? "" : p.clue.trace ? rounded(outward(points.map((q) => [q.x, q.y]), ROOM), 12 * fitting(w, h)) : `M${points.map((q) => `${(q.x + pad * Math.sign(q.x - cx) * Math.min(1, 2 * Math.abs(q.x - cx) / (x1 - x0 || 1))).toFixed(1)} ${(q.y + pad * Math.sign(q.y - cy) * Math.min(1, 2 * Math.abs(q.y - cy) / (y1 - y0 || 1))).toFixed(1)}`).join("L")}Z`;
          for (const line of p.lines) line.setAttribute("d", path);
          if (shown && moving && p.label.hidden) appear(p);
          p.label.hidden = !shown;
          p.box = visible ? box : null;
          if (!shown) {
            p.link.setAttribute("d", "");
            p.tied = p.drift = p.joint = p.going = p.on = null;
            unstretch(p);
          } else if (!p.tied) p.tied = p.next;
          const away = turn(camera.yaw, p.middle.yaw);
          const side = shown ? "" : Math.abs(away) * 2 < camera.fov ? p.middle.pitch > camera.pitch ? "top" : "bottom" : away < 0 ? "left" : "right";
          if (side !== p.side) toSide(p, side);
          if (shown) seen.push(p);
        }
        shade(time);
        const avoid = taken(w, h, camera);
        for (const p of seen) p.at = p.tied && drifted(p, follow(p.tied, p.box, size(p), screen), time);
        const to = (p, r) => {
          if (p.at && Math.hypot(r.x - p.at.x, r.y - p.at.y) > 0.5) p.slide = 300;
          p.at = r;
          p.tied = tie(r, p.box);
        };
        const now = `${w},${h},${camera.yaw.toFixed(2)},${camera.pitch.toFixed(2)},${camera.fov.toFixed(2)}`;
        if (!moving && !drag && laid !== now) {
          laid = now;
          if (!planned) layout(seen.map((p) => ({ box: p.box, at: p.at, ...size(p) })), screen, avoid).forEach((r, i) => to(seen[i], r));
          planned = false;
          for (const p of pins) p.next = null;
        }
        if (moving) {
          for (const p of seen) if (!p.at) {
            const s = size(p), { x, y, w: bw, h: bh } = p.box, rim = p.box.rim ?? [[x, y + bh / 2], [x + bw, y + bh / 2], [x + bw / 2, y], [x + bw / 2, y + bh]], end = (k, way) => rim.reduce((a, b) => (b[k] - a[k]) * way > 0 ? b : a);
            const [low, high, right, left] = [end(1, 1), end(1, -1), end(0, 1), end(0, -1)], others = [...avoid, ...seen.flatMap((o) => o !== p && o.at ? [o.at] : [])];
            let least = Infinity;
            for (const [px, py] of [[low[0] - s.w / 2, low[1] + 20], [high[0] - s.w / 2, high[1] - s.h - 20], [right[0] + 20, right[1] - s.h / 2], [left[0] - s.w - 20, left[1] - s.h / 2]]) {
              const r = { x: clamp(px, screen.x, screen.x + screen.w - s.w), y: clamp(py, screen.y, screen.y + screen.h - s.h), ...s }, cost = covered(r, p.box) + others.reduce((sum, o) => sum + 2 * shared(r, o), 0);
              if (cost < least) {
                least = cost;
                p.at = r;
              }
            }
            p.tied = tie(p.at, p.box);
          }
        }
        if (seen.some((p) => !p.at) || tidy && !moving) fitIn(seen.map((p) => ({ box: p.box, at: p.at, ...size(p) })), screen, avoid, null, more).forEach((r, i) => to(seen[i], r));
        if (!moving) tidy = false;
        for (const p of seen) putLabel(p, p.at, p.box, seen, screen, avoid);
      }
      const dark = darkness();
      let shaded = 0;
      function shade(time) {
        const p = alone ?? current, ms = clamp(time - shaded, 0, 50), line = (q) => q.box && pins.includes(q) && q.lines[0].getAttribute("d") || "";
        const flying = goal?.flight && p === current;
        shaded = time;
        light(ms);
        if (dark.step(p && (flying || line(p)) ? p : null, flying ? nearing(goal.flight) : 1, ms)) refresh();
        veils.innerHTML = (globalThis.CircledMetaShapes.shade ? dark.layers() : []).map(([q, much]) => `<path class="veil" style="opacity:${much};transition:none" d="M-9 -9H${camera.w + 9}V${camera.h + 9}H-9Z${line(q)}"/>`).join("");
      }
      const lights = lighting(el);
      let lit = 0;
      function light(ms) {
        const seen = pins.filter((p) => p.box && !p.label.hidden), to = globalThis.CircledMetaShapes.shade !== false && pins.length ? 1 : 0;
        lit = clamp(lit + (to ? ms : -ms) / 250, 0, 1);
        if (lights.grow(pins, seen, ms) || lit !== to) refresh();
        const near2 = clamp(1 / Math.tan(camera.fov / 2 * RAD), 0.5, 1.8);
        lights.draw(pins, camera.w, camera.h, soft(lit) * (1 - dark.level), camera.h / 60 * near2);
      }
      const ARROWS = { left: "←", right: "→", top: "↑", bottom: "↓" };
      function toSide(p, side) {
        p.side = side;
        sides = null;
        if (!side) return p.button.remove();
        p.arrow.textContent = ARROWS[side];
        const row = el.querySelector(`.side.${side}`), after = pins.slice(pins.indexOf(p) + 1).find((o) => o.side === side);
        row.insertBefore(p.button, after?.button ?? null);
      }
      function arrowSpots() {
        if (sides) return sides;
        const r = el.getBoundingClientRect();
        return sides = pins.filter((p) => p.side).map((p) => {
          const b = p.button.getBoundingClientRect();
          return { x: b.left - r.left, y: b.top - r.top, w: b.width, h: b.height };
        });
      }
      function zoomFor(p) {
        const { half: [x, y] } = p.closer ?? p, filling = (w, h) => 2 * Math.atan(Math.max(x / w, y / h * camera.w / camera.h)) / RAD;
        return clamp(Math.max(Math.min(p.closer ? 80 : Math.max(80, fovForZoom(picture.start.zoom)), filling(0.5, 0.5)), filling(0.75, 0.8)), ...limits(camera, CLOSEST));
      }
      let wereAt = null;
      function goTo(p) {
        if (!camera.w) measure();
        zoom = null;
        then = performance.now();
        let kept = null;
        if (current === p && back) {
          kept = wereAt;
          goal = { ...back };
          mark(null);
        } else {
          const from = goal ?? camera;
          if (!(current && back)) wereAt = places();
          back = current && back ? back : { yaw: from.yaw, pitch: from.pitch, fov: from.fov };
          goal = { ...(p.closer ?? p).middle, fov: zoomFor(p) };
          mark(p);
          last = pins.indexOf(p);
        }
        plan(kept);
        moved();
      }
      function select(i) {
        const p = pins[i];
        if (p ? p === current : !current) return;
        measure();
        goal = zoom = null;
        planned = false;
        if (p) {
          if (!(current && back)) wereAt = places();
          back = current && back || { yaw: camera.yaw, pitch: camera.pitch, fov: camera.fov };
          Object.assign(camera, (p.closer ?? p).middle, { fov: zoomFor(p) });
          last = i;
          mark(p);
        } else {
          Object.assign(camera, back);
          last = -1;
          mark(null);
          for (const [q, tied] of wereAt ?? []) q.tied = tied;
        }
        refresh();
      }
      function goBack() {
        last = -1;
        const { heading, pitch, zoom: z } = picture.start;
        zoom = null;
        then = performance.now();
        mark(null);
        goal = { yaw: heading, pitch, fov: clamp(fovForZoom(z), ...limits(camera)) };
        plan();
        moved();
      }
      let last = -1;
      let alone = null, near = null;
      const show = () => {
        el.classList.toggle("reading", pins.includes(current));
        only(el, pins, alone ?? current, near);
        refresh();
      };
      const mark = (p) => {
        current = p;
        if (!p) back = null;
        if (!pins.includes(near)) near = null;
        show();
      };
      function setClues(clues, partial) {
        sides = null;
        tidy = more && !partial;
        more = Boolean(partial);
        pins = renew(pins, clues, (c, i) => {
          const view = picture.views[c.view], place = ([x0, y0, x1, y1]) => ({ middle: facing(inPicture(view, (x0 + x1) / 2, (y0 + y1) / 2)), half: [x1 - x0, y1 - y0].map((n) => n / 2 / focal(view.fov, view.w)), outline: outline(view, [x0, y0, x1, y1]) });
          const button = document.createElement("button"), number = document.createElement("i"), arrow = document.createElement("span"), p = { ...card(c, svg, el.querySelector(".labels"), i + 1), ...place(c.box), closer: c.closer && place(c.closer), button, arrow };
          if (c.trace) {
            p.outline = c.trace.points.map(([x, y]) => inPicture(view, x, y));
            p.lines.forEach((line, i2) => line.classList.add(i2 ? "soft" : "shade"));
            p.link.classList.add("soft");
          }
          arrow.className = "arrow";
          number.textContent = i + 1;
          button.style.setProperty("--color", c.color);
          const name = document.createElement("span");
          name.className = "name";
          name.textContent = p.name;
          button.append(arrow, number, name);
          button.addEventListener("click", () => goTo(p));
          return p;
        }, partial);
        mark(pins.includes(current) ? current : null);
        refresh();
      }
      const zoomTo = (way, x = camera.w / 2, y = camera.h / 2) => {
        const now = performance.now();
        mark(null);
        if (zoom && zoom.way !== way) zoom = null;
        else {
          if (!zoom && !goal) then = now;
          goal = null;
          planned = false;
          zoom = { way, x, y, until: now + 215 };
        }
        moved();
      };
      const at = (e) => {
        const r = el.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
      };
      const seenBig = ({ box: b }) => {
        const w = el.clientWidth, h = el.clientHeight;
        return b.drawn ? enters(b.drawn, w, h) : b.w * b.h < 0.98 * w * h;
      };
      const pointed = (e, click) => el.closest(".bare") ? null : under(pins, ...at(e), el.clientWidth * el.clientHeight * 0.5, (p) => click ? Boolean(back && current && p !== current && seenBig(p)) : p === current || p === near);
      el.addEventListener("pointerdown", (e) => {
        if (e.button || e.target.closest("button")) return;
        e.preventDefault();
        if (!camera.w) measure();
        el.setPointerCapture(e.pointerId);
        el.classList.add("held");
        goal = zoom = null;
        planned = false;
        drag = toDirection(camera, ...at(e));
        press = { x: e.clientX, y: e.clientY, on: pointed(e, true) };
      });
      el.addEventListener("pointermove", (e) => {
        if (!drag) {
          el.classList.toggle("over", !e.target.closest("button") && Boolean(pointed(e, true)));
          return;
        }
        if (press && Math.hypot(e.clientX - press.x, e.clientY - press.y) < 4) return;
        if (press) {
          press = null;
          mark(null);
        }
        Object.assign(camera, aim(camera, drag, ...at(e)));
        moved();
      });
      const peek = peeking(el, (e) => drag || e.target.closest("button") ? null : pointed(e), (p) => {
        alone = p;
        show();
      });
      const rest = resting(el, (e) => drag || e.target.closest("button") ? null : pointed(e), (p) => {
        near = p;
        show();
      });
      el.addEventListener("pointerup", () => {
        const to = press && (press.on ?? (back && current));
        if (to) goTo(to);
      });
      for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) el.addEventListener(type, () => {
        drag = press = null;
        el.classList.remove("held");
        refresh();
      });
      el.addEventListener("wheel", (e) => {
        e.preventDefault();
        if (!camera.w) measure();
        if (e.deltaY && !drag) zoomTo(Math.sign(e.deltaY), ...at(e));
      }, { passive: false });
      const watch = new ResizeObserver(refresh);
      watch.observe(el);
      return {
        el,
        setClues,
        rest: () => {
          peek.away();
          rest.away();
          alone = near = null;
          show();
        },
        select,
        selected: () => pins.indexOf(current),
        // What was late since the last time this was asked.
        smoothness() {
          const s = { ...smooth, late: smooth.late.splice(0) };
          smooth.frames = smooth.drawn = 0;
          return s;
        },
        look: () => ({ yaw: camera.yaw, pitch: camera.pitch, fov: camera.fov }),
        // Left and right go through the clues, and A goes back to the start, as on the
        // photo page. Numbers turn to a clue, and the one after the last goes back too. The rest works as in Street View.
        key(e) {
          if (!camera.w) measure();
          const arrow = pins.length > 0 && (e.key === "ArrowRight" || e.key === "ArrowLeft");
          if (e.key === "Tab" || arrow) {
            const n2 = pins.length, back2 = arrow ? e.key === "ArrowLeft" : e.shiftKey, to = tabbed(last, back2, n2);
            if (e.repeat || !n2) return true;
            if (to < 0 && current) goBack();
            else goTo(pins[to < 0 ? back2 ? n2 - 1 : 0 : to]);
            return true;
          }
          if (pins.length > 0 && (e.key === "a" || e.key === "A")) {
            if (!e.repeat) goBack();
            return true;
          }
          const n = numberOf(e);
          if (n && pins[n - 1]) {
            if (!e.repeat) goTo(pins[n - 1]);
            return true;
          }
          if (n && pins.length && !more) {
            if (!e.repeat) goBack();
            return true;
          }
          const step = camera.fov * 0.12, turns = { ArrowUp: step, ArrowDown: -step }[e.key];
          if (turns) {
            mark(null);
            planned = false;
            goal = { yaw: goal?.yaw ?? camera.yaw, pitch: clamp((goal?.pitch ?? camera.pitch) + turns, -90, 90), fov: goal?.fov ?? camera.fov, pace: 45 };
            zoom = null;
            then = performance.now();
            moved();
            return true;
          }
          if (/^[+=]$/.test(e.key)) {
            zoomTo(-1);
            return true;
          }
          if (/^[-_]$/.test(e.key)) {
            zoomTo(1);
            return true;
          }
          return false;
        },
        // Frees the graphics memory, and returns where the player was looking.
        close() {
          over = true;
          peek.stop();
          rest.stop();
          cancelAnimationFrame(due);
          watch.disconnect();
          for (const t of tiles.values()) paint.drop(t);
          tiles.clear();
          for (const [, b] of arrived.splice(0)) b.close();
          paint.stop();
          return { yaw: goal?.yaw ?? camera.yaw, pitch: goal?.pitch ?? camera.pitch, fov: goal?.fov ?? camera.fov };
        }
      };
    }
    globalThis.CircledMetaPano = { titleOf, numberOf, open, openPhoto, ready, tilt, traced, joint, layout, fitIn, tie, follow, aim, limits, glide, ease, flight, toDirection, inPicture, toScreen, outline, facing, turn, sharpEnough, visibleTiles, fovForZoom };
  })();

  // src/setup.js
  (() => {
    const G = globalThis.CircledMetaGame, NAMES = { nomove: "No Move", nmpz: "NMPZ" }, NUMBER = { nomove: "1", nmpz: "2" };
    const LAST = "quickplay-variant", OWN = "circled-meta-own-mode";
    const last = () => localStorage.getItem(LAST) ?? "0", keep = (v) => v === "0" ? localStorage.removeItem(LAST) : localStorage.setItem(LAST, v);
    const tell = () => dispatchEvent(new StorageEvent("storage", { key: LAST, storageArea: localStorage }));
    let maps = [], at = "", done = false, tries = 0, note = null;
    const here = () => {
      const id = G.mapPage(location.pathname);
      return id ? maps.find((m) => m.ids.includes(id) && NAMES[m.mode]) ?? null : null;
    };
    const tabs = () => {
      const all = [...document.querySelectorAll('[class*="_desktopBar_"] [role="tablist"] [role="tab"]')];
      return all.length === 3 ? all : null;
    };
    const picked = (all) => {
      const i = all.findIndex((t) => t.getAttribute("aria-selected") === "true");
      return i < 0 ? null : String(i);
    };
    function putBack() {
      const own = localStorage.getItem(OWN);
      if (own === null) return;
      localStorage.removeItem(OWN);
      keep(own);
    }
    function agree() {
      const map = here(), all = map && done && tabs(), mode = all && picked(all);
      if (!mode || mode === last() || !all[0].offsetWidth) return;
      if (mode === NUMBER[map.mode] && localStorage.getItem(OWN) === null) localStorage.setItem(OWN, last());
      keep(mode);
      tell();
    }
    function say(map, all) {
      const right = picked(all) === NUMBER[map.mode], bar = all[0].closest('[class*="_settings_"]');
      if (!bar) return;
      if (!note) {
        note = document.createElement("div");
        note.style.cssText = "position: relative; width: 0; align-self: stretch;";
        note.setAttribute("role", "status");
        note.attachShadow({ mode: "open" }).innerHTML = `<style>p { position: absolute; left: 6px; top: 0; bottom: 0; display: flex; align-items: center; gap: 8px; margin: 0; font-size: 14px; line-height: 1.25; color: #e4dcff; text-wrap: balance; } p[hidden] { display: none; } p.wrong { color: #ffca52; font-weight: 700; } svg { flex: none; width: 22px; height: 22px; }</style><p>${globalThis.CircledMetaMark}<span></span></p>`;
      }
      const p = note.shadowRoot.querySelector("p"), text = right ? `Metas here are made for ${NAMES[map.mode]}` : `Metas only show in ${NAMES[map.mode]}`;
      if (p.lastChild.textContent !== text) {
        p.lastChild.textContent = text;
        p.className = right ? "" : "wrong";
      }
      if (note.parentNode !== bar) bar.append(note);
      const whole = bar.closest('[class*="_desktopBar_"]'), mine = note.getBoundingClientRect(), play = whole.querySelector('[class*="_action_"]')?.getBoundingClientRect(), beside = play && play.top < mine.bottom;
      const room = Math.floor((beside ? play.left : whole.getBoundingClientRect().right) - mine.left - 18);
      p.style.width = `${room}px`;
      p.hidden = room < 130;
    }
    function look() {
      const map = here();
      if (at !== location.pathname) {
        if (at && !map) putBack();
        at = location.pathname;
        done = false;
        tries = 0;
      }
      if (!map) {
        note?.remove();
        if (done || !G.mapPage(location.pathname)) return;
        const all2 = tabs();
        if (all2) {
          if (moved && picked(all2) !== last()) all2[Number(last())]?.click();
          done = true;
        }
        return;
      }
      const all = tabs();
      if (!all) return;
      if (!done) {
        const want = NUMBER[map.mode];
        if (picked(all) !== want && tries++ < 20) {
          if (localStorage.getItem(OWN) === null) localStorage.setItem(OWN, last());
          all[Number(want)].click();
          return void setTimeout(look, 50);
        }
        done = true;
        moved = true;
        agree();
      }
      say(map, all);
    }
    let moved = false;
    globalThis.navigation?.addEventListener("navigate", (e) => {
      const to = new URL(e.destination.url).pathname;
      if (to !== location.pathname) putBack();
    });
    addEventListener("pagehide", putBack);
    addEventListener("pageshow", (e) => {
      if (e.persisted) agree();
    });
    addEventListener("focus", agree);
    addEventListener("pointerdown", agree, true);
    addEventListener("click", (e) => {
      if (!e.isTrusted || !here() || !done) return;
      const all = tabs(), t = all?.find((x) => x.contains(e.target));
      if (!t && !e.target.closest?.('[role="tab"]')) return;
      setTimeout(() => {
        if (last() !== NUMBER[here()?.mode]) localStorage.removeItem(OWN);
        look();
      });
    }, true);
    let soon = 0;
    new MutationObserver(() => {
      if (!soon && !done && maps.length && G.mapPage(location.pathname)) soon = requestAnimationFrame(() => {
        soon = 0;
        look();
      });
    }).observe(document, { childList: true, subtree: true });
    setInterval(() => {
      if (maps.length) look();
    }, 500);
    addEventListener("resize", () => {
      if (note?.isConnected) look();
    });
    globalThis.CircledMetaSetup = { use(list) {
      maps = list;
      if (!here()) putBack();
      look();
    } };
  })();

  // src/main.js
  var replies = /* @__PURE__ */ new Map();
  var count = 0;
  var worker = null;
  var file = (name) => new Promise((ok, no) => {
    const failed = () => no(new Error("Couldn't get the metas. Try reloading the page."));
    GM_xmlhttpRequest({
      method: "GET",
      url: `${"https://huggingface.co/datasets/riot1/circled-meta/resolve/main"}/${name}`,
      timeout: 15e3,
      anonymous: true,
      onerror: failed,
      ontimeout: failed,
      onload: (r) => {
        if (r.status === 404) return ok(null);
        try {
          if (r.status !== 200) throw 0;
          ok(JSON.parse(r.responseText));
        } catch {
          failed();
        }
      }
    });
  });
  function background() {
    if (worker) return worker;
    worker = new Worker(URL.createObjectURL(new Blob([CIRCLED_META_WORKER], { type: "text/javascript" })));
    worker.onerror = (e) => {
      console.error("Circled Meta:", e.message);
      for (const ok of replies.values()) ok(null);
      replies.clear();
    };
    worker.onmessage = async ({ data: d }) => {
      if (d.t === "reply") {
        replies.get(d.id)?.(d.value);
        replies.delete(d.id);
      }
      if (d.t === "file") try {
        worker.postMessage({ t: "answer", id: d.id, value: await file(d.name) });
      } catch (e) {
        worker.postMessage({ t: "answer", id: d.id, error: e.message });
      }
    };
    return worker;
  }
  var saved = (m) => new Promise((ok) => {
    const id = ++count;
    replies.set(id, ok);
    background().postMessage({ id, m });
  });
  var DEFAULTS = { spotsOn: false, shade: true, areasOn: true, bigMap: true, opened: {} };
  var settings = { get: (k) => GM_getValue(k, DEFAULTS[k]), set: (k, v) => GM_setValue(k, v) };
  function addToPage() {
    const script = document.createElement("script");
    script.textContent = CIRCLED_META_PAGE;
    document.documentElement.append(script);
    script.remove();
  }
  if (document.documentElement) addToPage();
  else new MutationObserver((_, o) => {
    if (document.documentElement) {
      o.disconnect();
      addToPage();
    }
  }).observe(document, { childList: true });

  // src/panel.js
  (() => {
    if (document.documentElement?.hasAttribute("data-circled-meta")) return;
    document.documentElement?.setAttribute("data-circled-meta", "");
    const G = globalThis.CircledMetaGame, P = globalThis.CircledMetaPano;
    let game = null, maps = [], newest = "", shown = "", path = location.pathname;
    const loadedAt = Date.now(), aged = () => Date.now() - loadedAt > 6e5;
    const own = /* @__PURE__ */ new Map();
    const lessons = /* @__PURE__ */ new Map();
    const looked = /* @__PURE__ */ new Map();
    const COLORS = ["#ff7a45", "#b07cff", "#ffd23f", "#3ddc84", "#4db8ff", "#ff6fb5", "#f4f4f5", "#9be7d8", "#b5e61d"];
    const MARK = `<svg class="mark" viewBox="0 0 24 24" fill-opacity=".25" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path pathLength="1" fill="#ffb91a" stroke="#ffb91a" d="M3.2 5.20C4.1 4.03 6.03 2.57 7.6 2.20C9.17 1.83 11.23 2.27 12.6 3.00C13.97 3.73 15.4 5.37 15.8 6.60C16.2 7.83 15.1 9.17 15 10.40C14.9 11.63 15.73 12.97 15.2 14.00C14.67 15.03 13.13 16.33 11.8 16.60C10.47 16.87 8.4 16.3 7.2 15.60C6 14.9 5.43 13.47 4.6 12.40C3.77 11.33 2.43 10.4 2.2 9.20C1.97 8 2.3 6.37 3.2 5.20Z"/><path pathLength="1" fill="#b07cff" stroke="#b07cff" d="M10.2 8.40C11.23 7.53 13 7.37 14.4 7.40C15.8 7.43 17.4 7.83 18.6 8.60C19.8 9.37 21.17 10.87 21.6 12.00C22.03 13.13 21.4 14.2 21.2 15.40C21 16.6 21.17 18.13 20.4 19.20C19.63 20.27 17.97 21.57 16.6 21.80C15.23 22.03 13.37 21.37 12.2 20.60C11.03 19.83 10.27 18.53 9.6 17.20C8.93 15.87 8.1 14.07 8.2 12.60C8.3 11.13 9.17 9.27 10.2 8.40Z"/><circle cx="11.9" cy="12" r="1.8" fill="#f1f1f3" fill-opacity="1"/></svg>`;
    globalThis.CircledMetaMark = MARK;
    const PIN = `<svg class="pin" aria-hidden="true" viewBox="0 0 40 52"><path d="M20 2C10.3 2 3 9.4 3 18.7 3 30 13.5 37.5 20 50 26.5 37.5 37 30 37 18.7 37 9.4 29.7 2 20 2Z" fill="#D97757" stroke="#fff" stroke-width="2.5"/><path fill="#fff" d="M11.97 21.62L16.82 19.44L16.91 19.22L17.05 19.45L16.84 19.44L16.12 19.37L13.65 19.23L11.51 19.07L9.44 18.87L8.92 18.71L8.49 17.79L8.56 17.34L9.03 16.93L9.66 17.02L11.04 17.18L13.12 17.42L14.63 17.57L16.86 17.94L17.21 17.95L17.30 18.10L17.19 18.02L17.10 17.93L15.01 16.47L12.75 14.93L11.56 14.04L10.93 13.59L10.61 13.18L10.47 12.30L11.04 11.69L11.82 11.76L12.01 11.82L12.80 12.44L14.49 13.79L16.70 15.45L17.02 15.72L17.55 15.64L17.57 15.58L17.44 15.34L16.40 13.21L15.30 11.03L14.81 10.12L14.68 9.60L14.64 9.45L14.62 9.30L14.60 9.15L14.59 8.99L15.15 8.21L15.46 8.14L16.22 8.33L16.53 8.66L17.01 9.89L17.78 11.81L18.97 14.44L19.32 15.22L19.51 15.93L19.58 16.15L19.60 15.82L19.60 15.68L19.71 14.08L19.91 12.12L20.10 9.59L20.17 8.88L20.51 8.02L21.22 7.55L21.78 7.81L22.24 8.45L22.19 8.86L21.94 10.60L21.44 13.32L21.11 15.15L21.44 15.32L21.66 15.07L22.55 13.84L24.02 11.87L24.67 11.08L25.42 10.20L25.89 9.77L26.73 9.64L27.26 10.52L26.91 11.56L25.95 12.84L25.16 13.93L24.02 15.53L23.45 16.38L23.54 16.49L23.72 16.44L26.41 15.42L27.87 14.92L29.62 14.34L30.49 14.63L30.65 15.02L30.47 15.89L28.63 16.66L26.45 17.46L23.23 18.77L23.20 18.80L23.23 19.14L24.76 19.20L25.41 19.21L27.00 19.14L29.98 19.22L30.79 19.66L31.29 20.22L31.25 20.67L30.09 21.29L28.46 21.01L24.65 20.33L23.34 20.09L23.35 19.92L23.34 20.05L24.45 21.08L26.51 22.77L29.07 24.99L29.16 25.64L28.76 26.25L28.39 26.26L26.10 24.78L25.22 24.08L23.24 22.58L23.10 22.61L22.71 23.18L23.09 23.88L25.12 27.69L25.18 28.78L25.01 29.11L24.44 29.24L23.83 29.03L22.63 26.92L21.41 24.59L20.59 22.41L20.45 22.50L19.72 29.66L19.41 30.03L18.69 30.29L18.09 29.84L17.77 29.10L18.11 27.64L18.51 25.74L18.83 24.23L19.12 22.35L19.30 21.73L19.29 21.68L19.28 21.73L17.87 23.61L15.73 26.44L14.01 28.17L13.57 28.31L12.79 27.87L12.82 27.20L13.21 26.64L15.57 23.74L16.98 21.93L17.91 20.91L17.80 20.67L17.75 20.66L11.20 24.17L10.08 24.21L9.63 23.70L9.75 22.96L10.00 22.75Z"/></svg>`;
    const host = document.createElement("div");
    const root = host.attachShadow({ mode: "closed" });
    root.innerHTML = `<style>
    :host { all: initial; color-scheme: dark; }
    .box { position: fixed; left: 8px; top: 140px; z-index: 2147483000; width: 320px; max-height: calc(100vh - 252px); display: flex; flex-direction: column;
      background: #1e1a2c; color: #f1f1f3; border: 1px solid #423b5c; border-radius: 12px; box-shadow: 0 6px 24px rgba(0,0,0,.35); font: 14px/1.5 system-ui, sans-serif; }
    .box[hidden], [hidden] { display: none !important; }
    header { display: flex; align-items: center; gap: 8px; padding: 4px 6px 4px 7px; cursor: pointer; white-space: nowrap; }
    header b { flex: 1; } .mark { display: block; width: 24px; height: 24px; flex: none; }
    /* Folded up, it is a tab on the left edge that leans the way GeoGuessr's own corner does, just under it. Only the tab itself takes clicks. */
    /* Open, the box starts 7px higher than the tab, so the logo stays where it was. */
    .closed { left: 0; top: 147px; width: 90px; height: 65px; background: none; border: 0; box-shadow: none; pointer-events: none; }
    .closed header { padding: 0; } .closed header > :not(.toggle) { display: none; } .closed .toggle { position: relative; display: block; width: 90px; height: 65px; padding: 0; } .closed .toggle:hover { background: none; }
    .toggle .tab, .toggle .mark, .closed .toggle .chevron { display: none; } .closed .toggle .mark { display: block; position: absolute; left: 13px; top: 7px; width: 51px; height: 51px; }
    header .toggle .tab { width: 90px; height: 65px; overflow: visible; filter: drop-shadow(0 3px 4px rgba(0,0,0,.35)); } .closed .toggle .tab { display: block; } .tab path { fill: #1e1a2c; stroke: #423b5c; pointer-events: auto; cursor: pointer; } .toggle:hover .tab path { fill: #2c2640; } .closed .toggle:focus-visible { outline: none; } .closed .toggle:focus-visible .tab path { stroke: #8ab4ff; stroke-width: 2; }
    /* The tab opens into a box with the same leaning edge. */
    .shape { display: none; } .box:not(.closed) { left: 0; width: 330px; background: none; border: 0; border-radius: 0; box-shadow: none; } .box:not(.closed) .shape { display: block; position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; z-index: -1; filter: drop-shadow(0 3px 5px rgba(0,0,0,.35)); } .shape path { fill: #1e1a2c; stroke: #423b5c; }
    .box header { user-select: none; -webkit-user-select: none; } .box:not(.closed) header { flex: none; height: 72px; box-sizing: border-box; padding: 0 24px 0 13px; gap: 13px; align-items: flex-start; } .box:not(.closed) header > .mark { width: 51px; height: 51px; margin-top: 14px; } .box:not(.closed) header b { margin-top: 18px; font: 800 21px/21px ui-rounded, "SF Pro Rounded", system-ui, sans-serif; letter-spacing: .2px; color: #ffb91a; } header b span { display: block; color: #b07cff; } .box:not(.closed) .toggle, .box:not(.closed) .gear { margin-top: 8px; } .box:not(.closed) .gear { margin-right: -8px; }
    .body { padding: 0 30px 14px 16px; gap: 8px; } .body > .note:first-child:empty { display: none; } .body > .note:first-child { color: #f1f1f3; } .box:not(.playing) .settings { padding-bottom: 12px; border-bottom: 1px solid #423b5c; }
    .switch { display: block; } .switch button { display: flex; width: 100%; justify-content: space-between; align-items: center; padding: 5px 0; background: none; border: 0; text-align: left; } .switch button:hover { background: none; } .switch button::after { content: ""; flex: none; width: 34px; height: 20px; border-radius: 10px; background: radial-gradient(circle at 10px 10px, #f1f1f3 7.5px, transparent 8.5px) #504869; } .switch [aria-checked=true]::after { background: radial-gradient(circle at 24px 10px, #1e1a2c 7.5px, transparent 8.5px) #ffb91a; }
    /* Challenges and parties list the players at the top left, so there it sits below the list. */
    .low { top: 150px; max-height: calc(100vh - 262px); } .closed.low { top: min(490px, 100vh - 230px); }
    /* After a challenge's round its leaderboard is at the top left, at most this tall. Open or folded, this sits just below it. */
    .board, .closed.board { top: calc(2rem + min(53vh, 100vh - 26rem) + 12px); max-height: calc(100vh - 2rem - min(53vh, 100vh - 26rem) - 32px); }
    @media (max-width: 1400px) { .board:not(.closed) { max-height: calc(100vh - 2rem - min(53vh, 100vh - 26rem) - 124px); } } /* There GeoGuessr's bar reaches under it. */
    header button svg { display: block; width: 16px; height: 16px; } .closed .gear, .playing .gear { display: none; } .toggle .chevron { transform: rotate(90deg); }
    .gear[aria-expanded=true] { background: #3a3354; } .settings { display: flex; flex-direction: column; gap: 8px; }
    .pick { text-wrap: balance; } .update { align-self: center; margin-top: 2px; color: #ffb91a; font-size: 13px; text-underline-offset: 3px; } .update[hidden] { display: none; } .update:hover { color: #ffca52; }
    /* The pin is centered over the clue numbers and the words start where the clue names do. */ .guess { display: flex; align-items: center; gap: 8px; margin: 0 0 6px; } .guess .pin { flex: none; width: 24px; height: 32px; margin-left: -4px; } .guess div div { color: #b0aac2; }
    .acts { flex-wrap: nowrap; gap: 8px; margin: 2px -8px 3px; } .acts button { flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px; box-sizing: border-box; white-space: nowrap; padding: 5px 10px; background: #3f3760; border-color: #6d6293; box-shadow: 0 3px 0 #14111e; font-weight: 600; } .acts button[hidden] { display: none; } .acts button:hover { background: #504678; }
    /* Pressed, a button goes down onto its edge. */
    .acts button:active:not(:disabled) { transform: translateY(2px); box-shadow: 0 1px 0 #14111e; } .acts button.main { flex: 1 0 auto; background: #ffb91a; border-color: #ffd978; box-shadow: 0 3px 0 #b87708; color: #1e1a2c; } .acts button.main:hover { background: #ffca52; } .acts button.main:active { box-shadow: 0 1px 0 #b87708; }
    .acts kbd { flex: none; min-width: 18px; border-radius: 4px; background: #c9cbd2; color: #1e1a2c; font: 700 12px/18px system-ui, sans-serif; text-align: center; } .acts .main kbd { background: #1e1a2c; color: #ffb91a; }
    .body { display: flex; flex-direction: column; min-height: 0; overflow: hidden; }
    .body > :not(.card), .card > :not(.feed) { flex-shrink: 0; } .card { display: flex; flex-direction: column; gap: 8px; min-height: 0; } .card:not(:has(> :not([hidden], :empty))), .whole .card { display: none; }
    /* Once the game is over the round is in a card of its own, so the clue numbers in it aren't taken for rounds. */
    .over .card { padding: 10px 12px 12px; border-radius: 8px; background: #2f2946; }
    .closed .body { display: none; }
    .feed { scrollbar-width: thin; scrollbar-color: #504869 transparent; overflow-y: auto; margin-right: -8px; padding: 0 8px;  margin-left: -8px; min-height: 60px; position: relative; } .feed:not(:has(.own:not([hidden]))) { display: none; }
    .pop { position: fixed; inset: 0; width: 100vw; height: 100vh; max-width: none; max-height: none; box-sizing: border-box; margin: 0; padding: 0; border: 0; overflow: hidden; background: #000; font: 14px/1.5 system-ui, sans-serif; }
    .pop button { background: rgba(30,26,44,.9); color: #f1f1f3; } .pop .back { position: absolute; top: 16px; right: 16px; padding: 7px 12px 7px 9px; border: 2px solid #665d82; border-radius: 10px; background: rgba(30,26,44,.94); box-shadow: 0 4px 18px rgba(0,0,0,.4); font: 700 16px/1.3 GeoGuessr, system-ui, sans-serif; color: #fff; } .pop .back i { display: inline-block; min-width: 1.45em; margin-right: 8px; border-radius: 4px; background: #c9cbd2; color: #1e1a2c; font: 700 13px/1.45em system-ui, sans-serif; text-align: center; vertical-align: 1px; }
    .bare .pano > svg, .bare .pano > .light, .bare .pano .labels, .bare .pano .side, .bare .still .compass { visibility: hidden; }
    .kept { position: fixed; inset: 0; width: 100vw; height: 100vh; overflow: hidden; visibility: hidden; pointer-events: none; z-index: -1; font: 14px/1.5 system-ui, sans-serif; }
    .pop .aside { position: absolute; bottom: 16px; left: 50%; transform: translateX(-50%); width: max-content; max-width: min(440px, 100vw - 340px); box-sizing: border-box; margin: 0; padding: 7px 13px; border-radius: 10px; background: rgba(30,26,44,.9); color: #f1f1f3; text-align: center; pointer-events: none; } .pop .aside:empty, .pop.bare .aside, .pop:has(.pano.reading) .aside { display: none; }
    .pop .soon { position: absolute; inset: 0; display: grid; place-items: center; margin: 0; color: #b0aac2; font-size: 18px; } .pop .soon:empty { display: none; }
    .clues { margin: 2px -8px 0; } .clues button, .clues div { display: flex; align-items: center; gap: 12px; box-sizing: border-box; width: 100%; padding: 3px 8px; border: 0; background: none; border-radius: 6px; text-align: left; line-height: 1.4; }
    /* A clue with an area on the map is outlined in its color, dashed if the area misses the real spot. */
    .clues button, .clues div { margin: 1px 0; } .clues .zone { padding: 2px 7px; border: 1px solid color-mix(in srgb, var(--c) 80%, transparent); background: color-mix(in srgb, var(--c) 20%, transparent); } .clues .missed { border-style: dashed; }
    /* The others are darkened, so it's plain which ones can be picked. */
    .clues:has(.zone) div { color: #9a93b0; background: rgba(0,0,0,.34); } .clues:has(.zone) div i { filter: brightness(.6); }
    .clues:not(:has(.zone)) div { background: rgba(255,255,255,.06); }
    .clues .zone:hover { background: color-mix(in srgb, var(--c) 30%, transparent); } 
    /* The chosen one is all its color, and the others step back. A dashed edge has to show on that color too. */
    .clues:has([aria-pressed=true]) .zone[aria-pressed=false]:not(:hover) { border-color: color-mix(in srgb, var(--c) 40%, transparent); background: color-mix(in srgb, var(--c) 8%, transparent); color: #cfcadd; }
    .clues .zone[aria-pressed=true] { border-color: var(--c); background: var(--c); color: #1e1a2c; } .clues .zone[aria-pressed=true] i { background: #1e1a2c !important; color: var(--c); } .clues .missed[aria-pressed=true] { border-color: #1e1a2c; }
    .own .clues p { margin: -2px 8px 6px 36px; color: #b0aac2; font-size: 13px; }
    .clues i { flex: none; box-sizing: border-box; width: 16px; height: 16px; border-radius: 3px; font: 700 11px/16px system-ui, sans-serif; color: #1e1a2c; text-align: center; }
    .tip { position: fixed; z-index: 2147483000; left: 50%; bottom: 112px; transform: translateX(-50%); display: flex; align-items: center; gap: 9px; box-sizing: border-box; max-width: calc(100vw - 40px); padding: 7px 14px 7px 9px; border: 2px solid var(--c, #504869); border-radius: 10px; background: rgba(30,26,44,.95); color: #b0aac2; font: 15px/1.4 system-ui, sans-serif; pointer-events: none; opacity: 0; transition: opacity .25s; } .tip.on { opacity: 1; transition: none; }
    .tip i { flex: none; min-width: 19px; border-radius: 4px; background: var(--c); color: #1e1a2c; font: 700 13px/19px system-ui, sans-serif; text-align: center; } .tip b { color: #f1f1f3; } .tip:not(:has(i)) { padding-left: 14px; }
    .note:first-child { overflow: hidden; text-overflow: ellipsis; } .note { color: #b0aac2; margin: 0; }
    .own { margin: 0; } .own p { margin: 0 0 4px; } .own ul { margin: 8px 0; padding-left: 18px; } .own li { margin-bottom: 8px; } .own li p { margin: 2px 0 0; }
    .row { display: flex; flex-wrap: wrap; gap: 6px; }
    button { font: inherit; color: inherit; background: #2c2640; border: 1px solid #504869; border-radius: 6px; padding: 4px 10px; cursor: pointer; }
    button:hover { background: #3a3354; } button:disabled { opacity: .5; cursor: default; }
    header button { background: none; border: 0; padding: 6px; }
    button:focus-visible { outline: 2px solid #8ab4ff; outline-offset: 1px; }
    .rounds { gap: 6px 5px; max-height: 112px; overflow-y: auto; scrollbar-width: thin; padding-bottom: 2px; } .rounds button { flex: 1; padding: 4px 0; white-space: nowrap; background: #3f3760; border-color: #5f5583; box-shadow: 0 2px 0 #14111e; } .rounds button:hover { background: #504678; } .rounds.many button { flex: 0 0 36px; }
    .rounds [aria-pressed=true], .rounds [aria-pressed=true]:hover { flex-grow: 2.1; background: #f1f1f3; border-color: #f1f1f3; color: #1e1a2c; font-weight: 600; } .rounds.many [aria-pressed=true] { flex: 0 0 77px; }
  </style>
  <section class="box closed" aria-label="Circled Meta" hidden>
    <svg class="shape" aria-hidden="true"><path/></svg>
    <header>${MARK}<b>Circled <span>Meta</span></b>
      <button class="gear" aria-label="Settings" aria-expanded="false"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M2 4.5h7M13 4.5h1M2 11.5h1M7 11.5h7"/><circle cx="11" cy="4.5" r="1.8"/><circle cx="5" cy="11.5" r="1.8"/></svg></button>
      <button class="toggle" aria-expanded="false"><svg class="tab" viewBox="0 0 106 76" aria-hidden="true"><path d="M-6 .5H89Q105.5 .5 101 16L90 59Q85 75.5 67.5 75.5H-6Z"/></svg>${MARK}<svg class="chevron" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg></button></header>
    <div class="body">
      <p class="note"></p>
      <div class="settings" hidden>
        <span class="switch"><button role="switch" data-set="spotsOn">Outline metas during the round</button></span>
        <span class="switch"><button role="switch" data-set="shade">Light up the metas</button></span>
        <span class="switch"><button role="switch" data-set="areasOn">Show meta areas on the map</button></span>
        <span class="switch"><button role="switch" data-set="bigMap">Make the party map big</button></span>
      </div>
      <div class="rounds row" role="group" aria-label="Look back at a round" hidden></div>
      <div class="card">
      <div class="feed" tabindex="0" role="region" aria-label="Claude's guess and the metas"><div class="own" hidden></div></div>
      <div class="row acts"><button data-photo class="main" hidden></button></div>
      </div>
      <p class="note pick" hidden></p>
      <a class="update" target="_blank" rel="noopener" hidden></a>
    </div>
  </section>
  <div class="tip" role="status"></div>
  <div class="kept" aria-hidden="true" inert></div>
  <section class="pop" popover="manual" aria-label="Metas on the photo" hidden><div class="picture"></div><p class="soon" role="status"></p><button data-photo class="back"><i>C</i>Back to results</button><p class="aside"></p></section>`;
    const $ = (s) => root.querySelector(s);
    const edge = (w, h) => `M-6 .5H${w - 14}Q${w} .5 ${w - 4} 13.5L${w - 13} ${h - 15}Q${w - 17.5} ${h - 0.5} ${w - 32} ${h - 0.5}H-6Z`;
    new ResizeObserver(() => {
      const b = $(".box");
      if (b.clientHeight > 60) $(".shape path").setAttribute("d", edge(b.clientWidth, b.clientHeight));
      makeRoom();
      showAreas();
    }).observe($(".box"));
    const box = $(".box");
    for (const t of ["keydown", "keyup", "keypress"]) host.addEventListener(t, (e) => {
      if (e.code !== "KeyV") e.stopPropagation();
    });
    for (const t of ["pointerdown", "pointermove", "pointerup", "mousedown", "mousemove", "mouseup", "wheel"]) $(".pop").addEventListener(t, (e) => e.stopPropagation());
    const make = (tag, text, cls) => {
      const e = document.createElement(tag);
      if (text) e.textContent = text;
      if (cls) e.className = cls;
      return e;
    };
    const on = Object.fromEntries(["spotsOn", "shade", "areasOn", "bigMap"].map((k) => [k, settings.get(k)])), opened = { result: true, wrong: true, ...settings.get("opened"), live: false };
    globalThis.CircledMetaShapes.shade = on.shade;
    const MODES = { nmpz: "NMPZ", nomove: "No Move" };
    const party = G.challenge();
    let lobby = null, resultsShown = false;
    const betweenGames = () => game?.type === "liveChallenge" && Boolean(lobby) && (lobby.waiting ? !resultsShown : Boolean(lobby.type) && lobby.type !== "LiveChallenge");
    const premade = () => maps.find((m) => m.ids.includes(typeof game?.map === "string" ? game.map : game?.map?.id));
    const here = () => premade() && !betweenGames() ? G.gameHere(location.pathname, game) : null;
    const wrongMode = () => here() && G.modeOf(game) !== premade().mode ? premade() : null;
    const access = () => here() && !wrongMode() ? G.access(game, location.pathname) : { live: false, review: false };
    const where = () => {
      const a = access();
      return wrongMode() ? "wrong" : a.live || a.playing ? "live" : "result";
    };
    const asked = /* @__PURE__ */ new Set();
    async function getRound(n) {
      const key = `${game.token}:${n}`, round = G.reviewView(game, n);
      if (asked.has(key) || !round) return;
      asked.add(key);
      round.shape = innerWidth / innerHeight;
      let r = null;
      for (const wait of [0, 1500, 4e3]) {
        if (wait) await new Promise((ok) => setTimeout(ok, wait));
        r = await saved({ type: "round", round });
        if (r && !r.error) break;
      }
      if (r?.none || !r || r.error) own.set(key, { error: r?.none ? "There are no metas for this round." : r?.error || "Couldn't get the metas. Try reloading the page." });
      else {
        own.set(key, { ...r.guess });
        lessons.set(key, { ...r.lesson, picture: r.picture, shape: round.shape });
      }
      update();
    }
    function score() {
      for (const [key, g] of own) {
        const [token, n] = key.split(":"), you = !g.error && game?.token === token && G.reviewView(game, Number(n));
        if (!you) continue;
        g.you = you;
        g.km = G.kmBetween(g, you.answer);
        g.points = G.estimateScore(game, g.km);
      }
    }
    const results = () => (game?.player?.guesses ?? []).map((_, i) => own.get(`${game.token}:${i + 1}`)).filter((g) => g?.you);
    let spotted = "", spots = null, outlined = "";
    async function getSpots() {
      const a = access();
      if (!on.spotsOn || !a.outlines) return;
      const round = G.liveView(game);
      if (spotted === round.key) return;
      spotted = round.key;
      const r = await saved({ type: "spots", round, pack: premade()?.outlines });
      if (!access().outlines || G.liveView(game).key !== round.key) return;
      if (!r?.spots) {
        if (!r?.none) spotted = "";
        return;
      }
      const { picture } = r, fixed = picture.lined && { ...picture.lined, w: picture.w, h: picture.h };
      const list = r.spots.flatMap((s, i) => {
        const view2 = s && (fixed || picture.views[s.view]);
        if (!view2) return [];
        const [x0, y0, x1, y1] = s.box, middle = P.facing(P.inPicture(view2, (x0 + x1) / 2, (y0 + y1) / 2)), line = s.trace && s.trace.points;
        if (line) return [{ color: COLORS[i], outline: line.map(([x, y]) => P.inPicture(view2, x, y)), traced: true, peak: line.reduce((top, [, y], at) => y < line[top][1] ? at : top, 0), middle }];
        return [{ color: COLORS[i], outline: P.outline(view2, s.box), middle }];
      });
      spots = { ready: r.ready, done: true, round: round.key, fixed: round.mode === "nmpz", moving: false, pano: picture.pano ?? picture.from, zoom: picture.start?.zoom, spots: list };
      showSpots();
    }
    function showSpots() {
      const a = access(), show = on.spotsOn && !hiding() && a.outlines && spots?.round === `${game.token}:${game.round}`, id = show ? `${spots.round}/${on.shade}` : "";
      if (id === outlined) return;
      outlined = id;
      window.postMessage({ source: "circled-meta-spots", ...show && { ...spots, shade: on.shade } }, location.origin);
    }
    const unready = (t) => Boolean(t?.picture?.lined && !t.picture.data && !t.failed);
    async function getPicture(t) {
      if (t.fetching) return;
      t.fetching = true;
      const [token, n] = shown.split(":"), round = game?.token === token && G.reviewView(game, Number(n)), r = round && await saved({ type: "photo", round: { ...round, shape: t.shape } });
      if (r?.data) t.picture = r;
      else t.failed = true;
      draw();
    }
    let pinned = "";
    function showPin() {
      const a = access(), now = a.guessed ? own.get(`${game.token}:${a.round}`) : null;
      const list = a.finished ? results() : now?.you ? [now] : [];
      const id = list.length ? `${game.token}:${a.round}:${a.finished}:${list.length}:${on.bigMap}` : "";
      if (id === pinned) return;
      pinned = id;
      window.postMessage({ source: "circled-meta-pin", big: on.bigMap, pins: list.map((g) => ({ lat: g.lat, lng: g.lng, answer: g.you.answer, me: g.you.guess })) }, location.origin);
    }
    let picked = "", drawnAreas = "", chosen = "", whole = "";
    const freshView = () => ({ round: shown, want: chosen === shown ? "areas" : "full", on: "full", bare: false });
    let view = { round: "", want: "full", on: "full" };
    const areasOf = (t) => {
      let n = 0;
      return (t?.clues ?? []).flatMap((c, i) => {
        const at = c.box ? ++n : 0;
        return c.area ? [{ ...c.area, label: P.titleOf(c.see)[0], color: COLORS[i], n: at }] : [];
      });
    };
    let areasFor = null;
    function showAreas(t = areasFor) {
      areasFor = t;
      const list = on.areasOn ? areasOf(t) : [], only = picked.startsWith(`${shown}/`) ? pickedArea() : null;
      if (view.round !== shown) view = freshView();
      const at = box.getBoundingClientRect(), over = box.hidden || !at.width ? null : [at.left, at.top, at.right, at.bottom].map(Math.round);
      const back = chosen && chosen === shown, id = list.length || back ? `${shown}/${only}/${view.want}/${list.length}/${back}/${view.bare}/${over}` : "";
      if (id === drawnAreas) return;
      drawnAreas = id;
      window.postMessage({ source: "circled-meta-areas", round: id ? shown : "", only, view: view.want, bare: view.bare, left: box.hidden || box.classList.contains("closed") ? 0 : at.right, box: over, list, ...back && { spot: own.get(shown)?.you?.answer } }, location.origin);
    }
    function clueList(t, onPicture) {
      const areas = areasOf(t), el = make("div", "", "clues");
      el.setAttribute("role", "group");
      el.setAttribute("aria-label", "Metas");
      let n = 0, at = 0;
      t.clues.forEach((c, i) => {
        const number = c.box ? ++n : 0, id = c.area ? at++ : -1, a = areas[id], can = a && !(view.round === shown && view.on === "none");
        const row = make(can ? "button" : "div"), chip = make("i", number || "");
        chip.style.background = COLORS[i];
        if (can) {
          row.className = a.missed ? "zone missed" : "zone";
          row.style.setProperty("--c", COLORS[i]);
          row.dataset.area = id;
          row.setAttribute("aria-pressed", String(picked === `${shown}/${id}`));
          if (a.missed) row.title = "This area misses the real spot";
        }
        row.append(chip, P.titleOf(c.see)[0] + (c.rank && !(c.box && onPicture) ? ` (${c.rank})` : ""));
        el.append(row);
        if (c.means && !(c.box && onPicture)) el.append(make("p", c.means));
      });
      return el;
    }
    function overMap(el) {
      const area = (m) => m.width * m.height, map = [...document.querySelectorAll(".gm-style")].map((m) => m.getBoundingClientRect()).sort((a, b) => area(b) - area(a))[0];
      if (!map || !area(map)) return false;
      el.style.left = `${map.left + map.width / 2}px`;
      el.style.bottom = `${Math.max(112, innerHeight - map.bottom + 20)}px`;
      return true;
    }
    let tipping = 0;
    function tip(number, name, says, color) {
      const el = $(".tip");
      clearTimeout(tipping);
      if (says) {
        el.style.setProperty("--c", color ?? "");
        const what = document.createElement("span");
        what.append(...name ? [make("b", name), " "] : [], says);
        el.replaceChildren(...number ? [make("i", number)] : [], what);
      }
      if (says) overMap(el);
      el.classList.toggle("on", Boolean(says));
      if (says) tipping = setTimeout(() => tip(), 2200);
    }
    function totals(a) {
      const list = a.finished && a.review ? results() : [], rounds = game?.player?.guesses?.length ?? 0, missing = rounds - list.length;
      if (!list.length || list.some((g) => g.points == null) || Array.from({ length: rounds }, (_, i) => own.has(`${game.token}:${i + 1}`)).includes(false)) return "";
      return `Claude scored ${G.exactScores(game) ? "" : "about "}${list.reduce((n, g) => n + g.points, 0).toLocaleString()} points${missing ? `, with ${missing} round${missing > 1 ? "s" : ""} missing` : ""}. `;
    }
    function uncover() {
      const visible = (el) => Boolean(el?.getClientRects().length), score2 = document.querySelector('[data-qa="final-result-score"]');
      if (!visible(score2)) return;
      const again = document.querySelector('[data-qa="play-again-button"]');
      for (let e = again?.parentElement, n = 0; e && n < 6; e = e.parentElement, n++) {
        const first = e.firstElementChild, button = first && !first.contains(again) && first.querySelector("button[aria-label]");
        if (button) return button.click();
      }
    }
    function drawRounds(a) {
      const row = $(".rounds"), n = game?.player?.guesses?.length ?? 0;
      row.hidden = !(a.finished && a.review && n > 1);
      row.textContent = "";
      if (row.hidden) return;
      row.classList.toggle("many", n > 5);
      const all = wholeGame(), add = (text, key, pressed, says) => {
        const b = make("button", text);
        b.dataset.back = key;
        b.setAttribute("aria-label", says);
        b.setAttribute("aria-pressed", String(pressed));
        row.append(b);
      };
      add("All", "", all, "The whole game");
      for (let i = 1; i <= n; i++) {
        const key = `${game.token}:${i}`, now = !all && shown === key;
        add(now ? `Round ${i}` : i, key, now, `Look back at round ${i}`);
      }
    }
    const wholeGame = () => Boolean(access().finished && !chosen && !full && (whole === game?.token || view.round === shown && view.on === "none"));
    let miles = false, unitFor = "";
    async function readUnit() {
      if (unitFor === game.token) return;
      unitFor = game.token;
      try {
        const r = await fetch("/api/v3/profiles", { credentials: "same-origin" }), now = r.ok ? (await r.json())?.distanceUnit === 1 : miles;
        if (now !== miles) {
          miles = now;
          draw();
        }
      } catch {
      }
    }
    const hiding = () => "gameHudHidden" in document.documentElement.dataset;
    new MutationObserver(() => draw()).observe(document.documentElement, { attributes: true, attributeFilter: ["data-game-hud-hidden"] });
    let bare = false, full = "", looking = null;
    const marked = (t) => t.clues.map((c, i) => ({ ...c, color: COLORS[i] })).filter((c) => c.box);
    const flat = (t) => Boolean(t?.picture?.data) && !t.failed;
    const around = (t) => Boolean(t?.picture?.pano) && !t.failed && t.clues.some((c) => c.box);
    let kept = null;
    function drop() {
      if (kept) {
        looked.set(kept.round, kept.view.close());
        kept.view.el.remove();
        kept = null;
      }
    }
    function cluePage(t) {
      const round = shown;
      if (kept && kept.round !== round) drop();
      if (!kept) {
        const lost = () => {
          drop();
          t.failed = true;
          draw();
        };
        const made = around(t) ? P.open(t.picture, looked.get(round), { corner: 62, gone: lost }) : P.openPhoto(t.picture, { corner: 62, failed: lost });
        kept = { round, view: made };
        $(".kept").append(made.el);
        made.setClues(marked(t), false);
      }
      return kept.view;
    }
    async function prepare(t) {
      const round = shown;
      if (flat(t)) await P.ready(t.picture, marked(t));
      if (round !== shown || lessons.get(round) !== t || !(flat(t) || around(t)) || kept?.round === round) return;
      try {
        cluePage(t);
      } catch {
      }
    }
    const toOpen = () => own.get(shown)?.you && !access().live ? lessons.get(shown) : null;
    function drawPicture(t) {
      if (kept && kept.round !== shown) {
        if (looking === kept) looking = null;
        drop();
      }
      const pop = $(".pop"), soon = unready(t), open = (around(t) || flat(t) || soon) && full === shown;
      if (looking && !(open && !soon && looking.round === shown)) {
        if (looking === kept) {
          kept.view.rest();
          $(".kept").append(kept.view.el);
        }
        looking = null;
      }
      pop.classList.toggle("bare", bare);
      pop.hidden = !open;
      pop.querySelector(".aside").textContent = open && !soon && t.note || "";
      pop.querySelector(".soon").textContent = open && soon ? "Getting the photo…" : "";
      if (open !== pop.matches(":popover-open")) open ? pop.showPopover() : pop.hidePopover();
      if (!open || soon) return;
      try {
        const page = cluePage(t), opens = looking !== kept;
        looking = kept;
        if (page.el.parentNode !== pop.querySelector(".picture")) pop.querySelector(".picture").replaceChildren(page.el);
        if (opens && onMap()) {
          const list = areasOf(t), n = list[pickedArea()]?.n ?? 0;
          if (n || list.some((a) => a.n === page.selected() + 1)) page.select(n - 1);
        }
      } catch (e) {
        console.error("Circled Meta:", e);
        t.failed = true;
        full = "";
        pop.hidden = true;
        pop.hidePopover();
        setTimeout(draw);
      }
    }
    const onMap = () => on.areasOn && view.round === shown && view.on !== "none";
    const pickedArea = () => picked.startsWith(`${shown}/`) ? Number(picked.slice(shown.length + 1)) : -1;
    function pick(id) {
      tip();
      picked = id;
      view.bare = false;
      draw();
    }
    function step(way, count2) {
      const to = (pickedArea() + 1 + way + count2 + 1) % (count2 + 1) - 1;
      pick(to < 0 ? "" : `${shown}/${to}`);
    }
    let passed = null;
    const note = () => {
      if (full && full === shown && looking?.round === shown) passed?.add(looking.view.selected());
    };
    for (const kind of ["keydown", "pointerdown"]) addEventListener(kind, note, true);
    function togglePhoto() {
      note();
      const at = full === shown && looking?.round === shown && onMap() ? looking.view.selected() : null, before = picked;
      const last = (lessons.get(shown)?.clues ?? []).filter((c) => c.box).length - 1, done = at === last && passed && [...passed].filter((n) => n >= 0).length > 1;
      if (at !== null) {
        const i = at < 0 || done ? -1 : areasOf(lessons.get(shown)).findIndex((a) => a.n === at + 1);
        picked = i < 0 ? "" : `${shown}/${i}`;
      }
      passed = full !== shown && pickedArea() < 0 ? /* @__PURE__ */ new Set() : null;
      full = full === shown ? "" : shown;
      bare = false;
      root.activeElement?.blur();
      drawPicture(toOpen());
      if (picked !== before) {
        view.bare = false;
        draw();
      }
    }
    const typing = (e) => {
      const at = e.target === host ? root.activeElement : e.target;
      return at?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(at?.tagName);
    };
    const throughOf = (e, fixed) => e.key === "Tab" ? { way: e.shiftKey ? -1 : 1 } : fixed && { ArrowRight: { way: 1 }, ArrowLeft: { way: -1 }, a: { way: 0 }, A: { way: 0 } }[e.key] || null;
    const digitOf = (e) => /^Numpad/.test(e.code) ? 0 : P.numberOf(e);
    const emojis = () => Boolean(document.querySelector('[class*="_emoteContainer_"]'));
    addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey && e.key !== "Tab" || typing(e) || !here() || wrongMode()) return;
      const n = digitOf(e), open = !$(".pop").hidden, take = () => {
        e.preventDefault();
        e.stopImmediatePropagation();
      };
      if (e.key === "Tab" && open && looking) {
        take();
        looking.view.key(e);
        return;
      }
      const way = outlined && !open && spots?.spots.length ? throughOf(e, spots.fixed) : null;
      if (way) {
        take();
        if (!e.repeat) window.postMessage({ source: "circled-meta-spots", go: way }, location.origin);
        return;
      }
      if (e.key === "Tab") {
        const n2 = !open && toOpen() && onMap() ? areasOf(toOpen()).length : 0;
        if (n2) {
          take();
          if (!e.repeat) step(e.shiftKey ? -1 : 1, n2);
        }
        return;
      }
      if (n && emojis()) return;
      if (e.code === "KeyV" && open) {
        take();
        if (!e.repeat) {
          bare = !bare;
          $(".pop").classList.toggle("bare", bare);
        }
        return;
      }
      if (outlined && !open && n && spots?.spots[n - 1]) {
        take();
        if (!e.repeat) window.postMessage({ source: "circled-meta-spots", pick: n }, location.origin);
        return;
      }
      if (open && bare && n) {
        bare = false;
        $(".pop").classList.remove("bare");
      }
      if (open && looking?.view.key(e)) return take();
      if (open && (e.code === "Space" || e.key === "Enter")) {
        full = "";
        draw();
        return;
      }
      const t = toOpen();
      if (e.code === "KeyV" && t && view.round === shown && view.on !== "none" && areasOf(t).length) {
        take();
        if (e.repeat) return;
        if (on.areasOn) {
          tip();
          view.bare = !view.bare;
          draw();
        } else tip(0, "", "Meta areas are turned off in the settings");
        return;
      }
      if (!open && n && t && view.round === shown && view.on !== "none") {
        const i = areasOf(t).findIndex((a) => a.n === n), id = `${shown}/${i}`, all = t.clues.filter((c) => c.box), clue = all[n - 1];
        if (!all.length) return;
        take();
        if (e.repeat) return;
        if (!clue) tip(0, "", all.length > 1 ? `This round only has ${all.length} metas` : "This round only has 1 meta");
        else if (i < 0) tip(n, P.titleOf(clue.see)[0], "has no area on the map", COLORS[t.clues.indexOf(clue)]);
        else if (!on.areasOn) tip(0, "", "Meta areas are turned off in the settings");
        else pick(picked === id && !view.bare ? "" : id);
        return;
      }
      if (!(e.code === "KeyC" && t && !t.failed) && !(e.key === "Escape" && open)) return;
      take();
      if (!e.repeat) togglePhoto();
    }, true);
    addEventListener("keydown", (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || !digitOf(e) || typing(e) || game?.type !== "liveChallenge" || !here() || wrongMode() || emojis()) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    }, true);
    function drawOwn(visible) {
      const el = $(".own"), g = visible && own.get(shown), t = g?.you && lessons.get(shown), photo = $(".acts [data-photo]");
      drawPicture(visible ? toOpen() : null);
      showAreas(t || null);
      photo.hidden = true;
      el.hidden = !g;
      el.textContent = "";
      if (!g) return;
      if (!t) return el.append(make("p", g.error));
      const guess = make("div", "", "guess"), said = make("div");
      guess.innerHTML = PIN;
      const how = [`${G.distance(g.km, miles)} away`, g.points != null && `${G.exactScores(game) ? "" : "about "}${g.points.toLocaleString()} points`].filter(Boolean).join(", ");
      said.append(make("strong", `Claude guessed ${g.country}${g.region ? `, ${g.region}` : ""}`), make("div", how));
      guess.append(said);
      el.append(guess);
      if (unready(t)) getPicture(t);
      else if (flat(t) || around(t)) prepare(t);
      const onPicture = !t.failed;
      if (onPicture) {
        photo.hidden = false;
        photo.replaceChildren("See metas in photo", make("kbd", "C"));
      }
      if (t.clues.length) el.append(clueList(t, onPicture));
      if (t.note && !onPicture) el.append(make("p", t.note));
    }
    let moved = null;
    function makeRoom() {
      box.classList.toggle("board", inChallenge() && where() !== "live" && !box.classList.contains("atmap") && !overall());
      const list = document.querySelector(LIST)?.parentElement?.parentElement, open = list && !box.hidden && !box.classList.contains("closed") && getComputedStyle(list).position === "absolute" ? list : null;
      if (moved && moved !== open) Object.assign(moved.style, { left: "", right: "", bottom: "", opacity: "" });
      if (!(moved = open)) return;
      Object.assign(list.style, { left: "auto", right: "1rem", bottom: "5.5rem" });
      const r = list.getBoundingClientRect(), solid = (e) => {
        for (; e && !e.contains(list) && !e.closest(".gm-style"); e = e.parentElement) if (!/^(transparent|rgba\(.*, 0\))$/.test(getComputedStyle(e).backgroundColor)) return true;
        return false;
      };
      list.style.opacity = [0.02, 0.25, 0.5, 0.75, 0.98].some((y) => [0.1, 0.9].some((x) => solid(document.elementFromPoint(r.left + r.width * x, r.top + r.height * y)))) ? "0" : "";
    }
    const LIST = '[class*="_listItemWrapper_"]';
    const inChallenge = () => Boolean(G.challengeToken(location.pathname)) || game?.type === "challenge" && !/\/(?:party|live-challenge)(?:\/|$)/.test(location.pathname);
    const overall = () => Boolean(G.resultsToken(location.pathname) || document.querySelector('[data-qa="final-result-score"], [data-qa="dc-end-continue"]'));
    new MutationObserver((all) => {
      if (all.some((m) => [...m.addedNodes].some((n) => n.nodeType === 1 && (n.matches(LIST) || n.querySelector(LIST))))) makeRoom();
    }).observe(document, { childList: true, subtree: true });
    function draw() {
      showSpots();
      const wrong = wrongMode(), at = where(), playing = at === "live", a = access();
      box.hidden = !here() || hiding() && playing;
      if (!here()) {
        drawPicture(null);
        return showAreas(null);
      }
      box.classList.toggle("closed", !opened[at]);
      box.classList.toggle("low", !inChallenge() && !G.soloToken(location.pathname) && game?.type !== "standard");
      makeRoom();
      box.classList.toggle("playing", playing || Boolean(wrong));
      $(".toggle").setAttribute("aria-expanded", String(opened[at]));
      $(".toggle").setAttribute("aria-label", opened[at] ? "Fold up Circled Meta" : "Open Circled Meta");
      $(".note").textContent = wrong ? `Play this map in ${MODES[wrong.mode]} to see its metas.` : "";
      $(".settings").hidden = Boolean(wrong) || !settingsOpen && !playing;
      $(".gear").setAttribute("aria-expanded", String(settingsOpen));
      for (const b of root.querySelectorAll("[data-set]")) b.setAttribute("aria-checked", String(on[b.dataset.set]));
      $("[data-set=bigMap]").parentNode.hidden = !a.party;
      $("[data-set=areasOn]").parentNode.hidden = !a.review;
      $("[data-set=spotsOn]").title = "Shows where the metas are, without saying what they mean. In challenges, only in private parties.";
      drawRounds(a);
      drawOwn(at === "result");
      const over = !$(".rounds").hidden, all = over && wholeGame();
      box.classList.toggle("over", over);
      box.classList.toggle("whole", all);
      $(".pick").hidden = !all;
      $(".pick").textContent = all ? `${totals(a)}Pick a round to see its metas.` : "";
      const link = $(".update");
      link.hidden = !newest || at !== "result";
      link.textContent = newest === "opened" ? "Refresh to finish updating" : aged() ? "Refresh to update" : "Update available";
    }
    $(".update").href = "https://raw.githubusercontent.com/ObsidianArmor1/circled-meta/main/circled-meta.user.js";
    $(".update").addEventListener("click", (e) => {
      if (/^Refresh/.test(e.currentTarget.textContent)) {
        e.preventDefault();
        return location.reload();
      }
      newest = "opened";
      setTimeout(draw);
    });
    let settingsOpen = false;
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button"), folds = !b && e.target.closest("header");
      if (!b && !folds) return;
      if (folds || b.classList.contains("toggle")) {
        opened[where()] = !opened[where()];
        settings.set("opened", { result: opened.result });
        draw();
      } else if (b.classList.contains("gear")) {
        settingsOpen = !settingsOpen;
        draw();
      } else if ("back" in b.dataset) {
        const key = b.dataset.back;
        uncover();
        if (key && chosen === key) return b.blur();
        chosen = key;
        whole = key ? "" : game.token;
        shown = key || `${game.token}:${game.player.guesses.length}`;
        picked = full = "";
        view = freshView();
        draw();
      } else if ("photo" in b.dataset) togglePhoto();
      else if ("area" in b.dataset) {
        const id = `${shown}/${b.dataset.area}`;
        const again = on.areasOn && !view.bare && picked === id;
        if (!on.areasOn) set("areasOn", true);
        b.blur();
        pick(again ? "" : id);
      } else if ("set" in b.dataset) set(b.dataset.set, !on[b.dataset.set]);
    });
    function set(name, value) {
      on[name] = value;
      settings.set(name, value);
      if (name === "areasOn") {
        if (!value) picked = "";
        view.on = "full";
        view.bare = false;
      }
      globalThis.CircledMetaShapes.shade = on.shade;
      if (name === "shade") kept?.view.rest();
      update();
    }
    let prepared = "", folded = "";
    function update() {
      newMaps();
      const a = access();
      if (a.round) {
        readUnit();
        const now = `${game.token}:${game.round}`;
        if (a.live || a.playing) {
          if (shown !== now) shown = now;
          if (folded !== now) {
            folded = now;
            opened.live = false;
          }
          if (prepared !== now) {
            prepared = now;
            saved({ type: "prepare", round: { ...G.liveView(game), shape: innerWidth / innerHeight } });
          }
        } else if (!shown.startsWith(`${game.token}:`)) shown = `${game.token}:${a.round}`;
        getSpots();
        for (let n = a.guessed ? game.player.guesses.length : 0; n > 0; n--) getRound(n);
        score();
      }
      showPin();
      draw();
    }
    const isGame = (g) => g && typeof g.token === "string" && Array.isArray(g.rounds);
    addEventListener("message", (e) => {
      if (e.source !== document.defaultView || e.origin !== location.origin) return;
      const d = e.data;
      if (d?.source === "circled-meta-areas-view" && d.round === shown && view.round === shown) {
        view.on = String(d.on);
        draw();
      }
      if (d?.source === "circled-meta-areas-pick" && d.round === shown && onMap() && Number.isInteger(d.pick) && d.pick < areasOf(toOpen()).length) {
        pick(d.pick < 0 ? "" : `${shown}/${d.pick}`);
      }
      if (d?.source === "circled-meta-lobby") {
        lobby = d.party;
        update();
      }
      if (d?.source === "circled-meta-challenge") {
        if (G.soloToken(location.pathname) || G.challengeToken(location.pathname)) return;
        const g2 = party.hear(d);
        if (g2 && JSON.stringify(game) !== JSON.stringify(g2)) {
          game = g2;
          update();
        }
      }
      if (d?.source !== "circled-meta") return;
      const g = d.game, link = G.challengeToken(location.pathname);
      if (g?.challenge && link && g.challenge !== link) return;
      if (g?.type === "challenge" && !g.challenge && game?.token === g.token && game.challenge) g.challenge = game.challenge;
      if (isGame(g)) {
        game = g;
        update();
      }
    });
    const seeResults = () => [...document.querySelectorAll(".gm-style")].some((e) => {
      const r = e.getBoundingClientRect();
      return r.width > 450 && r.height > 250;
    });
    setInterval(() => {
      const now = Boolean(lobby) && seeResults();
      if (now !== resultsShown) {
        if (!now && game?.type === "liveChallenge") window.postMessage({ source: "circled-meta-ask-party" }, location.origin);
        resultsShown = now;
        draw();
      }
      if (path !== location.pathname) {
        path = location.pathname;
        update();
        openOld();
      }
      makeRoom();
    }, 500);
    const load = async (url) => {
      try {
        const r = await fetch(url, { credentials: "same-origin" }), g = r.ok ? await r.json() : null;
        return isGame(g) && g.player ? g : null;
      } catch {
        return null;
      }
    };
    const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
    async function openOld() {
      const token = G.resultsToken(location.pathname), left = () => G.gameHere(location.pathname, game) || token !== G.resultsToken(location.pathname);
      if (!token) return;
      await pause(1500);
      for (const url of [`/api/v3/games/${token}`, `/api/v3/challenges/${token}/game`]) {
        if (left()) return;
        const found = await load(url);
        if (left()) return;
        if (found?.state === "finished" && (found.token === token || found.type === "challenge")) {
          game = found.token === token ? found : { ...found, challenge: token };
          return update();
        }
      }
    }
    let triedMaps = -Infinity, checked = "", asking = false;
    async function getMaps() {
      asking = true;
      triedMaps = performance.now();
      const m = await saved({ type: "maps" });
      asking = false;
      if (!Array.isArray(m?.maps)) return false;
      maps = m.maps;
      globalThis.CircledMetaSetup.use(maps);
      if (on.spotsOn) {
        for (const { outlines } of maps) if (outlines) saved({ type: "outlines", name: outlines, had: true });
      }
      if (!newest && G.newer(m.latest, "0.2.45")) newest = "new";
      return true;
    }
    async function newMaps() {
      if (!game?.token || asking || checked === game.token || performance.now() - triedMaps < 6e4) return;
      const token = game.token;
      if (await getMaps()) {
        checked = token;
        if (premade()) update();
        else draw();
      }
    }
    async function start() {
      document.documentElement.append(host);
      const token = G.soloToken(location.pathname), link = G.challengeToken(location.pathname);
      try {
        if (!game && token) game = G.findGame(JSON.parse(document.getElementById("__NEXT_DATA__")?.textContent ?? "null"), token);
      } catch {
      }
      for (const wait of [0, 3e3, 15e3]) {
        if (wait) await pause(wait);
        if (await getMaps()) break;
      }
      update();
      if (G.resultsToken(location.pathname)) return openOld();
      const known = () => link ? Boolean(G.gameHere(location.pathname, game)) : game?.token === token;
      for (const wait of link ? [1500] : token ? [1500, 2500] : []) {
        await pause(wait);
        if (known() || (link ? link !== G.challengeToken(location.pathname) : token !== G.soloToken(location.pathname))) return;
        const found = await load(link ? `/api/v3/challenges/${link}/game` : `/api/v3/games/${token}`);
        if (known()) return;
        if (link ? found?.type === "challenge" : found?.token === token) {
          game = link ? { ...found, challenge: link } : found;
          return update();
        }
      }
    }
    if (document.readyState === "loading") addEventListener("DOMContentLoaded", start);
    else start();
  })();
})();
}
