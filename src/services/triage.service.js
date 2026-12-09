const CATEGORY_RULES = [
  {
    category: 'electrical',
    tokens: new Set(['fan', 'light', 'switch', 'socket', 'wire', 'power', 'electric']),
  },
  {
    category: 'plumbing',
    tokens: new Set(['water', 'tap', 'leak', 'pipe', 'toilet', 'flush', 'drain']),
  },
  {
    category: 'internet',
    tokens: new Set(['wifi', 'internet', 'network', 'lan', 'router']),
  },
  {
    category: 'cleaning',
    tokens: new Set(['dirty', 'garbage', 'clean', 'mosquito', 'smell']),
  },
];

const URGENT_TOKENS = new Set([
  'fire',
  'spark',
  'sparks',
  'sparking',
  'shock',
  'smoke',
  'gas',
  'flood',
  'flooding',
]);

const HIGH_TOKENS = new Set(['broken', 'burst', 'blackout']);

const HIGH_PHRASES = [
  ['no', 'water'],
  ['no', 'power'],
  ['not', 'working'],
];

/**
 * Lowercases text and extracts maximal runs of ASCII letters and digits.
 * Everything else (spaces, punctuation, Bangla characters, etc.) separates tokens.
 */
function tokenize(text) {
  return text.toLowerCase().match(/[a-z0-9]+/g) || [];
}

function hasAnyToken(tokenSet, targetSet) {
  for (const token of targetSet) {
    if (tokenSet.has(token)) {
      return true;
    }
  }
  return false;
}

function hasPhrase(tokens, phrase) {
  const phraseLen = phrase.length;
  for (let i = 0; i <= tokens.length - phraseLen; i += 1) {
    let match = true;
    for (let j = 0; j < phraseLen; j += 1) {
      if (tokens[i + j] !== phrase[j]) {
        match = false;
        break;
      }
    }
    if (match) {
      return true;
    }
  }
  return false;
}

function classifyCategory(tokenSet) {
  for (const rule of CATEGORY_RULES) {
    if (hasAnyToken(tokenSet, rule.tokens)) {
      return rule.category;
    }
  }
  return 'other';
}

function classifyPriority(tokens, tokenSet, category) {
  if (hasAnyToken(tokenSet, URGENT_TOKENS)) {
    return { priority: 'urgent', slaHours: 4 };
  }

  const hasHighToken = hasAnyToken(tokenSet, HIGH_TOKENS);
  const hasHighPhrase = HIGH_PHRASES.some((phrase) => hasPhrase(tokens, phrase));

  if (hasHighToken || hasHighPhrase) {
    return { priority: 'high', slaHours: 24 };
  }

  if (category !== 'other') {
    return { priority: 'medium', slaHours: 72 };
  }

  return { priority: 'low', slaHours: 168 };
}

function triageComplaint(text) {
  const tokens = tokenize(text);
  const tokenSet = new Set(tokens);
  const category = classifyCategory(tokenSet);
  const { priority, slaHours } = classifyPriority(tokens, tokenSet, category);

  return { category, priority, slaHours };
}

module.exports = {
  tokenize,
  triageComplaint,
};