const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const el=(tag,props={})=>Object.assign(document.createElement(tag),props);
const pages=$$('.page'); let hal=0;
$$('.nama').forEach(e=>e.textContent=CONFIG.nama);
$('#clue').textContent=CONFIG.cluePin;

/* ---------- suara (dibuat langsung oleh browser) ---------- */
let ctx, bisu=false;
function nada(f,t=0,d=.15,v=.08){
  if(bisu) return;
  ctx=ctx||new (window.AudioContext||window.webkitAudioContext)(); ctx.resume();
  const o=ctx.createOscillator(), g=ctx.createGain(), s=ctx.currentTime+t;
  o.type='triangle'; o.frequency.value=f;
  g.gain.setValueAtTime(v,s); g.gain.exponentialRampToValueAtTime(.001,s+d);
  o.connect(g).connect(ctx.destination); o.start(s); o.stop(s+d);
}
const pop=()=>nada(660,0,.1);
const yey=()=>[523,659,784,1047].forEach((f,i)=>nada(f,i*.1,.25));
/* ---------- lagu ---------- */
const lagu=$('#lagu'); lagu.src=CONFIG.lagu; lagu.volume=CONFIG.volume;
const putar=()=>bisu?Promise.resolve():lagu.play();
/* coba nyala langsung; kalau browser menahan, tampilkan layar "ketuk buat buka" */
putar().catch(e=>{if(e.name==='NotAllowedError')$('#mulai').classList.add('tampil')});
$('#mulai').onclick=()=>{$('#mulai').classList.remove('tampil');putar().catch(()=>{})};
$('#suara').onclick=()=>{bisu=!bisu;$('#suara').textContent=bisu?'🔇':'🔊';bisu?lagu.pause():putar().catch(()=>{})};

/* ---------- efek ---------- */
function fx(x,y,n=30,isi=['💛','🌼','✨','🌻','🤍']){
  for(let i=0;i<n;i++){
    const s=el('span',{className:'fx',textContent:isi[i%isi.length]});
    s.style.cssText=`left:${x}px;top:${y}px;font-size:${12+Math.random()*22}px;--x:${(Math.random()-.5)*380}px;--y:${(Math.random()-.35)*600}px;--r:${Math.random()*360}deg;animation-duration:${1+Math.random()*1.4}s`;
    document.body.append(s); setTimeout(()=>s.remove(),2500);
  }
}
const pesta=()=>{yey();fx(innerWidth/2,innerHeight/2,55)};
document.addEventListener('pointerdown',e=>fx(e.clientX,e.clientY,3,['♡','✦']));

function ke(i){
  pages[hal].classList.remove('on'); hal=i; pages[i].classList.add('on'); pages[i].scrollTop=0;
  pop(); fx(innerWidth/2,innerHeight*.8,14);
  const id=pages[i].id;
  if(id==='pTangkap') mulaiTangkap();
  if(id==='pBaca') ketik();
}
$$('.next').forEach(b=>b.onclick=()=>ke(hal+1));
const muncul=id=>$(`#${id} .next`).classList.remove('hide');

/* ---------- 1. PIN ---------- */
let isi='';
const titik=()=>$('#dots').textContent='♥'.repeat(isi.length)+'♡'.repeat(CONFIG.pin.length-isi.length);
[1,2,3,4,5,6,7,8,9,'✕',0,'⌫'].forEach(k=>{
  const b=el('button',{textContent:k});
  b.onclick=()=>{
    if(lagu.paused) putar().catch(()=>{});
    if(isi.length>=CONFIG.pin.length && typeof k==='number') return;
    if(k==='✕') isi=''; else if(k==='⌫') isi=isi.slice(0,-1); else isi+=k;
    nada(400+(+k||0)*50); titik();
    if(isi.length===CONFIG.pin.length){
      if(isi===CONFIG.pin){$('#maskot').src='assets/stiker/tada.webp';pesta();setTimeout(()=>ke(1),1100)}
      else{
        $('#maskot').src='assets/stiker/nangis.webp'; nada(180,0,.4);
        const c=$('#kotakPin'); c.classList.add('shake');
        setTimeout(()=>{c.classList.remove('shake');isi='';titik()},700);
      }
    }
  };
  $('#keys').append(b);
});
titik();

