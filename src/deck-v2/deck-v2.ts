export function getShuffledDeck() {
  return shuffleArray(STARTING_DECK);
}

export const STARTING_DECK = [
  103,
  104,
  105,
  106,
  107,
  108,
  109,
  110,
  111,
  112,
  113,
  203,
  204,
  205,
  206,
  207,
  208,
  209,
  210,
  211,
  212,
  213,
  303,
  304,
  305,
  306,
  307,
  308,
  309,
  310,
  311,
  312,
  313,
  403,
  404,
  405,
  406,
  407,
  408,
  409,
  410,
  411,
  412,
  413,
  5001,
  5002,
]

function shuffleArray(numArray: number[]) {
  const arrayCopy = [...numArray];

  // Start with end of array
  let countdown = arrayCopy.length;
  let valueToSwap: number;

  while (countdown) {
    // Get value from front of deck
    valueToSwap = Math.floor(Math.random() * countdown--);
    // and swap with value from end of deck
    [arrayCopy[countdown], arrayCopy[valueToSwap]] = [arrayCopy[valueToSwap], arrayCopy[countdown]];
  }

  return arrayCopy;
}