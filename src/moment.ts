import type momentFn from "moment";
import { moment as obsidianMoment } from "obsidian";

// obsidian.d.ts types its moment export as `typeof import * as Moment`, a
// namespace type. TypeScript 7 always applies esModuleInterop, and under it a
// namespace import of moment's `export =` function has no call signature. At
// runtime Obsidian exports the moment function itself, so retype it as that.
export const moment = obsidianMoment as unknown as typeof momentFn;
