// Monster work scenes (12×3): which illustration shows a monster doing its job in a given context.
// Images are made by ChatGPT and dropped into public/assets/work/<monster>_<context>.webp (art slot work.<monster>.<context>).
// Until then the UI keeps its current composition (official standing art + facility art).
import data from '../data/work-scenes.json';

export interface WorkSceneDef { id: string; monsterId: string; context: string; actionIds: string[]; scene: string; prompt: string; priority: string; diff: string }
export const WORK_SCENES: WorkSceneDef[] = data.scenes as WorkSceneDef[];
export const sceneSlot = (monsterId: string, context: string) => `work.${monsterId}.${context}`;
export const scenesFor = (monsterId: string) => WORK_SCENES.filter((w) => w.monsterId === monsterId);
export const sceneFor = (monsterId: string, context: string) => WORK_SCENES.find((w) => w.monsterId === monsterId && w.context === context);
