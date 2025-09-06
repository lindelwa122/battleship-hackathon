import React from 'react';

interface Ship {
  isSunk: () => boolean;
}

interface ShipInfo {
  ship: Ship;
}

interface BoardCell {
  shipInfo: ShipInfo | null;
  hit: boolean;
}

interface Coordinate {
  row: number;
  col: number;
}

interface Gui {
  getPlayerPosition: (compGridRef: React.RefObject<HTMLDivElement>) => Promise<Coordinate>;
  paintBoard: (board: BoardCell[][], gridRef: React.RefObject<HTMLDivElement>, computer?: boolean) => void;
  showForm: (formRef: React.RefObject<HTMLFormElement>) => void;
  hideForm: (formRef: React.RefObject<HTMLFormElement>) => void;
}

const GuiFactory = (): Gui => {
  const paintBoard = (board: BoardCell[][], gridRef: React.RefObject<HTMLDivElement>, computer: boolean = false): void => {
    if (!gridRef.current) return;

    for (let row = 0; row < board.length; row++) {
      for (let col = 0; col < board[row].length; col++) {
        const box = gridRef.current.querySelector(
          `.row[data-coord='${row}'] > .col[data-coord='${col}']`
        ) as HTMLElement | null;

        if (!box) continue;

        // Clear previous classes
        box.classList.remove('ship', 'hit', 'sunk');

        const spot = board[row][col];
        const shipInfo = spot.shipInfo;
        if (shipInfo && shipInfo.ship.isSunk()) {
          box.classList.add('sunk');
        } else if (shipInfo && spot.hit) {
          box.classList.add('ship', 'hit');
        } else if (shipInfo && !computer) {
          box.classList.add('ship');
        } else if (spot.hit) {
          box.classList.add('hit');
        }
      }
    }
  };

  const getPlayerPosition = (compGridRef: React.RefObject<HTMLDivElement>): Promise<Coordinate> => {
    return new Promise<Coordinate>((resolve) => {
      if (!compGridRef.current) {
        console.warn('Computer grid ref not found');
        return;
      }

      const spots = compGridRef.current.querySelectorAll('.col') as NodeListOf<HTMLElement>;

      const handleClick = (e: Event): void => {
        spots.forEach((spot) => {
          spot.removeEventListener('click', handleClick);
        });

        const ele = e.target as HTMLElement;
        const parent = ele.parentElement as HTMLElement;
        const row = Number(parent.dataset.coord);
        const col = Number(ele.dataset.coord);
        resolve({ row, col });
      };

      spots.forEach((spot) => {
        spot.addEventListener('click', handleClick);
      });
    });
  };

  const showForm = (formRef: React.RefObject<HTMLFormElement>): void => {
    if (formRef.current) {
      formRef.current.style.display = 'flex';
    }
  };

  const hideForm = (formRef: React.RefObject<HTMLFormElement>): void => {
    if (formRef.current) {
      formRef.current.style.display = 'none';
    }
  };

  return { getPlayerPosition, paintBoard, showForm, hideForm };
};

export default GuiFactory;