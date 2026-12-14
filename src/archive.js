import '@fontsource-variable/manrope';
import '@fontsource/ibm-plex-mono/latin-600.css';
import './archive.css';
import './landing.css';
import './site-policy.css';
import { site, staff } from './config.ts';
import { copy } from './locales.ts';
import { rulebook } from './rulebook.js';
import { archiveCounts, elapsedDays, nationMatches, newest, recordGroups } from './archive-model.js';
import { wireMap } from './archive-map.js';
import { wireEventCountdowns } from './events.js';
import { startWarAlert } from './war-alert.js';
import { startSiteSound } from './site-sound.js';
import scheduledEvents from '../data/events.json';
import nations from '../data/nations.json';
import diplomacy from '../data/diplomacy.json';
import conflicts from '../data/conflicts.json';
import timeline from '../data/timeline.json';
import map from '../data/maps.json';
import sources from '../data/sources.json';
import words from '../data/interface.json';

const data = { nations, diplomacy, conflicts, timeline, map };
const records = new Map(recordGroups.flatMap(group => data[group].map(record => [record.id, { group, record }])));
const nav = ['overview', 'rules', 'staff', 'events', 'map', 'archives', 'nations', 'diplomacy', 'conflicts', 'timeline'];
const navLabels = { rules: 'navRules', events: 'navEvents', timeline: 'navTimeline' };
const main = document.querySelector('#content');
const launchDemo = import.meta.env.DEV && new URLSearchParams(location.search).has('launch-demo');
let events = scheduledEvents;
let launchPlayed;
let language = 'cs';
let disposeMap;
let disposeEvents;
let disposeIsland;
let panoramaPaused = false;
let copyTimer;
const motion = document.querySelector('#motion');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function labelMotion() {
  const label = t(panoramaPaused ? 'resume' : 'pause');
  motion.dataset.paused = String(panoramaPaused);
  motion.setAttribute('aria-label', label);
  motion.title = label;
}
try { if (localStorage.getItem('albatros-language') === 'en') language = 'en'; } catch { /* Optional storage. */ }

const t = key => words[key]?.[language === 'en' ? 0 : 1] ?? key;
const local = value => typeof value === 'string' || typeof value === 'number' ? value : value?.[language] ?? t('unknown');
const escape = value => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const asset = path => import.meta.env.BASE_URL + path;
const sound = startSiteSound(document.querySelector('#site-sound'), asset('clock-tick.wav'), asset('launch-sound.mp3'), asset('defcon-alarm.mp3'));
const renderWarAlert = startWarAlert(asset('war-status.json'), sound.warCue);
const url = (group, id) => '#' + group + (id ? '/' + encodeURIComponent(id) : '');
const link = (group, id, label, style = '') => '<a class="' + escape(style) + '" href="' + url(group, id) + '">' + escape(label) + '</a>';
const heading = (title, intro = '') => '<header class="page-heading"><h1>' + escape(title) + '</h1>' + (intro ? '<p>' + escape(intro) + '</p>' : '') + '</header>';
const date = value => value ? new Intl.DateTimeFormat(copy[language].locale, { dateStyle: 'medium', timeZone: 'UTC' }).format(new Date(value)) : t('unknown');
const time = value => value ? '<time datetime="' + escape(value) + '">' + escape(date(value)) + '</time>' : escape(t('unknown'));
const title = record => record.name ?? local(record.title);
const badge = (text, tone = '') => '<span class="badge ' + escape(tone) + '">' + escape(text) + '</span>';
const empty = (key = 'empty') => '<p class="empty">' + escape(t(key)) + '</p>';
const say = text => '<p>' + escape(text) + '</p>';
const section = (name, body, className = '') => '<section class="glass ' + className + '"><h2>' + escape(t(name)) + '</h2>' + body + '</section>';
const recordLink = id => {
  const entry = records.get(id);
  return entry ? link(entry.group, id, title(entry.record)) : escape(t('unknown'));
};
const facts = rows => '<dl class="facts">' + rows.map(([key, value]) => '<div><dt>' + escape(t(key)) + '</dt><dd>' + value + '</dd></div>').join('') + '</dl>';
const listed = (items, render = recordLink) => items?.length ? '<ul class="plain-list">' + items.map(item => '<li>' + render(item) + '</li>').join('') + '</ul>' : escape(t('none'));
const recordList = entries => entries.length ? '<ul class="record-list">' + entries.map(record => {
  const group = records.get(record.id).group;
  return '<li>' + link(group, record.id, title(record)) + '<span>' + time(record.recordedDate) + '</span></li>';
}).join('') + '</ul>' : empty();
const quote = record => record.declaration ? '<h3>' + escape(t('original')) + '</h3><blockquote lang="cs">' + escape(record.declaration) + '</blockquote>' : '';
const sourceList = record => '<details class="record-sources"><summary>' + escape(t('sources')) + '</summary>' +
  listed(record.sources, id => escape(local(sources[id]))) + '</details>';
