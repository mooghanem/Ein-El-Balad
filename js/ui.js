// Shared helpers + the hand-drawn sky scene
const $ = (s, el = document) => el.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const icon = (name, cls = '') => `<iconify-icon icon="${name}" class="${cls}" aria-hidden="true"></iconify-icon>`;
const fmtDate = d => new Date(d).toLocaleString('ar-EG', { dateStyle: 'medium', timeStyle: 'short' });
const typeById = id => TYPES.find(t => t.id === id) || { name: id, cat: 'other' };

function toast(msg, bad = false) {
  const t = document.createElement('div');
  t.className = 'toast' + (bad ? ' bad' : '');
  t.setAttribute('role', 'alert');
  t.textContent = msg;
  ($('dialog[open]') || document.body).append(t);
  setTimeout(() => t.remove(), 4500);
}

// Shrinks photos before upload (also removes hidden EXIF data)
async function compress(file) {
  const img = await createImageBitmap(file);
  const s = Math.min(1, 1280 / Math.max(img.width, img.height));
  const c = document.createElement('canvas');
  c.width = img.width * s;
  c.height = img.height * s;
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise(done => c.toBlob(done, 'image/jpeg', 0.8));
}

async function uploadPhoto(folder, file) {
  const path = `${folder}/${crypto.randomUUID()}.jpg`;
  const { error } = await db.storage.from('report-photos').upload(path, await compress(file), { contentType: 'image/jpeg' });
  if (error) throw error;
  return path;
}

function renderScene(el) {
  el.innerHTML = `
    ${icon('ph:cloud-fill', 'cloud c1 float-slow')}
    ${icon('ph:cloud-fill', 'cloud c2 float-mid')}
    ${icon('ph:cloud-fill', 'cloud c3 float-slow')}
    ${icon('ph:sun-fill', 'sun float-mid')}
    <svg class="hills" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
      <path fill="#bae6fd" d="M0 110C180 40 360 40 560 100S960 160 1160 80 1360 60 1440 90V260H0Z"/>
      <path fill="#7dd3fc" d="M0 170C220 100 420 120 640 165S1060 190 1240 140 1390 130 1440 140V260H0Z"/>
      <path fill="#fda4af" d="M0 215C260 170 480 200 720 215S1180 175 1440 205V260H0Z"/>
    </svg>
    <div class="town" aria-hidden="true">
      <i class="b1"></i><i class="b2"></i><i class="b3"></i><i class="b4"></i>
    </div>
    ${icon('ph:tree-fill', 'tree t1')}
    ${icon('ph:tree-evergreen-fill', 'tree t2')}
    <div class="flag float-slow" aria-hidden="true"><b></b></div>
    <div class="mascot m1 float-mid" aria-hidden="true">
      <span class="head">${icon('ph:smiley-fill', 'blink')}</span>
      <span class="body"><span class="arm"></span></span>
    </div>
    <div class="mascot m2 float-slow" aria-hidden="true">
      <span class="head">${icon('ph:smiley-fill')}</span>
      <span class="body"><span class="tile">${icon('ph:camera-fill')}</span></span>
    </div>`;
}
