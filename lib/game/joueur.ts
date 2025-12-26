// Joueur class - Player with score and found words tracking

export class Joueur {
    private nom: string;
    private score: number;
    private motsTrouves: string[];

    constructor(nom: string) {
        if (!nom || nom.trim().length === 0) {
            throw new Error('Un joueur doit avoir un nom');
        }
        this.nom = nom.trim();
        this.score = 0;
        this.motsTrouves = [];
    }

    // Add a word to the found words list
    addMot(mot: string): void {
        const upperMot = mot.toUpperCase();
        if (!this.motsTrouves.includes(upperMot)) {
            this.motsTrouves.push(upperMot);
        }
    }

    // Add value to score
    addScore(val: number): void {
        this.score += val;
    }

    // Check if word was already found by this player
    contient(mot: string): boolean {
        return this.motsTrouves.includes(mot.toUpperCase());
    }

    // Getters
    getNom(): string {
        return this.nom;
    }

    getScore(): number {
        return this.score;
    }

    getMotsTrouves(): string[] {
        return [...this.motsTrouves];
    }

    // toString - describes the player
    toString(): string {
        return `Joueur: ${this.nom} | Score: ${this.score} | Mots trouvés: ${this.motsTrouves.length}`;
    }

    // Get player data for state
    toData(): { name: string; score: number; foundWords: string[] } {
        return {
            name: this.nom,
            score: this.score,
            foundWords: [...this.motsTrouves]
        };
    }
}