const details = (record, supplemental = '') => say(local(record.description)) + quote(record) + facts([
  ['recorded', time(record.recordedDate)], ['happened', time(record.eventDate)],
  ['status', badge(t(record.status))],
]) + supplemental + (record.related?.length ? '<h3>' + escape(t('related')) + '</h3>' + listed(record.related) : '') + sourceList(record);

function liveMapLink(label = t('liveMap')) {
  return '<a class="button live-map-link" href="' + escape(site.liveMap) +
    '" target="_blank" rel="noopener noreferrer">' + escape(label) + '</a>';
}

function overview() {
  const ui = copy[language];
  const dayCount = Math.max(0, elapsedDays(Date.now(), site.launch, site.timezone));
  return '<div class="hero"><div class="identity"><img class="hero-icon" src="' + escape(asset('albatross.webp')) +
    '" alt="" width="90" height="90" fetchpriority="high"><h1>ALBATROS</h1><p>Minecraft ' +
    escape(site.version + ' · ' + site.mode) + '</p></div>' +
    '<section class="server-summary glass" aria-label="' + escape(t('server')) + '">' +
    '<label for="address">' + escape(ui.address) + '</label><div class="address-line"><input id="address" readonly spellcheck="false" value="' +
    escape(site.address) + '"><button class="button copy-button" type="button" id="copy-address" aria-label="' + escape(ui.copy) + '"><span class="copy-icon" aria-hidden="true"></span>' +
    '<span id="copy-label">' + escape(ui.copy) + '</span></button></div><p id="copy-status" class="copy-message sr-only" role="status"></p>' +
    facts([['launch', time(site.launch.slice(0,10))], ['age', escape(dayCount + ' ' + t('days'))]]) +
    '</section><div class="hero-links"><a class="button discord" href="' + escape(site.discord) +
    '" target="_blank" rel="noopener noreferrer"><span class="chat-icon" aria-hidden="true"></span>Discord' +
    '</a>' + liveMapLink(t('liveMapShort')) + '</div><section class="home-philosophy"><h2>' +
    escape(t('philosophy')) + '</h2>' + say(t('philosophyText')) + '</section></div>';
}

function renderEventIsland(hasPageCountdown) {
  disposeIsland?.();
  const island = document.querySelector('#event-island');
  const now = Date.now();
  const event = hasPageCountdown ? undefined : events.filter(record => Date.parse(record.startsAt) > now)
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt))[0];
  island.hidden = !event;
  island.innerHTML = event ? '<a href="' + url('events', event.id) + '" data-event-start="' + escape(event.startsAt) +
    '"><span class="event-island-title">' + escape(local(event.title)) + '</span>' +
    '<span class="event-island-time" data-countdown role="timer" aria-live="off">' +
    ['days', 'hours', 'minutes', 'seconds'].map((unit, index) =>
      (index === 0 ? '' : '<span aria-hidden="true">:</span>') + '<span data-unit="' + unit + '"></span>').join('') +
    '</span></a>' : '';
  disposeIsland = event ? wireEventCountdowns(island, { onElapsed: () => renderEventIsland(false) }) : undefined;
}

function latest() {
  return '<div class="overview-grid">' + section('latest', recordList(newest(timeline).slice(0, 4)) +
    link('timeline', '', t('viewAll'), 'text-link')) + section('recentNations', recordList(newest(nations).slice(0, 3))) +
    section('latestDiplomacy', recordList(newest(diplomacy).slice(0, 3))) + '</div>';
}


