import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import fs from 'node:fs'

const bin = fileURLToPath(new URL('../bin/web-portal-check.mjs', import.meta.url))
const sample = fileURLToPath(new URL('../../../examples/sample-dist', import.meta.url))
const broken = fileURLToPath(new URL('./fixtures/broken', import.meta.url))
const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'))

const cli = (...args) => spawnSync(process.execPath, [bin, ...args], { encoding: 'utf8' })

test('sample game passes with a positional path', () => {
  const r = cli(sample, '--portal', 'web')
  assert.equal(r.status, 0, r.stdout + r.stderr)
  assert.match(r.stdout, /0 FAIL/)
})

test('--dist works the same as a positional path', () => {
  const r = cli('--dist', sample, '--json')
  assert.equal(r.status, 0)
  const out = JSON.parse(r.stdout)
  assert.equal(out.fails, 0)
  assert.equal(out.portal, 'web')
  assert.ok(Array.isArray(out.results) && out.results.length > 5)
})

test('broken fixture fails with exit code 1 and names the problems', () => {
  const r = cli(broken, '--json')
  assert.equal(r.status, 1)
  const out = JSON.parse(r.stdout)
  const failed = out.results.filter((x) => x.level === 'FAIL').map((x) => x.name).join('\n')
  assert.match(failed, /relative/)
  assert.match(failed, /exists/)
  assert.match(failed, /viewport/)
  assert.match(failed, /fake ads/)
})

test('missing dist folder fails with exit code 1', () => {
  assert.equal(cli('./no-such-folder-here').status, 1)
})

test('bad usage exits with code 2', () => {
  assert.equal(cli().status, 2)
  assert.equal(cli(sample, '--portal', 'nope').status, 2)
  assert.equal(cli(sample, '--bogus').status, 2)
  assert.equal(cli(sample, '--portal').status, 2)
})

test('--help and --version exit 0', () => {
  const h = cli('--help')
  assert.equal(h.status, 0)
  assert.match(h.stdout, /Usage:/)
  const v = cli('--version')
  assert.equal(v.status, 0)
  assert.equal(v.stdout.trim(), pkg.version)
})
