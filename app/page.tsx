"use client";

import 'normalize.css';
import './styles.css';


import React, { useRef, useEffect, useState } from 'react';
import { useBackgroundMusic } from './customHooks/useBackgroundMusic';
import StartGame from './startGame';

import { sdk } from '@farcaster/miniapp-sdk'
 
// After your app is fully loaded and ready to display
await sdk.actions.ready();

import { useWindowSize } from 'react-use';
import Confetti from 'react-confetti';

const App: React.FC = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const myGridRef = useRef<HTMLDivElement>(null);
  const compGridRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const { playMusic } = useBackgroundMusic();
  const [userWon, setUserWon] = useState(false);

  useEffect(() => {
    StartGame({
      formRef,
      myGridRef,
      compGridRef,
      dialogRef,
      playMusic,
      setUserWon
    });
  }, [playMusic]);

  const audioRef = useRef<HTMLAudioElement>(null);
  const [isMusicPlaying, setIsMusicPlaying] = useState(true);

  useEffect(() => {
    if (isMusicPlaying && audioRef.current) {
      audioRef.current.play().catch((e) => {
        console.warn('Audio play failed:', e);
        setIsMusicPlaying(false);
      });
    }
  }, [isMusicPlaying]);

  const rows = Array.from({ length: 10 }, (_, i) => i);
  const cols = Array.from({ length: 10 }, (_, i) => i);
  const rowLabels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10'];
  const colLabels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J'];

  const { width, height } = useWindowSize();

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center">
      {userWon && <Confetti width={width} height={height} />}

      <header className="w-full max-w-4xl p-4">
        <h1 className="text-4xl font-bold text-center battleship">Battleships</h1>
        <form ref={formRef} className="update-coords flex flex-col sm:flex-row gap-4 mt-4 justify-center">
          <div className="from flex flex-col sm:flex-row gap-2 items-center">
            <div className="caption font-semibold text-black">From:</div>
            <select id="old-row-coords" name="oldRow" className="text-black p-2 border rounded">
              <option disabled>Row</option>
              {rows.map((row) => (
                <option className="text-black" key={row} value={row}>{row + 1}</option>
              ))}
            </select>
            <select id="old-col-coords" name="oldCol" className="text-black p-2 border rounded">
              <option disabled>Col</option>
              {colLabels.map((label, index) => (
                <option className="text-black" key={label} value={index}>{label}</option>
              ))}
            </select>
          </div>
          <div className="to flex flex-col sm:flex-row gap-2 items-center">
            <div className="caption text-black font-semibold">To:</div>
            <select id="new-row-coords" name="newRow" className="text-black p-2 border rounded">
              <option disabled>Row</option>
              {rows.map((row) => (
                <option className="text-black" key={row} value={row}>{row + 1}</option>
              ))}
            </select>
            <select id="new-col-coords" name="newCol" className="text-black p-2 border rounded">
              <option disabled>Col</option>
              {colLabels.map((label, index) => (
                <option className="text-black" key={label} value={index}>{label}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="update-coords-btn bg-blue-500 text-white p-2 rounded hover:bg-blue-600">
            Update Ship Position
          </button>
          <button type="button" className="play-btn bg-green-500 text-white p-2 rounded hover:bg-green-600">
            Play
          </button>
        </form>
      </header>

      <main className="w-full max-w-4xl flex flex-col sm:flex-row gap-8 p-4">
        <div className="my-grid flex-1" ref={myGridRef}>
          <div className="rows-coords grid grid-rows-10 gap-1 text-center">
            {colLabels.map((label) => (
              <div key={label} className="font-semibold">{label}</div>
            ))}
          </div>
          <div className="cols-coords grid grid-cols-10 gap-1 text-center">
            {rowLabels.map((label) => (
              <div key={label} className="font-semibold">{label}</div>
            ))}
          </div>
          <div className="board grid grid-rows-10 gap-1 mt-[-2.5rem] ml-[2rem]">
            {rows.map((row) => (
              <div key={row} className="row grid grid-cols-10 gap-1" data-coord={row}>
                {cols.map((col) => (
                  <div
                    key={`${row}-${col}`}
                    className="col w-8 h-8 border bg-white hover:bg-gray-200"
                    data-coord={col}
                  ></div>
                ))}
              </div>
            ))}
          </div>
          <div className="caption text-center font-semibold mt-2">Your grid</div>
        </div>
        <div className="comp-grid flex-1" ref={compGridRef}>
          <div className="rows-coords grid grid-rows-10 gap-1 text-center">
            {colLabels.map((label) => (
              <div key={label} className="font-semibold">{label}</div>
            ))}
          </div>
          <div className="cols-coords grid grid-cols-10 gap-1 text-center">
            {rowLabels.map((label) => (
              <div key={label} className="font-semibold">{label}</div>
            ))}
          </div>
          <div className="board grid grid-rows-10 gap-1 mt-[-2.5rem] ml-[2rem]">
            {rows.map((row) => (
              <div key={row} className="row grid grid-cols-10 gap-1" data-coord={row}>
                {cols.map((col) => (
                  <div
                    key={`${row}-${col}`}
                    className="col w-8 h-8 border bg-white hover:bg-gray-200 cursor-pointer"
                    data-coord={col}
                  ></div>
                ))}
              </div>
            ))}
          </div>
          <div className="caption text-center font-semibold mt-2">Enemy&apos;s grid</div>
        </div>
      </main>

      <dialog ref={dialogRef} className="p-4 rounded">
        <p className="result-text text-lg"></p>
        <button className="play-again-btn bg-blue-500 text-white p-2 rounded hover:bg-blue-600">
          Play Again
        </button>
      </dialog>

      <style>{`
        .ship { background-color: gray; }
        .hit { background-color: red; }
        .sunk { background-color: black; }
      `}</style>
    </div>
  );
};

export default App;