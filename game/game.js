const root = document.querySelector('#game');
const progressKey = 'slop-first-resurrection-progress';
const bestKey = 'slop-first-resurrection-best';
let quests;
let state;
let best;
let storageAvailable = true;

function readSaved(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    storageAvailable = false;
    return null;
  }
}

function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    storageAvailable = false;
  }
}

function freshState() {
  return { index: 0, wrong: null, answered: false, earned: [] };
}

function validState(value) {
  return value && Number.isInteger(value.index) &&
    value.index >= 0 && value.index <= quests.length &&
    Array.isArray(value.earned) && value.earned.length === value.index + (value.answered ? 1 : 0) &&
    value.earned.every(n => n === 0 || n === 50 || n === 100) &&
    typeof value.answered === 'boolean' &&
    (value.wrong === null || Number.isInteger(value.wrong) && value.wrong >= 0 && value.wrong < 4) &&
    !(value.index === quests.length && value.answered);
}

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function button(text, action, primary = false) {
  const node = element('button', text, primary ? 'primary' : '');
  node.type = 'button';
  node.addEventListener('click', action);
  return node;
}

function clear() {
  root.replaceChildren();
}

function focusHeading(node) {
  node.tabIndex = -1;
  node.focus();
}

function total() {
  return state.earned.reduce((sum, points) => sum + points, 0);
}

function noteStorage() {
  if (!storageAvailable) root.append(element('p', 'Browser storage is unavailable. Progress cannot be saved.'));
}

function startScreen() {
  clear();
  root.append(element('h1', 'Slop Resurrector — First Resurrection'));
  root.append(element('p', 'Practice reading intent, finding code problems, and checking repairs.'));
  if (Number.isFinite(best)) root.append(element('p', 'Best score: ' + best + ' / 1200'));
  root.append(button('Start', () => {
    if (state.index === quests.length) state = freshState();
    save(progressKey, state);
    questScreen();
  }, true));
  noteStorage();
}

function answer(index) {
  if (state.answered || state.wrong === index) return;
  const quest = quests[state.index];
  if (index === quest.correctIndex) {
    state.earned.push(state.wrong === null ? quest.points : Math.floor(quest.points / 2));
    state.answered = true;
  } else if (state.wrong === null) {
    state.wrong = index;
  } else {
    state.earned.push(0);
    state.answered = true;
  }
  save(progressKey, state);
  questScreen(true);
}

function next() {
  state.index++;
  state.wrong = null;
  state.answered = false;
  if (state.index === quests.length) {
    best = Math.max(Number.isFinite(best) ? best : 0, total());
    save(bestKey, best);
    save(progressKey, state);
    finishScreen();
  } else {
    save(progressKey, state);
    questScreen();
  }
}

function questScreen(showFeedback = false) {
  clear();
  const quest = quests[state.index];
  root.append(element('p', 'Quest ' + (state.index + 1) + ' of ' + quests.length + ' · Score ' + total(), 'label'));
  const progress = element('progress');
  progress.max = quests.length;
  progress.value = state.index + 1;
  progress.setAttribute('aria-label', 'Quest progress');
  root.append(progress, element('p', quest.concept, 'label'));
  const heading = element('h1', quest.title);
  root.append(heading, element('h2', 'Intent'), element('p', quest.intent), element('h2', 'Pseudocode'));
  const steps = element('ul');
  for (const line of quest.pseudocode.split('\n')) {
    const item = element('li');
    richText(item, line);
    steps.append(item);
  }
  root.append(steps, element('h2', 'Code'));
  const pre = element('pre');
  pre.append(element('code', quest.code));
  root.append(pre, element('h2', quest.question));
  const choices = element('div', undefined, 'choices');
  quest.choices.forEach((choice, index) => {
    const control = button('');
    control.append(document.createTextNode((index + 1) + '. '));
    richText(control, choice);
    control.disabled = state.answered || state.wrong === index;
    choices.append(control);
    control.addEventListener('click', () => answer(index));
  });
  root.append(choices);
  if (state.wrong !== null || state.answered) {
    const feedback = element('section', undefined, 'feedback');
    const message = state.answered
      ? (state.earned.at(-1) > 0 ? 'Correct. ' : 'Incorrect. ') + state.earned.at(-1) + ' points earned.'
      : 'Incorrect. You can try once more for half points.';
    const feedbackHeading = element('h2', message);
    feedback.append(feedbackHeading, element('p', quest.explanation));
    root.append(feedback);
    if (state.answered) root.append(button('Next', next, true));
    if (showFeedback) focusHeading(feedbackHeading);
  } else if (showFeedback) {
    focusHeading(heading);
  }
  noteStorage();
  if (!showFeedback) focusHeading(heading);
}

function richText(node, text) {
  for (const [index, part] of text.split('`').entries()) {
    node.append(index % 2 ? element('code', part) : document.createTextNode(part));
  }
}

function finishScreen() {
  clear();
  const heading = element('h1', 'Resurrection complete');
  root.append(heading, element('p', 'Total score: ' + total() + ' / 1200'));
  const concepts = new Map();
  quests.forEach((quest, index) => {
    const score = concepts.get(quest.concept) || { earned: 0, possible: 0 };
    score.earned += state.earned[index];
    score.possible += quest.points;
    concepts.set(quest.concept, score);
  });
  root.append(element('h2', 'Scores by concept'));
  const scores = element('ul');
  const practice = element('ul');
  for (const [concept, score] of concepts) {
    scores.append(element('li', concept + ': ' + score.earned + ' / ' + score.possible));
    if (score.earned < score.possible) practice.append(element('li', concept));
  }
  root.append(scores, element('h2', 'Practice list'));
  root.append(practice.children.length ? practice : element('p', 'No points lost.'));
  if (Number.isFinite(best)) root.append(element('p', 'Best score: ' + best + ' / 1200'));
  root.append(button('Play Again', () => {
    state = freshState();
    save(progressKey, state);
    questScreen();
  }, true));
  noteStorage();
  focusHeading(heading);
}

async function load() {
  try {
    const response = await fetch('quests.json');
    if (!response.ok) throw new Error('Quest data could not be read.');
    quests = (await response.json()).quests;
    const saved = readSaved(progressKey);
    state = validState(saved) ? saved : freshState();
    best = readSaved(bestKey);
    startScreen();
  } catch {
    clear();
    root.append(element('h1', 'Game unavailable'), element('p', 'The quest data could not be read.'));
  }
}

load();