function eventDate(startsAt) {
  const format = new Intl.DateTimeFormat(copy[language].locale, {
    dateStyle: 'full', timeStyle: 'short', timeZone: site.timezone,
  });
  return '<p class="event-date"><time datetime="' + escape(startsAt) + '">' +
    escape(format.format(new Date(startsAt))) + '</time> · ' + escape(t('pragueTime')) + '</p>';
}

function eventTimer() {
  const units = [['days', 'eventDays'], ['hours', 'eventHours'], ['minutes', 'eventMinutes'], ['seconds', 'eventSeconds']];
  return '<dl class="event-countdown" data-countdown role="timer" aria-live="off" hidden>' +
    units.map(([unit, label]) => '<div><dt>' + escape(t(label)) + '</dt><dd data-unit="' + unit + '"></dd></div>').join('') +
    '</dl>';
}

function eventOverview(event) {
  return '<section class="hero event-hero" data-event-start="' + escape(event.startsAt) + '" data-event-sound aria-labelledby="featured-event-title">' +
    '<h1 id="featured-event-title">' + escape(local(event.title)) + '</h1>' +
    eventDate(event.startsAt) + eventTimer() + openedMessage(event) + link('events', event.id, t('navEvents'), 'button') + '</section>';
}

function openedMessage(event) {
  return '<p class="event-opened" data-elapsed role="status" hidden>' +
    escape(event.opened ? local(event.opened) : t('eventElapsed')) + '</p>';
}

function showLaunch(card) {
  card.classList.add('event-just-opened');
  if (launchPlayed === card.dataset.eventStart || document.hidden) return;
  launchPlayed = card.dataset.eventStart;
  sound.launchCue();
}

function eventsView() {
  const now = Date.now();
  const ordered = [...events].sort((a, b) => {
    const first = Date.parse(a.startsAt);
    const second = Date.parse(b.startsAt);
    return Number(first <= now) - Number(second <= now) || (first <= now ? second - first : first - second);
  });
  return heading(t('events')) + (ordered.length ? ordered.map(event =>
    '<article class="glass event-card' + (event.image ? ' event-card--illustrated' : '') + '" id="' + escape(event.id) +
    '" data-event-start="' + escape(event.startsAt) + '"' + (event.featureOnHome ? ' data-event-sound' : '') +
    '><div class="event-info"><h2>' + escape(local(event.title)) +
    '</h2>' + eventDate(event.startsAt) + say(local(event.description)) + eventTimer() +
    openedMessage(event) + '</div>' +
    (event.image ? '<img class="event-art" src="' + escape(asset(event.image)) + '" alt="" width="720" height="900" decoding="async">' : '') +
    '</article>'
  ).join('') : empty('eventEmpty'));
}

function metrics() {
  return '<dl class="metrics">' + Object.entries(archiveCounts(data)).map(([key, count]) =>
    '<div><dt>' + escape(t(key)) + '</dt><dd>' + count + '</dd></div>').join('') + '</dl>';
}

function toolbar(filters = [], withSearch = true) {
  return '<div class="toolbar glass">' + (withSearch ? '<label>' + escape(t('search')) +
    '<input id="filter-search" type="search" autocomplete="off"></label>' : '') +
    (filters.length ? '<label>' + escape(t('filter')) + '<select id="filter-kind"><option value="all">' + escape(t('all')) +
      '</option>' + filters.map(key => '<option value="' + escape(key) + '">' + escape(t(key)) + '</option>').join('') +
      '</select></label>' : '') + '</div><div id="filtered" aria-live="polite"></div>';
}

function searchable(entries, draw, matcher = (record, filter) => filter === 'all' || record.kind === filter) {
  const search = main.querySelector('#filter-search');
  const select = main.querySelector('#filter-kind');
  const results = main.querySelector('#filtered');
  const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLocaleLowerCase();
  const indexed = entries.map(record => [record, normalize([record.id, title(record), local(record.description),
    ...(record.milestones ?? []).flatMap(item => [item.player, local(item.label)]),
    record.declaration, local(record.claim), ...(record.formerNames ?? []), ...(record.related ?? []).map(id => {
      const match = records.get(id);
      return match && title(match.record);
    })].filter(Boolean).join(' '))]);
  const update = () => {
    const query = normalize(search?.value.trim() || '');
    results.innerHTML = draw(indexed.filter(([record, text]) => matcher(record, select?.value || 'all') && text.includes(query))
      .map(([record]) => record));
  };
  search?.addEventListener('input', update);
  select?.addEventListener('change', update);
  update();
}

