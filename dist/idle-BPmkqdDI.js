// src/components/screensaver/idle.ts
var e = 15, t = 7200, n = 300, r = 1e3, i = [
	"pointerdown",
	"pointermove",
	"keydown",
	"touchstart",
	"click"
];
function a(e) {
	if (typeof e != "number" || !Number.isFinite(e)) return 300;
	let n = Math.round(e);
	return n < 15 ? 15 : n > 7200 ? t : n;
}
function o(e, t) {
	let n = e - t;
	return n > 0 ? n : 0;
}
function s(e) {
	return !e.enabled || !e.visible || e.mediaPlaying || e.layerDepth !== 0 || e.fieldFocused ? !1 : e.elapsedMs >= e.delayMs;
}
function c(e) {
	if (!e) return !1;
	let t = e.querySelectorAll("video, audio");
	for (let e = 0; e < t.length; e += 1) {
		let n = t[e];
		if (n && n.paused === !1 && n.ended === !1) return !0;
	}
	return !1;
}
function l(e) {
	if (!e) return !1;
	if (e.isContentEditable === !0) return !0;
	let t = typeof e.tagName == "string" ? e.tagName.toUpperCase() : "";
	return t === "INPUT" || t === "TEXTAREA" || t === "SELECT";
}
function u(e) {
	return e?.screensaver !== !1;
}
var d = 12, f = 12e3;
function p(e, t) {
	for (let n of [t, e]) {
		if (typeof n != "number" || !Number.isFinite(n)) continue;
		let e = Math.round(n * 1e3);
		if (e >= 2e3 && e <= 12e4) return e;
	}
	return f;
}
function m(e, t) {
	return t <= 0 || !Number.isFinite(e) || e < 0 ? 0 : (Math.floor(e) + 1) % t;
}
function h(e) {
	let t = a(e);
	if (t < 60) return `${t} s`;
	if (t < 3600) return `${Math.round(t / 60)} min`;
	let n = Math.floor(t / 3600), r = Math.round(t % 3600 / 60);
	return r > 0 ? `${n} h ${r} min` : `${n} h`;
}
export { r as a, o as c, l as d, m as f, p as h, e as i, h as l, s as m, n, d as o, u as p, t as r, a as s, i as t, c as u };

//# sourceMappingURL=idle-BPmkqdDI.js.map