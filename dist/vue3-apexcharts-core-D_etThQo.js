import { defineComponent as e, getCurrentInstance as t, h as n, nextTick as r, onBeforeMount as i, onBeforeUnmount as a, onMounted as o, ref as s, shallowRef as c, toRefs as l, watch as u } from "vue";
import { n as d } from "./MetricsPage-A6rkH6aK.js";
// node_modules/vue3-apexcharts/dist/vue3-apexcharts-core.js
var f = (e, t) => {
	if (typeof e == "function" || typeof e != "object" || !e || e instanceof Date || e instanceof RegExp) return e;
	if (t.has(e)) return t.get(e);
	if (Array.isArray(e)) {
		let n = Array(e.length);
		return t.set(e, n), e.forEach((e, r) => {
			n[r] = f(e, t);
		}), n;
	}
	let n = {};
	t.set(e, n);
	for (let [r, i] of Object.entries(e)) n[r] = f(i, t);
	return n;
}, p = (e) => f(e, /* @__PURE__ */ new WeakMap()), m = [
	"animationEnd",
	"beforeMount",
	"mounted",
	"updated",
	"click",
	"mouseMove",
	"mouseLeave",
	"legendClick",
	"markerClick",
	"selection",
	"dataPointSelection",
	"dataPointMouseEnter",
	"dataPointMouseLeave",
	"beforeZoom",
	"beforeResetZoom",
	"zoomed",
	"scrolled",
	"brushScrolled"
], h = e({
	name: "apexchart",
	props: {
		options: { type: Object },
		type: { type: String },
		series: {
			type: Array,
			required: !0
		},
		width: { default: "100%" },
		height: { default: "auto" }
	},
	emits: m,
	setup(e, { emit: n }) {
		let f = s(null), h = c(null), g = (e) => e && typeof e == "object" && !Array.isArray(e) && e != null, _ = (e, t) => {
			typeof Object.assign != "function" && (Object.assign = function(e) {
				if (e == null) throw TypeError("Cannot convert undefined or null to object");
				let t = Object(e);
				for (let e = 1; e < arguments.length; e++) {
					let n = arguments[e];
					if (n != null) for (let e in n) n.hasOwnProperty(e) && (t[e] = n[e]);
				}
				return t;
			});
			let n = Object.assign({}, e);
			return g(e) && g(t) && Object.keys(t).forEach((r) => {
				g(t[r]) && r in e ? n[r] = _(e[r], t[r]) : Object.assign(n, { [r]: t[r] });
			}), n;
		}, v = async () => {
			if (await r(), h.value) return;
			let t = {
				chart: {
					type: e.type || e.options.chart && e.options.chart.type || "line",
					height: e.height,
					width: e.width,
					events: {}
				},
				series: p(e.series)
			}, i = e.options.chart ? e.options.chart.events : null;
			m.forEach((e) => {
				let r = (...t) => n(e, ...t);
				t.chart.events[e] = (...t) => {
					r(...t), i && i.hasOwnProperty(e) && i[e](...t);
				};
			});
			let a = _(e.options, t);
			return h.value = new d(f.value, a), h.value.render();
		}, y = () => (b(), v()), b = () => {
			h.value.destroy(), h.value = null;
		}, x = (e, t) => h.value.updateSeries(e, t), S = (e, t, n, r) => h.value.updateOptions(e, t, n, r), C = (e) => h.value.toggleSeries(e), w = (e) => {
			h.value.showSeries(e);
		}, T = (e) => {
			h.value.hideSeries(e);
		}, E = (e, t) => h.value.appendSeries(e, t), D = () => {
			h.value.resetSeries();
		}, O = (e, t) => {
			h.value.toggleDataPointSelection(e, t);
		}, k = (e) => h.value.appendData(e), A = (e, t) => h.value.zoomX(e, t), j = (e) => h.value.dataURI(e), M = (e) => h.value.setLocale(e), N = (e, t) => {
			h.value.addXaxisAnnotation(e, t);
		}, P = (e, t) => {
			h.value.addYaxisAnnotation(e, t);
		}, F = (e, t) => {
			h.value.addPointAnnotation(e, t);
		}, I = (e, t) => {
			h.value.removeAnnotation(e, t);
		}, L = () => {
			h.value.clearAnnotations();
		};
		i(() => {
			window.ApexCharts = d;
		}), o(() => {
			f.value = t().proxy.$el, v();
		}), a(() => {
			h.value && b();
		});
		let R = l(e), z = null, B = (t) => {
			z || (z = {
				options: !1,
				series: !1
			}, r(() => {
				let t = z;
				if (z = null, !h.value) v();
				else if (t.options && t.series) {
					let t = p(e.options);
					t.series = p(e.series), h.value.updateOptions(t);
				} else t.options ? h.value.updateOptions(p(e.options)) : t.series && h.value.updateSeries(p(e.series));
			})), z[t] = !0;
		};
		return u(R.options, () => {
			B("options");
		}), u(R.series, () => {
			B("series");
		}, { deep: !0 }), u(R.type, () => {
			y();
		}), u(R.width, () => {
			y();
		}), u(R.height, () => {
			y();
		}), {
			chart: h,
			init: v,
			refresh: y,
			destroy: b,
			updateOptions: S,
			updateSeries: x,
			toggleSeries: C,
			showSeries: w,
			hideSeries: T,
			resetSeries: D,
			zoomX: A,
			toggleDataPointSelection: O,
			appendData: k,
			appendSeries: E,
			addXaxisAnnotation: N,
			addYaxisAnnotation: P,
			addPointAnnotation: F,
			removeAnnotation: I,
			clearAnnotations: L,
			setLocale: M,
			dataURI: j
		};
	},
	render() {
		return n("div", { class: "vue-apexcharts" });
	}
});
h.install = (e) => {
	e.component(h.name, h);
};
export { h as default };

//# sourceMappingURL=vue3-apexcharts-core-D_etThQo.js.map