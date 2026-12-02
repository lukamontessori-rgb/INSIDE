/**
 * Gives the browser a turn between heavy steps, so no single task blocks
 * input for long (rule book Part 13.1: heavy work runs in small chunks).
 */
export function yieldToMain(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}
