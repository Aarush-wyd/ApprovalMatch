import test from 'node:test';
import assert from 'node:assert/strict';
import {TRAIN,HOLDOUT,classify,EXAMPLE_DOCS,evaluate} from '../dist/document-model.js';
import {scenarioData,pipelineDetail} from '../dist/studio.js';
import {matchAll} from '../dist/match-engine.js';
test('Document router abstains on empty, insufficient, and out-of-domain text',()=>{for(const text of ['', 'bill', 'Soccer astronomy penguins intergalactic telescopes'])assert.equal(classify(text).label,'unknown');});
test('Training and development holdout have no identical snippets; evaluation totals reconcile',()=>{const train=Object.values(TRAIN).flat();assert.equal(train.length,48);for(const [,text] of HOLDOUT)assert.ok(!train.includes(text));const e=evaluate();assert.equal(e.total,16);assert.equal(Object.values(e.matrix).flatMap(Object.values).reduce((a,b)=>a+b,0),e.total);assert.ok(e.correct<=e.answered&&e.answered<=e.total);});
test('Fictional document examples route without modifying a financial case',()=>{const state={match:scenarioData({},'missing')},before=JSON.stringify(state);for(const [label,text] of Object.entries(EXAMPLE_DOCS)){const r=classify(text);assert.equal(r.label,label);assert.ok(Math.abs(r.scores.reduce((s,x)=>s+x.score,0)-1)<1e-9);}assert.equal(JSON.stringify(state),before);});
test('Walkthrough scenarios use the real engine and hold uncertain amounts',()=>{const a=matchAll(scenarioData({},'missing')),b=matchAll(scenarioData({},'corrected')),c=matchAll(scenarioData({},'uncertain'));assert.equal(a.adjustment,4200);assert.equal(a.refund,600);assert.equal(b.adjustment,0);assert.equal(b.refund,0);assert.equal(c.rows[0].calculated,false);const html=pipelineDetail({},'uncertain',3,{esc:s=>String(s)});assert.match(html,/Comparison paused/);assert.doesNotMatch(html,/\$4,200/);});
