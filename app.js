// نقرأ ملف data.json من نفس المستودع
const DATA_URL = 'data.json';

let data = {};

async function loadData(){
  const res = await fetch(DATA_URL + '?t=' + Date.now()); // تجنب الكاش
  data = await res.json();
  renderLive();
  renderPhotos();
  renderAds();
}
loadData();

// بث مباشر
function renderLive(){
  const livePlayer = document.getElementById('live-player');
  const liveText   = document.getElementById('live-text');
  if(data.live){
    livePlayer.innerHTML =
     `<iframe src="https://www.youtube.com/embed/${data.live}?autoplay=1&mute=1&modestbranding=1&rel=0"
              allowfullscreen></iframe>`;
    liveText.innerHTML = '<span class="on">🔴 مباشر الآن</span>';
  }else{
    livePlayer.innerHTML =
     `<img src="https://i.imgur.com/8t8h5gP.jpg" alt="لا يوجد بث">`;
    liveText.textContent = 'لا يوجد بث حيّ حالياً';
  }
}

// الصور
function renderPhotos(){
  const container = document.getElementById('photos-container');
  container.innerHTML = '';
  data.photos.forEach(src=>{
    const img = document.createElement('img');
    img.src = src;
    img.addEventListener('click', ()=> openModal(src));
    container.appendChild(img);
  });
}

// الإعلانات
function renderAds(){
  const adsDiv = document.getElementById('ads-container');
  adsDiv.innerHTML = '';
  data.ads.forEach(ad=>{
    const a = document.createElement('a');
    a.href = ad.url; a.target="_blank"; a.className="ad-banner";
    a.innerHTML = `<img src="${ad.img}" alt="ad">`;
    adsDiv.appendChild(a);
  });
}

// النافذة المنبثقة
const modal = document.getElementById('modal');
const modalImg = document.getElementById('modal-img');
document.querySelector('.close').onclick = ()=> modal.classList.add('hidden');
function openModal(src){ modalImg.src = src; modal.classList.remove('hidden'); }

// السنة
document.getElementById('year').textContent = new Date().getFullYear();