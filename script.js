const STORAGE_KEY = 'notes';

const form = document.getElementById('note-form');
const input = document.getElementById('note-text');
const list = document.getElementById('note-list');
const empty = document.getElementById('empty');
const offlineBanner = document.getElementById('offline');

function loadNotes() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function saveNotes(notes) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

let notes = loadNotes();

function render() {
  list.textContent = '';

  notes.forEach(function (note) {
    const item = document.createElement('li');
    item.className = 'note';

    const body = document.createElement('div');
    body.className = 'note-body';

    const text = document.createElement('p');
    text.className = 'note-text';
    text.textContent = note.text;

    const date = document.createElement('time');
    date.className = 'note-date';
    date.dateTime = new Date(note.created).toISOString();
    date.textContent = new Date(note.created).toLocaleString();

    body.append(text, date);

    const del = document.createElement('button');
    del.type = 'button';
    del.className = 'delete';
    del.textContent = 'Delete';
    del.setAttribute('aria-label', 'Delete note: ' + note.text.slice(0, 40));
    del.addEventListener('click', function () {
      notes = notes.filter(function (n) { return n.id !== note.id; });
      saveNotes(notes);
      render();
      input.focus();
    });

    item.append(body, del);
    list.append(item);
  });

  empty.hidden = notes.length > 0;
}

form.addEventListener('submit', function (event) {
  event.preventDefault();
  const text = input.value.trim();
  if (!text) {
    input.focus();
    return;
  }

  notes.unshift({
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7),
    text: text,
    created: Date.now()
  });
  saveNotes(notes);
  render();

  input.value = '';
  input.focus();
});

function updateOnlineStatus() {
  offlineBanner.hidden = navigator.onLine;
}

window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);

render();
updateOnlineStatus();

if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('sw.js').catch(function (err) {
      console.warn('Service worker registration failed:', err);
    });
  });
}
