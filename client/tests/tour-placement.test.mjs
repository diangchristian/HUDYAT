import test from 'node:test';
import assert from 'node:assert/strict';
import {placeBubble} from '../src/lib/tour-placement.ts';

const box = (left, top, width, height) => ({left, top, width, height, right: left + width, bottom: top + height});
const desktop = {width: 1600, height: 900};
const phone = {width: 400, height: 800};

test('no target: the bubble sits in the middle of the screen', () => {
 assert.equal(placeBubble(null, desktop, 352, 200).side, 'center');
});

test('a sidebar link on desktop gets the bubble to its right', () => {
 const place = placeBubble(box(16, 300, 230, 60), desktop, 352, 200);
 assert.equal(place.side, 'right');
 assert.ok(place.style.left > 246);
});

test('a target taller than half the screen docks the bubble at the bottom', () => {
 assert.equal(placeBubble(box(300, 50, 1000, 2000), desktop, 352, 200).side, 'dock');
});

test('targets low on the screen get the bubble above, high ones below', () => {
 assert.equal(placeBubble(box(20, 700, 70, 70), phone, 352, 200).side, 'above');
 assert.equal(placeBubble(box(20, 80, 300, 200), phone, 352, 200).side, 'below');
});

test('the bubble stays on screen and its tail still points at an edge target', () => {
 const place = placeBubble(box(10, 700, 60, 60), phone, 352, 200);
 assert.ok(place.style.left - 352 / 2 >= 12, 'bubble not cut off on the left');
 assert.equal(place.tailX, 28, 'tail clamped to the corner nearest the target');
});

test('a bubble that would run off the screen docks so NEXT and Skip stay reachable', () => {
 const short = {width: 400, height: 700};
 // Below would end at 530 + 230 = 760, past the 700px screen (the review's case).
 assert.equal(placeBubble(box(20, 200, 360, 300), short, 352, 230).side, 'dock');
 // Above would start at 200 - 30 - 230 = -60.
 assert.equal(placeBubble(box(20, 200, 360, 320), short, 352, 230).side, 'dock');
 // A smaller bubble fits below.
 assert.equal(placeBubble(box(20, 200, 360, 300), short, 352, 120).side, 'below');
});

test('a bubble beside the sidebar is kept inside a short window', () => {
 const place = placeBubble(box(16, 20, 230, 60), {width: 1300, height: 500}, 352, 300);
 assert.equal(place.side, 'right');
 assert.ok(place.style.top - 300 / 2 >= 12, 'top edge on screen');
});
