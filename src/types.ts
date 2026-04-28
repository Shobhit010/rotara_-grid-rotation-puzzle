/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Edge {
  TOP = 0,
  RIGHT = 1,
  BOTTOM = 2,
  LEFT = 3,
}

export interface TileState {
  id: string;
  connections: Edge[]; // Original connections in solved state
  currentRotation: number; // 0, 1, 2, 3 (multiplying by 90deg)
}

export interface GameState {
  grid: TileState[][];
  moves: number;
  isSolved: boolean;
  difficulty: number; // 3, 4, 5...
}
