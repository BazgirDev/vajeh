import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {evaluate,normalize,RULES} from '../src/lib/engine';
test('normalizes Persian keyboard variants and combining marks',()=>assert.equal(normalize('كِتاب ي آ'),'کتابیا'));
test('exact matches consume repeated letters before yellow matches',()=>assert.deepEqual(evaluate('اابب','اباب'),['correct','present','present','correct']));
test('does not award excess repeated letters',()=>assert.deepEqual(evaluate('اااا','اباب'),['correct','absent','correct','absent']));
test('rejects different lengths',()=>assert.throws(()=>evaluate('اب','ا')));
test('settled limits',()=>{assert.equal(RULES.freeMatches,4);assert.equal(RULES.rounds,6);assert.equal(RULES.roundSeconds,60);});
