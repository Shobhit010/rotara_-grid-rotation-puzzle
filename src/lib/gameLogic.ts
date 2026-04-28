/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Edge, TileState } from '../types';

export function generateGrid(size: number): TileState[][] {
  const grid: TileState[][] = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({
      id: Math.random().toString(36).substr(2, 9),
      connections: [],
      currentRotation: 0,
    }))
  );

  // Define internal edges and connect them randomly
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      // Check Right neighbor
      if (c < size - 1) {
        if (Math.random() > 0.5) {
          grid[r][c].connections.push(Edge.RIGHT);
          grid[r][c + 1].connections.push(Edge.LEFT);
        }
      }
      // Check Bottom neighbor
      if (r < size - 1) {
        if (Math.random() > 0.5) {
          grid[r][c].connections.push(Edge.BOTTOM);
          grid[r + 1][c].connections.push(Edge.TOP);
        }
      }
    }
  }

  // Ensure every tile has at least one connection so it's not empty (optional but better)
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c].connections.length === 0) {
        // Connect to a random neighbor if possible
        const neighbors: { r: number; c: number; edge: Edge; other: Edge }[] = [];
        if (r > 0) neighbors.push({ r: r - 1, c, edge: Edge.TOP, other: Edge.BOTTOM });
        if (r < size - 1) neighbors.push({ r: r + 1, c, edge: Edge.BOTTOM, other: Edge.TOP });
        if (c > 0) neighbors.push({ r, c: c - 1, edge: Edge.LEFT, other: Edge.RIGHT });
        if (c < size - 1) neighbors.push({ r, c: c + 1, edge: Edge.RIGHT, other: Edge.LEFT });

        if (neighbors.length > 0) {
          const n = neighbors[Math.floor(Math.random() * neighbors.length)];
          grid[r][c].connections.push(n.edge);
          grid[n.r][n.c].connections.push(n.other);
        }
      }
    }
  }

  // Scramble the grid
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      grid[r][c].currentRotation = Math.floor(Math.random() * 4);
    }
  }

  // Return the scrambled grid
  return grid;
}

export function isPuzzleSolved(grid: TileState[][]): boolean {
  const size = grid.length;

  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const tile = grid[r][c];
      
      // Get actual connections after rotation
      const actualConnections = tile.connections.map(edge => (edge + tile.currentRotation) % 4);

      // Check all 4 edges
      // 1. TOP
      const hasTop = actualConnections.includes(Edge.TOP);
      if (r === 0) {
        if (hasTop) return false; // Outer edge shouldn't connect
      } else {
        const neighbor = grid[r - 1][c];
        const neighborActual = neighbor.connections.map(edge => (edge + neighbor.currentRotation) % 4);
        if (hasTop !== neighborActual.includes(Edge.BOTTOM)) return false;
      }

      // 2. RIGHT
      const hasRight = actualConnections.includes(Edge.RIGHT);
      if (c === size - 1) {
        if (hasRight) return false;
      } else {
        const neighbor = grid[r][c + 1];
        const neighborActual = neighbor.connections.map(edge => (edge + neighbor.currentRotation) % 4);
        if (hasRight !== neighborActual.includes(Edge.LEFT)) return false;
      }

      // 3. BOTTOM
      const hasBottom = actualConnections.includes(Edge.BOTTOM);
      if (r === size - 1) {
        if (hasBottom) return false;
      } else {
        const neighbor = grid[r + 1][c];
        const neighborActual = neighbor.connections.map(edge => (edge + neighbor.currentRotation) % 4);
        if (hasBottom !== neighborActual.includes(Edge.TOP)) return false;
      }

      // 4. LEFT
      const hasLeft = actualConnections.includes(Edge.LEFT);
      if (c === 0) {
        if (hasLeft) return false;
      } else {
        const neighbor = grid[r][c - 1];
        const neighborActual = neighbor.connections.map(edge => (edge + neighbor.currentRotation) % 4);
        if (hasLeft !== neighborActual.includes(Edge.RIGHT)) return false;
      }
    }
  }

  return true;
}
