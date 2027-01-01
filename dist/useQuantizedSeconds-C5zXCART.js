import { computed as e, toValue as t } from "vue";
function n(e, t) {
	if (!isFinite(e) || e <= 0) return 0;
	let n = !isFinite(t) || t <= 0 ? 50 : Math.min(50, Math.max(1, Math.floor(t)));
	return Math.min(n, Math.floor(Number((Math.min(1, e) * n).toFixed(9)))) / n;
}
function r(n) {
	return e(() => {
		var e = t(n);
		return !isFinite(e) || e <= 0 ? 0 : +Math.floor(+e);
	});
}
function i(r, i) {
	return e(() => n(t(r), t(i)));
}
export { r as n, i as t };

//# sourceMappingURL=useQuantizedSeconds-C5zXCART.js.map