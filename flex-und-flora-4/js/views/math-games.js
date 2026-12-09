// Extra Maths mini-games connected to the seven topics in the Elternbrief.

import { addPoints } from '../core/store.js';
import { escapeHtml, icons, renderPlHint } from '../core/icons.js';
import { formatDeNumber } from '../core/math-utils.js';
import {
  createMathMissionQuestions,
  createNumberLineRound,
  createTravelChallenge,
  parseEuroCents,
  scoreNumberLinePlacement,
} from '../core/mini-games.js';
import { t } from '../core/i18n.js';

export function mountMathMission(container, { shell, onBack, onConfetti, onToast }) {
  const questions = createMathMissionQuestions();
  let index = 0;
  let correct = 0;
  let streak = 0;
  let bestStreak = 0;
  let totalPoints = 0;
  let answerState = null;

  function renderQuestion() {
    if (index >= questions.length) return renderSummary();
    const question = questions[index];
    const progress = Math.round((index / questions.length) * 100);

    container.innerHTML = shell(`
      <button type="button" class="btn btn--secondary btn--sm" id="btnMissionBack">${icons.arrowLeft(15)} <span>${escapeHtml(t('spiele.back'))}</span></button>
      <div class="row-between mt-2">
        <span class="strategy-chip">${escapeHtml(t('spiele.round', { N: index + 1, M: questions.length }))}</span>
        <span class="strategy-chip">🔥 ${streak} · ${escapeHtml(t('spiele.pointsEarned', { N: totalPoints }))}</span>
      </div>
      <div class="game-progress" role="progressbar" aria-valuenow="${index}" aria-valuemin="0" aria-valuemax="${questions.length}" aria-label="${escapeHtml(t('spiele.missionProgress'))}">
        <span style="width:${progress}%"></span>
      </div>
      <section class="snap-card mission-card" aria-labelledby="missionQuestion">
        <div class="row-between" style="justify-content:center;gap:.5rem;flex-wrap:wrap">
          <span class="strategy-chip">${escapeHtml(question.topic)}</span>
          ${renderPlHint(question.topicPl, false)}
        </div>
        <h2 id="missionQuestion" class="mission-card__question">${escapeHtml(question.promptDe)}</h2>
        ${renderPlHint(question.promptPl)}
        <div class="mission-card__expression" lang="de">${escapeHtml(question.expression)}</div>
        <div class="options-grid" role="group" aria-label="${escapeHtml(t('spiele.missionChoices'))}">
          ${question.options.map((option, optionIndex) => {
            const isCorrect = answerState && option === question.answer;
            const isWrong = answerState && optionIndex === answerState.choiceIndex && !answerState.ok;
            return `<button type="button" class="opt-btn ${isCorrect ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}" data-mission-choice="${optionIndex}" ${answerState ? 'disabled' : ''}>${escapeHtml(option)}</button>`;
          }).join('')}
        </div>
        ${answerState ? `
          <div class="feedback ${answerState.ok ? 'feedback--ok' : 'feedback--err'} mt-2" role="status" aria-live="polite">
            <div class="feedback__title">${escapeHtml(answerState.ok ? t('quiz.feedbackOk') : t('quiz.feedbackBad'))}</div>
            ${answerState.ok
              ? `<p>${escapeHtml(t('spiele.pointsEarned', { N: answerState.points }))}</p>`
              : `<p>${escapeHtml(t('spiele.missionCorrectAnswer', { A: question.answer }))}</p>`}
            <p class="mt-1">${escapeHtml(question.explainDe)}</p>
            ${renderPlHint(question.explainPl)}
          </div>
          <button type="button" class="btn btn--primary btn--lg mt-2" id="btnMissionNext">${escapeHtml(t('spiele.next'))} ${icons.arrowRight(17)}</button>
        ` : ''}
      </section>
      <p class="muted small mt-2">${escapeHtml(t('spiele.missionUntimed'))}</p>
    `);

    container.querySelector('#btnMissionBack')?.addEventListener('click', onBack);
    container.querySelectorAll('[data-mission-choice]').forEach((button) => {
      button.addEventListener('click', () => chooseAnswer(Number(button.dataset.missionChoice)));
    });
    container.querySelector('#btnMissionNext')?.addEventListener('click', () => {
      index += 1;
      answerState = null;
      renderQuestion();
    });
  }

  function chooseAnswer(choiceIndex) {
    if (answerState) return;
    const question = questions[index];
    const chosen = question.options[choiceIndex];
    const ok = chosen === question.answer;
    let earned = 0;
    if (ok) {
      correct += 1;
      streak += 1;
      bestStreak = Math.max(bestStreak, streak);
      earned = 15 + Math.min(streak - 1, 5);
      totalPoints += earned;
      addPoints(earned);
      onToast?.(t('spiele.pointsEarned', { N: earned }), 'ok');
    } else {
      streak = 0;
    }
    question.wasCorrect = ok;
    answerState = { ok, choiceIndex, points: earned };
    renderQuestion();
  }

  function renderSummary() {
    if (correct >= 5) onConfetti?.();
    const missedTopics = questions.filter((question) => !question.wasCorrect).map((question) => question.topic);
    container.innerHTML = shell(`
      <div class="card summary-card">
        <span class="game-card__icon" aria-hidden="true">${correct === questions.length ? '🏆' : '🧭'}</span>
        <h2>${escapeHtml(t('spiele.win'))}</h2>
        <p class="muted">${escapeHtml(t('spiele.missionSummary', { N: correct, M: questions.length, S: bestStreak }))}</p>
        <p class="mt-1">${escapeHtml(t('spiele.pointsEarned', { N: totalPoints }))}</p>
        ${missedTopics.length ? `<p class="small mt-2"><strong>${escapeHtml(t('spiele.missionReview'))}</strong> ${escapeHtml(missedTopics.join(' · '))}</p>` : `<p class="small mt-2">${escapeHtml(t('spiele.missionPerfect'))}</p>`}
        <div class="row mt-3" style="justify-content:center;flex-wrap:wrap">
          <button type="button" class="btn btn--primary" id="btnMissionAgain">${icons.rotate(17)} <span>${escapeHtml(t('spiele.again'))}</span></button>
          <a href="#mathe" class="btn btn--secondary">${icons.mathe(17)} <span>${escapeHtml(t('spiele.reviewMath'))}</span></a>
          <button type="button" class="btn btn--secondary" id="btnMissionHome">${escapeHtml(t('spiele.back'))}</button>
        </div>
      </div>
    `);
    container.querySelector('#btnMissionAgain')?.addEventListener('click', () => {
      questions.splice(0, questions.length, ...createMathMissionQuestions());
      index = 0;
      correct = 0;
      streak = 0;
      bestStreak = 0;
      totalPoints = 0;
      answerState = null;
      renderQuestion();
    });
    container.querySelector('#btnMissionHome')?.addEventListener('click', onBack);
  }

  renderQuestion();
  return () => {};
}