function nationCard(record) {
  return '<article class="glass nation-card"><div class="metadata"><span>' + escape(record.id) + '</span>' +
    badge(t(record.state), record.state) + (record.disputed ? badge(t('disputed'), 'disputed') : '') +
    '</div><h2>' + link('nations', record.id, record.name) + '</h2>' + say(local(record.claim)) +
    '<small>' + escape(t('first')) + ' · ' + time(record.recordedDate) + '</small></article>';
}

function stateRequirements() {
  return section('stateRequirements', '<ul class="state-requirements">' +
    ['requireMembers', 'requireTerritory', 'requirePresident', 'requireCapital']
      .map(key => '<li>' + escape(t(key)) + '</li>').join('') + '</ul>');
}

function nationDetail(record) {
  const related = recordGroups.filter(group => group !== 'nations').flatMap(group =>
    data[group].filter(entry => entry.related?.includes(record.id)));
  const recognized = (direction, other) => [...new Set(diplomacy.flatMap(entry =>
    (entry.kind === 'recognition' || entry.kind === 'mutual') && entry[direction] === record.id ? [entry[other]] :
    entry.kind === 'mutual' && entry[other] === record.id ? [entry[direction]] : []))];
  const members = record.members?.length ? escape(local(record.population ?? record.members.length)) + ' · ' +
    record.members.map(escape).join(', ') : escape(record.population == null ? t('undocumented') : local(record.population));
  const connections = [['received', recognized('to', 'from')], ['granted', recognized('from', 'to')],
    ['allies', record.allies], ['rivals', record.rivals]].filter(([, ids]) => ids?.length);
  return link('nations', '', t('back'), 'text-link breadcrumb') + heading(record.name, record.id) +
    '<section class="glass nation-profile"><div class="metadata">' + badge(t(record.state), record.state) +
    (record.status !== 'current' ? badge(t(record.status)) : '') + (record.disputed ? badge(t('disputed'), 'disputed') : '') + '</div>' +
    facts([
      ['members', members],
      ['president', escape(record.president ? local(record.president) : t('undocumented'))],
      ['capital', escape(record.capital ? local(record.capital) : t('undocumented'))],
      ['first', time(record.recordedDate)],
      ...['founder', 'government'].filter(key => record[key]).map(key => [key, escape(local(record[key]))]),
      ...(record.established ? [['founded', time(record.established)]] : []),
      ...(record.flag ? [['flag', '<img class="flag" alt="" src="' + escape(asset(record.flag)) + '">']] : []),
      ...connections.map(([key, ids]) => [key, listed(ids)]),
      ...(record.formerNames?.length ? [['historicalNames', listed(record.formerNames, escape)]] : []),
    ]) + '<h2>' + escape(t('claims')) + '</h2>' + say(local(record.claim)) +
    (record.control ? '<p class="territorial-control">' + escape(t('control') + ' · ' + t(record.control)) + '</p>' : '') +
    quote(record) + sourceList(record) + '</section>' +
    section('related', recordList(newest(related)));
}

function swatch(record) {
  const color = /^#[\da-f]{6}$/i.test(record.color ?? '') ? record.color : '#859499';
  return '<span class="swatch" aria-hidden="true" style="--swatch:' + color + '"></span>';
}

