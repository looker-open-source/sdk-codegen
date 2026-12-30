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
import { testFile } from '@looker/sdk-codegen-utils';
import type { IExampleMine } from './exampleInfo';
import {
  codeSearchLink,
  findExampleLanguages,
  findExamples,
  permaLink,
} from './exampleInfo';

const fileName = testFile('examplesIndex.json');
const file = fs.readFileSync(fileName, { encoding: 'utf-8' });
const lode: IExampleMine = JSON.parse(file);
const op = 'render_task';

describe('exampleInfo', () => {
  it('finds language examples for "render_task"', () => {
    const actual = findExampleLanguages(lode, op);
    expect(actual).toBeDefined();
    expect(actual).toEqual(['Python', 'TypeScript', 'Kotlin', 'Ruby']);
    actual.forEach(language => {
      const ex = findExamples(lode, language, op);
      expect(ex).toBeDefined();
      expect(ex.length).toBeGreaterThan(0);
    });
  });
  it('findExamples finds examples', () => {
    const actual = findExamples(lode, 'typescript', 'me');
    expect(actual).toBeDefined();
    expect(actual.length).toBeGreaterThan(0);
  });
  describe('source links', () => {
    const hash = 'ac58fabde00090162d71d6a430ba061a236b1997';
    const sourceFile = 'examples/typescript/customConfigReader.ts';

    it('builds github links for an http(s) origin', () => {
      const origin = 'https://github.com/looker-open-source/sdk-codegen';
      expect(permaLink(origin, hash, sourceFile, 53)).toEqual(
        `${origin}/blob/${hash}/${sourceFile}#L53`
      );
      expect(codeSearchLink(origin, hash, sourceFile, 53)).toEqual(
        `${origin}/${sourceFile}?l=53&rcl=${hash}`
      );
    });

    it.each([
      'javascript:alert(document.domain)//',
      'data:text/html,<script>alert(1)</script>',
      'vscode://looker-open-source/sdk-codegen',
      '',
    ])('returns no link for the %s origin', origin => {
      expect(permaLink(origin, hash, sourceFile, 53)).toEqual('');
      expect(codeSearchLink(origin, hash, sourceFile, 53)).toEqual('');
    });
  });
});
