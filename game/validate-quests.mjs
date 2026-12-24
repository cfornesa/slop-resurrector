import { readFile } from 'node:fs/promises';

const concepts = ['Intent and prompting', 'Dead code', 'Structure', 'Duplication', 'Tangled flow', 'Verify and repair'];
const fields = ['id', 'concept', 'title', 'intent', 'pseudocode', 'code', 'question', 'choices', 'correctIndex', 'explanation', 'points'];
const errors = [];

try {
  const data = JSON.parse(await readFile(new URL('./quests.json', import.meta.url), 'utf8'));
  if (data.version !== 1) errors.push('Version must be 1.');
  if (!Array.isArray(data.quests)) throw new Error('Quests must be an array.');
  if (data.quests.length !== 12) errors.push('There must be 12 quests.');
  const ids = new Set();
  const counts = new Map(concepts.map(concept => [concept, 0]));
  data.quests.forEach((quest, index) => {
    if (!quest || typeof quest !== 'object' || Array.isArray(quest)) {
      errors.push('Quest ' + (index + 1) + ' must be an object.');
      return;
    }
    const id = 'Q' + String(index + 1).padStart(2, '0');
    if (quest.id !== id) errors.push(id + ': ID is out of order.');
    if (ids.has(quest.id)) errors.push(id + ': Duplicate ID.');
    ids.add(quest.id);
    for (const key of fields) {
      if (!(key in quest)) errors.push(id + ': Missing ' + key + '.');
    }
    for (const key of Object.keys(quest)) {
      if (!fields.includes(key)) errors.push(id + ': Unknown field ' + key + '.');
    }
    for (const key of ['id', 'concept', 'title', 'intent', 'pseudocode', 'code', 'question', 'explanation']) {
      if (typeof quest[key] !== 'string' || !quest[key].trim()) errors.push(id + ': Invalid ' + key + '.');
    }
    if (!counts.has(quest.concept)) errors.push(id + ': Unknown concept.');
    else counts.set(quest.concept, counts.get(quest.concept) + 1);
    if (quest.concept !== concepts[Math.floor(index / 2)]) errors.push(id + ': Concept is out of order.');
    if (!Array.isArray(quest.choices) || quest.choices.length < 3 || quest.choices.length > 4 ||
        !quest.choices.every(choice => typeof choice === 'string' && choice.trim())) {
      errors.push(id + ': Choices must contain 3 to 4 nonempty strings.');
    }
    if (!Number.isInteger(quest.correctIndex) || !Array.isArray(quest.choices) ||
        quest.correctIndex < 0 || quest.correctIndex >= quest.choices.length) errors.push(id + ': Invalid correctIndex.');
    if (quest.points !== 100) errors.push(id + ': Points must be 100.');
  });
  for (const [concept, count] of counts) {
    if (count !== 2) errors.push(concept + ': There must be 2 quests.');
  }
} catch (error) {
  errors.push(error.message);
}

if (errors.length) {
  for (const error of errors) console.error(error);
  process.exitCode = 1;
} else {
  console.log('Quest validation passed. 12 quests, 6 concepts.');
}