function recordCard(record, selected) {
  const kind = record.kind ? badge(t(record.kind === 'recognition' ? 'recognitionType' : record.kind)) : '';
  const status = record.status === 'current' ? '' : badge(t(record.status), record.status);
  let supplemental = '';
  if (records.get(record.id).group === 'conflicts') {
    const participants = [...(record.participants ?? []), ...(record.otherParty ? [local(record.otherParty)] : [])];
    supplemental = facts([['participants', listed(participants, party => records.has(party) ? recordLink(party) : escape(party))], ['start', time(record.start)], ['end', time(record.end)],
      ['causes', escape(local(record.causes))], ['majorEvents', listed(record.majorEvents)], ['territorialChanges', listed(record.territorialChanges, item => escape(local(item)))],
      ['outcome', escape(local(record.outcome))], ['peaceAgreements', listed(record.peaceAgreements)]]);
  } else if (record.milestones?.length) {
    supplemental = '<h3>' + escape(t('firstMilestones')) + '</h3>' + listed(record.milestones, item =>
      '<strong>' + escape(item.time) + '</strong> · ' + escape(local(item.label)) + ' — ' + escape(item.player));
  } else if (record.kind === 'peace' && record.terms) {
    const { ceasefire, compensation, exchange } = record.terms;
    supplemental = '<h3>' + escape(t('ceasefire')) + '</h3>' + say(local(ceasefire)) +
      '<h3>' + escape(t('compensation')) + '</h3>' + listed(compensation, item => escape(local(item))) +
      '<h3>' + escape(t('exchangeStatus')) + '</h3>' + say(local(exchange));
  }
  return '<details class="glass record" ' + (selected ? 'open' : '') + '><summary><span class="record-title">' +
    escape(title(record)) + '<small>' + escape(record.id) + ' · ' + time(record.recordedDate) +
    (records.get(record.id).group === 'timeline' ? ' · ' + escape(t('day') + ' ' + elapsedDays(record.recordedDate + 'T12:00:00Z', site.launch, site.timezone)) : '') +
    '</small></span><span class="metadata">' + kind + status + badge(t(record.verification)) + '</span></summary><div class="record-body">' +
    details(record, supplemental) + '</div></details>';
}

function relations() {
  const items = newest(diplomacy).filter(record => record.from && (record.to || record.otherParty));
  return section('relations', items.length ? '<ul class="relations">' + items.map(record => {
    const treaty = record.kind === 'peace';
    const name = record.to ? recordLink(record.to) : escape(record.otherParty);
    return '<li><div><small>' + escape(t(treaty ? 'treatyParty' : 'from')) + '</small>' + recordLink(record.from) +
      '</div><div class="relation-type">' + link('diplomacy', record.id, t(record.kind === 'recognition' ? 'recognitionType' : record.kind)) +
      '</div><div><small>' + escape(t(treaty ? 'treatyParty' : 'to')) + '</small>' + name + '</div></li>';
  }).join('') + '</ul>' : empty());
}

function mapView(id) {
  const snapshots = newest(map);
  const snapshot = snapshots.find(record => record.id === id) ?? snapshots[0];
  if (!snapshot) return heading(t('map')) + section('snapshot', empty('mapEmpty'));
  const toggle = '<label>' + escape(t('snapshot')) + '<select id="snapshot">' + snapshots.map(record =>
    '<option value="' + escape(record.id) + '" ' + (record === snapshot ? 'selected' : '') + '>' +
    escape(record.id + ' · ' + title(record) + ' · ' + date(record.recordedDate)) + '</option>').join('') + '</select></label>';
  const toolbar = '<div class="map-tools"><button type="button" data-map="out" aria-label="' + escape(t('zoomOut')) +
    '">−</button><button type="button" data-map="in" aria-label="' + escape(t('zoomIn')) +
    '">+</button><button type="button" data-map="reset">' + escape(t('reset')) +
    '</button></div>';
  const ratio = Number.isSafeInteger(snapshot.width) && Number.isSafeInteger(snapshot.height) &&
    snapshot.width > 0 && snapshot.height > 0
    ? ' style="aspect-ratio:' + snapshot.width + '/' + snapshot.height + '"'
    : '';
  const figure = snapshot.image ? '<figure><div id="map-viewport" class="map-viewport"' + ratio + ' tabindex="0" aria-label="' + escape(title(snapshot)) +
    '" aria-describedby="map-help"><img id="map-image" draggable="false" alt="' + escape(title(snapshot)) +
    '" src="' + escape(asset(snapshot.image)) + '"></div><figcaption id="map-help">' + escape(t('mapHelp')) +
    '</figcaption><a class="text-link" href="' + escape(asset(snapshot.image)) + '" target="_blank" rel="noopener noreferrer">' +
    escape(t('originalMap')) + '</a></figure>' : empty('mapEmpty');
  return '<header class="map-page-heading"><h1>' + escape(t('map')) + '</h1>' + liveMapLink() + '</header><section class="map-display"><div class="map-header">' + toggle + (snapshot.image ? toolbar : '') +
    '</div>' + figure + '<p class="map-live-note">' + escape(t('liveMapNote')) + '</p></section>' + section('legend', say(local(snapshot.description)) +
    listed(snapshot.related, id => {
      const record = records.get(id)?.record;
      if (!record) return '';
      return snapshot.shownClaims?.includes(id)
        ? swatch(record) + ' ' + recordLink(id) + ' · ' + escape(local(record.colorName)) + ' · ' + escape(snapshot.claimLabels?.[id] ? local(snapshot.claimLabels[id]) : t('claims'))
        : recordLink(id) + ' · ' + escape(t('claimNotShown'));
    }) + facts([['recorded', time(snapshot.recordedDate)], ['control', escape(t('unverified'))]]) + sourceList(snapshot));
}

