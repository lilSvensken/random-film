function initializeQuiz() {
  let newRound = document.querySelector('#new-round');
  let previewWindow = document.querySelector('.preview-window');
  let preview = document.querySelector('#preview');
  let guessForm = document.querySelector('#guess-form');
  let answers = document.querySelector('#answers');
  let choices = document.querySelector('#choices');
  let submitGuess = document.querySelector('#submit-guess');
  let result = document.querySelector('#result');
  let correctScore = document.querySelector('#score-correct');
  let incorrectScore = document.querySelector('#score-incorrect');
  let scoreKey = `${location.pathname}:guess-score`;
  let score = { correct: 0, incorrect: 0 };
  let correctFilmIndex = null;

  try {
    let savedScore = JSON.parse(sessionStorage.getItem(scoreKey));
    if (Number.isSafeInteger(savedScore?.correct) && savedScore.correct >= 0 &&
        Number.isSafeInteger(savedScore?.incorrect) && savedScore.incorrect >= 0) {
      score = savedScore;
    }
  } catch {
    // Keep an in-memory score if browser storage is unavailable.
  }

  function renderScore() {
    correctScore.textContent = String(score.correct);
    incorrectScore.textContent = String(score.incorrect);
  }

  renderScore();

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
    name.textContent = film.shortTitle.replace(', ч. ', ',\nч. ');

    label.append(number, name);
    card.append(input, label);
    choices.append(card);
    return card;
  });

  let reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function scrollBehavior() {
    return reducedMotion.matches ? 'instant' : 'smooth';
  }

  function clearFeedback() {
    document.querySelector('.screen-feedback')?.remove();
  }

  function showFeedback(guessed) {
    if (reducedMotion.matches) return;

    let effect = document.createElement('div');
    effect.className = guessed ? 'screen-feedback sparks' : 'screen-feedback warning-glow';
    effect.setAttribute('aria-hidden', 'true');

    if (guessed) {
      let glow = document.createElement('div');
      glow.className = 'success-glow';
      effect.append(glow);

      // Stagger the bursts and vary each spark's trajectory.
      for (let burst = 0; burst < 5; burst++) {
        let x = 10 + burst * 20;
        let y = burst % 2 ? 32 : 65;
        for (let i = 0; i < 24; i++) {
          let spark = document.createElement('span');
          let angle = Math.random() * Math.PI * 2;
          let distance = 10 + Math.random() * 36;
          spark.style.left = `${x}%`;
          spark.style.top = `${y}%`;
          spark.style.setProperty('--dx', `${Math.cos(angle) * distance}vmin`);
          spark.style.setProperty('--dy', `${Math.sin(angle) * distance}vmin`);
          spark.style.animationDelay = `${Math.abs(burst - 2) * 220 + Math.random() * 140}ms`;
          effect.append(spark);
        }
      }
    }

    effect.addEventListener('animationend', (event) => {
      if (event.target === effect) effect.remove();
    });
    document.body.append(effect);
  }

  function openRound() {
    clearFeedback();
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
    preview.src = playerUrl.href;
  }

  openRound();
  newRound.addEventListener('click', () => {
    openRound();
    previewWindow.scrollIntoView({ block: 'center', behavior: scrollBehavior() });
  });

  guessForm.addEventListener('change', () => {
    submitGuess.disabled = !guessForm.elements.guess.value;
    if (submitGuess.getBoundingClientRect().bottom > window.innerHeight) {
      submitGuess.scrollIntoView({ block: 'end', behavior: scrollBehavior() });
    }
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
    submitGuess.hidden = true;
    if (guessed) score.correct += 1;
    else score.incorrect += 1;
    renderScore();
    try {
      sessionStorage.setItem(scoreKey, JSON.stringify(score));
    } catch {
      // The current page can still keep score in memory.
    }
    result.focus({ preventScroll: true });
    document.querySelector('.session-score').scrollIntoView({
      block: 'nearest',
      behavior: scrollBehavior()
    });
    showFeedback(guessed);
  });
}

function initializeBetaDialog() {
  let dialog = document.querySelector('#beta-dialog');
  dialog.showModal();
}

function initializeTelegram() {
  let webApp = window.Telegram?.WebApp;
  if (!webApp?.initData) return;

  webApp.ready();
  webApp.expand();

  let channel = document.querySelector('#channel-link');
  channel.addEventListener('click', (event) => {
    if (!webApp.openTelegramLink) return;
    webApp.openTelegramLink(channel.href);
    event.preventDefault();
  });
}

initializeQuiz();
initializeBetaDialog();
if (window.Telegram?.WebApp) {
  initializeTelegram();
} else {
  document.querySelector('#telegram-sdk').addEventListener('load', initializeTelegram, { once: true });
}
