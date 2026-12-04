/*

 Copyright 2026 Google LLC

 Use of this source code is governed by an MIT-style
 license that can be found in the LICENSE file or at
 https://opensource.org/licenses/MIT

 */

import fs from 'fs';
import os from 'os';
import path from 'path';
import * as nodeUtils from './nodeUtils';
import { FilesFormatter, GoFormatter, PythonFormatter } from './reformatter';

describe('nodeUtils', () => {
  describe('run', () => {
    it('passes arguments verbatim without shell interpretation', () => {
      const sampleArgs = ['a;b', 'foo & bar', '"quoted"', 'plain text'];
      const output = nodeUtils.run(process.execPath, [
        '-e',
        'process.stdout.write(JSON.stringify(process.argv.slice(1)))',
        ...sampleArgs,
      ]);
      expect(JSON.parse(output)).toEqual(sampleArgs);
    });

    it('forwards child stderr output on success', () => {
      const stderrSpy = jest
        .spyOn(process.stderr, 'write')
        .mockImplementation(() => true);

      const output = nodeUtils.run(process.execPath, [
        '-e',
        'process.stderr.write("sample notice\\n"); process.stdout.write("ok")',
      ]);

      expect(output).toBe('ok');
      expect(stderrSpy).toHaveBeenCalledWith('sample notice\n');
    });

    it('warns and returns empty string on non-zero exit when warning is true', () => {
      const logSpy = jest
        .spyOn(console, 'log')
        .mockImplementation(() => undefined);

      const output = nodeUtils.run(
        process.execPath,
        ['-e', 'process.stderr.write("bad status"); process.exit(2)'],
        'step failed',
        true
      );

      expect(output).toBe('');
      expect(logSpy).toHaveBeenCalledWith(
        expect.stringContaining('step failed')
      );
      expect(logSpy).toHaveBeenCalledWith(
        expect.stringContaining('bad status')
      );
    });

    it('exits with code 1 on non-zero exit when warning is false', () => {
      const errorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => undefined);
      const exitSpy = jest
        .spyOn(process, 'exit')
        .mockImplementation((() => undefined) as never);

      const output = nodeUtils.run(
        process.execPath,
        ['-e', 'process.exit(1)'],
        'fatal step',
        false
      );

      expect(output).toBe('');
      expect(exitSpy).toHaveBeenCalledWith(1);
      expect(errorSpy).toHaveBeenCalled();
    });

    it('warns and returns empty string when command does not exist and warning is true', () => {
      const logSpy = jest
        .spyOn(console, 'log')
        .mockImplementation(() => undefined);

      const output = nodeUtils.run(
        'nonexistent_binary_for_test_12345',
        [],
        'missing binary',
        true
      );

      expect(output).toBe('');
      expect(logSpy).toHaveBeenCalledWith(
        expect.stringContaining('missing binary')
      );
    });
  });

  describe('hasCommand', () => {
    const originalPath = process.env.PATH;

    afterEach(() => {
      process.env.PATH = originalPath;
    });

    it('returns true for an existing absolute executable path', () => {
      expect(nodeUtils.hasCommand(process.execPath)).toBe(true);
    });

    it('returns true for a command present on PATH', () => {
      const nodeDir = path.dirname(process.execPath);
      const nodeName = path.basename(process.execPath);
      process.env.PATH = `${nodeDir}${path.delimiter}${originalPath || ''}`;
      expect(nodeUtils.hasCommand(nodeName)).toBe(true);
    });

    it('returns false for empty or nonexistent commands', () => {
      expect(nodeUtils.hasCommand('')).toBe(false);
      expect(nodeUtils.hasCommand('nonexistent_binary_for_test_12345')).toBe(
        false
      );
    });

    it('resolves commands that already include a file extension', () => {
      const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'hascmd-'));
      const binPath = path.join(tmpDir, 'sample-tool.bin');
      try {
        fs.writeFileSync(binPath, '#!/bin/sh\nexit 0\n', { mode: 0o755 });
        process.env.PATH = `${tmpDir}${path.delimiter}${originalPath || ''}`;
        expect(nodeUtils.hasCommand('sample-tool.bin')).toBe(true);
        expect(nodeUtils.hasCommand(binPath)).toBe(true);
      } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true });
      }
    });
  });

  describe('splitCommandArgs', () => {
    it('splits whitespace-separated flags and preserves quoted arguments', () => {
      expect(nodeUtils.splitCommandArgs(undefined)).toEqual([]);
      expect(nodeUtils.splitCommandArgs('   ')).toEqual([]);
      expect(
        nodeUtils.splitCommandArgs('-papiPackage=Looker -ppackageName=looker')
      ).toEqual(['-papiPackage=Looker', '-ppackageName=looker']);
      expect(
        nodeUtils.splitCommandArgs(
          '--foo "bar baz" --qux \'hello world\' -pdesc="two words"'
        )
      ).toEqual([
        '--foo',
        'bar baz',
        '--qux',
        'hello world',
        '-pdesc=two words',
      ]);
    });
  });

  describe('reformatter argv handling', () => {
    it('passes Python files as separate argv elements', () => {
      jest.spyOn(console, 'log').mockImplementation(() => undefined);
      const hasSpy = jest.spyOn(nodeUtils, 'hasCommand').mockReturnValue(true);
      const runSpy = jest.spyOn(nodeUtils, 'run').mockReturnValue('');
      const formatter = new PythonFormatter();
      const files = ['first.py', 'dir/file with spaces.py'];

      formatter.reformat(files);

      expect(hasSpy).toHaveBeenCalledWith('pipenv');
      expect(runSpy).toHaveBeenCalledWith(
        'pipenv',
        ['run', 'black', 'first.py', 'dir/file with spaces.py'],
        'Python reformat',
        true
      );
    });

    it('skips invoking pipenv when Python file list is empty or tool is missing', () => {
      jest.spyOn(console, 'log').mockImplementation(() => undefined);
      const hasSpy = jest.spyOn(nodeUtils, 'hasCommand').mockReturnValue(true);
      const runSpy = jest.spyOn(nodeUtils, 'run').mockReturnValue('');
      const formatter = new PythonFormatter();

      formatter.reformat([]);
      expect(runSpy).not.toHaveBeenCalled();

      hasSpy.mockReturnValue(false);
      const result = formatter.reformat(['only.py']);
      expect(runSpy).not.toHaveBeenCalled();
      expect(result).toContain(formatter.instructions);
    });

    it('passes Go files as separate argv elements', () => {
      jest.spyOn(console, 'log').mockImplementation(() => undefined);
      const hasSpy = jest.spyOn(nodeUtils, 'hasCommand').mockReturnValue(true);
      const runSpy = jest.spyOn(nodeUtils, 'run').mockReturnValue('');
      const formatter = new GoFormatter();
      const files = ['first.go', 'dir/file with spaces.go'];

      formatter.reformat(files);

      expect(hasSpy).toHaveBeenCalledWith('gofmt');
      expect(runSpy).toHaveBeenCalledWith(
        'gofmt',
        ['-w', 'first.go', 'dir/file with spaces.go'],
        'Go reformat',
        true
      );
    });

    it('skips invoking gofmt when Go file list is empty or tool is missing', () => {
      jest.spyOn(console, 'log').mockImplementation(() => undefined);
      const hasSpy = jest.spyOn(nodeUtils, 'hasCommand').mockReturnValue(true);
      const runSpy = jest.spyOn(nodeUtils, 'run').mockReturnValue('');
      const formatter = new GoFormatter();

      formatter.reformat([]);
      expect(runSpy).not.toHaveBeenCalled();

      hasSpy.mockReturnValue(false);
      const result = formatter.reformat(['only.go']);
      expect(runSpy).not.toHaveBeenCalled();
      expect(result).toContain(formatter.instructions);
    });

    it('dispatches multiple files per language through FilesFormatter', () => {
      jest.spyOn(console, 'log').mockImplementation(() => undefined);
      jest.spyOn(nodeUtils, 'hasCommand').mockReturnValue(true);
      const runSpy = jest.spyOn(nodeUtils, 'run').mockReturnValue('');
      const formatter = new FilesFormatter();

      formatter.reformat(['a.py', 'b.py', 'c.go', 'd.go']);

      expect(runSpy).toHaveBeenCalledWith(
        'pipenv',
        ['run', 'black', 'a.py', 'b.py'],
        'Python reformat',
        true
      );
      expect(runSpy).toHaveBeenCalledWith(
        'gofmt',
        ['-w', 'c.go', 'd.go'],
        'Go reformat',
        true
      );
    });
  });
});