function ruleView() {
  const book = rulebook[language];
  const title = copy[language].rules;
  const shortcuts = [['rule-list', title], ['penalties', book.sanctions], ['appeals', book.privacyHeading]];
  const rules = book.rules.map(rule => '<li><h2>' + escape(rule.title) + '</h2>' + say(rule.text) +
    (rule.examples ? '<ul class="rule-examples">' + rule.examples.map(text => '<li>' + escape(text) + '</li>').join('') + '</ul>' : '') +
    (rule.note ? say(rule.note) : '') + '</li>').join('');
  const penalties = [5, 10, 15, null].map((days, index) => {
    const warning = language === 'cs' ? (index + 1) + '. ' + book.warning : book.warning + ' ' + (index + 1);
    const penalty = days === null ? book.permanent : days + (language === 'cs' ? ' ' : '-') + book.days;
    return '<tr><th scope="row">' + escape(warning) + '</th><td>' + escape(penalty) + '</td></tr>';
  }).join('');
  return heading(title, book.intro) +
    '<nav class="policy-jump" aria-label="' + escape(title) + '">' +
    shortcuts.map(([id, label]) => link('rules', id, label, 'button')).join('') + '</nav>' +
    '<section class="glass policy-card" id="rules/rule-list" tabindex="-1"><ol class="rules-list">' + rules +
    '</ol><p>' + link('nations', '', t('stateRequirements'), 'text-link') + '</p></section>' +
    '<section class="glass policy-card" id="rules/penalties" tabindex="-1"><h2>' + escape(book.sanctions) + '</h2>' +
    say(book.sanctionIntro) + '<table class="penalty-table"><thead><tr><th scope="col">' + escape(book.warningColumn) +
    '</th><th scope="col">' + escape(book.penaltyColumn) + '</th></tr></thead><tbody>' + penalties + '</tbody></table>' +
    '<h3>' + escape(book.incidentHeading) + '</h3>' + say(book.incidentText) +
    '<h3>' + escape(book.examplesHeading) + '</h3><ul class="penalty-examples">' +
    book.examples.map(([scenario, outcome]) => '<li>' + say(scenario) + '<strong>' + escape(outcome) + '</strong></li>').join('') +
    '</ul></section><section class="glass policy-card" id="rules/appeals" tabindex="-1"><h2>' +
    escape(book.privacyHeading) + '</h2>' + say(book.privacy) + say(book.appeal) +
    '<a class="text-link" href="' + escape(site.discord) + '" target="_blank" rel="noopener noreferrer">' +
    escape(book.discord) + '</a></section>';
}

function staffHierarchy(members) {
  const hierarchy = members.map(member => {
    const avatar = member.skin ?
      '<span class="staff-avatar staff-skin" aria-hidden="true" style="--staff-skin: url(\'' + escape(asset(member.skin)) + '\')"></span>' :
      '<img class="staff-avatar" alt="" width="64" height="64" src="' + escape(asset(member.avatar)) + '">';
    return '<li><article class="glass staff-card">' + avatar + '<div><p class="staff-role">' +
      escape(t(member.role)) + '</p><h2>' + escape(member.username) + '</h2>' +
      say(t(member.role + 'Duties')) + '</div></article>' +
      (member.reports?.length ? staffHierarchy(member.reports) : '') + '</li>';
  }).join('');
  return '<ol class="staff-hierarchy">' + hierarchy + '</ol>';
}

function staffView() {
  return heading(t('staff')) + staffHierarchy(staff);
}


