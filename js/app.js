// Public page: no login
renderScene($('#scene'));

const form = $('#reportForm');
let kind = 'problem';
let point = null;
let map, marker;
let lastSubmittedReport = null;

// Clean inline SVG checkmark matching Ein El-Balad palette
const doneSvgHtml = `<div id="doneSvg" style="display:flex;justify-content:center;margin:0 auto .75rem;">
  <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <circle cx="32" cy="32" r="30" fill="#e0f2fe" stroke="#0ea5e9" stroke-width="3"/>
    <path d="M20 33.5L28 41.5L44.5 23.5" stroke="#0f172a" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="50" cy="14" r="4" fill="#fb7185"/>
  </svg>
</div>`;

(function upgradeDoneIcon() {
  const doneEl = $('#done');
  if (!doneEl) return;
  doneEl.innerHTML = doneEl.innerHTML.replace(/[✅✔️✔]/g, '');
  if (!$('#doneSvg')) {
    doneEl.insertAdjacentHTML('afterbegin', doneSvgHtml);
  }
})();

// ---- Built-in problems ----
$('#cats').innerHTML = Object.entries(CATEGORIES).map(([key, c]) =>
  `<button type="button" class="cat" data-cat="${key}">
     <span class="tileicon ${c.tone}-tone">${icon(c.icon)}</span>${c.name}
   </button>`).join('');

$('#cats').onclick = e => {
  const card = e.target.closest('.cat');
  if (!card) return;
  const first = TYPES.find(t => t.cat === card.dataset.cat);
  setKind(first.kind);
  form.elements.type.value = first.id;
  photoRule();
  $('#report').scrollIntoView();
};

function setKind(k) {
  kind = k;
  document.querySelectorAll('#kinds button').forEach(b => b.setAttribute('aria-pressed', b.dataset.kind === k));
  form.type.innerHTML = '<option value="">اختار...</option>' + TYPES.filter(t => t.kind === k)
    .map(t => `<option value="${t.id}">${CATEGORIES[t.cat].name} — ${t.name}</option>`).join('');
  $('#officialBox').hidden = $('#secret').hidden = k !== 'integrity';
  form.official.required = form.description.required = k === 'integrity';
  photoRule();
}
function photoRule() {
  form.photo.required = kind === 'problem' && form.elements.type.value !== 'water_cut';
}
$('#kinds').onclick = e => e.target.dataset.kind && setKind(e.target.dataset.kind);
form.elements.type.onchange = photoRule;
setKind('problem');

// ---- Governorate and city ----
form.governorate.innerHTML = '<option value="">اختار...</option>' +
  Object.keys(GOVS).map(g => `<option>${g}</option>`).join('');
form.governorate.onchange = () => {
  const list = GOVS[form.governorate.value];
  form.city.innerHTML = '<option value="">اختار...</option>' +
    (list ? [...list.split(','), 'أخرى'].map(c => `<option>${c}</option>`).join('') : '');
};

// ---- Map and location ----
if (window.L) {
  map = L.map('map').setView([26.8, 30.8], 6);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
  map.on('click', e => setPoint(e.latlng.lat, e.latlng.lng));
}
function setPoint(lat, lng) {
  point = { lat, lng };
  $('#where').textContent = 'تم تحديد المكان';
  if (!map) return;
  if (marker) marker.remove();
  marker = L.circleMarker([lat, lng], { radius: 10, color: '#f43f5e', fillOpacity: .8 }).addTo(map);
}
$('#locate').onclick = () => {
  if (!navigator.geolocation) return toast('المتصفح مش بيدعم تحديد المكان', true);
  navigator.geolocation.getCurrentPosition(
    p => { setPoint(p.coords.latitude, p.coords.longitude); map && map.setView([point.lat, point.lng], 17); },
    () => toast('اسمح بالموقع أو دوس على الخريطة', true),
    { enableHighAccuracy: true, timeout: 10000 });
};

form.photo.onchange = () => {
  const file = form.photo.files[0];
  $('#preview').hidden = !file;
  if (file) $('#preview').src = URL.createObjectURL(file);
};

