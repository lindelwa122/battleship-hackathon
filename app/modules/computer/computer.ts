import Player from '../player/player';

interface Ship {
  isSunk: () => boolean;
}

// interface BoardCell {
//   hit: boolean;
//   shipInfo?: { ship: Ship };
// }

interface ShipInfo {
  ship: Ship;
  direction: 'horizontal' | 'vertical';
  isStart: boolean;
}

interface BoardCell {
  shipInfo: ShipInfo | null;
  hit: boolean;
}

interface AttackResult {
  hitSpots: [number, number][];
  shipHit: boolean;
}

interface Gameboard {
  getBoard: () => BoardCell[][];
  isAllSunk: () => boolean;
  receiveAttack: (row: number, col: number) => AttackResult;
}

interface Player {
  attack: (row: number, col: number) => { shipHit: boolean; hitSpots: [number, number][] } | null;
}

interface Coordinate {
  row: number;
  col: number;
}

const Computer = (gameboard: Gameboard, bool: boolean = false) => {
  const p: Player = Player(gameboard, true);
  const _targets: Coordinate[] = [];
  const _illegalSpots: Set<string> = new Set();

  if (bool) console.log('Computer player created');

  const _getPotentialTarget = (): Coordinate | undefined => {
    const pickOne = (arr: Coordinate[]): Coordinate => {
      const random = Math.floor(Math.random() * arr.length);
      return arr[random];
    };

    const board = gameboard.getBoard();
    const targets: Coordinate[] = [];

    for (const { row, col } of _targets) {
      if (row - 1 >= 0 && !board[row - 1][col].hit) {
        targets.push({ row: row - 1, col });
      }

      if (col + 1 <= 9 && !board[row][col + 1].hit) {
        targets.push({ row, col: col + 1 });
      }

      if (row + 1 <= 9 && !board[row + 1][col].hit) {
        targets.push({ row: row + 1, col });
      }

      if (col - 1 >= 0 && !board[row][col - 1].hit) {
        targets.push({ row, col: col - 1 });
      }

      if (targets.length > 0) return pickOne(targets);
    }
  };

  const _getCoords = (): Coordinate => {
    if (_targets.length > 0) {
      const target = _getPotentialTarget();
      if (target) return target;
    }

    while (true) {
      const random = (): number => Math.floor(Math.random() * 10);
      const row = random();
      const col = random();

      if (!_illegalSpots.has(`${row},${col}`)) return { row, col };
    }
  };

  const _hasShipSank = (row: number, col: number): boolean => {
    const board = gameboard.getBoard();
    const shipInfo = board[row][col].shipInfo;
    return shipInfo ? shipInfo.ship.isSunk() : false;
  };

  const _updateIllegalSpots = (spots: [number, number][]): void => {
    spots.forEach(([row, col]) => _illegalSpots.add(`${row},${col}`));
  };

  const _clearTargets = (): void => {
    _targets.splice(0, _targets.length);
  };

  const _attack = (row: number, col: number): void => {
    const result = p.attack(row, col);
    if (result) {
      const { shipHit, hitSpots } = result;
      _updateIllegalSpots(hitSpots);

      const shipSank = shipHit ? _hasShipSank(row, col) : false;
      if (shipHit && shipSank) {
        _clearTargets();
        prepareAttack();
      } else if (shipHit && !shipSank) {
        _targets.push({ row, col });
        prepareAttack();
      }
    }
  };

  const prepareAttack = (): void => {
    const { row, col } = _getCoords();
    _attack(row, col);
  };

  return { prepareAttack };
};

export default Computer;