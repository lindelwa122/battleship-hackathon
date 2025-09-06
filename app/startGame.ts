import React from 'react';
import Game from './modules/game/game';
import GuiFactory from './modules/gui/gui';

interface Game {
  play: () => Promise<void>;
  updateShipCoords: (row: number, col: number, newRow: number, newCol: number) => boolean;
  getPlayerBoard: () => Gameboard;
  getComputerBoard: () => Gameboard;
}

interface Gui {
  getPlayerPosition: (compGridRef: React.RefObject<HTMLDivElement>) => Promise<Coordinate>;
  paintBoard: (board: BoardCell[][], gridRef: React.RefObject<HTMLDivElement>, computer?: boolean) => void;
  showForm: (formRef: React.RefObject<HTMLFormElement>) => void;
  hideForm: (formRef: React.RefObject<HTMLFormElement>) => void;
}

interface Gameboard {
  getBoard: () => BoardCell[][];
}

interface BoardCell {
  shipInfo: ShipInfo | null;
  hit: boolean;
}

interface Ship {
  getLength: () => number;
  isSunk: () => boolean;
}

interface ShipInfo {
  ship: Ship;
  direction: 'horizontal' | 'vertical';
  isStart: boolean;
}

interface Coordinate {
  row: number;
  col: number;
}

interface FormData {
  oldRow: string;
  oldCol: string;
  newRow: string;
  newCol: string;
}

interface StartGameProps {
  formRef: React.RefObject<HTMLFormElement>;
  myGridRef: React.RefObject<HTMLDivElement>;
  compGridRef: React.RefObject<HTMLDivElement>;
  dialogRef: React.RefObject<HTMLDialogElement>;
  playMusic: (src: string) => void;
  setUserWon: React.Dispatch<React.SetStateAction<boolean>>;
}

const StartGame = ({ formRef, myGridRef, compGridRef, dialogRef, playMusic, setUserWon }: StartGameProps): void => {
  const game: Game = Game(formRef, myGridRef, compGridRef, dialogRef, setUserWon, playMusic);
  const gui: Gui = GuiFactory();

  const getFormData = (form: IterableIterator<[string, FormDataEntryValue]>): FormData => {
    const formData: FormData = { oldRow: '', oldCol: '', newRow: '', newCol: '' };
    for (const [name, value] of form) {
      if (typeof value === 'string') {
        formData[name as keyof FormData] = value;
      }
    }
    return formData;
  };

  const submitHandler = (e: React.FormEvent<HTMLFormElement> | SubmitEvent): void => {
    e.preventDefault();
    const form = e.target as HTMLFormElement;
    const formData = new FormData(form);
    const { oldRow, oldCol, newRow, newCol } = getFormData(formData.entries());
    const updated = game.updateShipCoords(Number(oldRow), Number(oldCol), Number(newRow), Number(newCol));
    if (!updated) {
      alert("Board wasn't updated, check if your coordinates are correct.");
    }
  };

  const playHandler = (): void => {
    const form = formRef.current;
    const playBtn = document.querySelector('.play-btn') as HTMLButtonElement;
    if (form) {
      form.removeEventListener('submit', submitHandler);
    }
    if (playBtn) {
      playBtn.removeEventListener('click', playHandler);
    }
    gui.hideForm(formRef);
    game.play();

    // Play background music
    playMusic("/assets/audio/battleship.mp3");
  };

  // Initialize the game: paint player's grid and show form
  gui.paintBoard(game.getPlayerBoard().getBoard(), myGridRef);
  gui.showForm(formRef);

  // Attach event handlers
  if (formRef.current) {
    formRef.current.addEventListener('submit', submitHandler);
  }
  const playBtn = document.querySelector('.play-btn') as HTMLButtonElement;
  if (playBtn) {
    playBtn.addEventListener('click', playHandler);
  }
};

export default StartGame;