function route() {
  const [sectionName, fragment] = location.hash.slice(1).split('/');
  let id;
  try { id = decodeURIComponent(fragment ?? ''); } catch { id = ''; }
  return [nav.includes(sectionName) ? sectionName : 'overview', id];
}

function render(focus = false) {
  disposeMap?.();
  disposeMap = undefined;
  disposeEvents?.();
  disposeEvents = undefined;
  const [page, id] = route();
  const featuredEvent = page === 'overview' &&
    events.find(event => event.featureOnHome && Date.parse(event.startsAt) > Date.now());
  labelMotion();
  const ui = copy[language];
  const current = records.get(id)?.group === page ? records.get(id).record : null;
  document.documentElement.lang = language;
  sound.render(language);
  renderWarAlert(language);
  document.title = (featuredEvent ? local(featuredEvent.title) : current ? title(current) : t(page)) + ' · ALBATROS';
  document.querySelector('#skip').textContent = t('skip');
  document.querySelector('#languages').setAttribute('aria-label', ui.language);
  document.querySelectorAll('[data-language]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.language === language)));
  const menu = document.querySelector('#navigation');
  menu.setAttribute('aria-label', t('navigation'));
  menu.innerHTML = nav.map(item => '<a href="' + url(item) + '"' +
    (item === page ? ' aria-current="page"' : '') + '>' + escape(t(navLabels[item] ?? item)) + '</a>').join('');
  const footer = document.querySelector('#footer');
  footer.hidden = page === 'overview' || page === 'rules';
  footer.textContent = 'ALBATROS · ' + t('footer');

  let html;
  if (page === 'overview') html = featuredEvent ? eventOverview(featuredEvent) : overview();
  if (page === 'rules') html = ruleView();
  if (page === 'staff') html = staffView();
  if (page === 'events') html = eventsView();
  if (page === 'map') html = mapView(id);
  if (page === 'nations') html = current ? nationDetail(current) :
    heading(t(page)) + stateRequirements() + toolbar(['active', 'provisional', 'disputed', 'dissolved', 'historical']);
  if (page === 'archives') html = heading(t('archive'), t('motto')) + latest() + section('metrics', metrics()) +
    section('neutral', say(t('neutralText')) + say(t('claimKinds'))) + '<h2 class="section-title">' + escape(t('records')) + '</h2>' + toolbar();
  if (page === 'diplomacy') html = heading(t(page)) + relations() +
    toolbar(['recognition', 'mutual', 'alliance', 'nonaggression', 'trade', 'neutrality', 'dispute', 'war', 'peace', 'breakdown']);
  if (page === 'conflicts') html = heading(t(page)) + (conflicts.some(record => record.kind === 'war') ? '' : empty('warsEmpty')) + toolbar(['dispute', 'war']);
  if (page === 'timeline') html = heading(t(page)) + toolbar(['server', 'political', 'diplomacy', 'conflicts', 'technology', 'community']);
  main.innerHTML = html;
  main.dataset.section = page;
  if (launchDemo) {
    const replay = document.createElement('button');
    replay.type = 'button';
    replay.className = 'button launch-demo-button';
    replay.textContent = language === 'cs' ? 'Přehrát ukázku · 8 s' : 'Play launch preview · 8s';
    replay.addEventListener('click', () => {
      const demoStartedAt = new Date(Date.now() + 8000).toISOString();
      events = scheduledEvents.map(event => event.featureOnHome ? { ...event, startsAt: demoStartedAt } : event);
      if (page !== 'overview' && page !== 'events') location.hash = 'overview';
      else render();
    });
    main.prepend(replay);
  }
  renderEventIsland(Boolean(featuredEvent) || page === 'events');
  if (featuredEvent) {
    const countdown = wireEventCountdowns(main, {
      onTick: sound.countdownTick,
      onStart: showLaunch,
      onElapsed() {
        const reveal = main.querySelector('.event-just-opened');
        if (!reveal) return render();
        const settle = window.setTimeout(() => {
          reveal.classList.add('event-leaving');
          const restore = window.setTimeout(() => {
            render();
            if (!reducedMotion.matches) main.querySelector('.hero')?.animate(
              [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
              { duration: 450, easing: 'ease-out' },
            );
          }, reducedMotion.matches ? 0 : 480);
          disposeEvents = () => window.clearTimeout(restore);
        }, 4200);
        disposeEvents = () => window.clearTimeout(settle);
      },
    });
    disposeEvents = countdown;
  }

  if (page === 'nations' && !current) searchable(newest(nations), matching =>
    matching.length ? '<div class="cards">' + matching.map(nationCard).join('') + '</div>' : empty(), nationMatches);
  if (page === 'archives') searchable(newest([...records.values()].map(item => item.record)), recordList);
  if (['diplomacy', 'conflicts', 'timeline'].includes(page)) {
    const history = page === 'timeline' ? [...timeline].sort((a, b) => a.recordedDate.localeCompare(b.recordedDate)) : newest(data[page]);
    searchable(history, matching => matching.length ? '<div class="records ' + (page === 'timeline' ? 'timeline' : '') + '">' +
      matching.map(record => recordCard(record, record.id === id)).join('') + '</div>' : empty());
  }
  main.querySelector('#snapshot')?.addEventListener('change', event => { location.hash = url('map', event.target.value); });
  if (page === 'map') disposeMap = wireMap(main);
  if (page === 'events') {
    disposeEvents = wireEventCountdowns(main, {
      onTick: sound.countdownTick,
      onStart: card => { if (card.hasAttribute('data-event-sound')) showLaunch(card); },
    });
    const card = id && document.getElementById(id);
    if (card?.matches('.event-card') && focus) {
      card.tabIndex = -1;
      card.focus({ preventScroll: true });
      card.scrollIntoView({ block: 'nearest' });
      return;
    }
  }
  main.querySelector('#copy-address')?.addEventListener('click', async () => {
    const status = main.querySelector('#copy-status');
    const label = main.querySelector('#copy-label');
    try {
      await navigator.clipboard.writeText(site.address);
      status.classList.add('sr-only');
      status.textContent = ui.copied;
      if (label) {
        label.textContent = ui.copied;
        clearTimeout(copyTimer);
        copyTimer = setTimeout(() => { label.textContent = ui.copy; }, 1800);
      }
    } catch {
      main.querySelector('#address')?.select();
      status.classList.remove('sr-only');
      status.textContent = ui.copyHelp;
    }
  });
  if (page === 'rules' && id) {
    const target = document.getElementById('rules/' + id);
    if (target) {
      if (focus) target.focus({ preventScroll: true });
      target.scrollIntoView();
      return;
    }
  }
  if (focus) {
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  }
}

document.querySelector('#skip').addEventListener('click', event => { event.preventDefault(); main.focus(); });
document.querySelector('#languages').addEventListener('click', event => {
  const next = event.target.closest('button[data-language]')?.dataset.language;
  if (!next || next === language) return;
  language = next;
  try { localStorage.setItem('albatros-language', next); } catch { /* Optional storage. */ }
  render();
});
window.addEventListener('hashchange', () => render(true));
render();

let setPanoramaPaused;
let loadingPanorama = false;
let panoramaUnavailable = false;

function syncPanorama() {
  motion.hidden = reducedMotion.matches || panoramaUnavailable;
  labelMotion();
  setPanoramaPaused?.(panoramaPaused || motion.hidden);
}

async function loadPanorama() {
  if (setPanoramaPaused || loadingPanorama || panoramaUnavailable || panoramaPaused ||
      reducedMotion.matches || document.hidden) return;
  loadingPanorama = true;
  try {
    const { startPanorama } = await import('./panorama.ts');
    setPanoramaPaused = await startPanorama(document.querySelector('#panorama'), () => {
      panoramaUnavailable = true;
      syncPanorama();
    });
    panoramaUnavailable ||= !setPanoramaPaused;
  } catch {
    panoramaUnavailable = true;
  } finally {
    loadingPanorama = false;
    syncPanorama();
  }
}

syncPanorama();
motion.addEventListener('click', () => {
  panoramaPaused = !panoramaPaused;
  syncPanorama();
  void loadPanorama();
});
reducedMotion.addEventListener('change', () => {
  syncPanorama();
  void loadPanorama();
});
document.addEventListener('visibilitychange', loadPanorama);

function schedulePanorama() {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(loadPanorama, { timeout: 1500 });
  } else {
    window.setTimeout(loadPanorama, 250);
  }
}

if (document.readyState === 'complete') schedulePanorama();
else window.addEventListener('load', schedulePanorama, { once: true });
