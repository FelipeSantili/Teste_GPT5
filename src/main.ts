import './styles.css';
import { Game } from './game';

document.addEventListener('DOMContentLoaded', () => {
  const app = document.getElementById('app')!;
  app.innerHTML = `
    <main class="jogo-wrapper"><h1>Robô — Vite + TypeScript</h1>
    <div id="board-wrapper"></div></main>
  `;
  const game = new Game({ dim: 8, containerId: 'board-wrapper', difficulty: 'medium' });
  (window as any).game = game;
});
