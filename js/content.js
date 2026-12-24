import { WOODS, PATTERNS } from './textures.js?v=4';

export const ROOM_SIZE = 17;
export const ROOMS = [
  {
    id: 'restaurare', name: 'Sala Restaurării', kicker: 'Camera 04 · Înainte / după', gx: -1, gz: -1,
    floor: { base: '#8a5a33', pattern: 'mozaic' }, wall: '#e6d3b8',
    text: 'Parchetul vechi nu trebuie aruncat. Aici vezi cum rașchetarea, chituirea și finisajul îl readuc la viață.',
    posters: [
      { title: 'De la obosit, la strălucitor', subtitle: 'Rașchetare profesională', body: 'Mai multe treceri, granulații succesive, chituire rosturi și lac sau ulei profesional.', base: '#8a5a33', pattern: 'mozaic' },
      { title: 'Minim de praf', subtitle: 'Aspirare industrială', body: 'Utilajele cu aspirare puternică reduc mult praful față de metodele clasice.', base: '#77563c', pattern: 'drept' }
    ]
  },
  {
    id: 'galeria', name: 'Galeria Modelelor', kicker: 'Camera 02 · Atinge exponatele', gx: 0, gz: -1,
    floor: { base: '#b98a58', pattern: 'herringbone' }, wall: '#3a2a1e', dark: true,
    text: 'Apasă pe podea sau pe exponate și schimbă lemnul și modelul de montaj chiar sub picioarele tale.',
    posters: [
      { title: 'Herringbone', subtitle: 'Semnătura casei', body: 'Osul de pește transformă podeaua în piesa centrală a camerei.', base: '#b98a58', pattern: 'herringbone', dark: true },
      { title: 'Chevron', subtitle: 'Ritm și direcție', body: 'Vârfurile în V dau mișcare holurilor și livingurilor lungi.', base: '#68452f', pattern: 'chevron', dark: true },
      { title: 'Versailles', subtitle: 'Aer de palat', body: 'Panouri geometrice pentru spații generoase și finisaje premium.', base: '#9a5a3c', pattern: 'versailles', dark: true }
    ]
  },
  {
    id: 'salon', name: 'Salonul Încrederii', kicker: 'Camera 05 · Oamenii', gx: 1, gz: -1,
    floor: { base: '#9a5a3c', pattern: 'versailles' }, wall: '#ead9bd',
    text: 'Peste 25 de ani de experiență, 900+ proiecte și lucrări care vin mai ales din recomandări.',
    posters: [
      { title: '25+ ani experiență', subtitle: 'Vasile Doncila', body: 'De la șape dificile până la parchet vechi foarte degradat, am întâlnit majoritatea situațiilor posibile.', base: '#9a5a3c', pattern: 'versailles' },
      { title: 'Garanție pentru manoperă', subtitle: 'Lucrăm ca acasă', body: 'Atenție la detalii, curățenie și respect pentru programul dumneavoastră.', base: '#b98a58', pattern: 'drept' }
    ]
  },
  {
    id: 'lemnului', name: 'Sala Lemnului', kicker: 'Camera 01 · Tipuri de parchet', gx: -1, gz: 0,
    floor: { base: '#a97443', pattern: 'drept' }, wall: '#f0e3cb',
    text: 'Masiv, stratificat, laminat sau Herringbone: patru caractere, patru exponate de atins cu privirea.',
    posters: [
      { title: 'Parchet masiv', subtitle: 'Premium · 80–120 lei/m²', body: 'Lemn adevărat, refinisabil de mai multe ori. O podea pentru o viață.', base: '#8a5a33', pattern: 'drept' },
      { title: 'Parchet stratificat', subtitle: 'Echilibru · 50–80 lei/m²', body: 'Strat nobil de lemn și stabilitate, inclusiv pe încălzire în pardoseală.', base: '#c49a68', pattern: 'drept' },
      { title: 'Parchet laminat', subtitle: 'Rapid · 35–50 lei/m²', body: 'Renovare rapidă și buget controlat, cu grijă la detaliile de finisaj.', base: '#b7a58e', pattern: 'drept' }
    ]
  },
  {
    id: 'hol', name: 'Holul de Intrare', kicker: 'Holul principal', gx: 0, gz: 0,
    floor: { base: '#96653a', pattern: 'herringbone' }, wall: '#e9dcc6',
    text: 'Alege o ușă și intră în prima cameră a expoziției. Fiecare ușă se deschide spre o lume a parchetului.',
    posters: [
      { title: 'Casa Parchetului', subtitle: 'Expoziție deschisă', body: 'Nu citi un site. Plimbă-te prin el, cameră cu cameră.', base: '#96653a', pattern: 'herringbone', dark: true },
      { title: 'București și Ilfov', subtitle: '25+ ani · 900+ proiecte', body: 'Montaj și recondiționare parchet la standarde premium.', base: '#b98a58', pattern: 'chevron' }
    ]
  },
  {
    id: 'atelier', name: 'Atelierul', kicker: 'Camera 03 · Servicii și proces', gx: 1, gz: 0,
    floor: { base: '#77563c', pattern: 'chevron' }, wall: '#e2d0b2',
    text: 'Aici se întâmplă magia: măsurători, verificarea șapei, montaj, rașchetare și finisaj.',
    posters: [
      { title: 'Verificăm șapa', subtitle: 'Înainte de montaj', body: 'Umiditate și planeitate măsurate cu aparat profesional, nu ghicite.', base: '#77563c', pattern: 'chevron' },
      { title: 'Deviz clar', subtitle: 'Fără costuri ascunse', body: 'Etapele, durata și costurile explicate înainte de lucrare.', base: '#b98a58', pattern: 'herringbone' }
    ]
  },
  {
    id: 'ghid', name: 'Ghidul Cumpărătorului', kicker: 'Camera 06 · Sfaturi utile', gx: -1, gz: 1,
    floor: { base: '#d9c7a9', pattern: 'drept' }, wall: '#f3e7d2',
    text: 'Tot ce trebuie să întrebi înainte să cumperi parchetul, scris pe pereții acestei camere.',
    posters: [
      { title: 'Umiditatea șapei', subtitle: 'Întrebarea nr. 1', body: 'Sub 2% la ciment, sub 0,5% la anhidrit. Măsurăm înainte de montaj.', base: '#d9c7a9', pattern: 'drept' },
      { title: 'Încălzire în pardoseală?', subtitle: 'Alege compatibil', body: 'Stratificat sau laminat potrivit, cu respectarea temperaturii maxime admise.', base: '#b98a58', pattern: 'herringbone' },
      { title: 'Rost de dilatație', subtitle: 'Detaliul invizibil', body: 'Lemnul respiră. Spațiul de la pereți previne umflarea și scârțâitul.', base: '#68452f', pattern: 'chevron' }
    ]
  },
  {
    id: 'deviz', name: 'Biroul Devizului', kicker: 'Camera 07 · Calculator și cerere', gx: 0, gz: 1,
    floor: { base: '#68452f', pattern: 'herringbone' }, wall: '#33241a', dark: true,
    text: 'Alege lucrarea și suprafața, primești un interval orientativ și ne trimiți cererea de deviz exact.',
    posters: [
      { title: 'Deviz clar', subtitle: 'Înainte de lucrare', body: 'Fără costuri ascunse. Vizita la fața locului stabilește prețul exact.', base: '#68452f', pattern: 'herringbone', dark: true },
      { title: 'Sună echipa', subtitle: '0742 702 929', body: 'Trimite poze cu pardoseala și suprafața aproximativă pentru o estimare rapidă.', base: '#b98a58', pattern: 'drept', dark: true }
    ]
  },
  {
    id: 'contact', name: 'Ieșirea & Contact', kicker: 'Ușa rămâne deschisă', gx: 1, gz: 1,
    floor: { base: '#b98a58', pattern: 'versailles' }, wall: '#ead9bd',
    text: 'Ne găsești ușor: telefon, email, hartă și zona de lucru București și Ilfov.',
    posters: [
      { title: '0742 702 929', subtitle: 'Telefon direct', body: 'Programare rapidă pentru vizită, măsurători și deviz.', base: '#b98a58', pattern: 'versailles' },
      { title: 'București și Ilfov', subtitle: 'Zona de lucru', body: 'Apartamente, case și spații comerciale.', base: '#8a5a33', pattern: 'herringbone' }
    ]
  }
];
const POSTER_PHOTOS = {
  hol: ['living', 'samples'], lemnului: ['samples', 'living', 'samples'],
  galeria: ['living', 'samples', 'living'], atelier: ['craftsman', 'samples'],
  restaurare: ['craftsman', 'craftsman'], salon: ['living', 'craftsman'],
  ghid: ['samples', 'living', 'samples'], deviz: ['living', 'samples'],
  contact: ['window', 'living']
};
for (const room of ROOMS) {
  room.posters.forEach((p, i) => { p.photo = (POSTER_PHOTOS[room.id] || ['living'])[i % 2]; });
  room.center = { x: room.gx * ROOM_SIZE, z: room.gz * ROOM_SIZE };
}
export const roomById = Object.fromEntries(ROOMS.map(r => [r.id, r]));
export const TOUR_ORDER = ['hol', 'lemnului', 'galeria', 'atelier', 'restaurare', 'salon', 'ghid', 'deviz', 'contact'];

