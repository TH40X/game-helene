// Dictionnaire class - French dictionary with binary search
// Implements Quick Sort for ordering and binary search for word lookup

export class Dictionnaire {
    private words: Map<string, string[]> = new Map();
    private langue: string = 'Français';

    constructor() {
        // Initialize empty dictionary - will be loaded via loadFromText
        for (let i = 0; i < 26; i++) {
            const letter = String.fromCharCode(65 + i); // A-Z
            this.words.set(letter, []);
        }
    }

    // Load dictionary from the text content of Mots_Français.txt
    loadFromText(content: string): void {
        const lines = content.trim().split('\n');

        lines.forEach((line, index) => {
            if (line.trim()) {
                const letter = String.fromCharCode(65 + index); // A, B, C, etc.
                const wordsOnLine = line.trim().split(/\s+/).filter(w => w.length >= 2);
                this.words.set(letter, wordsOnLine);
            }
        });

        // Sort each letter's words using Quick Sort
        this.words.forEach((wordList, letter) => {
            this.words.set(letter, this.quickSort(wordList));
        });
    }

    // Quick Sort implementation
    private quickSort(arr: string[]): string[] {
        if (arr.length <= 1) return arr;

        const pivot = arr[Math.floor(arr.length / 2)];
        const left: string[] = [];
        const middle: string[] = [];
        const right: string[] = [];

        for (const word of arr) {
            const comparison = word.localeCompare(pivot, 'fr');
            if (comparison < 0) left.push(word);
            else if (comparison > 0) right.push(word);
            else middle.push(word);
        }

        return [...this.quickSort(left), ...middle, ...this.quickSort(right)];
    }

    // Binary search (recursive) - RechDichoRecursif
    rechDichoRecursif(mot: string): boolean {
        const upperMot = mot.toUpperCase();
        if (upperMot.length < 2) return false;

        const firstLetter = upperMot.charAt(0);
        const wordList = this.words.get(firstLetter);

        if (!wordList || wordList.length === 0) return false;

        return this.binarySearchRecursive(wordList, upperMot, 0, wordList.length - 1);
    }

    private binarySearchRecursive(
        arr: string[],
        target: string,
        left: number,
        right: number
    ): boolean {
        if (left > right) return false;

        const mid = Math.floor((left + right) / 2);
        const comparison = arr[mid].localeCompare(target, 'fr');

        if (comparison === 0) return true;
        if (comparison > 0) return this.binarySearchRecursive(arr, target, left, mid - 1);
        return this.binarySearchRecursive(arr, target, mid + 1, right);
    }

    // toString - returns dictionary statistics
    toString(): string {
        let total = 0;
        const stats: string[] = [];

        this.words.forEach((wordList, letter) => {
            stats.push(`${letter}: ${wordList.length} mots`);
            total += wordList.length;
        });

        return `Dictionnaire ${this.langue} - ${total} mots au total\n${stats.join(', ')}`;
    }

    // Get word count for a specific letter
    getWordCount(letter: string): number {
        return this.words.get(letter.toUpperCase())?.length || 0;
    }

    // Get total word count
    getTotalWords(): number {
        let total = 0;
        this.words.forEach((wordList) => {
            total += wordList.length;
        });
        return total;
    }
}
