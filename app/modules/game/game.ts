import React from 'react';
import Gameboard from '../gameboard/gameboard';
import Player from '../player/player';
import Computer from '../computer/computer';
import GuiFactory from '../gui/gui';

interface Ship {
  getLength: () => number;
  isSunk: () => boolean;
}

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
  shipHit: boolean;
  hitSpots: [number, number][];
}

interface Coordinate {
  row: number;
  col: number;
}

interface ShipCoordsResult {
  dir: 'horizontal' | 'vertical';
  shipCoords: Coordinate[];
}

interface Gameboard {
  getBoard: () => BoardCell[][];
  isAllSunk: () => boolean;
  receiveAttack: (row: number, col: number) => AttackResult;
}

interface Player {
  attack: (row: number, col: number) => AttackResult | null;
}

interface Computer {
  prepareAttack: () => void;
}

const Game = (formRef: React.RefObject<HTMLFormElement>, myGridRef: React.RefObject<HTMLDivElement>, compGridRef: React.RefObject<HTMLDivElement>, dialogRef: React.RefObject<HTMLDialogElement>, setUserWon: React.Dispatch<React.SetStateAction<boolean>>, playMusic: (src: string) => void) => {
  const _pB: Gameboard = Gameboard(playMusic); // playerBoard
  const _cB: Gameboard = Gameboard(playMusic); // computerBoard

  const _player: Player = Player(_cB);
  const _comp: Computer = Computer(_pB, true);

  const _isGameOver = (): boolean => {
    return _pB.isAllSunk() || _cB.isAllSunk();
  };

  const _cleanUpBoard = (gridRef: React.RefObject<HTMLDivElement>): void => {
    const spots = gridRef.current?.querySelectorAll('.col') as NodeListOf<HTMLElement> | undefined;
    spots?.forEach((spot) => spot.classList.remove('sunk', 'ship', 'hit'));
  };

  const _restartGame = (): void => {
    const playBtn = dialogRef.current?.querySelector('.play-again-btn') as HTMLElement | null;
    if (!playBtn || !dialogRef.current) return;

    const handleClick = (): void => {
      playBtn.removeEventListener('click', handleClick);
      dialogRef.current!.close();
      _cleanUpBoard(myGridRef);
      _cleanUpBoard(compGridRef);
      GuiFactory().showForm(formRef);
      setUserWon(false);
      const newGame = Game(formRef, myGridRef, compGridRef, dialogRef, setUserWon, playMusic);
      newGame.play();
    };

    playBtn.addEventListener('click', handleClick);
  };

  const _displayWinner = (): void => {
    const playerWon = _cB.isAllSunk();
    if (dialogRef.current) {
      dialogRef.current.showModal();
      const textContainer = dialogRef.current.querySelector('p') as HTMLParagraphElement | null;
      if (textContainer) {
        if (playerWon) {
          setUserWon(true);
          playMusic('/assets/audio/win.mp3');
        } else {
          playMusic('/assets/audio/lose.mp3');
        }

        textContainer.textContent = playerWon
          ? 'Game Over. Congratulations!! You won.'
          : 'Game Over. You lost.';
      }
    }
    _restartGame();
  };

  let _currentPlayer: 'player' | 'comp' = 'player';
  const play = async (): Promise<void> => {
    while (!_isGameOver()) {
      if (_currentPlayer === 'player') {
        const { row, col } = await GuiFactory().getPlayerPosition(compGridRef);
        const res = _player.attack(row, col);

        if (res && !res.shipHit) _currentPlayer = 'comp';

        // Update board
        const b = _cB.getBoard();
        GuiFactory().paintBoard(b, compGridRef, true);
      } else {
        _comp.prepareAttack();
        _currentPlayer = 'player';

        // Update board
        const b = _pB.getBoard();
        GuiFactory().paintBoard(b, myGridRef);
      }
    }

    _displayWinner();
  };

  const _findShipStart = (row: number, col: number, shipInfo: ShipInfo): Coordinate => {
    const board = _pB.getBoard();
    for (let i = 0; i < 4; i++) {
      let step: ShipInfo | null;
      if (shipInfo.direction === 'horizontal') {
        step = board[row][col - i]?.shipInfo;
        if (step?.isStart) {
          return { row, col: col - i };
        }
      } else {
        step = board[row - i]?.[col]?.shipInfo;
        if (step?.isStart) {
          return { row: row - i, col };
        }
      }
    }
    return { row, col }; // Fallback
  };

  const _getShipInfo = (row: number, col: number): ShipCoordsResult | null => {
    const shipCoords: Coordinate[] = [];
    const board = _pB.getBoard();
    const shipInfo = board[row][col].shipInfo;
    if (!shipInfo) return null;

    const shipLen = shipInfo.ship.getLength();
    const shipStart = _findShipStart(row, col, shipInfo);

    console.log('row start', shipStart.row);
    console.log('col start', shipStart.col);

    for (let i = 0; i < shipLen; i++) {
      if (shipInfo.direction === 'horizontal') {
        shipCoords.push({ row, col: shipStart.col + i });
      } else {
        shipCoords.push({ row: shipStart.row + i, col });
      }
    }

    return { dir: shipInfo.direction, shipCoords };
  };

  const _validateNewCoords = (row: number, col: number, shipLen: number, dir: 'horizontal' | 'vertical'): boolean => {
    const isOccupied = (row: number, col: number): boolean => {
      const board = _pB.getBoard();
      if (row >= 0 && row <= 9 && col >= 0 && col <= 9) {
        return Boolean(board[row][col].shipInfo);
      }
      return false;
    };

    const isLegal = (spots: Coordinate[]): boolean => {
      for (const spot of spots) {
        const { row, col } = spot;
        if (
          isOccupied(row, col) ||
          isOccupied(row - 1, col) ||
          isOccupied(row + 1, col) ||
          isOccupied(row, col - 1) ||
          isOccupied(row, col + 1) ||
          isOccupied(row - 1, col - 1) ||
          isOccupied(row - 1, col + 1) ||
          isOccupied(row + 1, col - 1) ||
          isOccupied(row + 1, col + 1)
        ) {
          return false;
        }
      }
      return true;
    };

    const newCoords: Coordinate[] = [];
    for (let i = 0; i < shipLen; i++) {
      if (dir === 'horizontal') {
        newCoords.push({ row, col: col + i });
      } else {
        newCoords.push({ row: row + i, col });
      }
    }

    console.log(newCoords);

    return isLegal(newCoords);
  };

  const updateShipCoords = (row: number, col: number, newRow: number, newCol: number): boolean => {
    console.log('identify row', row);

    const board = _pB.getBoard();
    if (!board[row][col].shipInfo) return false;

    const shipInfo = _getShipInfo(row, col);
    if (!shipInfo) return false;

    const { shipCoords, dir } = shipInfo;
    if (!_validateNewCoords(newRow, newCol, shipCoords.length, dir)) {
      return false;
    }

    for (let i = 0; i < shipCoords.length; i++) {
      console.log('i', i);
      console.log('newRow', newRow);
      console.log('newCol', newCol);
      const { row: oldRow, col: oldCol } = shipCoords[i];
      console.log('row', oldRow);
      console.log('col', oldCol);
      if (dir === 'horizontal') {
        board[newRow][newCol + i] = board[oldRow][oldCol];
      } else {
        board[newRow + i][newCol] = board[oldRow][oldCol];
      }
      board[oldRow][oldCol] = { shipInfo: null, hit: false };
    }

    _cleanUpBoard(myGridRef);
    GuiFactory().paintBoard(_pB.getBoard(), myGridRef);

    return true;
  };

  const getPlayerBoard = () => _pB;
  const getComputerBoard = () => _cB;

  return { play, updateShipCoords, getPlayerBoard, getComputerBoard };
};

export default Game;