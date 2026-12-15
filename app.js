function initializeQuiz() {
  let startRound = document.querySelector('#start-round');
  let skipRound = document.querySelector('#skip-round');
  let nextRound = document.querySelector('#next-round');
  let preview = document.querySelector('#preview');
  let guessForm = document.querySelector('#guess-form');
  let answers = document.querySelector('#answers');
  let choices = document.querySelector('#choices');
  let submitGuess = document.querySelector('#submit-guess');
  let result = document.querySelector('#result');
  let correctFilmIndex = null;

  let cards = films.map((film, index) => {
    let card = document.createElement('div');
    let input = document.createElement('input');
    let label = document.createElement('label');
    let number = document.createElement('span');
    let name = document.createElement('span');

    card.className = 'choice';
    input.type = 'radio';
    input.name = 'guess';
    input.id = `guess-${index}`;
    input.value = String(index);
    label.htmlFor = input.id;
    number.className = 'choice-number';
    number.textContent = film.part;
    name.className = 'choice-name';
    name.textContent = film.shortTitle;

    label.append(number, name);
    card.append(input, label);
    choices.append(card);
    return card;
  });

  function openRound() {
    correctFilmIndex = Math.floor(Math.random() * films.length);
    let film = films[correctFilmIndex];
    let second = Math.floor(Math.random() * Math.ceil(film.durationSeconds));
    let playerUrl = new URL(film.embedUrl);

    // VenomPlayer treats zero as a request to resume, so use 1 ms for 00:00:00.
    playerUrl.searchParams.set('t', String(second || 0.001));

    guessForm.reset();
    cards.forEach((card) => delete card.dataset.feedback);
    result.textContent = '';
    delete result.dataset.feedback;
    answers.disabled = false;
    submitGuess.disabled = true;
    submitGuess.hidden = false;
    startRound.hidden = true;
    nextRound.hidden = true;
    skipRound.hidden = false;
    preview.src = playerUrl.href;
    preview.hidden = false;
    preview.focus({ preventScroll: true });
    preview.parentElement.scrollIntoView({ block: 'nearest' });
  }

  startRound.addEventListener('click', openRound);
  skipRound.addEventListener('click', openRound);
  nextRound.addEventListener('click', openRound);

  guessForm.addEventListener('change', () => {
    submitGuess.disabled = !guessForm.elements.guess.value;
  });

  guessForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (correctFilmIndex === null || answers.disabled || submitGuess.disabled) return;

    let selectedIndex = Number(guessForm.elements.guess.value);
    let film = films[correctFilmIndex];
    let guessed = selectedIndex === correctFilmIndex;

    cards[correctFilmIndex].dataset.feedback = 'correct';
    if (!guessed) cards[selectedIndex].dataset.feedback = 'incorrect';
    result.dataset.feedback = guessed ? 'correct' : 'incorrect';
    result.textContent = guessed ? `Верно! ${film.title}.` : `Правильный ответ — ${film.title}.`;
    answers.disabled = true;
    skipRound.hidden = true;
    submitGuess.hidden = true;
    nextRound.hidden = false;
    nextRound.focus({ preventScroll: true });
  });
}

function initializeTelegram() {
  let webApp = window.Telegram?.WebApp;
  if (!webApp?.initData) return;

  webApp.ready();
  webApp.expand();
}

initializeQuiz();
if (window.Telegram?.WebApp) {
  initializeTelegram();
} else {
  document.querySelector('#telegram-sdk').addEventListener('load', initializeTelegram, { once: true });
}
