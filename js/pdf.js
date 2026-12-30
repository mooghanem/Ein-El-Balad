const EIN_LOGO_SVG = `
<span style="display:inline-flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:14px;background:#38bdf8;box-shadow:0 12px 28px -12px rgba(56,189,248,0.65);transform:rotate(-6deg);flex-shrink:0;">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z" fill="#ffffff"/>
    <circle cx="12" cy="12" r="3.4" fill="#0ea5e9"/>
    <circle cx="12" cy="12" r="1.4" fill="#0c4a6e"/>
  </svg>
</span>`;

const EIN_MASCOTS_SVG = `
<svg viewBox="0 0 360 110" width="100%" height="96" xmlns="http://www.w3.org/2000/svg" style="display:block;border-radius:18px 18px 0 0;background:linear-gradient(180deg,#bae6fd 0%,#e0f2fe 65%,#fdf9f3 100%);">
  <circle cx="315" cy="24" r="12" fill="#fb7185"/>
  <circle cx="58" cy="28" r="12" fill="#fff" opacity=".9"/>
  <circle cx="72" cy="25" r="15" fill="#fff" opacity=".9"/>
  <circle cx="88" cy="29" r="11" fill="#fff" opacity=".9"/>
  <path d="M0 78 Q90 54 180 76 T360 72 L360 110 L0 110 Z" fill="#7dd3fc"/>
  <path d="M0 90 Q120 74 240 92 T360 86 L360 110 L0 110 Z" fill="#fda4af"/>
  <rect x="34" y="54" width="16" height="32" rx="4" fill="#f43f5e"/>
  <rect x="54" y="46" width="18" height="40" rx="5" fill="#fff" stroke="#7dd3fc" stroke-width="1.5"/>
  <rect x="76" y="50" width="16" height="36" rx="4" fill="#0c4a6e"/>
  <rect x="179" y="52" width="3" height="36" rx="1.5" fill="#1f2433"/>
  <rect x="182" y="53" width="18" height="12" rx="3" fill="#fb7185"/>
  <g transform="translate(122,52)">
    <rect x="-12" y="18" width="24" height="22" rx="10" fill="#fb7185"/>
    <rect x="8" y="12" width="7" height="18" rx="3.5" fill="#fb7185" transform="rotate(-38 8 12)"/>
    <circle cx="0" cy="10" r="11" fill="#f5d0b0" stroke="#fff" stroke-width="2.5"/>
    <circle cx="0" cy="10" r="7.5" fill="#1f2433"/>
    <circle cx="-2.8" cy="8.5" r="1.2" fill="#fff"/>
    <circle cx="2.8" cy="8.5" r="1.2" fill="#fff"/>
    <path d="M-3 12 Q0 14.8 3 12" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  </g>
  <g transform="translate(242,52)">
    <rect x="-12" y="18" width="24" height="22" rx="10" fill="#0ea5e9"/>
    <rect x="-6" y="23" width="12" height="10" rx="3" fill="#fff"/>
    <circle cx="0" cy="28" r="2.6" fill="#fb7185"/>
    <circle cx="0" cy="10" r="11" fill="#f5d0b0" stroke="#fff" stroke-width="2.5"/>
    <circle cx="0" cy="10" r="7.5" fill="#1f2433"/>
    <circle cx="-2.8" cy="8.5" r="1.2" fill="#fff"/>
    <circle cx="2.8" cy="8.5" r="1.2" fill="#fff"/>
    <path d="M-3 12 Q0 14.8 3 12" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;

function einEsc(v) {
  return String(v ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
}

function einFormatDate(d) {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleString('ar-EG', {
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit'
    });
  } catch { return String(d); }
}

function openEinPrintSheet(title, bodyHtml) {
  const win = window.open('', '_blank', 'width=900,height=780');
  if (!win) {
    alert('اسمح بفتح النوافذ المنبثقة (Pop-ups) عشان تحمل ملف الـ PDF');
    return;
  }

  win.document.write(`<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="utf-8">
  <title>${einEsc(title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Baloo+Bhaijaan+2:wght@500;600;700;800&family=Poppins:wght@500;600;700;800&display=swap" rel="stylesheet">
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 24px;
      font-family: 'Baloo Bhaijaan 2', 'Poppins', sans-serif;
      background-color: #fdf9f3;
      background-image: radial-gradient(rgba(31,36,51,0.06) 1px, transparent 1px);
      background-size: 22px 22px;
      color: #1f2433;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .sheet {
      max-width: 780px;
      margin: 0 auto;
      background: #ffffff;
      border-radius: 28px;
      border: 1px solid rgba(31,36,51,0.08);
      box-shadow: 0 18px 40px -20px rgba(31,36,51,0.22);
      overflow: hidden;
    }
    .head {
      padding: 18px 24px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid rgba(31,36,51,0.06);
      background: #fdf9f3;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .brand h1 {
      margin: 0;
      font-size: 24px;
      font-weight: 800;
      color: #0c4a6e;
      letter-spacing: -0.02em;
    }
    .brand small {
      display: block;
      font-size: 12px;
      color: rgba(31,36,51,0.65);
      margin-top: -2px;
    }
    .code-pill {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 999px;
      background: #e0f2fe;
      color: #0c4a6e;
      font-family: 'Poppins', sans-serif;
      font-weight: 800;
      font-size: 14px;
      border: 1px solid rgba(14,165,233,0.25);
      direction: ltr;
    }
    .content { padding: 22px 24px; }
    .grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
      margin: 14px 0 18px;
    }
    .field {
      background: #fdf9f3;
      border: 1px solid rgba(31,36,51,0.07);
      border-radius: 16px;
      padding: 10px 14px;
    }
    .field.full { grid-column: 1 / -1; }
    .field b {
      display: block;
      font-size: 12px;
      color: rgba(31,36,51,0.62);
      margin-bottom: 2px;
    }
    .field span {
      font-size: 15px;
      font-weight: 700;
      color: #1f2433;
      word-break: break-word;
    }
    .section-title {
      font-size: 16px;
      font-weight: 800;
      color: #0c4a6e;
      margin: 18px 0 10px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .badge {
      display: inline-block;
      padding: 4px 12px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
      background: #e0f2fe;
      color: #0c4a6e;
    }
    .badge.rejected { background: #ffe4e6; color: #be123c; }
    .badge.done { background: #dcfce7; color: #166534; }
    .photos {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 12px;
      margin: 10px 0 18px;
    }
    .photos figure {
      margin: 0;
      background: #fdf9f3;
      border: 1px solid rgba(31,36,51,0.08);
      border-radius: 18px;
      padding: 8px;
    }
    .photos img {
      width: 100%;
      max-height: 260px;
      object-fit: cover;
      border-radius: 12px;
      display: block;
    }
    .photos figcaption {
      font-size: 12px;
      font-weight: 700;
      color: rgba(31,36,51,0.7);
      margin-top: 6px;
      text-align: center;
    }
    .log {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      gap: 8px;
    }
    .log li {
      background: #fdf9f3;
      border-right: 4px solid #38bdf8;
      border-radius: 12px;
      padding: 10px 14px;
      font-size: 14px;
    }
    .log li.rejected { border-right-color: #f43f5e; background: #fff1f2; }
    .log li small { color: rgba(31,36,51,0.6); font-size: 12px; margin-right: 8px; }
    .foot {
      padding: 12px 24px;
      background: #fdf9f3;
      border-top: 1px solid rgba(31,36,51,0.06);
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
      color: rgba(31,36,51,0.65);
    }
    .actions-bar {
      max-width: 780px;
      margin: 0 auto 14px;
      display: flex;
      gap: 10px;
      justify-content: flex-end;
    }
    .btn {
      border: 0;
      border-radius: 999px;
      padding: 10px 22px;
      font-family: inherit;
      font-weight: 700;
      font-size: 14px;
      cursor: pointer;
    }
    .btn.coral { background: #fb7185; color: #fff; }
    .btn.ghost { background: #fff; color: #1f2433; border: 1px solid rgba(31,36,51,0.12); }
    table { width: 100%; border-collapse: collapse; font-size: 13px; margin-top: 10px; }
    th, td { padding: 8px 10px; border-bottom: 1px solid rgba(31,36,51,0.08); text-align: right; }
    th { background: #e0f2fe; color: #0c4a6e; font-weight: 800; }
    @media print {
      body { padding: 0; background: #fff; }
      .actions-bar { display: none; }
      .sheet { box-shadow: none; border: none; border-radius: 0; }
    }
  </style>
</head>
<body>
  <div class="actions-bar">
    <button class="btn ghost" onclick="window.close()">إغلاق</button>
    <button class="btn coral" onclick="window.print()">حفظ كـ PDF / طباعة</button>
  </div>
  <div class="sheet">
    ${EIN_MASCOTS_SVG}
    ${bodyHtml}
    <div class="foot">
      <span>منصة عين البلد — ein-el-balad.vercel.app</span>
      <span>تم الإصدار: ${einEsc(einFormatDate(new Date()))}</span>
    </div>
  </div>
  <script>
    window.addEventListener('load', () => {
      setTimeout(() => { window.print(); }, 450);
    });
  </script>
</body>
</html>`);
  win.document.close();
}

window.downloadEinReportPDF = function (r) {
  const statusBadgeClass = r.status === 'rejected' ? 'rejected'
    : (['resolved', 'verified'].includes(r.status) ? 'done' : '');

  const photosHtml = (r.beforeUrl || r.afterUrl) ? `
    <div class="section-title">الصور المرفقة</div>
    <div class="photos">
      ${r.beforeUrl ? `<figure><img src="${einEsc(r.beforeUrl)}" alt="صورة قبل"><figcaption>صورة المشكلة (قبل)</figcaption></figure>` : ''}
      ${r.afterUrl ? `<figure><img src="${einEsc(r.afterUrl)}" alt="صورة بعد"><figcaption>صورة الإصلاح (بعد)</figcaption></figure>` : ''}
    </div>` : '';

  const logHtml = (r.updates && r.updates.length) ? `
    <div class="section-title">سجل التحديثات والقرارات</div>
    <ul class="log">
      ${r.updates.map(u => `
        <li class="${u.status === 'rejected' ? 'rejected' : ''}">
          <strong>${einEsc(u.label || u.status)}</strong>
          <small>${einEsc(einFormatDate(u.at || u.created_at))}</small>
          ${u.note ? `<div style="margin-top:4px">${einEsc(u.note)}</div>` : ''}
        </li>`).join('')}
    </ul>` : '';

  const body = `
    <div class="head">
      <div class="brand">
        ${EIN_LOGO_SVG}
        <div>
          <h1>عين البلد</h1>
          <small>${einEsc(r.docTitle || 'إيصال وتقرير بلاغ رسمي')}</small>
        </div>
      </div>
      <div class="code-pill">${einEsc(r.code || '—')}</div>
    </div>
    <div class="content">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
        <h2 style="margin:0;font-size:20px;color:#0c4a6e;">${einEsc(r.typeName || 'بلاغ')}</h2>
        <span class="badge ${statusBadgeClass}">${einEsc(r.statusLabel || 'جديد')}</span>
      </div>

      <div class="grid">
        <div class="field"><b>اسم المُبلّغ</b><span>${einEsc(r.name || '—')}</span></div>
        <div class="field"><b>رقم الموبايل</b><span dir="ltr">${einEsc(r.phone || '—')}</span></div>
        ${r.nid ? `<div class="field"><b>الرقم القومي</b><span dir="ltr">${einEsc(r.nid)}</span></div>` : ''}
        <div class="field"><b>المحافظة / المدينة</b><span>${einEsc(r.governorate || '—')} — ${einEsc(r.city || '—')}</span></div>
        <div class="field full"><b>الشارع / العنوان التفصيلي</b><span>${einEsc(r.address || '—')}</span></div>
        ${r.official ? `<div class="field full"><b>المشكو في حقه</b><span>${einEsc(r.official)}</span></div>` : ''}
        <div class="field full"><b>وصف البلاغ</b><span>${einEsc(r.description || 'لا يوجد وصف إضافي')}</span></div>
        ${r.lat != null && r.lng != null ? `<div class="field full"><b>إحداثيات الخريطة</b><span dir="ltr">${Number(r.lat).toFixed(5)}, ${Number(r.lng).toFixed(5)}</span></div>` : ''}
        ${r.dueAt ? `<div class="field"><b>الموعد النهائي للمعالجة</b><span>${einEsc(einFormatDate(r.dueAt))}</span></div>` : ''}
        ${r.createdAt ? `<div class="field"><b>تاريخ الإرسال</b><span>${einEsc(einFormatDate(r.createdAt))}</span></div>` : ''}
      </div>

      ${photosHtml}
      ${logHtml}
    </div>`;

  openEinPrintSheet(`تقرير عين البلد - ${r.code || ''}`, body);
};

window.downloadEinSummaryPDF = function (items, subtitle) {
  const total = items.length;
  const openCount = items.filter(x => !['resolved', 'verified', 'rejected'].includes(x.rawStatus)).length;
  const doneCount = items.filter(x => ['resolved', 'verified'].includes(x.rawStatus)).length;
  const rejCount = items.filter(x => x.rawStatus === 'rejected').length;

  const rowsHtml = items.map(x => `
    <tr>
      <td dir="ltr" style="font-family:Poppins,sans-serif;font-weight:700">${einEsc(x.code)}</td>
      <td>${einEsc(x.gov)} / ${einEsc(x.city)}</td>
      <td>${einEsc(x.type)}</td>
      <td>${einEsc(x.status)}</td>
      <td>${einEsc(x.address)}</td>
      <td>${einEsc(einFormatDate(x.date))}</td>
    </tr>`).join('');

  const body = `
    <div class="head">
      <div class="brand">
        ${EIN_LOGO_SVG}
        <div>
          <h1>عين البلد</h1>
          <small>${einEsc(subtitle || 'ملخص جميع البلاغات')}</small>
        </div>
      </div>
      <div class="code-pill">${total} بلاغ</div>
    </div>
    <div class="content">
      <div class="grid" style="grid-template-columns:repeat(4,1fr);">
        <div class="field"><b>إجمالي البلاغات</b><span>${total}</span></div>
        <div class="field"><b>مفتوحة / جارية</b><span>${openCount}</span></div>
        <div class="field"><b>تم الحل</b><span>${doneCount}</span></div>
        <div class="field"><b>مرفوضة / لم تثبت</b><span>${rejCount}</span></div>
      </div>
      <table>
        <thead>
          <tr><th>الكود</th><th>المكان</th><th>النوع</th><th>الحالة</th><th>العنوان</th><th>التاريخ</th></tr>
        </thead>
        <tbody>${rowsHtml || '<tr><td colspan="6" style="text-align:center">لا توجد بلاغات</td></tr>'}</tbody>
      </table>
    </div>`;

  openEinPrintSheet('ملخص بلاغات عين البلد', body);
};
