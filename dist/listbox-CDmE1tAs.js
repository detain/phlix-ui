// src/components/ui/listbox.ts
function e(e) {
	return e.map((e) => typeof e == "object" ? e : {
		value: e,
		label: String(e)
	});
}
function t(e, t, n) {
	let r = e.length;
	if (r === 0) return -1;
	let i = t;
	for (let t = 0; t < r; t++) if (i = (i + n + r) % r, !e[i]?.disabled) return i;
	return t;
}
function n(e, n) {
	if (n === "first") return t(e, -1, 1);
	for (let t = e.length - 1; t >= 0; t--) if (!e[t]?.disabled) return t;
	return -1;
}
function r(e = 600) {
	let t = "", n;
	return {
		jump(r, i) {
			t += i.toLowerCase(), clearTimeout(n), n = setTimeout(() => t = "", e);
			let a = r.findIndex((e) => !e.disabled && e.label.toLowerCase().startsWith(t));
			return a < 0 && (t = ""), a;
		},
		dispose() {
			clearTimeout(n), t = "";
		}
	};
}
export { e as i, n, t as r, r as t };

//# sourceMappingURL=listbox-CDmE1tAs.js.map