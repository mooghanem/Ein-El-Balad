// Supervisor dashboard. What each person can see is enforced by the database (RLS).
let me, reports = [], shown = [], map, layer;

const isDone = r => ['resolved', 'verified', 'rejected'].includes(r.status);
const isLate = r => !isDone(r) && new Date(r.due_at) < new Date();

// Clean SVG checkmark matching Ein El-Balad palette
const checkSvgSmall = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="vertical-align:-3px;margin-left:4px" aria-hidden="true">
  <circle cx="12" cy="12" r="11" fill="#e0f2fe" stroke="#0ea5e9" stroke-width="2"/>
  <path d="M7 12.5L10.3 15.8L17 8.8" stroke="#0f172a" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>`;

// Open reports of the same type within about 150 m = higher priority
function countSimilar() {
  const open = reports.filter(r => !isDone(r) && r.lat != null);
  reports.forEach(r => r.near = 0);
  open.forEach(r => r.near = open.filter(o => o.id !== r.id && o.type_id === r.type_id &&
    Math.hypot((o.lat - r.lat) * 111000, (o.lng - r.lng) * 96000) < 150).length);
}

const ACTIONS = {
  received: 'استلمت', in_progress: 'بدأنا التنفيذ', resolved: 'اتحلت', rejected: 'رفض',
  inspection: 'ابعت مفتش', verified: 'اتأكدنا من الحل', reopened: 'افتح تاني'
};
const actionName = (s, kind) => (kind === 'integrity' &&
  { in_progress: 'بدء التحقيق', resolved: 'ثبتت واتخذ إجراء', rejected: 'لم تثبت' }[s]) || ACTIONS[s];

// The database checks these rules again
function actionsFor(r) {
  const open = ['new', 'received', 'in_progress', 'reopened'].includes(r.status);
  if (me.role === 'town') return open ? ['received', 'in_progress', 'resolved', 'rejected'] : [];
  if (r.kind === 'integrity') return ['received', 'in_progress', 'resolved', 'rejected'];
  if (r.status === 'resolved') return ['verified', 'inspection', 'reopened'];
  if (r.status === 'inspection') return ['verified', 'reopened', 'rejected'];
  if (r.status === 'verified' || r.status === 'rejected') return ['reopened'];
  return ['inspection', 'received', 'rejected'];
}

async function start() {
  if (!db) return location.replace('login.html');
  const { data: { session } } = await db.auth.getSession();
  if (!session) return location.replace('login.html');
  const { data } = await db.from('staff').select('*').eq('user_id', session.user.id).maybeSingle();
  if (!data) { await db.auth.signOut(); return location.replace('login.html'); }
  me = data;

  $('#who').textContent = me.role === 'ministry' ? `${me.full_name} — كل الجمهورية` : `${me.full_name} — ${me.city}`;
  $('#f_status').innerHTML += Object.entries(STATUS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('');
  $('#f_gov').innerHTML += Object.keys(GOVS).map(g => `<option>${g}</option>`).join('');
  $('#f_gov').hidden = me.role !== 'ministry';
  if (me.role !== 'ministry') $('#f_kind [value=integrity]').remove();

  // Auto-add PDF Summary button next to CSV button if not already in dashboard.html
  const csvBtn = $('#csv');
  if (csvBtn && !$('#pdfAll')) {
    csvBtn.insertAdjacentHTML('afterend', ' <button type="button" class="btn sky small" id="pdfAll">تحميل كل البلاغات (PDF)</button>');
    $('#pdfAll').onclick = () => {
      if (typeof window.downloadEinSummaryPDF === 'function') {
        window.downloadEinSummaryPDF(
          shown.map(r => ({
            code: r.code,
            gov: r.governorate,
            city: r.city,
            type: typeById(r.type_id).name,
            rawStatus: r.status,
            status: statusName(r.status, r.kind),
            address: r.address,
            date: r.created_at
          })),
          me.role === 'ministry' ? 'ملخص بلاغات كل الجمهورية' : `ملخص بلاغات ${me.city}`
        );
      } else {
        toast('تأكد من إضافة js/pdf.js في dashboard.html', true);
      }
    };
  }

  if (window.L) {
    map = L.map('dmap').setView([26.8, 30.8], 6);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© OpenStreetMap' }).addTo(map);
    layer = L.layerGroup().addTo(map);
    setTimeout(() => map.invalidateSize(), 300);
  }
  load();
}

async function load() {
  const { data, error } = await db.from('reports').select('*').order('created_at', { ascending: false }).limit(1000);
  if (error) return toast(error.message, true);
  reports = data;
  countSimilar();
  render();
}

function render() {
  const q = $('#q').value.trim().toLowerCase();
  shown = reports.filter(r =>
    (!q || (r.code + r.address + r.city).toLowerCase().includes(q)) &&
    (!$('#f_kind').value || r.kind === $('#f_kind').value) &&
    (!$('#f_status').value || r.status === $('#f_status').value) &&
    (!$('#f_gov').value || r.governorate === $('#f_gov').value) &&
    (!$('#f_late').checked || isLate(r)));
  shown.sort((a, b) => isLate(b) - isLate(a) || b.near - a.near);

  $('#n_all').textContent = reports.length;
  $('#n_open').textContent = reports.filter(r => !isDone(r)).length;
  $('#n_late').textContent = reports.filter(isLate).length;
  $('#n_done').textContent = reports.filter(r => ['resolved', 'verified'].includes(r.status)).length;

  $('#list').innerHTML = shown.map(r => {
    const t = typeById(r.type_id), n = r.near;
    return `<button class="card report ${isLate(r) ? 'late' : ''}" data-id="${r.id}">
      <span class="tileicon ${CATEGORIES[t.cat].tone}-tone">${icon(CATEGORIES[t.cat].icon)}</span>
      <h3>${esc(t.name)}</h3>
      <p>${esc(r.city)} — ${esc(r.address)}</p>
      <p><span class="chip">${statusName(r.status, r.kind)}</span>
        ${isLate(r) ? '<span class="chip red">متأخر</span>' : ''}
        ${n ? `<span class="chip">+${n} بلاغ مشابه</span>` : ''}</p>
      <small class="muted">${r.code} · ${fmtDate(r.created_at)}</small>
    </button>`;
  }).join('') || '<p class="muted">مفيش بلاغات.</p>';

  if (layer) {
    layer.clearLayers();
    shown.filter(r => r.lat != null).forEach(r =>
      L.circleMarker([r.lat, r.lng], { radius: 8, fillOpacity: .85, color: isLate(r) ? '#f43f5e' : isDone(r) ? '#10b981' : '#0ea5e9' })
        .on('click', () => openReport(r.id)).addTo(layer));
    if (map) setTimeout(() => map.invalidateSize(), 150);
  }

  const counts = {};
  reports.filter(r => r.kind !== 'integrity' && r.status !== 'rejected').forEach(r => {
    const key = `${r.city}|${r.type_id}`;
    counts[key] = (counts[key] || 0) + 1;
  });
  $('#needs').innerHTML = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([key, n]) => {
    const [city, type] = key.split('|');
    return `<tr><td>${esc(city)}</td><td>${esc(typeById(type).name)}</td><td>${n}</td></tr>`;
  }).join('');
}

async function getSignedUrl(path) {
  if (!path) return null;
  const { data } = await db.storage.from('report-photos').createSignedUrl(path, 600);
  return data ? data.signedUrl : null;
}

function photoHtml(url, label) {
  return url ? `<figure><img src="${esc(url)}" alt="${label}"><figcaption>${label}</figcaption></figure>` : '';
}

async function openReport(id) {
  const r = reports.find(x => x.id === id);
  const t = typeById(r.type_id);
  const [{ data: updates }, identity, beforeUrl, afterUrl] = await Promise.all([
    db.from('report_updates').select('*').eq('report_id', id).order('id'),
    me.role === 'ministry' ? db.from('report_identity').select('national_id').eq('report_id', id).maybeSingle() : { data: null },
    getSignedUrl(r.before_photo),
    getSignedUrl(r.after_photo)
  ]);

  const actions = actionsFor(r);

  $('#detail').innerHTML = `
    <p class="actions" style="justify-content:space-between;align-items:center;margin-bottom:.75rem;">
      <button class="btn ghost small" id="close">إغلاق</button>
      <button class="btn coral small" id="dlReport">تحميل التقرير (PDF)</button>
    </p>
    <h2>${esc(t.name)}</h2>
    <p><span class="chip">${statusName(r.status, r.kind)}</span> ${r.code}${r.citizen_confirmed ? ` · ${checkSvgSmall} المواطن أكد الحل` : ''}</p>
    <p><b>المكان:</b> ${esc(r.governorate)} — ${esc(r.city)} — ${esc(r.address)}
      ${r.lat != null ? `<a class="chip" target="_blank" rel="noopener" href="https://www.openstreetmap.org/?mlat=${Number(r.lat)}&mlon=${Number(r.lng)}#map=18/${Number(r.lat)}/${Number(r.lng)}">افتح الخريطة</a>` : ''}</p>
    <p><b>الوصف:</b> ${esc(r.description) || '—'}</p>
    ${r.official_name ? `<p><b>المشكو في حقه:</b> ${esc(r.official_name)}</p>` : ''}
    <p><b>المُبلّغ:</b> ${esc(r.reporter_name)} — <span dir="ltr">${esc(r.reporter_phone)}</span></p>
    ${identity.data ? `<p><b>الرقم القومي:</b> <span dir="ltr">${esc(identity.data.national_id)}</span></p>` : ''}
    <p><b>الموعد النهائي:</b> ${fmtDate(r.due_at)}</p>
    <div class="photos">${photoHtml(beforeUrl, 'قبل')}${photoHtml(afterUrl, 'بعد')}</div>
    <ul class="timeline">${(updates || []).map(u =>
      `<li><b>${statusName(u.status, r.kind)}</b> <small class="muted">${fmtDate(u.created_at)}</small><br>${esc(u.note)}</li>`).join('')}</ul>
    ${actions.length ? `
      <label id="noteLabel">ملاحظة / سبب الرفض (تظهر لصاحب البلاغ)
        <textarea id="note" maxlength="500" rows="2" placeholder="اكتب ملاحظتك أو سبب الرفض هنا..."></textarea>
      </label>
      <label>صورة بعد الإصلاح<input type="file" id="after" accept="image/*"></label>
      <p class="actions" style="margin-top:1rem">${actions.map(s =>
        `<button class="btn ${s === 'rejected' ? 'ghost' : 'sky'} small" data-status="${s}">${actionName(s, r.kind)}</button>`).join('')}</p>` : ''}`;

  const noteEl = $('#note');
  if (noteEl) {
    noteEl.oninput = () => {
      noteEl.style.borderColor = '';
    };
  }

  $('#close').onclick = () => $('#detail').close();
  $('#dlReport').onclick = () => {
    if (typeof window.downloadEinReportPDF === 'function') {
      window.downloadEinReportPDF({
        docTitle: 'تقرير بلاغ رسمي — لوحة المشرفين',
        code: r.code,
        typeName: t.name,
        status: r.status,
        statusLabel: statusName(r.status, r.kind),
        name: r.reporter_name,
        phone: r.reporter_phone,
        nid: identity.data?.national_id || '',
        governorate: r.governorate,
        city: r.city,
        address: r.address,
        official: r.official_name,
        description: r.description,
        lat: r.lat,
        lng: r.lng,
        dueAt: r.due_at,
        createdAt: r.created_at,
        beforeUrl,
        afterUrl,
        updates: (updates || []).map(u => ({
          status: u.status,
          label: statusName(u.status, r.kind),
          at: u.created_at,
          note: u.note
        }))
      });
    } else {
      toast('تأكد من إضافة js/pdf.js في dashboard.html', true);
    }
  };

  $('#detail').querySelectorAll('[data-status]').forEach(b => b.onclick = async () => {
    const nextStatus = b.dataset.status;
    const noteText = noteEl ? noteEl.value.trim() : '';

    if (nextStatus === 'rejected' && !noteText) {
      if (noteEl) {
        noteEl.style.borderColor = '#e11d48';
        noteEl.placeholder = 'اكتب سبب الرفض هنا (إجباري)...';
        noteEl.focus();
      }
      return toast('اكتب سبب الرفض في خانة الملاحظة فوق', true);
    }

    b.disabled = true;
    try {
      const file = $('#after').files[0];
      const { error } = await db.rpc('staff_update', {
        p_report: id,
        p_status: nextStatus,
        p_note: noteText,
        p_after_photo: file ? await uploadPhoto('after', file) : null
      });
      if (error) throw error;
      $('#detail').close();
      toast('تم التحديث');
      load();
    } catch (err) {
      toast(err.message, true);
      b.disabled = false;
    }
  });
  if (!$('#detail').open) $('#detail').showModal();
}

// Excel export (no national IDs on purpose)
$('#csv').onclick = () => {
  const cell = v => {
    let s = String(v ?? '');
    if (/^[=+\-@]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const rows = [['الكود', 'المحافظة', 'المدينة', 'البلاغ', 'الحالة', 'العنوان', 'الوصف', 'التاريخ'],
    ...shown.map(r => [r.code, r.governorate, r.city, typeById(r.type_id).name, statusName(r.status, r.kind), r.address, r.description, r.created_at])];
  const blob = new Blob(['\ufeff' + rows.map(row => row.map(cell).join(',')).join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'reports.csv';
  a.click();
};

$('#list').onclick = e => { const card = e.target.closest('.report'); card && openReport(card.dataset.id); };
['q', 'f_kind', 'f_status', 'f_gov', 'f_late'].forEach(id => $('#' + id).oninput = render);
$('#refresh').onclick = load;
$('#logout').onclick = async () => { await db.auth.signOut(); location.href = 'login.html'; };

start();
