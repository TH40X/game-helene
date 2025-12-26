// Plateau class - Game board with word search and letter sliding
import { Cell, LetterConfig, Position, WordPath } from './types';

export class Plateau {
    private grid: (Cell | null)[][];
    private size: number;

    constructor(size: number = 8) {
        this.size = size;
        this.grid = Array(size).fill(null).map(() => Array(size).fill(null));
    }

    // Generate random board from letter configuration
    generateFromConfig(letterConfigs: LetterConfig[]): void {
        // Create letter pool based on maxCount
        const letterPool: { letter: string; weight: number }[] = [];

        for (const config of letterConfigs) {
            for (let i = 0; i < config.maxCount; i++) {
                letterPool.push({ letter: config.letter, weight: config.weight });
            }
        }

        // Shuffle the pool
        for (let i = letterPool.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [letterPool[i], letterPool[j]] = [letterPool[j], letterPool[i]];
        }

        // Fill the grid
        let poolIndex = 0;
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (poolIndex < letterPool.length) {
                    this.grid[row][col] = {
                        letter: letterPool[poolIndex].letter,
                        weight: letterPool[poolIndex].weight
                    };
                    poolIndex++;
                }
            }
        }
    }

    // Load board from CSV string
    loadFromCSV(content: string): void {
        const lines = content.trim().split('\n');
        this.size = lines.length;
        this.grid = Array(this.size).fill(null).map(() => Array(this.size).fill(null));

        for (let row = 0; row < lines.length; row++) {
            const cells = lines[row].split(',').map(c => c.trim());
            for (let col = 0; col < cells.length; col++) {
                if (cells[col]) {
                    this.grid[row][col] = { letter: cells[col].toUpperCase(), weight: 1 };
                }
            }
        }
    }

    // Search for a word on the board (recursive) - starts from bottom row
    // Directions: up, left, right (no diagonal as per user request)
    rechercheMot(mot: string): WordPath | null {
        const upperMot = mot.toUpperCase();
        if (upperMot.length < 2) return null;

        // Start from bottom row (last row)
        const bottomRow = this.size - 1;

        for (let col = 0; col < this.size; col++) {
            const cell = this.grid[bottomRow][col];
            if (cell && cell.letter === upperMot.charAt(0)) {
                const visited = new Set<string>();
                const path: Position[] = [{ row: bottomRow, col }];
                visited.add(`${bottomRow},${col}`);

                const result = this.searchRecursive(upperMot, 1, bottomRow, col, visited, path);
                if (result) {
                    return { word: upperMot, positions: result };
                }
            }
        }

        return null;
    }

    private searchRecursive(
        word: string,
        index: number,
        row: number,
        col: number,
        visited: Set<string>,
        path: Position[]
    ): Position[] | null {
        if (index === word.length) {
            return [...path];
        }

        // Directions: up, left, right (no diagonal)
        const directions = [
            { dr: -1, dc: 0 },  // up
            { dr: 0, dc: -1 },  // left
            { dr: 0, dc: 1 },   // right
        ];

        for (const { dr, dc } of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            const key = `${newRow},${newCol}`;

            if (
                newRow >= 0 &&
                newRow < this.size &&
                newCol >= 0 &&
                newCol < this.size &&
                !visited.has(key)
            ) {
                const cell = this.grid[newRow][newCol];
                if (cell && cell.letter === word.charAt(index)) {
                    visited.add(key);
                    path.push({ row: newRow, col: newCol });

                    const result = this.searchRecursive(word, index + 1, newRow, newCol, visited, path);
                    if (result) return result;

                    path.pop();
                    visited.delete(key);
                }
            }
        }

        return null;
    }

    // Update board after word is found - letters slide down
    majPlateau(positions: Position[]): void {
        // Get columns that are affected
        const affectedCols = new Set<number>();

        // Remove letters at positions
        for (const pos of positions) {
            this.grid[pos.row][pos.col] = null;
            affectedCols.add(pos.col);
        }

        // For each affected column, slide letters down
        for (const col of affectedCols) {
            this.slideColumn(col);
        }
    }

    private slideColumn(col: number): void {
        // Collect non-null cells from bottom to top
        const letters: Cell[] = [];
        for (let row = this.size - 1; row >= 0; row--) {
            if (this.grid[row][col] !== null) {
                letters.push(this.grid[row][col]!);
            }
        }

        // Place them back from bottom
        for (let row = this.size - 1; row >= 0; row--) {
            const letterIndex = this.size - 1 - row;
            if (letterIndex < letters.length) {
                this.grid[row][col] = letters[letterIndex];
            } else {
                this.grid[row][col] = null;
            }
        }
    }

    // Check if board is empty
    isEmpty(): boolean {
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                if (this.grid[row][col] !== null) return false;
            }
        }
        return true;
    }

    // Get grid for rendering
    getGrid(): (Cell | null)[][] {
        return this.grid.map(row => [...row]);
    }

    // Get grid size
    getSize(): number {
        return this.size;
    }

    // Calculate score for positions based on letter weights
    calculateScore(positions: Position[]): number {
        let weightSum = 0;
        for (const pos of positions) {
            const cell = this.grid[pos.row][pos.col];
            if (cell) {
                weightSum += cell.weight;
            }
        }

        const length = positions.length;
        let lengthBonus = 1;

        if (length === 3) lengthBonus = 1.5;
        else if (length === 4) lengthBonus = 2;
        else if (length >= 5) lengthBonus = 2.5 + (length - 5) * 0.5;

        return Math.round(weightSum * lengthBonus);
    }

    // toString - returns ASCII representation of the board
    toString(): string {
        let result = '';
        for (let row = 0; row < this.size; row++) {
            for (let col = 0; col < this.size; col++) {
                const cell = this.grid[row][col];
                result += cell ? cell.letter : '.';
                result += ' ';
            }
            result += '\n';
        }
        return result;
    }

    // Convert to CSV string
    toCSV(): string {
        return this.grid.map(row =>
            row.map(cell => cell?.letter || '').join(',')
        ).join('\n');
    }
}
