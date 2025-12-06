document.addEventListener('DOMContentLoaded', async () => {
  try {
    const data = await loadCVData();  
    initCV(data);
  } catch (err) {
    console.error('CV andmete laadimine ebaõnnestus:', err);
    showLoadError('Andmete laadimine ebaõnnestus.');
  }
  enablePhotoGallery();
});

async function loadCVData() {
  if (location.protocol === 'http:' || location.protocol === 'https:') {
    const res = await fetch('./cvData.json', { cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }
  await loadScript('./cvData_fallback.js');
  if (!window.cvDataFallback) throw new Error('cvData_fallback.js ei seadnud window.cvDataFallback');
  return window.cvDataFallback;
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = reject;
    document.head.appendChild(s);
  });
}

function showLoadError(msg) {
  const main = document.querySelector('main');
  if (!main) return;
  const note = document.createElement('div');
  note.style.margin = '1rem 0';
  note.style.color = 'crimson';
  note.textContent = msg;
  main.prepend(note);
}

function byId(id){ return document.getElementById(id); }

function initCV(data) {
  document.querySelector('.name-first').textContent = data.profile.first_name || '';
  document.querySelector('.name-last').textContent  = data.profile.last_name || '';
  byId('subtitleText').textContent = data.profile.subtitle || 'Curriculum Vitae';

  const photo = byId('profilePhoto');
  if (data.profile.photo) photo.src = data.profile.photo;
  photo.alt = `${data.profile.first_name} ${data.profile.last_name} – profiilifoto`;

  byId('summaryText').textContent = data.profile.summary || '';

  const phoneText = byId('phoneText');
  const phoneLink = byId('phoneLink');
  phoneText.textContent = data.contacts.phone || '';
  phoneLink.href = data.contacts.phone ? `tel:${(data.contacts.phone || '').replace(/\s+/g,'')}` : '#';

  const emailText = byId('emailText');
  const emailLink = byId('emailLink');
  emailText.textContent = data.contacts.email || '';
  emailLink.href = data.contacts.email ? `mailto:${data.contacts.email}` : '#';

  byId('locationText').textContent = data.contacts.location || '';

  const personalList = byId('personalList');
  personalList.innerHTML = '';
  (data.personal || []).forEach(item => {
    const li = document.createElement('li');
    li.innerHTML = `<span>${item.label}</span><span>${item.value}</span>`;
    personalList.appendChild(li);
  });

  const languagesList = byId('languagesList');
  languagesList.innerHTML = '';
  (data.languages || []).forEach(lang => {
    const li = document.createElement('li');
    li.innerHTML = `<strong>${lang.name}</strong> (${lang.level})`;
    languagesList.appendChild(li);
  });

  byId('drivingLicenseText').textContent = data.driving_license || '';

  const hobbiesList = byId('hobbiesList');
  hobbiesList.innerHTML = '';
  (data.hobbies || []).forEach(hobby => {
    const li = document.createElement('li');
    li.textContent = hobby;
    hobbiesList.appendChild(li);
  });

  const expWrap = byId('experienceTimeline');
  expWrap.innerHTML = '';
  (data.experience || []).forEach(e => {
    expWrap.insertAdjacentHTML('beforeend', `
      <article class="tl-item">
        <div class="tl-left">
          <div class="years">${e.years}</div>
          <div class="place">${e.place || ''}</div>
        </div>
        <div class="tl-rail"><span class="dot"></span></div>
        <div class="tl-right">
          <h3 class="role">${e.role}</h3>
          <div class="org">${e.org || ''}</div>
        </div>
      </article>
    `);
  });

  const eduWrap = byId('educationTimeline');
  eduWrap.innerHTML = '';
  (data.education || []).forEach(ed => {
    eduWrap.insertAdjacentHTML('beforeend', `
      <article class="tl-item">
        <div class="tl-left">
          <div class="years">${ed.years}</div>
          <div class="place">${ed.place || ''}</div>
        </div>
        <div class="tl-rail"><span class="dot"></span></div>
        <div class="tl-right">
          <h3 class="role">${ed.school}</h3>
          ${ed.program ? `<div class="org">${ed.program}</div>` : ''}
        </div>
      </article>
    `);
  });

  const skillsList = byId('skillsList');
  skillsList.innerHTML = '';
  (data.skills || []).forEach(skill => {
    const li = document.createElement('li');
    li.textContent = skill;
    skillsList.appendChild(li);
  });

  byId('quoteText').textContent = data.quote || '';
  byId('quoteDate').textContent = data.quote_date || '';
}

function enablePhotoGallery() {
  const img = byId('profilePhoto');
  if (!img) return;

  const images = ['pilt.jpg', 'pilt2.jpg', 'pilt3.jpg'];
  let i = 1;

  images.forEach(n => { const p = new Image(); p.src = 'images/' + n; });

  img.addEventListener('click', () => {
    img.classList.add('is-fading'); 
    setTimeout(() => {
      img.src = 'images/' + images[i];
      i = (i + 1) % images.length;
      img.classList.remove('is-fading'); 
    }, 300);
  });
}