/* ---------- 2. pintu ---------- */
$('#ketuk').onclick=()=>{
  nada(160,0,.1,.2);nada(160,.18,.1,.2);
  $('#pintu').src='assets/stiker/pintu.webp';
  $('#ketuk').style.display='none'; setTimeout(()=>{muncul('pPintu');yey()},2600);
};

/* ---------- 3. tombol kabur ---------- */
let tolak=0;
const omel=['LOH kok gitu 😭','coba pencet yang satunya deh','tombolnya aja gak mau dipencet','yaudah aku nangis nih 🥺','gak ada pilihan lain, sayangkuu'];
const kabur=()=>{
  const b=$('#gak');
  $('#omel').textContent=omel[Math.min(tolak,4)];
  $('#mohon').src=tolak<2?'assets/stiker/nono.webp':'assets/stiker/nangis.webp';
  b.style.transform=`translate(${(Math.random()-.5)*150}px,${30+Math.random()*70}px) scale(${1-tolak*.1})`;
  if(++tolak>=5) b.style.display='none';
  nada(250,0,.2);
};
$('#gak').onclick=kabur;

/* ---------- 4. tangkap hati ---------- */
let skor=0, timer;
function mulaiTangkap(){
  const a=$('#arena'); skor=0; $('#skor').textContent='0/8';
  a.querySelectorAll('button').forEach(b=>b.remove());
  const acak=b=>{b.style.left=Math.random()*(a.clientWidth-60)+'px';b.style.top=Math.random()*(a.clientHeight-60)+'px'};
  for(let i=0;i<8;i++){
    const b=el('button',{textContent:['💛','🌟','⭐','🌼'][i%4]}); a.append(b); acak(b);
    b.onpointerdown=()=>{
      const r=b.getBoundingClientRect(); fx(r.x+25,r.y+25,8); b.remove(); nada(500+skor*80);
      $('#skor').textContent=++skor+'/8';
      if(skor===8){clearInterval(timer);muncul('pTangkap');pesta()}
    };
  }
  clearInterval(timer); timer=setInterval(()=>a.querySelectorAll('button').forEach(acak),1100);
}

/* ---------- 5. kado ---------- */
let ketukan=0;
$('#kado').onclick=()=>{
  const k=$('#kado'); if(ketukan>=3) return; ketukan++;
  k.classList.remove('shake'); void k.offsetWidth; k.classList.add('shake'); nada(200+ketukan*120);
  $('#teksKado').textContent=['','eitss, 2x lagi','dikit lagiii…','TA-DAAAA!! 🎉'][ketukan];
  if(ketukan===3) setTimeout(()=>{k.classList.remove('shake');k.classList.add('buka');pesta();muncul('pKado')},450);
};

/* ---------- 6. kue ---------- */
let padam=0;
for(let i=0;i<5;i++){
  const c=el('button',{innerHTML:'<i></i>',ariaLabel:'lilin'});
  c.onclick=()=>{
    if(c.classList.contains('mati')) return;
    c.classList.add('mati'); nada(300,0,.2);
    if(++padam===5){
      $('#teksKue').textContent='yeayyy!! semoga semua wish kamu terkabul 🤍'; muncul('pKue'); pesta();
      // melodi ulang tahun
      const m=[[392,.75],[392,.25],[440,1],[392,1],[523,1],[494,2],[392,.75],[392,.25],[440,1],[392,1],[587,1],[523,2]];
      let t=.6; if(lagu.paused) m.forEach(([f,d])=>{nada(f,t,d*.45,.12);t+=d*.45});
    }
  };
  $('#lilin').append(c);
}

