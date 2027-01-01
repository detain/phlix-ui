// src/components/player/ambient.ts
var e = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function t(t, n, r, i, a, o, s) {
	let c = Math.max(0, Math.min(n, Math.floor(i))), l = Math.max(0, Math.min(r, Math.floor(a))), u = Math.max(c, Math.min(n, Math.ceil(o))), d = Math.max(l, Math.min(r, Math.ceil(s))), f = 0, p = 0, m = 0, h = 0;
	for (let e = l; e < d; e++) for (let r = c; r < u; r++) {
		let i = (e * n + r) * 4;
		f += t[i], p += t[i + 1], m += t[i + 2], h++;
	}
	return h === 0 ? {
		r: 0,
		g: 0,
		b: 0
	} : {
		r: e(f / h),
		g: e(p / h),
		b: e(m / h)
	};
}
function n(e, n, r) {
	let i = Math.max(1, Math.round(n * .25));
	return {
		left: t(e, n, r, 0, 0, i, r),
		right: t(e, n, r, n - i, 0, n, r),
		center: t(e, n, r, 0, 0, n, r)
	};
}
function r({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var i = (e) => `${Math.round(e * 1e3) / 10}%`;
function a(e, t = 1) {
	return o(e, t).map((e) => `radial-gradient(${i(e.rx)} ${i(e.ry)} at ${i(e.cx)} ${i(e.cy)}, ${r(e.color, e.alpha)}, transparent ${i(e.stop)})`).join(", ");
}
function o(e, t = 1) {
	let n = (e) => {
		let n = e * t;
		return n < 0 ? 0 : n > 1 ? 1 : n;
	};
	return [
		{
			cx: .12,
			cy: .3,
			rx: .4,
			ry: .6,
			color: e.left,
			alpha: n(.55),
			stop: .7
		},
		{
			cx: .88,
			cy: .7,
			rx: .45,
			ry: .55,
			color: e.right,
			alpha: n(.5),
			stop: .7
		},
		{
			cx: .5,
			cy: .5,
			rx: .5,
			ry: .5,
			color: e.center,
			alpha: n(.3),
			stop: .75
		}
	];
}
function s(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, i = 9 + n.cy * 54, a = n.rx * 96, o = n.ry * 54;
		e.save(), e.translate(t, i), e.scale(a, o);
		let s = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: c, g: l, b: u } = n.color;
		s.addColorStop(0, r(n.color, n.alpha)), s.addColorStop(n.stop, `rgba(${c}, ${l}, ${u}, 0)`), e.fillStyle = s, e.fillRect((8 - t) / a, (9 - i) / o, 96 / a, 54 / o), e.restore();
	}
}
function c(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
function l(e) {
	return !!e && !e.charging && e.level <= .2;
}
export { s as a, l as i, a as n, n as o, c as r, o as t };

//# sourceMappingURL=ambient-C0lwrtXy.js.map