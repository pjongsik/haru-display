const additions = require("./quotes.json");
const initialCollection = {
  collectionVersion: 1,
  quotes: [
    ...additions,
    { text: "시작이 반이다.", by: "한국 속담" },
    { text: "천 리 길도\n한 걸음부터.", by: "한국 속담" },
    { text: "가는 말이 고와야\n오는 말이 곱다.", by: "한국 속담" },
  ],
};

function upgradeCollection(saved) {
  if (saved.collectionVersion >= 1) return saved;
  const key = ({ text, by }) => JSON.stringify([text.trim(), by.trim()]);
  const existing = new Set(saved.quotes.map(key));
  return {
    ...saved,
    collectionVersion: 1,
    quotes: [
      ...saved.quotes,
      ...additions.filter((q) => !existing.has(key(q))),
    ],
  };
}

module.exports = { initialCollection, upgradeCollection };
