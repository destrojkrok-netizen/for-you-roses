const el=id=>document.getElementById(id),canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),cover=el('cover'),btn=el('open'),again=el('again'),msg=el('status');
for(let i=0;i<95;i++){
 const dot=document.createElement('i'),r=Math.random;
 dot.style.cssText='left:'+100*r()+'%;top:'+100*r()+'%;width:'+(1+2*r())+'px;aspect-ratio:1;animation-delay:-'+r()*10+'s';
 el('stars').append(dot)
}
const pics={},ready=Promise.all(['wrap','fold','flowers','greens','bow','tag'].map(name=>{
 const img=pics[name]=new Image();img.src=name+'.webp';return img.decode()
})).then(()=>true,()=>false);
function smooth(x){x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)}
function reveal(img,p,reverse=false){
 if(p<=0)return;
 const h=1000*smooth(p);c.save();c.beginPath();c.rect(0,reverse?1000-h:0,720,h);c.clip();c.drawImage(img,0,0,720,1000);c.restore()
}
function draw(t){
 c.setTransform(1.5,0,0,1.5,0,0);c.clearRect(0,0,720,1280);c.save();
 const s=.875+.083*smooth(t/17.8);
 c.translate(360*(1-s),535*(1-s));c.scale(s,s);c.globalCompositeOperation='lighter';
 reveal(pics.wrap,(t+.05)/1.62,true);reveal(pics.greens,(t-6.9)/2.8);
 c.globalCompositeOperation="source-over";
 for(let i=flowers.length-1;i>=0;i--){
  const [x,y,w,start,a,ring]=flowers[i];if(t<=start)continue;
  const p=smooth((t-start)/1.02),r=w*(.034+.966*p)*(1+.014*Math.sin(t*3+a*5))*200/140,h=r*(.83-.035*ring+.15*(1-p));
  c.save();c.translate(x,y+(1-p)*30);c.rotate(-(1-p)*1.45);
  c.drawImage(pics.flowers,i%7*300,Math.floor(i/7)*300,300,300,-r/2,-h/2,r,h);c.restore()
 }
 c.globalCompositeOperation="lighter";
 reveal(pics.fold,(t-9.16)/1.35);reveal(pics.bow,(t-10.69)/1.26);
 if(t>12){
  const p=smooth((t-12)/.74),a=.34+.09*Math.sin((t-12)*4)*Math.exp(-(t-12)*.48),x=374+115*p*Math.cos(a+.35),y=767+115*p*Math.sin(a+.35);
  c.strokeStyle='#ffead8';c.beginPath();c.moveTo(374,767);c.lineTo(x,y);c.stroke();c.translate(x,y);c.rotate(a);c.scale(p,p);c.drawImage(pics.tag,-14,-16,128,74)
 }
 c.restore();c.textAlign='center';c.font='26px monospace';c.fillStyle='#ffead8';
 if(t<4.6){c.globalAlpha=smooth((4.6-t)/.55);c.fillText('Я плох в словах',360,83);c.globalAlpha=1}
 if(t<13.23){
  c.font='22px monospace';c.textAlign='left';
  const i=lines.findIndex(([start])=>start>t)-1;
  for(let j=Math.max(0,i-2);j<=i;j++){
   const [start,line]=lines[j],str=line.slice(0,1+Math.floor(line.length*1.14*(t-start)/(lines[j+1][0]-start))),y=1106-(i-j)*34;let x=83;
   c.globalAlpha=[1,.72,.35][i-j]*smooth((13.23-t)/.46);c.fillStyle='#ff6a84';if(i===j)c.fillText('›',54,y);
   for(const z of str.match(/"[^"]*"?|\w+|./g)||[]){
    c.fillStyle=/^(let|const|new|rose|roses)$/.test(z)?'#ff6a84':/^("|\d|add|tie|send|wrap|grow|fold|shape|Bouquet)/.test(z)?'#ffc88f':'#fff5ee';
    c.fillText(z,x,y);x+=c.measureText(z).width
   }
   if(i===j){c.fillStyle='#ff6a84';c.fillRect(x+2,y-19,2,22)}
  }
  c.globalAlpha=1
 }else{
  c.font='30px monospace';c.textAlign='left';let n=Math.floor((t-13.23)*19);
  ['Я хочу провести','с тобой этот год'].forEach((part,i)=>{
   const w=c.measureText(part).width,x=360-w/2-18*i;
   c.fillText(part.slice(0,Math.max(0,n)),x,1040+45*i);n-=part.length+1;
   if(i&&t>14.96){c.fillStyle='#ff1953';c.font='37px serif';c.fillText('♥',x+w+10,1086)}
  })
 }
}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const music=el('music'),sound=el('sound');
let enabled=true,active=false;
function toggle(on){
 enabled=on;
 sound.setAttribute('aria-pressed',String(on));
 sound.title=on?'Выключить музыку':'Включить музыку';
 music.muted=!on;
 if(on&&active&&music.paused&&!music.ended)music.play().catch(()=>toggle(false));
}
sound.onclick=()=>toggle(!enabled);
toggle(true);
btn.onclick=async()=>{
 active=true;music.currentTime=0;
 music.play().catch(()=>toggle(false));
 btn.disabled=true;cover.classList.add('opened');
 await wait(1800);msg.textContent='Спасибо, что со мной ❤️';await wait(2350);
 if(!await ready){again.hidden=false;again.textContent='Загрузить ещё раз';again.onclick=()=>location.reload();return}
 cover.style.opacity=0;await wait(650);cover.hidden=true;msg.textContent='Я плох в словах';
 let time=0,last=performance.now();
 function tick(now){
  time+=Math.min(.1,(now-last)/1000);last=now;draw(time);
  if(time<17.8)requestAnimationFrame(tick);
  else{msg.textContent='Я хочу провести с тобой этот год ❤️';again.hidden=false}
 }
 requestAnimationFrame(tick)
};
again.onclick=()=>{
 active=false;music.pause();music.currentTime=0;
 again.hidden=true;cover.hidden=false;cover.classList.remove('opened');btn.disabled=false;msg.textContent='';
 c.clearRect(0,0,720,1280);cover.style.opacity=1;btn.focus()
};
