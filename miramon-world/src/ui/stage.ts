// Stage geometry shared with screens that need real screen pixels (React Flow inside the CSS-scaled stage).
import { createContext, useContext } from 'react';
export interface StageInfo { scale: number; w: number; h: number }
export const StageCtx = createContext<StageInfo>({ scale: 1, w: 1280, h: 720 });
export const useStage = () => useContext(StageCtx);
