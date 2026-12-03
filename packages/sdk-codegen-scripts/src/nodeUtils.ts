/*

 MIT License

 Copyright (c) 2021 Looker Data Sciences, Inc.

 Permission is hereby granted, free of charge, to any person obtaining a copy
 of this software and associated documentation files (the "Software"), to deal
 in the Software without restriction, including without limitation the rights
 to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 copies of the Software, and to permit persons to whom the Software is
 furnished to do so, subject to the following conditions:

 The above copyright notice and this permission notice shall be included in all
 copies or substantial portions of the Software.

 THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 SOFTWARE.

 */

import * as fs from 'fs';
import type { SpawnSyncOptionsWithStringEncoding } from 'child_process';
import { spawnSync } from 'child_process';
import path from 'path';
import { warn } from '@looker/sdk-codegen-utils';

export const utf8 = 'utf-8';

/**
 * Abstraction of reading a file so all refs go to one place
 * @param filePath name of file
 * @returns {string}
 */
export const readFileSync = (filePath: string) =>
  fs.readFileSync(filePath, utf8);

export const writeFileSync = (filePath: string, data: any) =>
  fs.writeFileSync(filePath, data, utf8);

export const isDirSync = (filePath: string) => {
  try {
    return fs.statSync(filePath).isDirectory();
  } catch (e: any) {
    if (e.code === 'ENOENT') {
      return false;
    } else {
      throw e;
    }
  }
};

const homeToRoost = '../../../';

export const getRootPath = () => path.join(__dirname, homeToRoost);
export const rootFile = (fileName = '') => path.join(getRootPath(), fileName);

/**
 * Creates the directory if needed, converts content to JSON string, writes file
 *
 * @param fileName to write that may include a relative path
 * @param {object | string} content to convert to a JSON string
 * @returns name of file written
 */
export const createJsonFile = (
  fileName: string,
  content: Record<string, unknown> | string
) => {
  const fullName = rootFile(fileName);
  const dir = path.dirname(fullName);
  const data = typeof content === 'string' ? content : JSON.stringify(content);
  if (!isDirSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(fullName, data, utf8);
  return fullName;
};

export const isFileSync = (filePath: string) => {
  try {
    return fs.statSync(filePath).isFile();
  } catch (e: any) {
    if (e.code === 'ENOENT') {
      return false;
    } else {
      throw e;
    }
  }
};

export const quit = (err?: Error | string) => {
  if (err) {
    if (typeof err === 'string') {
      const message = err;
      err = new Error('Failure');
      err.message = message;
    }
    console.error(`Error: ${err.name}, ${err.message}`);
    console.error(err.stack);
    process.exit(1);
  } else {
    process.exit(0);
  }
  return ''; // spoof return type for TypeScript to not complain
};

export const fail = (name: string, message: string) => {
  const err = new Error(message);
  err.name = name;
  return quit(err);
};

const isExecutableFile = (candidate: string): boolean => {
  try {
    if (process.platform === 'win32') {
      return isFileSync(candidate);
    }
    fs.accessSync(candidate, fs.constants.X_OK);
    return isFileSync(candidate);
  } catch {
    return false;
  }
};

const WIN32_BATCH_EXTS = new Set(['.bat', '.cmd']);

export const hasCommand = (cmd: string): boolean => {
  if (!cmd) return false;
  const cmdExt = path.extname(cmd).toLowerCase();
  if (process.platform === 'win32' && WIN32_BATCH_EXTS.has(cmdExt)) {
    return false;
  }
  const exts =
    process.platform === 'win32'
      ? (process.env.PATHEXT || '.EXE;.COM')
          .split(';')
          .filter(
            ext => Boolean(ext) && !WIN32_BATCH_EXTS.has(ext.toLowerCase())
          )
      : [''];
  const searchExts = cmdExt ? ['', ...exts] : exts;
  if (
    path.isAbsolute(cmd) ||
    cmd.includes('/') ||
    (process.platform === 'win32' && cmd.includes('\\'))
  ) {
    return searchExts.some(ext => isExecutableFile(`${cmd}${ext}`));
  }
  const pathEnv = process.env.PATH || '';
  const dirs = pathEnv.split(path.delimiter).filter(Boolean);
  for (const dir of dirs) {
    for (const ext of searchExts) {
      if (isExecutableFile(path.join(dir, `${cmd}${ext}`))) {
        return true;
      }
    }
  }
  return false;
};

export const splitCommandArgs = (input?: string): string[] => {
  if (!input) return [];
  const args: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;
  let hasToken = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
      hasToken = true;
    } else if (/\s/.test(ch)) {
      if (hasToken) {
        args.push(current);
        current = '';
        hasToken = false;
      }
    } else {
      current += ch;
      hasToken = true;
    }
  }
  if (hasToken) {
    args.push(current);
  }
  return args;
};

export const run = (
  command: string,
  args: string[],
  errMsg?: string,
  warning = false
) => {
  // https://nodejs.org/api/child_process.html#child_processspawnsynccommand-args-options
  const options: SpawnSyncOptionsWithStringEncoding = {
    encoding: 'utf8',
    maxBuffer: 1024 * 2048,
    shell: false,
    timeout: 300 * 1000,
    windowsHide: true,
  };
  try {
    const result = spawnSync(command, args, options);
    if (result.error) {
      throw result.error;
    }
    if (result.status !== 0) {
      const detail =
        result.stderr?.trim() ||
        (result.signal
          ? `terminated by signal ${result.signal}`
          : `exited with status ${result.status}`);
      throw new Error(`${command} failed: ${detail}`);
    }
    if (result.stderr) {
      process.stderr.write(result.stderr);
    }
    return result.stdout ?? '';
  } catch (e: any) {
    if (warning) {
      warn(`${errMsg}: ${e.message}`);
      return '';
    } else {
      return quit(errMsg || e);
    }
  }
};