// ---- Submit ----
form.onsubmit = async e => {
  e.preventDefault();
  const name = form.elements.name.value.trim();
  const nid = form.nid.value.trim();
  const phone = form.phone.value.trim();
  if (name.split(/\s+/).length < 3) return toast('اكتب اسمك ثلاثي', true);
  if (!/^[23]\d{13}$/.test(nid)) return toast('الرقم القومي 14 رقم (بالإنجليزي)', true);
  if (!/^01[0125]\d{8}$/.test(phone)) return toast('رقم الموبايل غير صحيح', true);
  if (!db) return toast('اربط قاعدة البيانات في js/config.js الأول', true);

  $('#send').disabled = true;
  try {
    const file = form.photo.files[0];
    const photo = file ? await uploadPhoto('before', file) : null;
    const { data, error } = await db.rpc('submit_report', {
      p_type: form.elements.type.value,
      p_governorate: form.governorate.value,
      p_city: form.city.value,
      p_address: form.address.value,
      p_description: form.description.value,
      p_official: form.official.value,
      p_lat: point?.lat ?? null,
      p_lng: point?.lng ?? null,
      p_photo: photo,
      p_name: name,
      p_national_id: nid,
      p_phone: phone
    });
    if (error) throw error;

    const selectedType = TYPES.find(t => t.id === form.elements.type.value);
    lastSubmittedReport = {
      docTitle: 'إيصال استلام بلاغ',
      code: data,
      typeName: selectedType ? selectedType.name : form.elements.type.value,
      status: 'new',
      statusLabel: 'جديد — تم الاستلام',
      name,
      nid,
      phone,
      governorate: form.governorate.value,
      city: form.city.value,
      address: form.address.value,
      description: form.description.value,
      official: form.official.value,
      lat: point?.lat ?? null,
      lng: point?.lng ?? null,
      beforeUrl: file ? URL.createObjectURL(file) : null,
      createdAt: new Date().toISOString(),
      updates: [{ status: 'new', label: 'جديد', at: new Date().toISOString(), note: 'تم تسجيل البلاغ بنجاح وإرساله للجهة المختصة.' }]
    };

    $('#code').textContent = data;
    form.hidden = true;
    $('#done').hidden = false;

    if (!$('#dlReceipt')) {
      $('#done').insertAdjacentHTML('beforeend',
        ' <button type="button" class="btn sky" id="dlReceipt" style="margin-top:.5rem">تحميل إيصال البلاغ (PDF)</button>');
      $('#dlReceipt').onclick = () => {
        if (typeof window.downloadEinReportPDF === 'function') {
          window.downloadEinReportPDF(lastSubmittedReport);
        } else {
          toast('تأكد من إضافة js/pdf.js في index.html', true);
        }
      };
    }

    loadStats();
  } catch (err) {
    toast(err.message || 'حصلت مشكلة، حاول تاني', true);
  } finally {
    $('#send').disabled = false;
  }
};

$('#again').onclick = () => {
  form.reset();
  setKind(kind);
  point = null;
  if (marker) marker.remove();
  $('#preview').hidden = true;
  $('#where').textContent = 'أو دوس على الخريطة';
  form.hidden = false;
  $('#done').hidden = true;
};

// ---- Tracking ----
const trackForm = $('#trackForm');
async function track() {
  if (!db) return toast('اربط قاعدة البيانات في js/config.js الأول', true);
  const args = { p_code: trackForm.code.value.trim(), p_phone: trackForm.phone.value.trim() };
  const { data, error } = await db.rpc('track_report', args);
  if (error) return toast(error.message, true);
  if (!data) return $('#result').innerHTML = '<p class="note">مفيش بلاغ بالكود والرقم دول.</p>';

  const askCitizen = data.status === 'resolved' && !data.confirmed && data.kind !== 'integrity';
  $('#result').innerHTML = `
    <h3>${esc(data.type)} — ${esc(data.city)}</h3>
    <p><span class="chip">${statusName(data.status, data.kind)}</span></p>
    <ul class="timeline">${data.updates.map(u =>
      `<li><b>${statusName(u.status, data.kind)}</b> <small class="muted">${fmtDate(u.at)}</small><br>${esc(u.note)}</li>`).join('')}</ul>
    ${askCitizen ? `<div class="note">المسؤول قال إنها اتحلت. ده صح؟
      <p class="actions"><button class="btn sky small" data-fixed="true">أيوه اتحلت</button>
      <button class="btn coral small" data-fixed="false">لأ لسه</button></p></div>` : ''}
    <p style="margin-top:1rem"><button type="button" class="btn sky small" id="dlTrack">تحميل تقرير المتابعة (PDF)</button></p>`;

  $('#dlTrack').onclick = () => {
    if (typeof window.downloadEinReportPDF === 'function') {
      window.downloadEinReportPDF({
        docTitle: 'تقرير متابعة بلاغ',
        code: args.p_code,
        typeName: data.type,
        status: data.status,
        statusLabel: statusName(data.status, data.kind),
        phone: args.p_phone,
        city: data.city,
        governorate: '',
        address: 'راجع كود البلاغ في لوحة المتابعة',
        updates: (data.updates || []).map(u => ({
          status: u.status,
          label: statusName(u.status, data.kind),
          at: u.at,
          note: u.note
        }))
      });
    } else {
      toast('تأكد من إضافة js/pdf.js في index.html', true);
    }
  };

  $('#result').querySelectorAll('[data-fixed]').forEach(b => b.onclick = async () => {
    const { error } = await db.rpc('citizen_confirm', { ...args, p_fixed: b.dataset.fixed === 'true' });
    if (error) return toast(error.message, true);
    track();
  });
}
trackForm.onsubmit = e => { e.preventDefault(); track(); };

// ---- Live numbers from the database ----
async function loadStats() {
  if (!db) return;
  const { data } = await db.rpc('public_stats');
  if (data) Object.entries(data).forEach(([k, v]) => $('#s_' + k).textContent = v);
}
loadStats();
