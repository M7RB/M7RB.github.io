// ========== 1) معلومات المستودع ==========
const OWNER = "YOUR_GITHUB_USERNAME"; // <--- غيّر هنا
const REPO  = "YOUR_REPO_NAME";       // <--- غيّر هنا (غالباً username.github.io)
const FILE_PATH = "data.json";
let TOKEN = localStorage.getItem('ghToken');

if(!TOKEN){
  TOKEN = prompt("أدخل توكن GitHub الخاص بك (Personal Access Token):");
  if(!TOKEN){ alert("لا يمكن الدخول بدون توكن"); window.location = "index.html"; }
  localStorage.setItem('ghToken', TOKEN);
}

// ========== 2) نموذج البيانات ==========
let data = {live:"", photos:[], ads:[]};

// ========== 3) تحميل البيانات الحالية ==========
async function load(){
  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE_PATH}`);
  if(res.ok){
    const json = await res.json();
    const content = JSON.parse(atob(json.content));
    data = content;
    sha = json.sha; // نحتاجها عند التحديث
  }else{
    // الملف غير موجود، سننشئه
    sha = null;
  }
  render();
}
load();

// ========== 4) عرض البيانات ==========
function render(){
  // البث
  document.getElementById('liveInput').value = data.live || "";

  // الصور
  const pList = document.getElementById('photosList');
  pList.innerHTML = '';
  data.photos.forEach((src,i)=>{
    const img = document.createElement('img');
    img.src = src;
    img.onclick = ()=>{ if(confirm('حذف الصورة؟')){ data.photos.splice(i,1); render(); }};
    pList.appendChild(img);
  });

  // الإعلانات
  const aList = document.getElementById('adsList');
  aList.innerHTML = '';
  data.ads.forEach((ad,i)=>{
    const div = document.createElement('div');
    div.innerHTML = `
      <img src="${ad.img}" width="120">
      <br><a href="${ad.url}" target="_blank">${ad.url}</a>
      <br><button onclick="data.ads.splice(${i},1); render();">حذف</button>
      <hr>`;
    aList.appendChild(div);
  });
}

// ========== 5) إضافة صورة (Base64 للصور الصغيرة) ==========
function addPhoto(){
  const file = document.getElementById('imgFile').files[0];
  if(!file){ alert("اختر صورة"); return; }
  const reader = new FileReader();
  reader.onload = e => {
    data.photos.push(e.target.result);
    render();
    document.getElementById('imgFile').value = '';
  };
  reader.readAsDataURL(file);
}

// ========== 6) إضافة إعلان ==========
function addAd(){
  const img = document.getElementById('adImg').value.trim();
  const url = document.getElementById('adUrl').value.trim();
  if(!img || !url){ alert("أكمل الحقول"); return; }
  data.ads.push({img, url});
  document.getElementById('adImg').value = '';
  document.getElementById('adUrl').value = '';
  render();
}

// ========== 7) حفظ التغييرات على GitHub ==========
async function saveAll(){
  const msg = "تحديث البيانات من لوحة التحكم";
  const content = btoa(JSON.stringify(data, null, 2));

  const body = {
    message: msg,
    content: content,
    sha: sha
  };

  const res = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${FILE_PATH}`, {
    method: 'PUT',
    headers: {
      'Authorization': `token ${TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if(res.ok){
    document.getElementById('msg').textContent = "✅ تم الحفظ والرفع بنجاح!";
    sha = (await res.json()).content.sha; // تحديث الـ sha
  }else{
    const err = await res.json();
    document.getElementById('msg').textContent = "❌ خطأ: " + err.message;
  }
}