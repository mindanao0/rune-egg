import {parse, apply, fresh, restore, xp, level, need, form, LINES} from './rules.js';

const KEY = 'rune-egg';
const NAMES = {egg: 'Rune Egg', pyx: 'Pyx', kael: 'Kael', kairo: 'Kairo', strykon: 'Strykon', voltrax: 'Voltrax',
  brakk: 'Brakk', gorvan: 'Gorvan', magnark: 'Magnark', vesk: 'Vesk', noctra: 'Noctra', nyxar: 'Nyxar'};
const PATHS = {kairo: ['วิถีแห่งฟากฟ้า', 'ปีกและสายฟ้า'], brakk: ['วิถีแห่งขุนเขา', 'หินผาและลาวา'], vesk: ['วิถีแห่งราตรี', 'จันทร์เสี้ยวและใบมีด']};

let save = fresh(), view = 'home', gained = 0;
try { save = restore(localStorage.getItem(KEY)); } catch {}

const app = document.getElementById('app');
const esc = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const num = n => n.toLocaleString('en-US');
const img = (f, cls = 'pet') => `<img class="${cls}" src="art/${f}.gif" alt="${NAMES[f]}">`;
const bar = (v, max) => `<div class="bar"><i style="width:${Math.min(100, Math.max(0, v / max * 100))}%"></i></div>`;
const btn = (act, label, cls = '') => `<button class="panel ${cls}" data-act="${act}">${label}</button>`;

function store() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); return true; } catch { return false; }
}

function sync() {
  const totals = parse(location.hash);
  if (!totals) return;
  const before = xp(save);
  save = apply(save, totals);
  gained = xp(save) - before;
  // drop the numbers from the address bar once they are safely saved
  if (store()) history.replaceState(null, '', location.pathname + location.search);
  view = 'home';
}

const HOWTO = `<p>เปิดแอป Shortcuts บน iPhone แล้วรัน Shortcut ของคุณ เกมจะเปิดพร้อมเวลาออกกำลังกายและจำนวนก้าว</p>`;

function screen() {
  const points = xp(save), L = level(points), f = form(L, save.path);
  if (view === 'tree') return tree(f);
  if (view === 'help') return `<main class="full"><h1>วิธีส่งข้อมูล</h1>${HOWTO}
    <p class="note">ยอดที่ส่งมา: ออกกำลังกาย ${num(save.min)} นาที, ${num(save.steps)} ก้าว<br>1 นาที = 10 XP และ 1,000 ก้าว = 20 XP</p>
    ${btn('home', 'กลับ', 'main')}${btn('reset', 'เริ่มใหม่ด้วยไข่ใบใหม่')}</main>`;
  if (L === 0) return `<div class="scene"><header><div><h1>ไข่ใบแรกของคุณ</h1><p>ได้ยินเสียงหัวใจดัง ตุ้บ ตุ้บ</p></div></header>
    ${img('egg')}<img class="nest" src="art/nest.png" alt=""></div>
    <main><div class="row"><h2>${num(points)} XP</h2><span>จาก ${need(1)}</span></div>${bar(points, need(1))}
    ${points ? `<p>อีก ${need(1) - points} XP ไข่จะฟัก</p>` : HOWTO}${btn('help', 'วิธีส่งข้อมูล')}</main>`;
  if (!save.name) return `<div class="scene"><header><div><h1>ฟักแล้ว!</h1><p>น้องจำเสียงหัวใจคุณได้</p></div></header>
    ${img('pyx')}<img class="nest" src="art/nest.png" alt=""></div>
    <main><form><label for="name">ตั้งชื่อให้น้อง</label><input class="panel" id="name" maxlength="16" required autocomplete="off">
    <button class="panel main">เริ่มเลี้ยงเลย</button></form></main>`;
  if (L >= 15 && !save.path) return `<main class="full"><h1>เลือกวิถีของ ${esc(save.name)}</h1><p>เลือกได้ครั้งเดียว เปลี่ยนไม่ได้</p>
    ${Object.keys(LINES).map(k => `<button class="panel path" data-act="path" data-path="${k}"><span>${img(k, '')}</span><div><b>${NAMES[k]}</b><br>${PATHS[k][0]}<br><small>${PATHS[k][1]}</small></div></button>`).join('')}</main>`;
  if (f !== save.seen) return `<div class="scene"><header><div><p>${esc(save.name)} วิวัฒนาการเป็น</p><h1>${NAMES[f]}</h1></div></header>${img(f)}</div>
    <main>${btn('seen', 'ยอดเยี่ยม!', 'main')}</main>`;
  const next = [5, 15, 30, 50].find(n => n > L);
  return `<div class="scene"><header><div><h1>${esc(save.name)}</h1><p>${NAMES[f]}</p></div><div class="tag">LV ${L}</div></header>${img(f)}</div>
    <main>${gained > 0 ? `<h2>รอบนี้ได้ +${num(gained)} XP</h2>` : ''}
    ${L < 50 ? `<div class="row"><span>ไป LV ${L + 1}</span><span>${num(points - need(L))}/${num(need(L + 1) - need(L))} XP</span></div>${bar(points - need(L), need(L + 1) - need(L))}
    <p class="note">ร่างต่อไปที่ LV ${next}</p>` : '<p>เลเวลสูงสุดแล้ว</p>'}
    <div class="row"><span>ออกกำลังกาย ${num(save.min)} นาที</span><span>${num(save.steps)} ก้าว</span></div>
    ${btn('tree', 'ผังวิวัฒนาการ', 'main')}${btn('help', 'วิธีส่งข้อมูล')}</main>`;
}

function tree(now) {
  const cell = f => `<figure class="panel ${f === now ? 'now' : ''}">${img(f, '')}<figcaption>${NAMES[f]}</figcaption></figure>`;
  return `<main class="full"><h1>ผังวิวัฒนาการ</h1><div class="tree">${['egg', 'pyx', 'kael'].map(cell).join('')}</div>
    <p class="note">ไข่ฟักที่ 300 XP, Kael ที่ LV 5</p>
    <div class="row">${Object.values(PATHS).map(p => `<span class="note">${p[0].replace('วิถีแห่ง', '')}</span>`).join('')}</div>
    <div class="tree">${[0, 1, 2].flatMap(i => Object.values(LINES).map(line => cell(line[i]))).join('')}</div>
    <p class="note">แถวบนถึงล่าง: LV 15, 30, 50</p>${btn('home', 'กลับ', 'main')}</main>`;
}

const render = () => { app.innerHTML = screen(); };

app.addEventListener('click', e => {
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const act = b.dataset.act;
  if (act === 'path') save.path = b.dataset.path;
  else if (act === 'seen') save.seen = form(level(xp(save)), save.path);
  else if (act === 'reset') {
    if (!confirm('ลบน้องตัวนี้แล้วเริ่มจากไข่ใหม่? ต้องเปลี่ยนวันเริ่มใน Shortcut เป็นวันนี้ด้วย')) return;
    save = fresh(); gained = 0; view = 'home';
  } else view = act;
  store(); render(); scrollTo(0, 0);
});
app.addEventListener('submit', e => {
  e.preventDefault();
  const name = e.target.querySelector('input').value.trim();
  if (!name) return;
  save.name = name; save.seen = 'pyx';
  store(); render();
});
addEventListener('hashchange', () => { sync(); render(); });
sync();
render();
