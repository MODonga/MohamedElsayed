import path from 'path';

// Every writable file lives under DATA_DIR: the SQLite database, the auth files,
// the content store, the uploads. Tests point DATA_DIR at a temp directory, so a
// test run never touches the owner's data.
export const DATA_DIR = process.env.DATA_DIR || path.join(process.cwd(), 'data');

export function dataPath(...parts: string[]): string {
    return path.join(DATA_DIR, ...parts);
}
