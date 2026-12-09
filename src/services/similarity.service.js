const { normalizeForDuplicate } = require('../utils/normalize');

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'is', 'am', 'are', 'was', 'were', 'be', 'been',
  'in', 'on', 'at', 'to', 'for', 'of', 'with', 'from', 'by', 'and',
  'or', 'my', 'our', 'me', 'it', 'this', 'that', 'please', 'since',
]);

function tokenizeForSimilarity(text) {
  const raw = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  const filtered = raw.filter((token) => !STOP_WORDS.has(token));
  return filtered.length > 0 ? filtered : raw;
}

function buildTermFreq(tokens) {
  const tf = new Map();
  for (const token of tokens) {
    tf.set(token, (tf.get(token) || 0) + 1);
  }
  return tf;
}

function computeCosine(vecA, vecB) {
  let dot = 0;
  let normA = 0;
  let normB = 0;

  for (const [term, valA] of vecA.entries()) {
    normA += valA * valA;
    const valB = vecB.get(term);
    if (valB !== undefined) {
      dot += valA * valB;
    }
  }

  for (const valB of vecB.values()) {
    normB += valB * valB;
  }

  if (normA === 0 || normB === 0) {
    return 0;
  }

  const score = dot / (Math.sqrt(normA) * Math.sqrt(normB));
  return Math.max(0, Math.min(1, score));
}

/**
 * Ranks all other complaints by text similarity to target.
 * @param {{ id: number, text: string }} target
 * @param {Array<{ id: number, text: string }>} allComplaints
 * @param {number} k
 * @returns {Array<{ id: number, score: number }>}
 */
function findSimilarComplaints(target, allComplaints, k) {
  const others = allComplaints.filter((c) => c.id !== target.id);
  if (others.length === 0) {
    return [];
  }

  const docs = [target, ...others];
  const docTokens = docs.map((d) => tokenizeForSimilarity(d.text));
  const docTFs = docTokens.map(buildTermFreq);

  const df = new Map();
  for (const tf of docTFs) {
    for (const term of tf.keys()) {
      df.set(term, (df.get(term) || 0) + 1);
    }
  }

  const N = docs.length;
  const idf = new Map();
  for (const [term, count] of df.entries()) {
    idf.set(term, Math.log((N + 1) / (count + 1)) + 1);
  }

  const toTfIdf = (tf) => {
    const vec = new Map();
    for (const [term, freq] of tf.entries()) {
      vec.set(term, freq * (idf.get(term) || 1));
    }
    return vec;
  };

  const targetVec = toTfIdf(docTFs[0]);
  const targetNormalized = normalizeForDuplicate(target.text);

  const scored = others.map((candidate, idx) => {
    let score;
    if (normalizeForDuplicate(candidate.text) === targetNormalized) {
      score = 1;
    } else {
      const candidateVec = toTfIdf(docTFs[idx + 1]);
      score = computeCosine(targetVec, candidateVec);
    }

    return {
      id: candidate.id,
      score: Number(score.toFixed(4)),
    };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    return a.id - b.id;
  });

  return scored.slice(0, k);
}

module.exports = {
  findSimilarComplaints,
};