const filters = document.querySelector('.filters');
if (filters) {
  filters.hidden = false;
filters.addEventListener('click', (event) => {
  const selected = event.target.closest('button[data-filter]');
  if (!selected) return;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  for (const card of document.querySelectorAll('[data-category]')) {
    card.hidden = selected.dataset.filter !== 'all' && card.dataset.category !== selected.dataset.filter;
  }
});
}
const tripControls = document.querySelector('.trip-controls');
const tripDays = document.querySelectorAll('[data-trip-day]');
if (tripControls) {
  tripControls.hidden = false;
function setTripLength(length) {
  for (const button of tripControls.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(Number(button.dataset.days) === length));
  }
  for (const day of tripDays) day.hidden = Number(day.dataset.tripDay) > length;
}
tripControls.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-days]');
  if (button) setTripLength(Number(button.dataset.days));
});
setTripLength(2);

}
// Use the bundled illustrations when a photo cannot load.
for (const image of document.querySelectorAll('img[data-fallback]')) {
  const showIllustration = () => {
    image.src = image.dataset.fallback;
    image.alt = image.dataset.fallbackAlt;
  };
  if (image.complete && image.naturalWidth === 0) {
    showIllustration();
  } else {
    image.addEventListener('error', showIllustration, { once: true });
  }
}

for (const image of document.querySelectorAll('[data-gallery-photo]')) {
  image.addEventListener('load', () => { image.hidden = false; });
  image.addEventListener('error', () => {
    const illustration = image.dataset.galleryFallback;
    if (!illustration) return;
    image.alt += ' illustration';
    image.src = illustration;
  }, { once: true });
  image.src = image.dataset.galleryPhoto;
}

const placeNames = { city: 'Council Square', nature: 'Mount T?mpa', trips: 'Bran Castle' };
const favouritesKey = 'alexa-guide-favourites';
const savedList = document.querySelector('[data-saved-places]');
const status = document.querySelector('[data-favourites-status]');
const saveButtons = document.querySelectorAll('[data-place]');
const useUrl = location.protocol === 'file:';
const urlPlaces = new URLSearchParams(location.search).get('saved') || '';
let saved = new Set(urlPlaces.split(',').filter(id => Object.hasOwn(placeNames, id)));
if (!useUrl) {
  try {
    const stored = JSON.parse(localStorage.getItem(favouritesKey) || '[]');
    if (Array.isArray(stored)) saved = new Set(stored.filter(id => Object.hasOwn(placeNames, id)));
  } catch {}
}
function renderFavourites() {
  for (const button of saveButtons) {
    const isSaved = saved.has(button.dataset.place);
    button.setAttribute('aria-pressed', String(isSaved));
    button.textContent = isSaved ? 'Remove from favourites' : 'Save to favourites';
  }
  if (savedList) {
    savedList.replaceChildren(...Array.from(saved, id => {
      const item = document.createElement('li');
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', 'Remove ' + placeNames[id]);
      remove.addEventListener('click', () => togglePlace(id));
      item.append(placeNames[id], remove);
      return item;
    }));
    status.textContent = saved.size ? 'Saved places' : 'You have no saved places yet.';
  }
  if (useUrl) {
    for (const link of document.querySelectorAll('a[href]')) {
      const destination = new URL(link.href);
      if (destination.protocol !== 'file:' || !destination.pathname.endsWith('.html')) continue;
      if (saved.size) destination.searchParams.set('saved', Array.from(saved).join(','));
      else destination.searchParams.delete('saved');
      link.href = destination.href;
    }
  }
}
function togglePlace(id) {
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  if (useUrl) {
    const current = new URL(location.href);
    if (saved.size) current.searchParams.set('saved', Array.from(saved).join(','));
    else current.searchParams.delete('saved');
    try { history.replaceState(null, '', current.href); } catch {}
  } else {
    try { localStorage.setItem(favouritesKey, JSON.stringify(Array.from(saved))); } catch {}
  }
  renderFavourites();
}
for (const button of saveButtons) button.addEventListener('click', () => togglePlace(button.dataset.place));
renderFavourites();
