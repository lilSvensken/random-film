function formatTimecode(seconds) {
  let hours = Math.floor(seconds / 3600);
  let minutes = Math.floor(seconds / 60) % 60;
  let remainingSeconds = seconds % 60;

  return [hours, minutes, remainingSeconds].map((part) => String(part).padStart(2, '0')).join(':');
}

function initializeQuiz() {
  let newRound = document.querySelector('#new-round');
  let round = document.querySelector('#round');
  let showMore = document.querySelector('#show-more');
  let timecodeDetails = document.querySelector('#timecode-details');
  let timecode = document.querySelector('#timecode');
  let preview = document.querySelector('#preview');
  let openPlayer = document.querySelector('#open-player');
  let guessForm = document.querySelector('#guess-form');
  let guess = document.querySelector('#guess');
  let submitGuess = document.querySelector('#submit-guess');
  let result = document.querySelector('#result');
  let correctFilmIndex = null;
  let currentSecond = 0;

  films.forEach((film, index) => {
    let option = document.createElement('option');
    option.value = String(index);
    option.textContent = film.title;
    guess.append(option);
  });

  function showMoment(second) {
    let film = films[correctFilmIndex];
    let playerUrl = new URL(film.embedUrl);

    // VenomPlayer treats zero as a request to resume, so use 1 ms for 00:00:00.
    playerUrl.searchParams.set('t', String(second || 0.001));

    currentSecond = second;
    timecode.textContent = formatTimecode(currentSecond);
    preview.src = playerUrl.href;
    openPlayer.href = playerUrl.href;
    showMore.disabled = currentSecond + hintStepSeconds >= Math.ceil(film.durationSeconds);
  }

  newRound.addEventListener('click', () => {
    correctFilmIndex = Math.floor(Math.random() * films.length);
    let film = films[correctFilmIndex];
    let second = Math.floor(Math.random() * Math.ceil(film.durationSeconds));

    timecodeDetails.open = false;
    showMoment(second);
    guess.value = '';
    guess.disabled = false;
    submitGuess.disabled = false;
    result.textContent = '';
    round.hidden = false;
  });

  showMore.addEventListener('click', () => {
    if (showMore.disabled) return;
    showMoment(currentSecond + hintStepSeconds);
  });

  guessForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (correctFilmIndex === null || guess.value === '' || submitGuess.disabled) return;

    let title = films[correctFilmIndex].title;
    result.textContent = Number(guess.value) === correctFilmIndex
      ? `Верно! ${title}.`
      : `Правильный ответ — ${title}.`;
    guess.disabled = true;
    submitGuess.disabled = true;
  });
}

initializeQuiz();
