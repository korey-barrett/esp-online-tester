import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = path => readFile(new URL(path, root), 'utf8');

test('skill manifest is harness-neutral and references existing workflows', async () => {
	const manifest = JSON.parse(await read('skills/manifest.json'));
	assert.equal(manifest.schemaVersion, 1);
	assert.deepEqual(manifest.skills.map(skill => skill.id), [
		'esp-online-tester',
		'esp-product-onboarding'
	]);
	for (const skill of manifest.skills) {
		assert.ok(skill.skill && skill.entrypoint && skill.workflow);
		await read(`skills/${skill.skill}`);
		for (const reference of skill.references) await read(`skills/${reference}`);
	}
	const webManifest = JSON.parse(await read('web/platform/skill-manifest.json'));
	assert.equal(webManifest.schemaVersion, 1);
	assert.deepEqual(webManifest.skills.map(skill => skill.id), manifest.skills.map(skill => skill.id));
	for (const skill of webManifest.skills) {
		assert.ok(skill.skill.startsWith('./'));
		for (const reference of skill.references) assert.ok(reference.startsWith('./'));
	}
});

test('agent guide starts workflows instead of presenting only Markdown', async () => {
	const html = await read('web/platform/agents.html');
	assert.match(html, /data-skill-start="esp-online-tester"/);
	assert.match(html, /data-skill-start="esp-product-onboarding"/);
	assert.match(html, /<script type="module" src=".\/agents\.js"><\/script>/);
	const jsSource = await read('web/platform/agents.js');
	const js = jsSource.replaceAll('\\`', '`');
	assert.match(js, /navigator\.clipboard\.writeText/);
	assert.match(js, /Start the `esp-online-tester` skill workflow/);
	assert.match(js, /Start the `esp-product-onboarding` skill workflow/);
});

test('AGENTS and both skill documents declare activation and verification boundaries', async () => {
	const agents = await read('AGENTS.md');
	const runtime = await read('skills/esp-online-tester/SKILL.md');
	const onboarding = await read('skills/esp-product-onboarding/SKILL.md');
	assert.match(agents, /harness-neutral skills under `skills\/`/);
	assert.match(runtime, /Harness-neutral activation/);
	assert.match(onboarding, /与智能体框架无关的启动方式/);
	assert.match(runtime, /do not report queued input or visual preview/);
	assert.match(onboarding, /Agent harnesses may install/);
});
