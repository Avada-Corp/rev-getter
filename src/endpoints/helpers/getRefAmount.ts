import { User } from "../../models/user";

export async function getRefAmount(email: string, commission: number, level: number): Promise<number> {
  const baseCommissionsLevels = {
    refPercent1: 20,
    refPercent2: 7,
    refPercent3: 3,
  };
  const commissionsLevels = (await User.findOne({ email }).lean())?.refLevels || baseCommissionsLevels;
  const levelVal = level === 0 ? "refPercent1" : level === 1 ? "refPercent2" : "refPercent3";
  return ((commissionsLevels?.[levelVal] || 0) * commission) / 100;
}
