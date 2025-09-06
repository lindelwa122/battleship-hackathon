interface Ship {
  getLength: () => number;
  getHits: () => number;
  hit: () => void;
  isSunk: () => boolean;
}

const ShipMain = (len: number = 1): Ship => {
  let hits: number = 0;

  const getLength = (): number => len;
  const getHits = (): number => hits;
  const isSunk = (): boolean => len === hits;
  const hit = (): void => {
    if (!isSunk()) hits++;
  };

  return { getHits, getLength, hit, isSunk };
};

export default ShipMain;