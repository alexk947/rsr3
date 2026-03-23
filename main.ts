import { bootstrapApplication } from "@angular/platform-browser";
import { Component, computed, signal } from "@angular/core";

type DieFace = 1 | 2 | 3 | 4 | 5 | 6;

interface DieDisplay {
  value: DieFace;
  imagePath: string;
  alt: string;
}

interface BattleResult {
  label: string;
  message: string;
}

@Component({
  selector: "app-root",
  standalone: true,
  template: `
    <div class="container">
      <h1>Dice Battle</h1>

      <div class="players-wrapper">
        <section class="player-section" aria-labelledby="player1-heading">
          <h2 id="player1-heading" class="player-heading">Player 1</h2>
          <div class="group">
            @for (die of player1Dice(); track die.imagePath + "-" + $index) {
              <div class="dice">
                <img
                  class="img1"
                  [src]="die.imagePath"
                  [alt]="die.alt"
                  width="120"
                  height="120"
                />
                <p>{{ die.value }}</p>
              </div>
            }
          </div>
        </section>

        <section class="player-section" aria-labelledby="player2-heading">
          <h2 id="player2-heading" class="player-heading">Player 2</h2>
          <div class="group">
            @for (die of player2Dice(); track die.imagePath + "-" + $index) {
              <div class="dice">
                <img
                  class="img2"
                  [src]="die.imagePath"
                  [alt]="die.alt"
                  width="120"
                  height="120"
                />
                <p>{{ die.value }}</p>
              </div>
            }
          </div>
        </section>
      </div>

      <div class="results" aria-live="polite">
        @for (result of results(); track result.label + "-" + $index) {
          <h3>{{ result.label }}: {{ result.message }}</h3>
        }
      </div>

      <button type="button" (click)="rollDice()">Roll Again</button>

      <footer>Julia's favorite game / COPYRIGHT to JULIA</footer>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        background-color: #393e46;
        padding: 20px 0;
        box-sizing: border-box;
      }

      * {
        box-sizing: border-box;
      }

      .container {
        width: min(1100px, 92%);
        margin: 0 auto;
        text-align: center;
      }

      h1 {
        margin: 24px 0 32px;
        font-family: "Lobster", cursive;
        text-shadow: 5px 0 #232931;
        font-size: clamp(2.8rem, 6vw, 5rem);
        color: #4ecca3;
      }

      .players-wrapper {
        display: flex;
        justify-content: center;
        align-items: flex-start;
        gap: 40px;
        flex-wrap: wrap;
        margin-top: 20px;
      }

      .player-section {
        min-width: 300px;
      }

      .player-heading {
        margin: 0 0 16px;
        font-family: "Indie Flower", cursive;
        color: #eeeeee;
        font-size: 2rem;
      }

      .group {
        display: flex;
        gap: 16px;
        flex-wrap: wrap;
        justify-content: center;
      }

      .dice {
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
      }

      .dice img {
        width: 120px;
        height: 120px;
        object-fit: contain;
        display: block;
      }

      .dice p {
        margin: 10px 0 0;
        font-size: 1.5rem;
        color: #4ecca3;
        font-family: "Indie Flower", cursive;
      }

      .results {
        margin-top: 30px;
        min-height: 96px;
      }

      .results h3 {
        margin: 10px 0;
        font-family: "Indie Flower", cursive;
        color: #eeeeee;
        font-size: 1.7rem;
        font-weight: 600;
      }

      button {
        margin-top: 24px;
        padding: 12px 22px;
        font-size: 1rem;
        font-weight: 600;
        border: none;
        border-radius: 8px;
        cursor: pointer;
      }

      button:hover {
        transform: translateY(-1px);
      }

      footer {
        margin-top: 40px;
        color: #eeeeee;
        text-align: center;
        font-family: "Indie Flower", cursive;
      }
    `,
  ],
})
export class AppComponent {
  readonly player1Dice = signal<DieDisplay[]>([]);
  readonly player2Dice = signal<DieDisplay[]>([]);
  readonly results = signal<BattleResult[]>([]);

  constructor() {
    this.rollDice();
  }

  rollDice(): void {
    const player1Values = this.createSortedDiceValues(3);
    const player2Values = this.createSortedDiceValues(2);

    this.player1Dice.set([
      this.createDieDisplay(player1Values[0], "images", "Player 1 die 1"),
      this.createDieDisplay(player1Values[1], "images", "Player 1 die 2"),
      this.createDieDisplay(player1Values[2], "images1", "Player 1 die 3"),
    ]);

    this.player2Dice.set([
      this.createDieDisplay(player2Values[0], "images2", "Player 2 die 1"),
      this.createDieDisplay(player2Values[1], "images2", "Player 2 die 2"),
    ]);

    this.results.set(this.compareDice(player1Values, player2Values));
  }

  private compareDice(player1: DieFace[], player2: DieFace[]): BattleResult[] {
    const output: BattleResult[] = [];

    output.push(this.buildRoundResult("Round 1", player1[0], player2[0]));
    output.push(this.buildRoundResult("Round 2", player1[1], player2[1]));

    return output;
  }

  private buildRoundResult(
    label: string,
    player1Value: DieFace,
    player2Value: DieFace,
  ): BattleResult {
    if (player1Value > player2Value) {
      return {
        label,
        message: "Player 2 loses 1 soldier",
      };
    }

    if (player1Value < player2Value) {
      return {
        label,
        message: "Player 1 loses 1 soldier",
      };
    }

    return {
      label,
      message: "No changes",
    };
  }

  private createSortedDiceValues(count: number): DieFace[] {
    return Array.from({ length: count }, () => this.getRandomDie()).sort(
      (a, b) => b - a,
    ) as DieFace[];
  }

  private createDieDisplay(
    value: DieFace,
    folder: "images" | "images1" | "images2",
    altPrefix: string,
  ): DieDisplay {
    return {
      value,
      imagePath: `${folder}/dice${value}.png`,
      alt: `${altPrefix}: ${value}`,
    };
  }

  private getRandomDie(): DieFace {
    return (Math.floor(Math.random() * 6) + 1) as DieFace;
  }
}

bootstrapApplication(AppComponent).catch((err: unknown) => {
  console.error("Application bootstrap failed:", err);
});
