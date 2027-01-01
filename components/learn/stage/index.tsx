import type { ComponentType } from "react";
import { DictionaryStage } from "./DictionaryStage";
import { RegistersStage } from "./RegistersStage";

/** Scene id (from the topic's content) → the interactive stage that draws it. */
export const STAGES: Record<string, ComponentType> = {
  "chappal-stand": DictionaryStage,
  registers: RegistersStage,
};
