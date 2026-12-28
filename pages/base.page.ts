import { Page } from '@playwright/test';

/**
 * Base de toutes les pages objets. Convention de la suite (vérifiée par `pnpm onboarding lint`, règle
 * `selecteur-hors-constructeur`) :
 * - chaque élément fixe de la page est un champ `private readonly <nom>: Locator`, déclaré en tête de classe
 *   et assigné dans le constructeur ; `public readonly` seulement quand une spec le vérifie ;
 * - un élément qui dépend d'une valeur (le titre d'une ligne) est une méthode qui reçoit cette valeur ;
 * - les actions sont des méthodes nommées par l'intention.
 * `name` nomme la page dans les messages et les rapports.
 */
export abstract class BasePage {
  constructor(public readonly page: Page, public readonly name: string) {}
}
