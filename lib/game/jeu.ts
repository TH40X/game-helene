// Jeu class - Main game orchestrator
import { Dictionnaire } from './dictionnaire';
import { Plateau } from './plateau';
import { Joueur } from './joueur';
import { LetterConfig, GameState, Position, Player } from './types';

export class Jeu {
    private dictionnaire: Dictionnaire;
    private plateau: Plateau;
    private joueurs: [Joueur, Joueur];
    private currentPlayerIndex: 0 | 1;
    private lastWordPath: Position[] | null;
    private message: string;
    private isFinished: boolean;

    constructor(player1Name: string, player2Name: string) {
        this.dictionnaire = new Dictionnaire();
        this.plateau = new Plateau(8);
        this.joueurs = [new Joueur(player1Name), new Joueur(player2Name)];
        this.currentPlayerIndex = 0;
        this.lastWordPath = null;
        this.message = `C'est au tour de ${player1Name}`;
        this.isFinished = false;
    }

    // Initialize dictionary from text content
    loadDictionary(content: string): void {
        this.dictionnaire.loadFromText(content);
    }

    // Initialize board from letter config
    initializeBoardFromConfig(letterConfigs: LetterConfig[]): void {
        this.plateau.generateFromConfig(letterConfigs);
    }

    // Initialize board from CSV
    initializeBoardFromCSV(content: string): void {
        this.plateau.loadFromCSV(content);
    }

    // Parse letter configuration from Lettre.txt content
    static parseLetterConfig(content: string): LetterConfig[] {
        const configs: LetterConfig[] = [];
        const lines = content.trim().split('\n');

        for (const line of lines) {
            const parts = line.trim().split(',');
            if (parts.length >= 3) {
                configs.push({
                    letter: parts[0].trim().toUpperCase(),
                    maxCount: parseInt(parts[1].trim(), 10) || 1,
                    weight: parseInt(parts[2].trim(), 10) || 1
                });
            }
        }

        return configs;
    }

    // Attempt to submit a word
    submitWord(word: string): { success: boolean; message: string; score: number } {
        if (this.isFinished) {
            return { success: false, message: 'La partie est terminée!', score: 0 };
        }

        const upperWord = word.toUpperCase().trim();
        const currentPlayer = this.joueurs[this.currentPlayerIndex];

        // Check minimum length
        if (upperWord.length < 2) {
            this.message = 'Le mot doit avoir au moins 2 lettres';
            return { success: false, message: this.message, score: 0 };
        }

        // Check if already found by this player
        if (currentPlayer.contient(upperWord)) {
            this.message = `Vous avez déjà trouvé le mot "${upperWord}"`;
            return { success: false, message: this.message, score: 0 };
        }

        // Check if word exists on board
        const wordPath = this.plateau.rechercheMot(upperWord);
        if (!wordPath) {
            this.message = `Le mot "${upperWord}" n'est pas sur le plateau`;
            return { success: false, message: this.message, score: 0 };
        }

        // Check if word is in dictionary
        if (!this.dictionnaire.rechDichoRecursif(upperWord)) {
            this.message = `"${upperWord}" n'est pas dans le dictionnaire`;
            return { success: false, message: this.message, score: 0 };
        }

        // Word is valid! Calculate score and update game state
        const score = this.plateau.calculateScore(wordPath.positions);
        this.lastWordPath = wordPath.positions;

        // Store positions before updating plateau
        currentPlayer.addMot(upperWord);
        currentPlayer.addScore(score);

        // Update board (letters slide down)
        this.plateau.majPlateau(wordPath.positions);

        // Check if game is over
        if (this.plateau.isEmpty()) {
            this.isFinished = true;
            const winner = this.getWinner();
            this.message = `Partie terminée! ${winner} gagne!`;
            return { success: true, message: this.message, score };
        }

        // Switch player
        this.switchPlayer();

        this.message = `Bravo! +${score} points. C'est au tour de ${this.joueurs[this.currentPlayerIndex].getNom()}`;
        return { success: true, message: this.message, score };
    }

    // Skip turn (pass to next player)
    skipTurn(): void {
        if (!this.isFinished) {
            this.switchPlayer();
            this.message = `C'est au tour de ${this.joueurs[this.currentPlayerIndex].getNom()}`;
            this.lastWordPath = null;
        }
    }

    private switchPlayer(): void {
        this.currentPlayerIndex = this.currentPlayerIndex === 0 ? 1 : 0;
    }

    // End the game manually
    endGame(): void {
        this.isFinished = true;
        const winner = this.getWinner();
        this.message = `Partie terminée! ${winner}`;
    }

    private getWinner(): string {
        const score1 = this.joueurs[0].getScore();
        const score2 = this.joueurs[1].getScore();

        if (score1 > score2) return `${this.joueurs[0].getNom()} gagne!`;
        if (score2 > score1) return `${this.joueurs[1].getNom()} gagne!`;
        return 'Égalité!';
    }

    // Get current game state for React
    getState(): GameState {
        return {
            phase: this.isFinished ? 'finished' : 'playing',
            board: this.plateau.getGrid(),
            players: [
                this.joueurs[0].toData() as Player,
                this.joueurs[1].toData() as Player
            ],
            currentPlayerIndex: this.currentPlayerIndex,
            lastWordPath: this.lastWordPath,
            message: this.message,
            winner: this.isFinished ? this.getWinner() : null
        };
    }

    // Clear last word path (for animation reset)
    clearLastWordPath(): void {
        this.lastWordPath = null;
    }
}
