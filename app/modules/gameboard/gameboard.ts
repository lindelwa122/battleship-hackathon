import ShipMain from '../ship/ship';

interface Ship {
  getLength: () => number;
  getHits: () => number;
  hit: () => void;
  isSunk: () => boolean;
}

interface ShipInfo {
  ship: Ship;
  direction: 'horizontal' | 'vertical';
  isStart: boolean;
  isEnd: boolean;
}

interface BoardCell {
  shipInfo: ShipInfo | null;
  hit: boolean;
}

interface AttackResult {
  hitSpots: [number, number][];
  shipHit: boolean;
}

interface SpotResult {
  spots: [number, number][];
  dir: 'horizontal' | 'vertical';
}

const Gameboard = (playMusic: (src: string) => void) => {
  const _board: BoardCell[][] = [];
  const _occupiedSpots: [number, number][] = [];
  const _ships: Ship[] = [];

  // Initialize board
  for (let i = 0; i < 10; i++) {
    const row: BoardCell[] = [];
    for (let j = 0; j < 10; j++) {
      row[j] = { shipInfo: null, hit: false };
    }
    _board.push(row);
  }

  const receiveAttack = (row: number, col: number): AttackResult => {
    const findShipStart = (row: number, col: number, shipInfo: ShipInfo): number => {
      for (let i = 0; i < 4; i++) {
        let step: ShipInfo | null;
        if (shipInfo.direction === 'horizontal') {
          step = _board[row][col - i]?.shipInfo;
          if (step?.isStart) {
            return col - i;
          }
        } else {
          step = _board[row - i]?.[col]?.shipInfo;
          if (step?.isStart) {
            return row - i;
          }
        }
      }
      return row; // Fallback, though logic ensures a start is found
    };

    const hitSpots: [number, number][] = [];
    const hitShip = (row: number, col: number): void => {
      _board[row][col].hit = true;
      hitSpots.push([row, col]);
    };

    const spot = _board[row][col];
    const shipInfo = spot.shipInfo;
    if (!spot.hit && shipInfo) {
      shipInfo.ship.hit();
      hitShip(row, col);

      // Hit adjacent spots that don't have ships by game logic
      if (row - 1 >= 0 && col - 1 >= 0) hitShip(row - 1, col - 1);
      if (row - 1 >= 0 && col + 1 <= 9) hitShip(row - 1, col + 1);
      if (row + 1 <= 9 && col - 1 >= 0) hitShip(row + 1, col - 1);
      if (row + 1 <= 9 && col + 1 <= 9) hitShip(row + 1, col + 1);

      if (shipInfo.ship.isSunk()) {
        playMusic('/assets/audio/sink.mp3');

        const shipLen = shipInfo.ship.getLength();
        const start = findShipStart(row, col, shipInfo);
        const dir = shipInfo.direction;

        for (let i = 0; i < shipLen; i++) {
          if (dir === 'horizontal') {
            if (i === 0 && start - 1 >= 0) hitShip(row, start - 1);
            if (start + i <= 9) {
              if (row - 1 >= 0) hitShip(row - 1, start + i);
              if (row + 1 <= 9) hitShip(row + 1, start + i);
            }
            if (i === shipLen - 1 && start + shipLen <= 9) {
              hitShip(row, start + shipLen);
            }
          } else {
            if (i === 0 && start - 1 >= 0) hitShip(start - 1, col);
            if (start + i <= 9) {
              if (col - 1 >= 0) hitShip(start + i, col - 1);
              if (col + 1 <= 9) hitShip(start + i, col + 1);
            }
            if (i === shipLen - 1 && start + shipLen <= 9) {
              hitShip(start + shipLen, col);
            }
          }
        }
      }

      return { hitSpots, shipHit: true };
    } else if (!spot.hit) {
      spot.hit = true;
      return { hitSpots: [[row, col]], shipHit: false };
    } else {
      return { hitSpots: [], shipHit: false };
    }
  };

  const arrayContains = (mainArr: [number, number][], searchArr: [number, number]): boolean => {
    for (const item of mainArr) {
      if (item.length !== searchArr.length) continue;
      if (item.toString() === searchArr.toString()) {
        return true;
      }
    }
    return false;
  };

  const _isLegal = (spots: [number, number][]): boolean => {
    for (const spot of spots) {
      const [row, col] = spot;
      if (
        arrayContains(_occupiedSpots, spot) ||
        arrayContains(_occupiedSpots, [row - 1, col]) ||
        arrayContains(_occupiedSpots, [row + 1, col]) ||
        arrayContains(_occupiedSpots, [row, col - 1]) ||
        arrayContains(_occupiedSpots, [row, col + 1]) ||
        arrayContains(_occupiedSpots, [row - 1, col - 1]) ||
        arrayContains(_occupiedSpots, [row - 1, col + 1]) ||
        arrayContains(_occupiedSpots, [row + 1, col - 1]) ||
        arrayContains(_occupiedSpots, [row + 1, col + 1])
      ) {
        return false;
      }
    }
    return true;
  };

  const _randCoords = (): [number, number] => [
    Math.floor(Math.random() * 10),
    Math.floor(Math.random() * 10),
  ];

  const _randDir = (): 'horizontal' | 'vertical' => {
    const ran = Math.floor(Math.random() * 2);
    return ran === 0 ? 'horizontal' : 'vertical';
  };

  const _randomSpots = (len: number): SpotResult => {
    if (typeof len !== 'number' || len < 0 || len > 4) {
      throw new Error('The length must be a number and inclusively between 1 and 4');
    }

    while (true) {
      const spots: [number, number][] = [];
      const [row, col] = _randCoords();
      const dir = _randDir();
      if (dir === 'horizontal' && col + len <= 10) {
        for (let i = 0; i < len; i++) {
          const curCol = col + i;
          spots.push([row, curCol]);
        }
      } else if (dir === 'vertical' && row + len <= 10) {
        for (let i = 0; i < len; i++) {
          const curRow = row + i;
          spots.push([curRow, col]);
        }
      } else {
        continue;
      }

      if (_isLegal(spots)) {
        spots.forEach((spot) => _occupiedSpots.push(spot));
        return { spots, dir };
      }
    }
  };

  const _createShip = (len: number): void => {
    if (typeof len !== 'number' || len < 0 || len > 4) {
      throw new Error('The length must be a number and inclusively between 1 and 4');
    }

    const s = ShipMain(len);
    _ships.push(s);
    const { dir, spots } = _randomSpots(len);
    spots.forEach((spot, index) => {
      const [row, col] = spot;
      _board[row][col].shipInfo = {
        ship: s,
        direction: dir,
        isStart: index === 0,
        isEnd: index === len - 1,
      };
    });
  };

  // Create ships
  for (let i = 1; i <= 4; i++) {
    for (let j = 0; j < 5 - i; j++) {
      _createShip(i);
    }
  }

  const getBoard = (): BoardCell[][] => _board;

  const isAllSunk = (): boolean => _ships.every((ship) => ship.isSunk());

  return { getBoard, isAllSunk, receiveAttack };
};

export default Gameboard;