export function mountNumberLineRally(container, { shell, onBack, onConfetti }) {
  const ROUNDS = 6;
  let roundIndex = 0;
  let correct = 0;
  let totalPoints = 0;
  let sliderValue = 500;
  let round = createNumberLineRound(roundIndex);
  let result = null;

  function renderRound() {
    if (roundIndex >= ROUNDS) return renderSummary();
    const guess = Math.round((sliderValue / 1_000) * round.max);
    const guessPct = sliderValue / 10;
    const targetPct = (round.target / round.max) * 100;
    const ticks = [0, 25, 50, 75, 100];

    container.innerHTML = shell(`
      <button type="button" class="btn btn--secondary btn--sm" id="btnLineBack">${icons.arrowLeft(15)} <span>${escapeHtml(t('spiele.back'))}</span></button>
      <div class="row-between mt-2">
        <span class="strategy-chip">${escapeHtml(t('spiele.round', { N: roundIndex + 1, M: ROUNDS }))}</span>
        <span class="strategy-chip">${escapeHtml(t('spiele.pointsEarned', { N: totalPoints }))}</span>
      </div>
      <div class="game-progress" role="progressbar" aria-valuenow="${roundIndex}" aria-valuemin="0" aria-valuemax="${ROUNDS}" aria-label="${escapeHtml(t('spiele.lineProgress'))}">
        <span style="width:${Math.round((roundIndex / ROUNDS) * 100)}%"></span>
      </div>
      <section class="snap-card line-game-card" aria-labelledby="lineQuestion">
        <h2 id="lineQuestion" class="mission-card__question">${escapeHtml(t('spiele.linePrompt', { N: formatDeNumber(round.target), M: formatDeNumber(round.max) }))}</h2>
        ${renderPlHint(t('spiele.linePromptPl', { N: formatDeNumber(round.target), M: formatDeNumber(round.max) }))}
        <p class="small muted mt-1">${escapeHtml(t('spiele.lineInstructions'))}</p>
        <div class="numberline" role="img" aria-label="${escapeHtml(t('spiele.lineScaleLabel', { M: formatDeNumber(round.max) }))}">
          <div class="numberline__rail">
            ${ticks.map((tick) => {
              const left = `${tick}%`;
              const label = formatDeNumber(Math.round((round.max * tick) / 100));
              const edge = tick === 0 ? ' numberline__tick--start' : tick === 100 ? ' numberline__tick--end' : '';
              return `<span class="numberline__tick${edge}" style="left:${left}"><i></i><small>${label}</small></span>`;
            }).join('')}
            <span class="numberline__marker numberline__marker--guess" style="left:${guessPct}%" aria-hidden="true"></span>
            ${result ? `<span class="numberline__marker numberline__marker--target" style="left:${targetPct}%" aria-hidden="true"></span>` : ''}
          </div>
        </div>
        <div class="line-legend" aria-hidden="true">
          <span><i class="line-legend__dot line-legend__dot--guess"></i>${escapeHtml(t('spiele.lineLegendGuess'))}</span>
          ${result ? `<span><i class="line-legend__dot line-legend__dot--target"></i>${escapeHtml(t('spiele.lineLegendTarget'))}</span>` : ''}
        </div>
        <label class="line-slider-label" for="lineGuess">${escapeHtml(t('spiele.lineSliderLabel'))}</label>
        <input id="lineGuess" class="numberline-slider" type="range" min="0" max="1000" step="1" value="${sliderValue}" aria-describedby="lineGuessValue" ${result ? 'disabled' : ''}>
        <div class="line-slider-value"><span>0</span><output id="lineGuessValue" for="lineGuess" aria-live="polite">${formatDeNumber(guess)}</output><span>${formatDeNumber(round.max)}</span></div>
        ${result ? `
          <div class="feedback ${result.points >= 15 ? 'feedback--ok' : 'feedback--err'} mt-2" role="status" aria-live="polite">
            <div class="feedback__title">${escapeHtml(result.points >= 15 ? t('quiz.feedbackOk') : t('quiz.feedbackBad'))}</div>
            <p>${escapeHtml(t('spiele.lineResult', { G: formatDeNumber(result.guess), T: formatDeNumber(round.target), P: result.points }))}</p>
          </div>
          <button type="button" class="btn btn--primary btn--lg mt-2" id="btnLineNext">${escapeHtml(t('spiele.next'))} ${icons.arrowRight(17)}</button>
        ` : `<button type="button" class="btn btn--primary btn--lg mt-2" id="btnLineCheck">${icons.check(17)} <span>${escapeHtml(t('spiele.lineCheck'))}</span></button>`}
      </section>
    `);

    container.querySelector('#btnLineBack')?.addEventListener('click', onBack);
    const slider = container.querySelector('#lineGuess');
    slider?.addEventListener('input', () => {
      sliderValue = Number(slider.value);
      const value = Math.round((sliderValue / 1_000) * round.max);
      const output = container.querySelector('#lineGuessValue');
      const marker = container.querySelector('.numberline__marker--guess');
      if (output) output.textContent = formatDeNumber(value);
      if (marker) marker.style.left = `${sliderValue / 10}%`;
    });
    container.querySelector('#btnLineCheck')?.addEventListener('click', () => {
      if (result) return;
      const guessValue = Math.round((sliderValue / 1_000) * round.max);
      const points = scoreNumberLinePlacement(guessValue, round.target, round.max);
      if (points >= 15) correct += 1;
      if (points > 0) addPoints(points);
      totalPoints += points;
      result = { guess: guessValue, points };
      renderRound();
    });
    container.querySelector('#btnLineNext')?.addEventListener('click', () => {
      roundIndex += 1;
      sliderValue = 500;
      result = null;
      round = createNumberLineRound(roundIndex);
      renderRound();
    });
  }

  function renderSummary() {
    if (totalPoints >= 90) onConfetti?.();
    container.innerHTML = shell(`
      <div class="card summary-card">
        <span class="game-card__icon" aria-hidden="true">📍</span>
        <h2>${escapeHtml(t('spiele.win'))}</h2>
        <p class="muted">${escapeHtml(t('spiele.lineSummary', { N: correct, M: ROUNDS, P: totalPoints, T: ROUNDS * 30 }))}</p>
        <div class="row mt-3" style="justify-content:center;flex-wrap:wrap">
          <button type="button" class="btn btn--primary" id="btnLineAgain">${icons.rotate(17)} <span>${escapeHtml(t('spiele.again'))}</span></button>
          <a href="#mathe" class="btn btn--secondary">${icons.mathe(17)} <span>${escapeHtml(t('spiele.reviewMath'))}</span></a>
          <button type="button" class="btn btn--secondary" id="btnLineHome">${escapeHtml(t('spiele.back'))}</button>
        </div>
      </div>
    `);
    container.querySelector('#btnLineAgain')?.addEventListener('click', () => {
      roundIndex = 0;
      correct = 0;
      totalPoints = 0;
      sliderValue = 500;
      round = createNumberLineRound(roundIndex);
      result = null;
      renderRound();
    });
    container.querySelector('#btnLineHome')?.addEventListener('click', onBack);
  }

  renderRound();
  return () => {};
}