/* ---------- 7. foto ---------- */
function foto(n){
  const d=el('div',{className:'foto',innerHTML:`<div>📷<br>taruh foto di<br><b>foto/${n}.jpg</b></div>`});
  const ext=['jpg','jpeg','png','webp','JPG']; let i=0;
  const img=el('img',{alt:''});
  img.onerror=()=>{++i<ext.length?img.src=`foto/${n}.${ext[i]}`:img.remove()};
  img.src=`foto/${n}.${ext[0]}`; d.append(img); return d;
}
let nf=0;
function jepret(){
  const n=nf%CONFIG.jumlahFoto, p=el('div',{className:'polaroid'});
  p.style.rotate=(Math.random()*12-6)+'deg';
  p.append(foto(n+1),el('span',{textContent:CONFIG.caption[nf%CONFIG.caption.length]||'♡'}));
  $('#galeri').append(p); nf++;
  if($('#galeri').children.length>4) $('#galeri').firstChild.remove();
}
jepret();
$('#jepret').onclick=()=>{
  const f=$('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  nada(1200,0,.05); nada(800,.07,.05); jepret();
};
$('.siUltah').append(foto(1));
$('#fotoAkhir .lubang').append(foto(1));
$('#cermin .lubang').append(foto(1));

/* ---------- 8. kalender ---------- */
let dibuka=new Set();
const posisi=[[22,45],[68,52],[44,68]];
CONFIG.kenangan.slice(0,3).forEach((teks,i)=>{
  const b=el('button',{textContent:'💛',ariaLabel:'kenangan '+(i+1)});
  b.style.left=posisi[i][0]+'%'; b.style.top=posisi[i][1]+'%';
  b.onclick=()=>{
    $('#memo').textContent=teks; b.textContent='💌'; dibuka.add(i); pop();
    if(dibuka.size===Math.min(3,CONFIG.kenangan.length)) muncul('pKal');
  };
  $('#kal').append(b);
});

/* ---------- 9. surat ---------- */
$('#amplop').onclick=function(){
  if(this.classList.contains('buka')) return;
  this.classList.add('buka'); yey(); setTimeout(()=>ke(hal+1),2500);
};
let ngetik;
function ketik(){
  const t=CONFIG.surat.replaceAll('{nama}',CONFIG.nama).replaceAll('{dari}',CONFIG.dari), box=$('#isiSurat');
  let i=0; clearInterval(ngetik); box.textContent='';
  ngetik=setInterval(()=>{
    box.textContent=t.slice(0,i+=2); box.scrollTop=box.scrollHeight;
    if(i>=t.length) clearInterval(ngetik);
  },40);
  box.onclick=()=>{clearInterval(ngetik);box.textContent=t}; // ketuk = tampil semua
}

/* ---------- 10. buket ---------- */
let na=0;
$('#buket').onclick=e=>{
  $('#alasan').textContent=CONFIG.alasan[na%CONFIG.alasan.length]; na++;
  fx(e.clientX,e.clientY,16,['🌻','💛']); nada(400+na*60);
  if(na>=CONFIG.alasan.length) muncul('pBunga');
};

/* ---------- 11. gosok ---------- */
const cv=$('#gosok canvas'), g=cv.getContext('2d');
const gr=g.createLinearGradient(0,0,280,150); gr.addColorStop(0,'#ffec87'); gr.addColorStop(1,'#fff5c2');
g.fillStyle=gr; g.fillRect(0,0,280,150); g.fillStyle='#5c3b05'; g.font='600 20px Fredoka,sans-serif'; g.textAlign='center';
g.fillText('✨ gosok di sini ✨',140,82); g.globalCompositeOperation='destination-out';
let tekan=false, usap=0;
function gosok(e){
  if(!tekan) return;
  const r=cv.getBoundingClientRect();
  g.beginPath(); g.arc((e.clientX-r.x)*280/r.width,(e.clientY-r.y)*150/r.height,24,0,7); g.fill();
  if(++usap===35){cv.style.opacity=0;cv.style.pointerEvents='none';pesta();muncul('pGosok')}
}
cv.onpointerdown=e=>{tekan=true;cv.setPointerCapture(e.pointerId);gosok(e)};
cv.onpointermove=gosok; cv.onpointerup=cv.onpointercancel=()=>tekan=false;

/* ---------- 12. kupon ---------- */
CONFIG.kupon.forEach(([ikon,judul,ket])=>{
  const b=el('button',{innerHTML:`<b>${ikon}</b>${judul}<br><small>${ket}</small>`});
  b.onclick=()=>{
    if(!b.classList.contains('pilih') && $$('.pilih').length>=3){b.classList.add('shake');setTimeout(()=>b.classList.remove('shake'),450);return}
    b.classList.toggle('pilih'); pop();
    const n=$$('.pilih').length;
    $('#pKupon .next').classList.toggle('hide',!n);
    $('#nota').innerHTML=`<small>${n}/3 dipilih. screenshot terus kirim ke aku yaa</small>`;
  };
  $('#kupon').append(b);
});

/* ---------- 13. akhir ---------- */
$('#hujan').onclick=()=>{pesta();[200,500,800].forEach(t=>setTimeout(()=>fx(Math.random()*innerWidth,innerHeight*.3,30,['🫂','💛','💋','🌼']),t))};
$('#ulang').onclick=()=>location.reload();

/* ===== versi ramai: pita teks, ornamen gerak, celetukan ===== */
const RAMAI={
 pPin:['🔐 rahasia negara · khusus manusia tergemes','peluk',['ssttt… yang bukan pacarku dilarang ngintip 👀','lupa password? wah, kita perlu bicara 🙂','clue tambahan: jangan pura-pura lupa yaa']],
 pPintu:['🚪 tok tok · paket cinta sudah sampai','love',['siapa tuh di balik pintu?? 👀','sendalnya dilepas dulu yaa','awas, di dalem banyak yang gemes']],
 pTanya:['🥺 jawab iya dong · pliss banget','please',['tombol satunya cuma pajangan kok 😌','aku udah begadang bikin ini loh','bilang siap atau aku ngambek 3 menit']],
 pTangkap:['💛 awas hatinya kabur · tangkap yang cepet','cium',['ayoo masa kalah sama hati 😤','nangkep hati aku aja bisa, masa ini engga','semangatt, aku tim hore di sini 📣']],
 pKado:['🎁 jangan diintip · eh udah boleh deng','hadiah',['isinya bukan kulkas, tenang','dikocok-kocok boleh, dibanting jangan','bungkusnya aja lucu, apalagi yang ngasih 😌']],
 pKue:['🎂 selamat ulang tahun · tambah umur tambah gemes','happy',['wish-nya jangan lupa selipin nama aku','kuenya virtual, kalorinya juga virtual ✨','tiup yang semangat, jangan pake kipas']],
 pFoto:['📸 awas silau · model utama lagi lewat','imut',['cakep bgt, ini manusia apa bidadari/bidadara??','pose dulu dong, satu, dua, cekrek!','galeri aku isinya kamu semua, sumpah']],
 pKal:['🗓️ hari ini tanggal merah di hati aku','rebahan',['inget gak? kalau lupa aku ceritain lagi 🤭','tiap tanggal sama kamu itu spesial','tahun depan kita isi lebih penuh yaa']],
 pSurat:['💌 pak pos cinta datang · mohon diterima','please',['bukanya pelan, suratnya pemalu','ini bukan surat tagihan kok','nulisnya sambil senyum-senyum sendiri']],
 pBaca:['🥹 siapin tisu · boleh senyum boleh mewek','nangis',['ketuk suratnya kalau mau langsung tampil semua','aku yang nulis, aku yang terharu 😭','jangan di-skip, nanti ada kuis (bercanda)']],
 pBunga:['💐 bunga anti layu · disiram pake sayang','hati',['bunganya cantik, tapi kalah sama kamu','alasannya sebenernya ada seribu','ketuk lagi dong, aku belum selesai muji']],
 pGosok:['🤫 top secret · gosok sampai ketahuan','nono',['no no, gak boleh ngintip sebelum digosok','gosoknya pake perasaan yaa','hadiahnya bukan motor, maap 🙏']],
 pKupon:['🛍️ flash sale sayang · gratis khusus kamu','hadiah',['pilih 3, sisanya rayu aku dulu 😌','kupon ini sah dan mengikat secara gemes','stok peluk aman, ambil aja']],
 pAkhir:['🎉 happy birthday · i love you segede ini','tada',['jangan lupa bilang makasih pake peluk','boleh diulang, aku gak bosen','sekarang giliran kamu chat aku 📱']]
};
const ASET={'bouquet.webp': 'assets/ornamen/bouquet.webp', 'gift.webp': 'assets/ornamen/gift.webp', 'lantern.webp': 'assets/ornamen/lantern.webp', 'camera.webp': 'assets/ornamen/camera.webp', 'calendar.webp': 'assets/ornamen/calendar.webp', 'mirror.webp': 'assets/ornamen/mirror.webp', 'butterfly.webp': 'assets/ornamen/butterfly.webp', 'frame.webp': 'assets/ornamen/frame.webp', 'envelope.webp': 'assets/ornamen/envelope.webp', 'peluk.webp': 'assets/stiker/peluk.webp', 'please.webp': 'assets/stiker/please.webp', 'cium.webp': 'assets/stiker/cium.webp', 'love.webp': 'assets/stiker/love.webp', 'hadiah.webp': 'assets/stiker/hadiah.webp', 'nono.webp': 'assets/stiker/nono.webp', 'tada.webp': 'assets/stiker/tada.webp', 'nangis.webp': 'assets/stiker/nangis.webp', 'pintu.webp': 'assets/stiker/pintu.webp', 'skuter.webp': 'assets/stiker/skuter.webp', 'rebahan.webp': 'assets/stiker/rebahan.webp', 'makankue.webp': 'assets/stiker/makankue.webp', 'happy.webp': 'assets/stiker/happy.webp', 'imut.webp': 'assets/stiker/imut.webp', 'hati.webp': 'assets/stiker/hati.webp', 'pintu0.png': 'assets/stiker/pintu0.png'};
const PAJANG=['bouquet','rebahan','lantern','hati','gift','makankue','camera','happy','butterfly','imut','calendar','peluk','love','cium','tada','hadiah','mirror'];
const latar=el('div'), hias=el('div',{id:'hias'});
document.body.prepend(latar); $('#app').prepend(hias);
const acakAntara=(a,b)=>a+Math.random()*(b-a);

function dandan(){
  const i=hal, data=RAMAI[pages[i].id];
  latar.id='latar'; latar.className='l'+(i%7);
  hias.innerHTML=''; hias.style.animation='none'; void hias.offsetWidth; hias.style.animation='';
  const tambah=(tag,cls,css,props={})=>{const e=el(tag,{className:cls,...props});e.style.cssText=css;hias.append(e);return e};
  // 6 ornamen gerak di pinggir
  [['left:-14px','top:48px',100],['right:-12px','top:92px',82],['left:-22px','top:43%',74],['right:-22px','top:56%',78],['left:-8px','bottom:40px',96],['right:-8px','bottom:46px',104]]
  .forEach(([x,y,u],n)=>tambah('img','orn',`${x};${y};width:${u}px;height:${u}px;object-fit:contain;animation-delay:-${n*.55}s`,{src:ASET[PAJANG[(i*5+n)%PAJANG.length]+'.webp'],alt:''}));
  // balon & hati melayang
  for(let n=0;n<9;n++) tambah('span','naik',`left:${acakAntara(0,92)}%;font-size:${acakAntara(18,36)}px;animation-duration:${acakAntara(7,14)}s;animation-delay:-${acakAntara(0,14)}s`,{textContent:['🌟','💛','🌼','🌻','🧁','💛'][n%6]});
  for(let n=0;n<16;n++) tambah('span','kelip',`left:${acakAntara(2,95)}%;top:${acakAntara(7,92)}%;font-size:${acakAntara(11,24)}px;animation-delay:-${acakAntara(0,3)}s`,{textContent:'✦'});
  tambah('img','skuter','',{src:ASET['skuter.webp'],alt:''});
  for(const posisi of ['atas','bawah']){
    const p=tambah('div','pita '+posisi,'');
    p.append(el('span',{textContent:(data[0]+'  ♡  ').repeat(8)}));
  }
}
pages.forEach(p=>{
  const [,stiker,kata]=RAMAI[p.id]; let n=0;
  const b=el('button',{className:'celetuk'}), t=el('span',{textContent:kata[0]});
  b.append(el('img',{src:ASET[stiker+'.webp'],alt:''}),t);
  b.onclick=()=>{t.textContent=kata[++n%kata.length];t.classList.remove('pop');void t.offsetWidth;t.classList.add('pop');pop()};
  p.append(b);
});
const pindah=ke;
ke=i=>{pindah(i);dandan()};
dandan();