export function esc(v) {
  return String(v == null ? '' : v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
function money(v) {
  return new Intl.NumberFormat('ro-RO', { maximumFractionDigits: 0 }).format(Math.round(v)) + ' lei';
}
function parsePrice(item) {
  const nums = String(item.value).match(/\d+(?:[.,]\d+)?/g) || [];
  return {
    label: item.label,
    min: nums.length ? Number(nums[0].replace(',', '.')) : 0,
    max: nums.length > 1 ? Number(nums[1].replace(',', '.')) : (nums.length ? Number(nums[0].replace(',', '.')) : 0),
    unit: /\/ml/.test(item.value) ? 'ml' : 'm²',
    raw: item.value
  };
}

export function drawerHTML(room, config) {
  const services = config.services?.items || [];
  const pricing = config.pricing?.items || [];
  const benefits = config.benefits?.items || [];
  const testimonials = config.testimonials?.items || [];
  const faq = config.faq?.items || [];
  const contact = config.contact || {};
  let html = `<p>${esc(room.text)}</p>`;

  if (room.id === 'hol') {
    html += `<div class="info-card"><strong>Cum te plimbi:</strong> trage cu mouse-ul ca să privești în jur, apasă pe uși ca să intri în camere, mergi cu WASD / săgeți, dă scroll ca să înaintezi sau apasă pe podea ca să mergi acolo.</div>
    <h3>Camerele expoziției</h3><ul>${ROOMS.filter(r => r.id !== 'hol').map(r => `<li><button type="button" class="chip" data-go-room="${r.id}">${esc(r.name)}</button></li>`).join('')}</ul>`;
  }
  if (room.id === 'lemnului') {
    html += `<h3>Exponatele</h3>` + services.slice(0, 4).map(s => `
      <div class="info-card"><strong>${esc(s.title)}</strong><br>${esc(s.description)}<br><strong>${esc(s.price)}</strong></div>`).join('') +
      `<div class="info-card"><strong>Scris pe perete:</strong> nu cumpăra doar după culoare. Întreabă de umiditatea șapei, grosimea stratului nobil, compatibilitatea cu încălzirea în pardoseală și rostul de dilatație.</div>`;
  }
  if (room.id === 'galeria') {
    html += `<h3>Schimbă podeaua camerei</h3><p>Alege lemnul și modelul. Podeaua din Galerie se transformă imediat, sub picioarele tale.</p>
      <strong>1 · Lemnul</strong><div class="chip-row" id="woodChips">${WOODS.map(w => `<button type="button" class="chip" data-wood="${w.id}" aria-pressed="false"><i class="dot-${w.id}"></i>${esc(w.name)}</button>`).join('')}</div>
      <strong>2 · Modelul de montaj</strong><div class="chip-row" id="patternChips">${PATTERNS.map(p => `<button type="button" class="chip" data-pattern="${p.id}" aria-pressed="false">${esc(p.name)}</button>`).join('')}</div>
      <div class="info-card" id="galleryAdvice"><strong>Sfatul meșterului:</strong> Herringbone cere trasarea axelor, simetrie perfectă și lipire integrală.</div>
      <button type="button" class="drawer-cta" data-go-room="deviz">Vreau modelul acesta — cere deviz</button>`;
  }
  if (room.id === 'atelier') {
    html += `<h3>Servicii</h3>` + services.map(s => `
      <div class="info-card"><strong>${esc(s.title)}</strong><br>${esc(s.description)}
      <ul>${(s.details || []).map(d => `<li>${esc(d)}</li>`).join('')}</ul><strong>${esc(s.price)}</strong></div>`).join('') +
      `<h3>Traseul lucrării</h3><ol><li>Vizită și măsurători</li><li>Verificarea șapei</li><li>Deviz clar</li><li>Montaj / rașchetare cu aspirare</li><li>Finisaj, plinte și profile</li><li>Predare și garanție pentru manoperă</li></ol>`;
  }
  if (room.id === 'restaurare') {
    html += `<div class="info-card"><strong>Rașchetare + chituire + lăcuire:</strong> de la 70–110 lei/m² manoperă, fără materiale de finisaj.</div>
      <h3>Cum readucem parchetul la viață</h3><ul>
      <li>Rașchetare în mai multe treceri, cu granulații succesive.</li>
      <li>Chituire rosturi și stabilizarea zonelor slăbite.</li>
      <li>Lac poliuretanic, pe bază de apă sau ulei profesional.</li>
      <li>Utilaje cu aspirare industrială, pentru minim de praf.</li></ul>
      <p>Orientativ, pentru 50–60 m² sunt necesare 2–3 zile lucrătoare, inclusiv uscarea dintre straturi.</p>`;
  }
  if (room.id === 'salon') {
    html += `<h3>De ce echipa Vasile Doncila</h3>` + benefits.map(b => `
      <div class="info-card"><strong>${esc(b.icon || '')} ${esc(b.title)}</strong><br>${esc(b.description)}</div>`).join('') +
      `<h3>Ce spun clienții</h3>` + testimonials.map(t => `
      <div class="info-card">„${esc(t.text)}”<br><strong>${esc(t.name)}</strong> · ${esc(t.location)}</div>`).join('');
  }
  if (room.id === 'ghid') {
    html += `<h3>Întrebări de pus înainte de cumpărare</h3>` + faq.map(f => `
      <div class="info-card"><strong>${esc(f.question)}</strong><br>${esc(f.answer)}</div>`).join('');
  }
  if (room.id === 'deviz') {
    html += `<h3>Calculator orientativ de manoperă</h3>
      <label for="calcService">Tipul lucrării</label>
      <select id="calcService">${pricing.map(p => `<option value="${esc(p.label)}">${esc(p.label)}</option>`).join('')}</select>
      <label for="calcArea">Suprafață estimată: <output id="calcAreaOut">50 m²</output></label>
      <input type="range" id="calcArea" min="5" max="300" value="50">
      <div class="calc-result"><small>Interval orientativ · manoperă</small><strong id="calcResult">—</strong><p id="calcNote"></p></div>
      <h3>Tarife orientative</h3>${pricing.map(p => `<div class="price-row"><span>${esc(p.label)}</span><strong>${esc(p.value)}</strong></div>`).join('')}
      <p>${esc(config.pricing?.note || '')}</p>
      <h3>Cere devizul exact</h3>
      <form id="quoteForm" method="POST" novalidate>
        <input type="hidden" name="_subject" value="Cerere deviz nouă - Casa Parchetului 3D">
        <label for="qName">Nume complet *</label><input id="qName" name="name" autocomplete="name" required>
        <label for="qPhone">Telefon *</label><input id="qPhone" name="phone" type="tel" autocomplete="tel" required>
        <label for="qEmail">Email</label><input id="qEmail" name="email" type="email" autocomplete="email">
        <label for="qMessage">Despre lucrare *</label><textarea id="qMessage" name="message" rows="5" required placeholder="Ex.: apartament 3 camere, aproximativ 55 m², montaj parchet stratificat..."></textarea>
        <label class="gdpr"><input id="qGdpr" type="checkbox" required><span>Sunt de acord ca datele să fie folosite strict pentru a fi contactat în legătură cu cererea mea.</span></label>
        <div id="formMsg"></div>
        <button class="drawer-cta" type="submit">Trimite cererea de deviz</button>
      </form>`;
  }
  if (room.id === 'contact') {
    html += `<a class="contact-big" href="tel:${esc(contact.phone || '+40742702929')}"><small>Telefon</small><strong>${esc(contact.phoneLabel || '+40 742 702 929')}</strong><span>Apasă pentru apel direct</span></a>
      <div class="info-card"><strong>Email:</strong> <a href="mailto:${esc(contact.email || '')}">${esc(contact.email || '')}</a><br>
      <strong>Zona de lucru:</strong> ${esc(contact.area || 'București și Ilfov')}<br>
      <strong>Experiență:</strong> 25+ ani · 900+ proiecte · garanție pentru manoperă</div>
      ${contact.googleMapsEmbedUrl ? `<iframe class="map-frame" title="Hartă zona de lucru" loading="lazy" src="${esc(contact.googleMapsEmbedUrl)}"></iframe>` : ''}`;
  }
  html += `<a class="drawer-cta" href="tel:+40742702929">☎ Sună echipa: 0742 702 929</a>`;
  return html;
}

export function bindDrawer(room, config, callbacks) {
  document.querySelectorAll('[data-go-room]').forEach(btn => {
    btn.addEventListener('click', () => callbacks.goRoom(btn.getAttribute('data-go-room')));
  });
  if (room.id === 'galeria') {
    const advice = {
      drept: 'Clasic și liniștit. Direcția plăcilor poate lungi vizual camera.',
      herringbone: 'Modelul-vedetă. Cere trasarea axelor, simetrie perfectă și lipire integrală.',
      chevron: 'Vârfurile în V dau ritm și direcție, dar cer tăieturi foarte precise.',
      mozaic: 'Textură bogată, cu aer de casă veche restaurată.',
      versailles: 'Panouri geometrice cu aer de palat, pentru spații generoase.'
    };
    const sync = () => {
      document.querySelectorAll('[data-wood]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.wood === callbacks.gallery.wood.id)));
      document.querySelectorAll('[data-pattern]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.pattern === callbacks.gallery.pattern.id)));
      const box = document.getElementById('galleryAdvice');
      if (box) box.innerHTML = `<strong>Sfatul meșterului:</strong> ${esc(advice[callbacks.gallery.pattern.id])}`;
    };
    document.querySelectorAll('[data-wood]').forEach(b => b.addEventListener('click', () => {
      callbacks.setGallery(WOODS.find(w => w.id === b.dataset.wood), callbacks.gallery.pattern); sync();
    }));
    document.querySelectorAll('[data-pattern]').forEach(b => b.addEventListener('click', () => {
      callbacks.setGallery(callbacks.gallery.wood, PATTERNS.find(p => p.id === b.dataset.pattern)); sync();
    }));
    sync();
  }
  if (room.id === 'deviz') {
    const items = (config.pricing?.items || []).map(parsePrice);
    const select = document.getElementById('calcService');
    const area = document.getElementById('calcArea');
    const update = () => {
      if (!select || !area || !items.length) return;
      const item = items[select.selectedIndex] || items[0];
      const qty = Number(area.value);
      document.getElementById('calcAreaOut').textContent = `${qty} ${item.unit}`;
      document.getElementById('calcResult').textContent = `${money(item.min * qty)} – ${money(item.max * qty)}`;
      document.getElementById('calcNote').textContent = `${item.label} · ${item.raw} Estimare orientativă, fără materiale.`;
    };
    select?.addEventListener('change', update);
    area?.addEventListener('input', update);
    update();
    const form = document.getElementById('quoteForm');
    if (form && config.formspree?.endpoint) form.action = config.formspree.endpoint;
    form?.addEventListener('submit', async (event) => {
      event.preventDefault();
      const msg = document.getElementById('formMsg');
      const name = document.getElementById('qName').value.trim();
      const phone = document.getElementById('qPhone').value.trim();
      const email = document.getElementById('qEmail').value.trim();
      const message = document.getElementById('qMessage').value.trim();
      const errors = [];
      if (name.length < 2) errors.push('Completează numele.');
      if (!/^[+0-9][0-9\s().-]{7,}$/.test(phone)) errors.push('Completează un telefon valid.');
      if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('Emailul nu pare valid.');
      if (message.length < 10) errors.push('Spune-ne pe scurt despre lucrare.');
      if (!document.getElementById('qGdpr').checked) errors.push('Este necesar acordul de contactare.');
      if (errors.length) {
        msg.innerHTML = `<div class="form-msg error">${errors.map(esc).join('<br>')}</div>`;
        return;
      }
      const button = form.querySelector('button[type="submit"]');
      button.disabled = true; button.textContent = 'Se trimite…';
      try {
        const data = new FormData(form);
        if (items.length && select) {
          const item = items[select.selectedIndex];
          data.append('estimare_calculator', `${item.label}, ${area.value} ${item.unit}, ${document.getElementById('calcResult').textContent}`);
        }
        const res = await fetch(form.action, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!res.ok) throw new Error('send failed');
        form.reset(); update();
        msg.innerHTML = '<div class="form-msg success">Mesajul a fost trimis. Vă mulțumim! Vă vom contacta în cel mai scurt timp.</div>';
      } catch {
        msg.innerHTML = '<div class="form-msg error">Mesajul nu a putut fi trimis online. Sună-ne direct la <a href="tel:+40742702929">0742 702 929</a>.</div>';
      } finally {
        button.disabled = false; button.textContent = 'Trimite cererea de deviz';
      }
    });
  }
}
