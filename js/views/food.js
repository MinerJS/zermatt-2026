/**
 * FOOD & PHRASES — Swiss/Valais food "tried it" tracker with ratings,
 * and a Swiss-German / French pocket phrasebook with phonetics + speech.
 */
import { html, raw, cx } from '../core/html.js';
import { icon } from '../core/icons.js';
import { getState, setPath } from '../core/store.js';
import { toast, progressBar } from '../core/ui.js';
import { FOODS, PHRASE_GROUPS } from '../data/guides.js';
import { pageHead, tag, tickButton, pinById } from './shared.js';

function stars(food, rating) {
  return html`<div class="stars" role="radiogroup" aria-label="Rate ${food.name}">${[1, 2, 3, 4, 5].map((n) => html`<button type="button" role="radio" aria-checked="${rating === n}"
    class="${cx('star', n <= rating && 'is-on')}" data-action="rate" data-id="${food.id}" data-n="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">${icon(n <= rating ? 'starFill' : 'star', { size: 22 })}</button>`)}</div>`;
}

function foodsTab(s) {
  const done = FOODS.filter((f) => s.foods[f.id]).length;
  return html`<div class="card card-pad">
      <div class="row-between"><strong>${done} of ${FOODS.length} tried</strong>${done === FOODS.length ? tag('Swiss food champion 🏆', 'green') : ''}</div>
      ${progressBar(done, FOODS.length, { label: 'Foods tried' })}
    </div>
    <div class="stack">${FOODS.map((f) => {
      const rec = s.foods[f.id];
      return html`<article class="${cx('card card-pad food', rec && 'is-done')}">
        <header class="spot-head">
          <span class="food-emoji" aria-hidden="true">${f.emoji}</span>
          <div class="grow"><h3 class="step-title">${f.name}</h3><p class="muted small">${f.what}</p></div>
          ${tickButton(`foods.${f.id}`, !!rec, `Tried ${f.name}`, { record: true })}
        </header>
        <p class="tip">${icon('sparkle', { size: 16 })}<span>${f.tip}</span></p>
        ${f.where.length ? html`<div class="chips"><span class="muted small">Try it at</span>${f.where.map((id) => { const p = pinById(id); return p ? html`<a class="chip" href="#/more/places/${p.id}">🍽️ ${p.title.split('(')[0].trim()}</a>` : ''; })}</div>` : ''}
        ${rec ? html`<div class="food-rate">${stars(f, rec.rating || 0)}
          <label class="field"><span>Tasting note</span><input type="text" maxlength="200" value="${rec.note || ''}" data-bind="foods.${f.id}.note" data-live placeholder="Where, with whom, verdict…"></label></div>` : ''}
      </article>`;
    })}</div>`;
}

function phrasesTab() {
  const speech = 'speechSynthesis' in window;
  return html`${PHRASE_GROUPS.map((g) => html`<section class="section">
    <h2 class="section-title">${icon('translate', { size: 20 })}${g.title}</h2>
    <p class="section-sub">${g.intro}</p>
    <div class="card phrase-list">${g.phrases.map((p) => html`<div class="phrase">
      <div class="phrase-main"><p class="phrase-text">${p.phrase}</p><p class="phrase-say">${p.say}</p><p class="muted small">${p.meaning}</p></div>
      ${speech ? html`<button type="button" class="icon-btn" data-action="speak" data-text="${p.phrase.split('/')[0].trim()}" data-lang="${g.id === 'french' ? 'fr-CH' : 'de-CH'}" aria-label="Say ${p.phrase}">${raw('<svg class="ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>')}</button>` : ''}
    </div>`)}</div>
  </section>`)}`;
}

export default {
  id: 'food',
  render(ctx) {
    const s = getState();
    const tab = ctx.route.param[0] === 'phrases' ? 'phrases' : 'food';
    return html`<div class="view-food">
      ${pageHead('Food & phrases', 'Taste the Valais — and say thank you like a local', { back: '#/more' })}
      <nav class="seg" aria-label="Section">
        <a href="#/more/food" class="${cx(tab === 'food' && 'is-on')}">🧀 Food tracker</a>
        <a href="#/more/food/phrases" class="${cx(tab === 'phrases' && 'is-on')}">💬 Phrases</a>
      </nav>
      ${tab === 'food' ? foodsTab(s) : phrasesTab()}
    </div>`;
  },
  actions: {
    rate(el) {
      const id = el.dataset.id;
      const n = Number(el.dataset.n);
      const cur = getState().foods[id]?.rating;
      setPath(`foods.${id}.rating`, cur === n ? 0 : n);
    },
    speak(el) {
      try {
        speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(el.dataset.text);
        u.lang = el.dataset.lang;
        u.rate = 0.85;
        const voice = speechSynthesis.getVoices().find((v) => v.lang?.startsWith(el.dataset.lang.slice(0, 2)));
        if (voice) u.voice = voice;
        speechSynthesis.speak(u);
      } catch {
        toast('Speech isn’t available on this device', { tone: 'warn' });
      }
    },
  },
};
