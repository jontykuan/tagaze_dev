import { QuestSuite } from './types';

export class SuiteRegistry {
  private static suites = new Map<string, QuestSuite>();
  private static sceneToSuite = new Map<string, string>();

  public static registerSuite(suite: QuestSuite): void {
    this.suites.set(suite.id, suite);
    for (const s of suite.scenes || []) this.sceneToSuite.set(s.id, suite.id);
  }

  public static getSuite(id: string): QuestSuite | null { return this.suites.get(id) || null; }

  public static findSuiteBySceneId(sceneId: string): string | null {
    return this.sceneToSuite.get(sceneId) || null;
  }

  public static clear(): void {
    this.suites.clear();
    this.sceneToSuite.clear();
  }
}
