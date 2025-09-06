interface Gameboard {
  receiveAttack: (row: number, col: number) => {
    hitSpots: [number, number][];
    shipHit: boolean;
  };
}

interface AttackResult {
  shipHit: boolean;
  hitSpots: [number, number][];
}

const Player = (gameboard: Gameboard, boolean: boolean = false) => {
  if (boolean) console.log('Player created');

  const _illegalSpots: Set<string> = new Set();

  const _validateCoords = (row: number, col: number): boolean => {
    if (!(typeof row === 'number' && typeof col === 'number')) {
      throw new Error('Coordinates should be a number data type.');
    }

    if (isNaN(row) || isNaN(col)) {
      throw new Error('Coordinates should not be NaN.');
    }

    if (row < 0 || row > 9 || col < 0 || col > 9) {
      throw new Error('Invalid coordinates.');
    }

    if (_illegalSpots.has(`${row},${col}`)) {
      return false;
    }

    return true;
  };

  const attack = (row: number, col: number): AttackResult | null => {
    if (!_validateCoords(row, col)) return null;

    const { hitSpots, shipHit } = gameboard.receiveAttack(row, col);
    hitSpots.forEach(([row, col]) => _illegalSpots.add(`${row},${col}`));

    return { shipHit, hitSpots };
  };

  return { attack };
};

export default Player;