export function mountFahrkartenFox(container, { shell, onBack, onConfetti, onToast }) {
  const ROUNDS = 5;
  let roundIndex = 0;
  let amountsCorrect = 0;
  let sentencesCorrect = 0;
  let totalPoints = 0;
  let challenge = createTravelChallenge();
  let stage = 'amount';
  let amountResult = null;
  let sentenceResult = null;

  function renderRound() {
    if (roundIndex >= ROUNDS) return renderSummary();
    const isAmountStage = stage === 'amount';
    const completedSteps = roundIndex * 2 + (stage === 'sentence' ? (sentenceResult ? 2 : 1) : 0);
    const totalSteps = ROUNDS * 2;

    container.innerHTML = shell(`
      <button type="button" class="btn btn--secondary btn--sm" id="btnTravelBack">${icons.arrowLeft(15)} <span>${escapeHtml(t('spiele.back'))}</span></button>
      <div class="row-between mt-2">
        <span class="strategy-chip">${escapeHtml(t('spiele.round', { N: roundIndex + 1, M: ROUNDS }))}</span>
        <span class="strategy-chip">${escapeHtml(t('spiele.pointsEarned', { N: totalPoints }))}</span>
      </div>
      <div class="game-progress" role="progressbar" aria-valuenow="${completedSteps}" aria-valuemin="0" aria-valuemax="${totalSteps}" aria-label="${escapeHtml(t('spiele.travelProgress'))}">
        <span style="width:${Math.round((completedSteps / totalSteps) * 100)}%"></span>
      </div>
      <section class="snap-card mission-card travel-game-card" aria-labelledby="travelQuestion">
        <div class="row-between" style="justify-content:center;gap:.5rem;flex-wrap:wrap">
          <span class="strategy-chip">${escapeHtml(t('spiele.travelStep', { N: isAmountStage ? 1 : 2 }))}</span>
          <span class="strategy-chip">${escapeHtml(t('spiele.travelTopic'))}</span>
        </div>
        <h2 id="travelQuestion" class="mission-card__question" lang="de">${escapeHtml(challenge.promptDe)}</h2>
        ${renderPlHint(challenge.promptPl)}
        <div class="mission-card__expression" lang="de">${escapeHtml(challenge.expression)}</div>
        ${isAmountStage ? `
          <form id="travelAmountForm" class="travel-answer-form">
            <label class="line-slider-label" for="travelAmount">${escapeHtml(t('spiele.travelAmountLabel'))}</label>
            <div class="travel-answer-field">
              <input id="travelAmount" class="answer-input travel-amount-input" name="amount" type="text" inputmode="decimal" autocomplete="off" required placeholder="${escapeHtml(t('spiele.travelAmountPlaceholder'))}" aria-describedby="travelAmountHint">
              <span aria-hidden="true">€</span>
            </div>
            <p id="travelAmountHint" class="small muted">${escapeHtml(t('spiele.travelAmountHint'))}</p>
            <button type="submit" class="btn btn--primary btn--lg mt-2">${icons.check(17)} <span>${escapeHtml(t('spiele.travelAmountCheck'))}</span></button>
          </form>
        ` : `
          <div class="feedback ${amountResult.ok ? 'feedback--ok' : 'feedback--err'} mt-2" role="status" aria-live="polite">
            <p>${escapeHtml(amountResult.ok ? t('spiele.travelAmountCorrect') : t('spiele.travelAmountReveal', { A: challenge.roundTripText }))}</p>
          </div>
          <h3 class="travel-sentence-heading">${escapeHtml(t('spiele.travelSentencePrompt'))}</h3>
          <div class="options-grid options-grid--single" role="group" aria-label="${escapeHtml(t('spiele.travelSentenceChoices'))}">
            ${challenge.sentenceOptions.map((sentence, optionIndex) => {
              const isCorrect = sentenceResult && sentence === challenge.answerSentence;
              const isWrong = sentenceResult && optionIndex === sentenceResult.choiceIndex && !sentenceResult.ok;
              return `<button type="button" class="opt-btn travel-sentence-option ${isCorrect ? 'is-correct' : ''} ${isWrong ? 'is-wrong' : ''}" lang="de" data-travel-sentence="${optionIndex}" ${sentenceResult ? 'disabled' : ''}>${escapeHtml(sentence)}</button>`;
            }).join('')}
          </div>
          ${sentenceResult ? `
            <div class="feedback ${sentenceResult.ok ? 'feedback--ok' : 'feedback--err'} mt-2" role="status" aria-live="polite">
              <div class="feedback__title">${escapeHtml(sentenceResult.ok ? t('spiele.travelSentenceCorrect') : t('spiele.travelSentenceRevealLabel'))}</div>
              ${sentenceResult.ok ? '' : `<p class="mt-1" lang="de">${escapeHtml(challenge.answerSentence)}</p>`}
              <p class="mt-1" lang="de">${escapeHtml(challenge.explainDe)}</p>
              ${renderPlHint(challenge.explainPl)}
            </div>
            <button type="button" class="btn btn--primary btn--lg mt-2" id="btnTravelNext">${escapeHtml(t('spiele.next'))} ${icons.arrowRight(17)}</button>
          ` : ''}
        `}
      </section>
    `);

    container.querySelector('#btnTravelBack')?.addEventListener('click', onBack);
    container.querySelector('#travelAmountForm')?.addEventListener('submit', submitAmount);
    container.querySelectorAll('[data-travel-sentence]').forEach((button) => {
      button.addEventListener('click', () => chooseSentence(Number(button.dataset.travelSentence)));
    });
    container.querySelector('#btnTravelNext')?.addEventListener('click', nextRound);
  }

  function submitAmount(event) {
    event.preventDefault();
    if (amountResult) return;
    const raw = container.querySelector('#travelAmount')?.value || '';
    const enteredCents = parseEuroCents(raw);
    const ok = enteredCents === challenge.roundTripCents;
    amountResult = { ok };
    if (ok) {
      amountsCorrect += 1;
      totalPoints += 10;
      addPoints(10);
      onToast?.(t('spiele.pointsEarned', { N: 10 }), 'ok');
    }
    stage = 'sentence';
    renderRound();
  }

  function chooseSentence(choiceIndex) {
    if (sentenceResult) return;
    const selected = challenge.sentenceOptions[choiceIndex];
    const ok = selected === challenge.answerSentence;
    sentenceResult = { ok, choiceIndex };
    if (ok) {
      sentencesCorrect += 1;
      totalPoints += 10;
      addPoints(10);
      onToast?.(t('spiele.pointsEarned', { N: 10 }), 'ok');
    }
    renderRound();
  }

  function nextRound() {
    roundIndex += 1;
    if (roundIndex >= ROUNDS) return renderSummary();
    challenge = createTravelChallenge();
    stage = 'amount';
    amountResult = null;
    sentenceResult = null;
    renderRound();
  }

  function renderSummary() {
    if (totalPoints >= 80) onConfetti?.();
    container.innerHTML = shell(`
      <div class="card summary-card">
        <span class="game-card__icon" aria-hidden="true">🦊</span>
        <h2>${escapeHtml(t('spiele.win'))}</h2>
        <p class="muted">${escapeHtml(t('spiele.travelSummary', { A: amountsCorrect, S: sentencesCorrect, M: ROUNDS, P: totalPoints, T: ROUNDS * 20 }))}</p>
        <div class="row mt-3" style="justify-content:center;flex-wrap:wrap">
          <button type="button" class="btn btn--primary" id="btnTravelAgain">${icons.rotate(17)} <span>${escapeHtml(t('spiele.again'))}</span></button>
          <a href="#mathe" class="btn btn--secondary">${icons.mathe(17)} <span>${escapeHtml(t('spiele.reviewMath'))}</span></a>
          <button type="button" class="btn btn--secondary" id="btnTravelHome">${escapeHtml(t('spiele.back'))}</button>
        </div>
      </div>
    `);
    container.querySelector('#btnTravelAgain')?.addEventListener('click', () => {
      roundIndex = 0;
      amountsCorrect = 0;
      sentencesCorrect = 0;
      totalPoints = 0;
      challenge = createTravelChallenge();
      stage = 'amount';
      amountResult = null;
      sentenceResult = null;
      renderRound();
    });
    container.querySelector('#btnTravelHome')?.addEventListener('click', onBack);
  }

  renderRound();
  return () => {};
}
