import fs from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { loadBundledTemplate, normalizeTemplateId } from '~/lib/.server/local-templates';
import { loader as templateRouteLoader } from '~/routes/api.template';

const FIXTURE_DIR = path.join(process.cwd(), 'templates', 'test-template');

describe('local-templates', () => {
  beforeEach(async () => {
    await fs.mkdir(path.join(FIXTURE_DIR, '.coderx'), { recursive: true });
    await fs.writeFile(path.join(FIXTURE_DIR, 'package.json'), '{"name":"test-template"}');
    await fs.writeFile(path.join(FIXTURE_DIR, '.env.local'), 'SECRET=do-not-ship');
    await fs.writeFile(path.join(FIXTURE_DIR, '.env.example'), 'PUBLIC_SETTING=example');
    await fs.writeFile(path.join(FIXTURE_DIR, '.coderx', 'prompt'), 'Use this template.');
    await fs.writeFile(path.join(FIXTURE_DIR, '.coderx', 'ignore'), 'package-lock.json');
  });

  afterEach(async () => {
    await fs.rm(path.join(process.cwd(), 'templates', 'test-template'), { recursive: true, force: true });
  });

  it('normalizes template identifiers', () => {
    expect(normalizeTemplateId('coderx-expo-template')).toBe('coderx-expo-template');
    expect(normalizeTemplateId('owner/coderx-expo-template')).toBe('coderx-expo-template');
  });

  it.each(['..', '../package.json', 'owner/../../.env.local', '..\\package.json', '/etc/passwd'])(
    'rejects unsafe template identifier %s',
    (templateId) => {
      expect(() => normalizeTemplateId(templateId)).toThrow(/Invalid bundled template ID/);
    },
  );

  it('does not load files outside the bundled templates directory', async () => {
    await expect(loadBundledTemplate('..')).rejects.toThrow(/Invalid bundled template ID/);
    await expect(loadBundledTemplate('../package.json')).rejects.toThrow(/Invalid bundled template ID/);
  });

  it('returns a client error for an unsafe template ID', async () => {
    const response = await templateRouteLoader({
      request: new Request('http://localhost/api/template?templateId=..'),
      params: {},
      context: {},
    });

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: 'Invalid template ID' });
  });

  it('loads bundled template files from disk', async () => {
    const files = await loadBundledTemplate('test-template');

    expect(files.some((file) => file.path === 'package.json')).toBe(true);
    expect(files.some((file) => file.path === '.coderx/prompt')).toBe(true);
    expect(files.some((file) => file.path === '.coderx/ignore')).toBe(true);
    expect(files.some((file) => file.path === '.env.local')).toBe(false);
    expect(files.some((file) => file.path === '.env.example')).toBe(true);
  });

  it('throws when a bundled template is missing', async () => {
    await expect(loadBundledTemplate('missing-template')).rejects.toThrow(/Bundled template not found/);
  });

  it('loads binary template files as base64', async () => {
    await fs.mkdir(path.join(FIXTURE_DIR, 'assets'), { recursive: true });
    await fs.writeFile(path.join(FIXTURE_DIR, 'assets', 'icon.png'), Buffer.from([0x89, 0x50, 0x4e, 0x47]));

    const files = await loadBundledTemplate('test-template');
    const icon = files.find((file) => file.path === 'assets/icon.png');

    expect(icon?.encoding).toBe('base64');
    expect(icon?.content).toBe(Buffer.from([0x89, 0x50, 0x4e, 0x47]).toString('base64'));
  });

  it('skips oversized text files', async () => {
    await fs.writeFile(path.join(FIXTURE_DIR, 'large.txt'), 'x'.repeat(500_001));

    const files = await loadBundledTemplate('test-template');

    expect(files.some((file) => file.path === 'large.txt')).toBe(false);
  });
});
