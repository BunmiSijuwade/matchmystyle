// Every Journal article, newest first. Routes, page tags, the Journal list, the Home teaser and the static HTML all
// read this list, so adding an article means adding its file here (plus public/sitemap.xml and public/llms.txt).
// Relative imports only: vite.config.ts loads this at build time.
import { coveredNeverQuiet } from "./coveredNeverQuiet";
import { littleOff } from "./littleOff";
import type { JournalEntry } from "./types";

export const entries: JournalEntry[] = [coveredNeverQuiet, littleOff];
export const latest = entries[0];
