import { computed as e, createBlock as t, createElementBlock as n, createElementVNode as r, createStaticVNode as i, defineComponent as a, markRaw as o, normalizeStyle as s, openBlock as c, resolveDynamicComponent as ee } from "vue";
// \0plugin-vue:export-helper
var te = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, ne = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, re = o({
	name: "lucide-play",
	render: function(e, t) {
		return c(), n("svg", ne, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"
		}, null, -1)]]);
	}
}), ie = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ae = o({
	name: "lucide-pause",
	render: function(e, t) {
		return c(), n("svg", ie, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("rect", {
			width: "5",
			height: "18",
			x: "14",
			y: "3",
			rx: "1"
		}), r("rect", {
			width: "5",
			height: "18",
			x: "5",
			y: "3",
			rx: "1"
		})], -1)]]);
	}
}), oe = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, se = o({
	name: "lucide-skip-back",
	render: function(e, t) {
		return c(), n("svg", oe, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432zM3 20V4"
		}, null, -1)]]);
	}
}), ce = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, le = o({
	name: "lucide-skip-forward",
	render: function(e, t) {
		return c(), n("svg", ce, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M21 4v16M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"
		}, null, -1)]]);
	}
}), ue = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, de = o({
	name: "lucide-rotate-ccw",
	render: function(e, t) {
		return c(), n("svg", ue, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "M3 12a9 9 0 1 0 9-9a9.75 9.75 0 0 0-6.74 2.74L3 8" }), r("path", { d: "M3 3v5h5" })], -1)]]);
	}
}), et = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, l = o({
	name: "lucide-rotate-cw",
	render: function(e, t) {
		return c(), n("svg", et, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }), r("path", { d: "M21 3v5h-5" })], -1)]]);
	}
}), tt = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, u = o({
	name: "lucide-volume-2",
	render: function(e, t) {
		return c(), n("svg", tt, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6m3.364 3.364a9 9 0 0 0 0-12.728"
		}, null, -1)]]);
	}
}), d = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, f = o({
	name: "lucide-volume-1",
	render: function(e, t) {
		return c(), n("svg", d, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6"
		}, null, -1)]]);
	}
}), p = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, m = o({
	name: "lucide-volume-x",
	render: function(e, t) {
		return c(), n("svg", p, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298zm5.5 9.798l5-5m-5 0l5 5"
		}, null, -1)]]);
	}
}), h = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, g = o({
	name: "lucide-shuffle",
	render: function(e, t) {
		return c(), n("svg", h, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "m18 14l4 4l-4 4m0-20l4 4l-4 4" }), r("path", { d: "M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22M2 6h1.972a4 4 0 0 1 3.6 2.2M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" })], -1)]]);
	}
}), _ = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, v = o({
	name: "lucide-repeat",
	render: function(e, t) {
		return c(), n("svg", _, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			r("path", { d: "m17 2l4 4l-4 4" }),
			r("path", { d: "M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4l4-4" }),
			r("path", { d: "M21 13v1a4 4 0 0 1-4 4H3" })
		], -1)]]);
	}
}), y = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, b = o({
	name: "lucide-repeat-1",
	render: function(e, t) {
		return c(), n("svg", y, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			r("path", { d: "m17 2l4 4l-4 4" }),
			r("path", { d: "M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4l4-4" }),
			r("path", { d: "M21 13v1a4 4 0 0 1-4 4H3m8-8h1v4" })
		], -1)]]);
	}
}), x = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, S = o({
	name: "lucide-list-music",
	render: function(e, t) {
		return c(), n("svg", x, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "M16 5H3m8 7H3m8 7H3m18-3V5" }), r("circle", {
			cx: "18",
			cy: "16",
			r: "3"
		})], -1)]]);
	}
}), C = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, w = o({
	name: "lucide-captions",
	render: function(e, t) {
		return c(), n("svg", C, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("rect", {
			width: "18",
			height: "14",
			x: "3",
			y: "5",
			rx: "2",
			ry: "2"
		}), r("path", { d: "M7 15h4m4 0h2M7 11h2m4 0h4" })], -1)]]);
	}
}), T = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, E = o({
	name: "lucide-captions-off",
	render: function(e, t) {
		return c(), n("svg", T, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10.5 5H19a2 2 0 0 1 2 2v8.5M17 11h-.5m2.5 8H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M2 2l20 20M7 11h4m-4 4h2.5"
		}, null, -1)]]);
	}
}), D = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, O = o({
	name: "lucide-picture-in-picture-2",
	render: function(e, t) {
		return c(), n("svg", D, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4" }), r("rect", {
			width: "10",
			height: "7",
			x: "12",
			y: "13",
			rx: "2"
		})], -1)]]);
	}
}), k = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, A = o({
	name: "lucide-rectangle-horizontal",
	render: function(e, t) {
		return c(), n("svg", k, [...t[0] ||= [r("rect", {
			width: "20",
			height: "14",
			x: "2",
			y: "5",
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			rx: "2"
		}, null, -1)]]);
	}
}), j = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, M = o({
	name: "lucide-maximize",
	render: function(e, t) {
		return c(), n("svg", j, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"
		}, null, -1)]]);
	}
}), N = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, P = o({
	name: "lucide-minimize",
	render: function(e, t) {
		return c(), n("svg", N, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3m8 0v-3a2 2 0 0 1 2-2h3"
		}, null, -1)]]);
	}
}), F = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, I = o({
	name: "lucide-maximize-2",
	render: function(e, t) {
		return c(), n("svg", F, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M15 3h6v6m0-6l-7 7M3 21l7-7m-1 7H3v-6"
		}, null, -1)]]);
	}
}), L = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, R = o({
	name: "lucide-cast",
	render: function(e, t) {
		return c(), n("svg", L, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6M2 12a9 9 0 0 1 8 8m-8-4a5 5 0 0 1 4 4m-4 0h.01"
		}, null, -1)]]);
	}
}), z = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, B = o({
	name: "lucide-settings",
	render: function(e, t) {
		return c(), n("svg", z, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0a2.34 2.34 0 0 0 3.319 1.915a2.34 2.34 0 0 1 2.33 4.033a2.34 2.34 0 0 0 0 3.831a2.34 2.34 0 0 1-2.33 4.033a2.34 2.34 0 0 0-3.319 1.915a2.34 2.34 0 0 1-4.659 0a2.34 2.34 0 0 0-3.32-1.915a2.34 2.34 0 0 1-2.33-4.033a2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" }), r("circle", {
			cx: "12",
			cy: "12",
			r: "3"
		})], -1)]]);
	}
}), nt = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, rt = o({
	name: "lucide-gauge",
	render: function(e, t) {
		return c(), n("svg", nt, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m12 14l4-4M3.34 19a10 10 0 1 1 17.32 0"
		}, null, -1)]]);
	}
}), it = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, at = o({
	name: "lucide-film",
	render: function(e, t) {
		return c(), n("svg", it, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("rect", {
			width: "18",
			height: "18",
			x: "3",
			y: "3",
			rx: "2"
		}), r("path", { d: "M7 3v18M3 7.5h4M3 12h18M3 16.5h4M17 3v18m0-13.5h4m-4 9h4" })], -1)]]);
	}
}), ot = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, st = o({
	name: "lucide-image",
	render: function(e, t) {
		return c(), n("svg", ot, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			r("rect", {
				width: "18",
				height: "18",
				x: "3",
				y: "3",
				rx: "2",
				ry: "2"
			}),
			r("circle", {
				cx: "9",
				cy: "9",
				r: "2"
			}),
			r("path", { d: "m21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21" })
		], -1)]]);
	}
}), ct = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, lt = o({
	name: "lucide-music",
	render: function(e, t) {
		return c(), n("svg", ct, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			r("path", { d: "M9 18V5l12-2v13" }),
			r("circle", {
				cx: "6",
				cy: "18",
				r: "3"
			}),
			r("circle", {
				cx: "18",
				cy: "16",
				r: "3"
			})
		], -1)]]);
	}
}), ut = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, dt = o({
	name: "lucide-tv",
	render: function(e, t) {
		return c(), n("svg", ut, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "m17 2l-5 5l-5-5" }), r("rect", {
			width: "20",
			height: "15",
			x: "2",
			y: "7",
			rx: "2"
		})], -1)]]);
	}
}), en = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, tn = o({
	name: "lucide-book",
	render: function(e, t) {
		return c(), n("svg", en, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"
		}, null, -1)]]);
	}
}), nn = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, rn = o({
	name: "lucide-headphones",
	render: function(e, t) {
		return c(), n("svg", nn, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"
		}, null, -1)]]);
	}
}), an = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, on = o({
	name: "lucide-disc-3",
	render: function(e, t) {
		return c(), n("svg", an, [...t[0] ||= [i("<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M6 12c0-1.7.7-3.2 1.8-4.2\"></path><circle cx=\"12\" cy=\"12\" r=\"2\"></circle><path d=\"M18 12c0 1.7-.7 3.2-1.8 4.2\"></path></g>", 1)]]);
	}
}), sn = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, cn = o({
	name: "lucide-mic-2",
	render: function(e, t) {
		return c(), n("svg", sn, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			r("path", { d: "m11 7.601l-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12" }),
			r("path", { d: "M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2s-2.775-3.369-1.5-4.5" }),
			r("circle", {
				cx: "16",
				cy: "7",
				r: "5"
			})
		], -1)]]);
	}
}), ln = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, un = o({
	name: "lucide-video",
	render: function(e, t) {
		return c(), n("svg", ln, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "m16 13l5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" }), r("rect", {
			width: "14",
			height: "12",
			x: "2",
			y: "6",
			rx: "2"
		})], -1)]]);
	}
}), dn = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, er = o({
	name: "lucide-search",
	render: function(e, t) {
		return c(), n("svg", dn, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "m21 21l-4.34-4.34" }), r("circle", {
			cx: "11",
			cy: "11",
			r: "8"
		})], -1)]]);
	}
}), tr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, nr = o({
	name: "lucide-sliders-horizontal",
	render: function(e, t) {
		return c(), n("svg", tr, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10 5H3m9 14H3M14 3v4m2 10v4m5-9h-9m9 7h-5m5-14h-7m-6 5v4m0-2H3"
		}, null, -1)]]);
	}
}), rr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ir = o({
	name: "lucide-calendar",
	render: function(e, t) {
		return c(), n("svg", rr, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			r("path", { d: "M8 2v3m8-3v3" }),
			r("rect", {
				width: "18",
				height: "18",
				x: "3",
				y: "3",
				rx: "2"
			}),
			r("path", { d: "M3 9h18" })
		], -1)]]);
	}
}), ar = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, or = o({
	name: "lucide-arrow-up-down",
	render: function(e, t) {
		return c(), n("svg", ar, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m21 16l-4 4l-4-4m4 4V4M3 8l4-4l4 4M7 4v16"
		}, null, -1)]]);
	}
}), sr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, cr = o({
	name: "lucide-star",
	render: function(e, t) {
		return c(), n("svg", sr, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"
		}, null, -1)]]);
	}
}), lr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ur = o({
	name: "lucide-list",
	render: function(e, t) {
		return c(), n("svg", lr, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13"
		}, null, -1)]]);
	}
}), dr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ei = o({
	name: "lucide-layout-grid",
	render: function(e, t) {
		return c(), n("svg", dr, [...t[0] ||= [i("<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"></rect></g>", 1)]]);
	}
}), ti = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ni = o({
	name: "lucide-gallery-horizontal",
	render: function(e, t) {
		return c(), n("svg", ti, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			r("path", { d: "M2 3v18" }),
			r("rect", {
				width: "12",
				height: "18",
				x: "6",
				y: "3",
				rx: "2"
			}),
			r("path", { d: "M22 3v18" })
		], -1)]]);
	}
}), ri = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ii = o({
	name: "lucide-table",
	render: function(e, t) {
		return c(), n("svg", ri, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			r("path", { d: "M12 3v18" }),
			r("rect", {
				width: "18",
				height: "18",
				x: "3",
				y: "3",
				rx: "2"
			}),
			r("path", { d: "M3 9h18M3 15h18" })
		], -1)]]);
	}
}), ai = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, oi = o({
	name: "lucide-plus",
	render: function(e, t) {
		return c(), n("svg", ai, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M5 12h14m-7-7v14"
		}, null, -1)]]);
	}
}), si = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ci = o({
	name: "lucide-info",
	render: function(e, t) {
		return c(), n("svg", si, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("circle", {
			cx: "12",
			cy: "12",
			r: "10"
		}), r("path", { d: "M12 16v-4m0-4h.01" })], -1)]]);
	}
}), li = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ui = o({
	name: "lucide-x",
	render: function(e, t) {
		return c(), n("svg", li, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M18 6L6 18M6 6l12 12"
		}, null, -1)]]);
	}
}), di = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ea = o({
	name: "lucide-check",
	render: function(e, t) {
		return c(), n("svg", di, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M20 6L9 17l-5-5"
		}, null, -1)]]);
	}
}), ta = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, na = o({
	name: "lucide-lock",
	render: function(e, t) {
		return c(), n("svg", ta, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("rect", {
			width: "18",
			height: "11",
			x: "3",
			y: "11",
			rx: "2",
			ry: "2"
		}), r("path", { d: "M7 11V7a5 5 0 0 1 10 0v4" })], -1)]]);
	}
}), ra = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, V = o({
	name: "lucide-bookmark",
	render: function(e, t) {
		return c(), n("svg", ra, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
		}, null, -1)]]);
	}
}), ia = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, aa = o({
	name: "lucide-bookmark-plus",
	render: function(e, t) {
		return c(), n("svg", ia, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M12 7v6m3-3H9m8-7a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
		}, null, -1)]]);
	}
}), oa = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, sa = o({
	name: "lucide-heart",
	render: function(e, t) {
		return c(), n("svg", oa, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676a.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
		}, null, -1)]]);
	}
}), ca = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, la = o({
	name: "lucide-thumbs-up",
	render: function(e, t) {
		return c(), n("svg", ca, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88M7 10v12"
		}, null, -1)]]);
	}
}), ua = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, da = o({
	name: "lucide-thumbs-down",
	render: function(e, t) {
		return c(), n("svg", ua, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88M17 14V2"
		}, null, -1)]]);
	}
}), eo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, to = o({
	name: "lucide-user",
	render: function(e, t) {
		return c(), n("svg", eo, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }), r("circle", {
			cx: "12",
			cy: "7",
			r: "4"
		})], -1)]]);
	}
}), no = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ro = o({
	name: "lucide-users",
	render: function(e, t) {
		return c(), n("svg", no, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3.128a4 4 0 0 1 0 7.744M22 21v-2a4 4 0 0 0-3-3.87" }), r("circle", {
			cx: "9",
			cy: "7",
			r: "4"
		})], -1)]]);
	}
}), io = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ao = o({
	name: "lucide-log-out",
	render: function(e, t) {
		return c(), n("svg", io, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m16 17l5-5l-5-5m5 5H9m0 9H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
		}, null, -1)]]);
	}
}), oo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, so = o({
	name: "lucide-menu",
	render: function(e, t) {
		return c(), n("svg", oo, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M4 5h16M4 12h16M4 19h16"
		}, null, -1)]]);
	}
}), co = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, lo = o({
	name: "lucide-more-horizontal",
	render: function(e, t) {
		return c(), n("svg", co, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			r("circle", {
				cx: "12",
				cy: "12",
				r: "1"
			}),
			r("circle", {
				cx: "19",
				cy: "12",
				r: "1"
			}),
			r("circle", {
				cx: "5",
				cy: "12",
				r: "1"
			})
		], -1)]]);
	}
}), uo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, es = o({
	name: "lucide-eye",
	render: function(e, t) {
		return c(), n("svg", uo, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "M2.062 12.348a1 1 0 0 1 0-.696a10.75 10.75 0 0 1 19.876 0a1 1 0 0 1 0 .696a10.75 10.75 0 0 1-19.876 0" }), r("circle", {
			cx: "12",
			cy: "12",
			r: "3"
		})], -1)]]);
	}
}), ts = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ns = o({
	name: "lucide-eye-off",
	render: function(e, t) {
		return c(), n("svg", ts, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575a1 1 0 0 1 0 .696a10.8 10.8 0 0 1-1.444 2.49m-6.41-.679a3 3 0 0 1-4.242-4.242" }), r("path", { d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151a1 1 0 0 1 0-.696a10.75 10.75 0 0 1 4.446-5.143M2 2l20 20" })], -1)]]);
	}
}), rs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, is = o({
	name: "lucide-key",
	render: function(e, t) {
		return c(), n("svg", rs, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "m2 21l9.6-9.6m-4.1 4.1l2.3 2.3a1 1 0 0 1 0 1.4l-2.1 2.1a1 1 0 0 1-1.4 0L4 19" }), r("circle", {
			cx: "15.5",
			cy: "7.5",
			r: "5.5"
		})], -1)]]);
	}
}), as = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, os = o({
	name: "lucide-trash",
	render: function(e, t) {
		return c(), n("svg", as, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10 11v6m4-6v6m5-11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
		}, null, -1)]]);
	}
}), ss = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, cs = o({
	name: "lucide-arrow-left",
	render: function(e, t) {
		return c(), n("svg", ss, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m12 19l-7-7l7-7m7 7H5"
		}, null, -1)]]);
	}
}), ls = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, us = o({
	name: "lucide-arrow-right",
	render: function(e, t) {
		return c(), n("svg", ls, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M5 12h14m-7-7l7 7l-7 7"
		}, null, -1)]]);
	}
}), ds = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ec = o({
	name: "lucide-arrow-up",
	render: function(e, t) {
		return c(), n("svg", ds, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m5 12l7-7l7 7m-7 7V5"
		}, null, -1)]]);
	}
}), tc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, nc = o({
	name: "lucide-arrow-down",
	render: function(e, t) {
		return c(), n("svg", tc, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M12 5v14m7-7l-7 7l-7-7"
		}, null, -1)]]);
	}
}), rc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ic = o({
	name: "lucide-chevron-down",
	render: function(e, t) {
		return c(), n("svg", rc, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m6 9l6 6l6-6"
		}, null, -1)]]);
	}
}), ac = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, oc = o({
	name: "lucide-chevron-up",
	render: function(e, t) {
		return c(), n("svg", ac, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m18 15l-6-6l-6 6"
		}, null, -1)]]);
	}
}), sc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, cc = o({
	name: "lucide-chevron-left",
	render: function(e, t) {
		return c(), n("svg", sc, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m15 18l-6-6l6-6"
		}, null, -1)]]);
	}
}), lc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, uc = o({
	name: "lucide-chevron-right",
	render: function(e, t) {
		return c(), n("svg", lc, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m9 18l6-6l-6-6"
		}, null, -1)]]);
	}
}), dc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, el = o({
	name: "lucide-chevrons-left",
	render: function(e, t) {
		return c(), n("svg", dc, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m11 17l-5-5l5-5m7 10l-5-5l5-5"
		}, null, -1)]]);
	}
}), tl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, nl = o({
	name: "lucide-chevrons-right",
	render: function(e, t) {
		return c(), n("svg", tl, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m6 17l5-5l-5-5m7 10l5-5l-5-5"
		}, null, -1)]]);
	}
}), rl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, il = o({
	name: "lucide-loader-circle",
	render: function(e, t) {
		return c(), n("svg", rl, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M21 12a9 9 0 1 1-6.219-8.56"
		}, null, -1)]]);
	}
}), al = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, H = o({
	name: "lucide-circle-alert",
	render: function(e, t) {
		return c(), n("svg", al, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("circle", {
			cx: "12",
			cy: "12",
			r: "10"
		}), r("path", { d: "M12 8v4m0 4h.01" })], -1)]]);
	}
}), ol = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, sl = o({
	name: "lucide-circle-check",
	render: function(e, t) {
		return c(), n("svg", ol, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("circle", {
			cx: "12",
			cy: "12",
			r: "10"
		}), r("path", { d: "m16 9l-5.5 5.5L8 12" })], -1)]]);
	}
}), cl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ll = o({
	name: "lucide-circle-x",
	render: function(e, t) {
		return c(), n("svg", cl, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("circle", {
			cx: "12",
			cy: "12",
			r: "10"
		}), r("path", { d: "m15 9l-6 6m0-6l6 6" })], -1)]]);
	}
}), ul = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, dl = o({
	name: "lucide-sun",
	render: function(e, t) {
		return c(), n("svg", ul, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("circle", {
			cx: "12",
			cy: "12",
			r: "4"
		}), r("path", { d: "M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })], -1)]]);
	}
}), eu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, tu = o({
	name: "lucide-moon",
	render: function(e, t) {
		return c(), n("svg", eu, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
		}, null, -1)]]);
	}
}), nu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ru = o({
	name: "lucide-monitor",
	render: function(e, t) {
		return c(), n("svg", nu, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("rect", {
			width: "20",
			height: "14",
			x: "2",
			y: "3",
			rx: "2"
		}), r("path", { d: "M8 21h8m-4-4v4" })], -1)]]);
	}
}), iu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, U = {
	play: re,
	pause: ae,
	"skip-back": se,
	"skip-forward": le,
	rewind: de,
	forward: l,
	volume: u,
	"volume-low": f,
	mute: m,
	shuffle: g,
	repeat: v,
	"repeat-1": b,
	"list-music": S,
	captions: w,
	"captions-off": E,
	pip: O,
	theater: A,
	fullscreen: M,
	"fullscreen-exit": P,
	expand: I,
	cast: R,
	settings: B,
	speed: rt,
	film: at,
	image: st,
	music: lt,
	tv: dt,
	book: tn,
	headphones: rn,
	disc: on,
	mic: cn,
	video: un,
	search: er,
	filter: nr,
	calendar: ir,
	sort: or,
	star: cr,
	list: ur,
	grid: ei,
	backdrop: ni,
	table: ii,
	plus: oi,
	info: ci,
	x: ui,
	check: ea,
	lock: na,
	bookmark: V,
	"bookmark-plus": aa,
	heart: sa,
	"thumbs-up": la,
	"thumbs-down": da,
	user: to,
	users: ro,
	"log-out": ao,
	menu: so,
	more: lo,
	eye: es,
	"eye-off": ns,
	refresh: l,
	key: is,
	trash: os,
	"arrow-left": cs,
	"arrow-right": us,
	"arrow-up": ec,
	"arrow-down": nc,
	"chevron-down": ic,
	"chevron-up": oc,
	"chevron-left": cc,
	"chevron-right": uc,
	"chevrons-left": el,
	"chevrons-right": nl,
	spinner: il,
	alert: H,
	"alert-circle": H,
	success: sl,
	error: ll,
	sun: dl,
	moon: tu,
	monitor: ru,
	"external-link": o({
		name: "lucide-external-link",
		render: function(e, t) {
			return c(), n("svg", iu, [...t[0] ||= [r("path", {
				fill: "none",
				stroke: "currentColor",
				"stroke-linecap": "round",
				"stroke-linejoin": "round",
				"stroke-width": "2",
				d: "M15 3h6v6m-11 5L21 3m-3 10v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
			}, null, -1)]]);
		}
	})
};
Object.keys(U);
// src/components/Icon.vue
var au = /* @__PURE__ */ a({
	__name: "Icon",
	props: {
		name: {},
		size: { default: void 0 },
		label: { default: void 0 },
		strokeWidth: { default: void 0 }
	},
	setup(n) {
		let r = n, i = e(() => U[r.name]), a = e(() => r.size === void 0 ? void 0 : typeof r.size == "number" ? `${r.size}px` : r.size);
		return (e, r) => (c(), t(ee(i.value), {
			class: "phlix-icon",
			style: s(a.value ? { fontSize: a.value } : void 0),
			"stroke-width": n.strokeWidth,
			role: n.label ? "img" : void 0,
			"aria-label": n.label,
			"aria-hidden": n.label ? void 0 : "true",
			focusable: "false"
		}, null, 8, [
			"style",
			"stroke-width",
			"role",
			"aria-label",
			"aria-hidden"
		]));
	}
}), W = [
	"zero",
	"one",
	"two",
	"few",
	"many",
	"other"
], G = /* @__PURE__ */ new Map(), ou = "\0";
function K(e) {
	let t = e?.locale, n = e?.type ?? "cardinal", r = `${t ?? ""}${ou}${n}`, i = G.get(r);
	return i || (i = new Intl.PluralRules(t, { type: n }), G.set(r, i)), i;
}
function q(e, t) {
	return Number.isFinite(e) ? K(t).select(e) : "other";
}
function J(e, t, n) {
	let r = t[q(e, n)];
	return r === void 0 ? t.other : r;
}
function Y(e, t, n, r) {
	return J(e, {
		one: t,
		other: n
	}, r);
}
function su(e, t, n, r) {
	return `${r?.formatNumber ? e.toLocaleString(r.locale) : String(e)} ${Y(e, t, n, r)}`;
}
function X(e, t, n) {
	if (!e.includes("|")) return e;
	let r = e.split("|").map((e) => e.trim());
	if (r.length === 1) return r[0];
	let i = K(n), a = new Set(i.resolvedOptions().pluralCategories), o = W.filter((e) => a.has(e)), s = {};
	return o.forEach((e, t) => {
		s[e] = r[Math.min(t, r.length - 1)];
	}), J(t, {
		...s,
		other: s.other ?? r[r.length - 1]
	}, n);
}
function Z(e) {
	return e.includes("|");
}
// src/i18n/messages.ts
var Q = {
	common: {
		retry: "Retry",
		close: "Close",
		dismiss: "Dismiss",
		loading: "Loading",
		notifications: "Notifications",
		noMatches: "No matches",
		detailsUnavailable: "Details for “{name}” aren’t available in this app.",
		missingMediaId: "No item was selected. Choose one from your library.",
		missingSeasonId: "No season was selected. Choose one from the series page.",
		searchPlaceholder: "Search…",
		selectPlaceholder: "Select…",
		breadcrumb: "Breadcrumb",
		help: "Help",
		helpFor: "Help for {field}",
		learnMore: "Learn more",
		scrollLeft: "Scroll left",
		scrollRight: "Scroll right",
		toggle: "Toggle",
		seeAll: "See all"
	},
	help: { defaultTitle: "Help" },
	tabs: { defaultLabel: "Tabs" },
	confirm: {
		title: "Are you sure?",
		cancel: "Cancel",
		confirm: "Confirm"
	},
	notFound: {
		title: "Page not found",
		description: "The page you are looking for does not exist or has moved.",
		goHome: "Go home"
	},
	errors: {
		network: "Couldn’t reach the server. Check your connection and try again.",
		timeout: "The request timed out. Please try again.",
		requestFailed: "Request failed."
	},
	shell: {
		skipToContent: "Skip to content",
		primaryNav: "Primary navigation",
		openMenu: "Open navigation menu",
		menu: "Menu",
		openCommandPalette: "Open command palette ({chord})",
		browse: "Browse",
		explore: "Explore",
		recommendations: "For you",
		watchHistory: "Watch history",
		settings: "Settings",
		themeToggleLabel: "Theme: {current} (switch to {next})",
		account: "Account",
		accountNamed: "Account: {name}",
		signOut: "Sign out",
		signIn: "Sign in",
		switchProfile: "Switch profile",
		manageProfiles: "Manage profiles",
		playlists: "Playlists",
		parentalControls: "Parental controls",
		chunkLoadFailed: "Couldn’t load a page. The app may have been updated.",
		reload: "Reload",
		navAdminGroup: "Admin · {label}",
		custodyStarveBanner: "Watch parties and play-on-this-device commands are unavailable under cookie sign-in."
	},
	nav: {
		admin: "Admin",
		dashboard: "Dashboard",
		users: "Users",
		logs: "Logs",
		webhooks: "Webhooks",
		webhookLogs: "Webhook logs",
		services: "Services",
		integrations: "Integrations",
		backup: "Backup",
		castDevices: "Cast devices",
		dlnaServer: "DLNA server",
		remoteAccess: "Remote Access",
		liveTv: "Live TV / DVR",
		collections: "Collections",
		watchHistory: "Watch history",
		syncPlay: "SyncPlay",
		libraries: "Libraries",
		duplicates: "Duplicates",
		plugins: "Plugins",
		tasks: "Tasks",
		transcoding: "Transcoding",
		settings: "Settings",
		serverTraffic: "Server traffic",
		auditLogs: "Audit Logs",
		requestQueue: "Request Queue",
		mcpTokens: "MCP tokens"
	},
	profiles: {
		whoIsWatching: "Who’s watching?",
		loading: "Loading profiles…",
		active: "Active",
		manageTitle: "Manage profiles",
		manageHint: "Pick a profile to switch to it, or rename and delete the ones you have.",
		use: "Switch to",
		add: "Add profile",
		rename: "Rename",
		renameTooShort: "Profile names need at least 3 characters.",
		delete: "Delete",
		deleteConfirm: "Delete “{name}”? This profile cannot be recovered.",
		save: "Save",
		cancel: "Cancel",
		deleteBlocked: "The last profile on an account cannot be deleted.",
		empty: "No profiles on this account yet.",
		avatarInvalidType: "Select a PNG, JPEG, or WEBP image.",
		avatarTooLarge: "That file is too large. The maximum size is 5 MB.",
		avatarUpdated: "Avatar updated.",
		avatarUploadFailed: "Couldn’t upload the avatar.",
		avatarRemoved: "Avatar removed.",
		avatarRemoveFailed: "Couldn’t remove the avatar.",
		pinTitle: "Enter PIN",
		pinHint: "Enter the PIN for “{name}” to continue.",
		pinLabel: "PIN",
		pinUnlock: "Unlock",
		loadError: "Could not load your profiles.",
		switchError: "Could not switch profiles.",
		unknownProfileError: "Cannot switch to an unknown profile.",
		createError: "Could not create the profile.",
		renameError: "Could not rename the profile.",
		deleteError: "Could not delete the profile."
	},
	palette: {
		title: "Command palette",
		placeholder: "Type a command or search…",
		commands: "Commands",
		recent: "Recent",
		noResults: "No matching commands",
		searchLibrary: "Search library for “{query}”",
		goToBrowse: "Go to Browse",
		goToSettings: "Go to Settings",
		goToSecuritySettings: "Go to Security settings",
		goToSessionSettings: "Go to Sessions",
		themeNocturne: "Theme: Nocturne",
		themeDaylight: "Theme: Daylight",
		themeMidnight: "Theme: Midnight",
		toggleDensity: "Toggle density",
		toggleReducedMotion: "Toggle reduced motion",
		toggleAtmosphere: "Toggle atmosphere",
		resetPreferences: "Reset preferences",
		groupNavigation: "Navigation",
		groupTheme: "Theme",
		groupPreferences: "Preferences"
	},
	auth: {
		loginEyebrow: "Member access",
		loginTitle: "Welcome back",
		loginSubtitle: "Sign in to continue to your cinema.",
		signupEyebrow: "Now showing",
		signupTitle: "Create your account",
		signupSubtitle: "Your private cinema, anywhere.",
		email: "Email",
		emailPlaceholder: "you@example.com",
		password: "Password",
		passwordPlaceholder: "Your password",
		passwordSignupPlaceholder: "At least 8 characters",
		username: "Username",
		usernamePlaceholder: "Your username",
		usernameOrEmail: "Username or email",
		usernameOrEmailPlaceholder: "you@example.com or your username",
		confirmPassword: "Confirm password",
		confirmPasswordPlaceholder: "Repeat your password",
		showPassword: "Show password",
		hidePassword: "Hide password",
		signIn: "Sign in",
		signingIn: "Signing in…",
		createAccount: "Create account",
		creatingAccount: "Creating account…",
		orContinueWith: "or continue with",
		loginFooterPrompt: "New to Phlix?",
		signupLink: "Create an account",
		passwordRecoveryHint: "Locked out? Ask your server admin to reset your password.",
		signupFooterPrompt: "Already have an account?",
		signInLink: "Sign in",
		emailRequired: "Enter your email.",
		emailInvalid: "Enter a valid email address.",
		passwordRequired: "Enter your password.",
		identifierRequired: "Enter your username or email.",
		usernameRequired: "Choose a username.",
		usernameMinLength: "Username must be at least 3 characters.",
		passwordChoose: "Choose a password.",
		passwordMinLength: "Password must be at least 8 characters.",
		passwordMismatch: "Passwords do not match.",
		confirmPasswordRequired: "Confirm your password.",
		signInFailed: "Couldn’t sign in.",
		serverUnreachable: "Couldn’t reach the server. Check your connection and try again.",
		signupFailed: "Couldn’t create your account. Please try again.",
		sessionExpired: "Session expired. Please sign in again."
	},
	connect: {
		eyebrow: "Get started",
		title: "Connect to your server",
		subtitle: "Enter the address of your Phlix media server or hub.",
		addressLabel: "Server address",
		addressPlaceholder: "https://your-server:8096",
		hint: "For a server on your network this is usually its local address, e.g. http://192.168.1.50:8096.",
		connect: "Connect",
		connecting: "Connecting…",
		addressRequired: "Enter your server address.",
		invalidAddress: "Enter a valid http:// or https:// server address.",
		unreachable: "Couldn’t reach a Phlix server at that address. Check it and try again.",
		connectAnyway: "Connect anyway",
		plaintextWarning: "This server is unencrypted (http). Your login could be intercepted in transit. Use https if you can.",
		plaintextConfirm: "Connect over http anyway",
		originConfirm: "You are connecting to {origin} for the first time. Your sign-in token will be sent there. Continue?",
		confirmContinue: "Yes, connect",
		confirmCancel: "Cancel",
		scan: "Scan your network",
		scanning: "Scanning…",
		scanFailed: "Couldn’t scan your network right now. Enter the address manually.",
		scanEmpty: "No Phlix servers found on your network.",
		scanListLabel: "Servers found on your network"
	},
	player: {
		play: "Play",
		pause: "Pause",
		back: "Back",
		nowPlaying: "Now playing",
		previousEpisode: "Previous episode",
		nextEpisode: "Next episode",
		skipIntro: "Skip intro",
		skipOutro: "Skip end credits",
		skipLabelIntro: "Intro",
		skipLabelCredits: "End credits",
		skipLabelSkipCredits: "Skip credits",
		seekBackward: "Back 10 seconds",
		seekForward: "Forward 10 seconds",
		keyboardShortcuts: "Keyboard shortcuts",
		sleepTimer: "Sleep timer",
		sleepTimerRemaining: "Sleep timer: {time} remaining",
		pip: "Picture-in-picture",
		exitPip: "Exit picture-in-picture",
		theater: "Theater mode",
		exitTheater: "Exit theater mode",
		fullscreen: "Fullscreen",
		exitFullscreen: "Exit fullscreen",
		miniPlayer: "Mini player",
		expand: "Expand to full player",
		closePlayer: "Close player",
		seek: "Seek",
		shuffle: "Shuffle",
		repeat: "Repeat",
		selectTrack: "Select a track to play",
		queue: "Queue",
		queueEmpty: "Queue is empty",
		removeFromQueue: "Remove from queue",
		mute: "Mute",
		unmute: "Unmute",
		volume: "Volume",
		playbackSpeed: "Playback speed",
		quality: "Quality",
		qualityAuto: "Auto",
		qualityAutoActive: "Auto ({label})",
		qualityOriginal: "Original ({height}p)",
		directStream: "Direct",
		qualityDirectStream: "Direct stream — quality is determined by the source file",
		captionsOn: "Captions (on)",
		captionsOff: "Captions (off)",
		captionsAndSubtitles: "Captions and subtitles",
		subtitles: "Subtitles",
		subtitleTrack: "Subtitle track",
		off: "Off",
		audio: "Audio",
		audioTrack: "Audio track",
		audioOriginal: "Original",
		captionStyle: "Caption style",
		size: "Size",
		captionSize: "Caption size",
		color: "Color",
		captionColor: "Caption color",
		background: "Background",
		captionBackground: "Caption background",
		edge: "Edge",
		captionEdge: "Caption edge",
		subtitleDelay: "Subtitle delay",
		audioDelay: "Audio delay",
		delayDecrease: "Decrease delay",
		delayIncrease: "Increase delay",
		delayReset: "Reset delay",
		delayValue: "{offset}s",
		captionSizeSmall: "Small",
		captionSizeMedium: "Medium",
		captionSizeLarge: "Large",
		captionSizeExtraLarge: "Extra large",
		captionColorWhite: "White",
		captionColorYellow: "Yellow",
		captionColorCyan: "Cyan",
		captionColorGreen: "Green",
		captionBackgroundSemi: "Semi-transparent",
		captionBackgroundSolid: "Solid",
		captionEdgeNone: "None",
		captionEdgeDropShadow: "Drop shadow",
		captionEdgeOutline: "Outline",
		captionEdgeRaised: "Raised",
		trackNumbered: "Track {number}",
		audioTrackNumbered: "Audio {number}",
		addSubtitles: "Add subtitles…",
		subtitleSearchTitle: "Add subtitles",
		subtitleSearchLanguages: "Languages",
		subtitleSearchAction: "Search",
		subtitleSearching: "Searching for subtitles…",
		subtitleSearchEmpty: "No subtitles found",
		subtitleSearchEmptyHint: "Try a different language, or check back later.",
		subtitleSearchPrompt: "Pick a language and search to find subtitles.",
		subtitleSearchError: "Couldn’t search for subtitles. Please try again.",
		subtitleAdd: "Add",
		subtitleAdding: "Adding…",
		subtitleAdded: "{language} subtitle added.",
		subtitleAddedGeneric: "Subtitle added.",
		subtitleAddError: "Couldn’t add that subtitle. Please try again.",
		subtitleAddNotFound: "That subtitle is no longer available.",
		subtitleQuota: "Subtitle download limit reached.",
		subtitleQuotaRemaining: "Your subtitle quota has {count} download left this period. | Your subtitle quota has {count} downloads left this period.",
		subtitleQuotaReset: "Subtitle download limit reached. Resets at {time}.",
		subtitleHearingImpaired: "SDH",
		subtitleHearingImpairedFull: "Hearing impaired",
		subtitleRating: "Rating {rating}",
		subtitleDownloads: "{count} download | {count} downloads",
		subtitleFps: "{fps} fps",
		subtitleAddLabel: "Add {release} from {provider}",
		chapters: "Chapters",
		chapterList: "Chapter list",
		noChapters: "No chapters",
		keyboard: "Keyboard",
		arrowLeft: "Left arrow",
		arrowRight: "Right arrow",
		arrowUp: "Up arrow",
		arrowDown: "Down arrow",
		resumePlayback: "Resume playback",
		resumeFrom: "Resume from {time}?",
		resume: "Resume",
		startOver: "Start over",
		upNext: "Up next",
		startsIn: "Starts in {count} second | Starts in {count} seconds",
		startingNow: "Starting…",
		buffering: "Buffering…",
		playNow: "Play now",
		cancel: "Cancel",
		transcodePreparingHeading: "Preparing your stream…",
		transcodePreparingTitled: "“{title}” is being converted to a format your browser can play. This starts in a moment.",
		transcodePreparingUntitled: "This title is being converted to a format your browser can play. This starts in a moment.",
		transcodeHeading: "Can’t start playback right now",
		transcodeBodyTitled: "We couldn’t start playback for “{title}” right now. Please try again later.",
		transcodeBodyUntitled: "We couldn’t start playback for this title right now. Please try again later.",
		goBack: "Go back",
		themeMute: "Mute theme music",
		themeUnmute: "Unmute theme music",
		themeStop: "Stop theme music",
		skipControls: "Skip controls",
		backToAudiobook: "Back to audiobook",
		byAuthor: "by {author}",
		chapterNumber: "Chapter {number}",
		skipBack30: "Skip back 30 seconds",
		skipForward30: "Skip forward 30 seconds",
		playbackSpeedValue: "Playback speed: {speed}x",
		missingAudiobookId: "No audiobook was selected. Choose one from your library.",
		audiobookNotFound: "Audiobook not found",
		audiobookLoadFailed: "Couldn’t load the audiobook. Please try again.",
		findSimilar: "Find similar",
		similarMedia: "Similar media",
		similarIntro: "Similar intros",
		similarOutro: "Similar outros",
		similarCredits: "Similar end credits",
		similarAd: "Similar ads",
		similarSearching: "Finding similar media",
		similarEmpty: "No similar media found",
		similarEmptyHint: "Try a different marker or position.",
		similarFailed: "Couldn’t load similar titles. Please try again.",
		castButton: "Cast",
		castMenuTitle: "Cast to a device",
		castSearching: "Searching for devices…",
		castNoneFound: "No devices found on your network",
		castLoadFailed: "Could not list devices",
		castFamilyChromecast: "Chromecast",
		castFamilyAirplay: "AirPlay",
		castFamilyRoku: "Roku",
		castFamilyDlna: "DLNA",
		castTakeOver: "Take over",
		castSendBack: "Send back",
		castActiveSession: "Active session",
		castStarted: "Playing on {device}",
		castStartFailed: "Could not start playback on this device",
		castStopFailed: "Could not stop playback on this device"
	},
	invite: {
		title: "Accept invite",
		accepting: "Accepting…",
		granted: "You’ve been granted access to the library.",
		viewShared: "View shared libraries",
		lead: "You’ve been invited to access a library.",
		needAuth: "You’ve been invited to access a library. Sign in or create an account to accept.",
		notFound: "This invite link was not found.",
		expired: "This invite link has expired or been exhausted.",
		sessionExpired: "Session expired. Please sign in again.",
		invalidToken: "Invalid invite token.",
		failed: "Couldn’t accept the invite.",
		revokeConfirm: "This invite link stops working immediately. It cannot be restored.",
		revokeLabel: "Revoke link",
		revoked: "Invite link revoked.",
		revokeFailed: "Couldn’t revoke the invite link.",
		linkCopied: "Link copied to clipboard.",
		linkCopyFailed: "Couldn’t copy the link.",
		urlCopied: "Invite URL copied to clipboard.",
		urlCopyFailed: "Couldn’t copy the URL.",
		tokenCopied: "Invite token copied to clipboard.",
		tokenCopyFailed: "Couldn’t copy the token."
	},
	shares: {
		revokeConfirm: "This person loses access immediately. A new share is needed to give it back.",
		revokeLabel: "Revoke share",
		revoked: "Share revoked.",
		revokeFailed: "Couldn’t revoke the share."
	},
	itemActions: {
		addFavorite: "Add to my list",
		removeFavorite: "Remove from my list",
		inFavorites: "In my list",
		watchlist: "My list",
		addedToList: "Added “{name}” to my list.",
		removedFromList: "Removed “{name}” from my list.",
		markWatched: "Mark watched",
		watched: "Watched",
		markWatchedAria: "Mark as watched",
		markUnwatchedAria: "Mark as unwatched",
		resumeProgress: "Resume {name}",
		moreInfo: "More info",
		moreActions: "More actions",
		matchMetadata: "Match metadata",
		addToPlaylist: "Add to playlist",
		markUnwatched: "Mark unwatched",
		download: "Download",
		missingEpisodes: "View missing episodes",
		editMetadata: "Edit metadata",
		editImages: "Edit images",
		exploreData: "Explore item data",
		remove: "Remove",
		dangerSuffix: "{label} (danger)",
		favoriteAddError: "Couldn’t add to my list.",
		favoriteRemoveError: "Couldn’t remove from my list.",
		markWatchedError: "Couldn’t mark as watched.",
		markUnwatchedError: "Couldn’t mark as unwatched.",
		ratingSaveError: "Couldn’t save rating.",
		downloadPreparing: "Preparing download…",
		downloadUnsafe: "Couldn’t start the download because the link is unsafe.",
		downloadStarted: "Download started.",
		downloadFailed: "Couldn’t start the download.",
		missingLoading: "Checking for missing episodes…",
		noMissingEpisodes: "No missing episodes.",
		missingEpisodesCount: "{count} episode missing. | {count} episodes missing.",
		missingEpisodesFailed: "Couldn’t load missing episodes.",
		shuffleNothing: "Nothing to shuffle yet.",
		shuffleQueued: "Shuffle queued.",
		shuffleFailed: "Couldn’t start shuffle play.",
		like: "Like",
		dislike: "Dislike"
	},
	media: {
		new: "New",
		loadingMedia: "Loading media",
		loadingMore: "Loading more…",
		backToTop: "Back to top",
		loadFailed: "Couldn’t load media.",
		titlesLoadFailed: "Some titles failed to load. Scroll to try again.",
		choosePoster: "Choose poster",
		posterSubject: "Select a poster for {name}",
		loadingPosters: "Loading posters",
		tmdbNotConfigured: "TMDB is not configured",
		tmdbMetadataHint: "Configure a TMDB API key in admin settings to search for metadata matches.",
		tmdbPosterHint: "Configure a TMDB API key in admin settings to search for poster alternatives.",
		postersAlt: "{provider} posters",
		posterAlt: "{provider} poster",
		posterAltCurrent: "{provider} poster (current)",
		noPosters: "No posters available",
		noPostersHint: "No poster alternatives were found for this item.",
		runtimeMinutes: "{minutes}m"
	},
	reader: {
		decreaseFont: "Decrease font size",
		increaseFont: "Increase font size",
		lightMode: "Light mode",
		sepiaMode: "Sepia mode",
		darkMode: "Dark mode"
	},
	mcpTokens: {
		title: "MCP tokens",
		revokeSuccess: "Revoked “{name}”.",
		revokeFailed: "Couldn’t revoke the token.",
		subtitle: "Personal access tokens an MCP client (Claude Desktop, an agent runner, an editor plugin) presents to this hub.",
		newToken: "New token",
		loadErrorTitle: "Couldn’t load MCP tokens",
		loadFailedToast: "Couldn’t load MCP tokens.",
		emptyTitle: "No MCP tokens",
		emptyDescription: "Create a token to let an MCP client reach your servers on your behalf.",
		statusRevoked: "Revoked",
		statusExpired: "Expired",
		statusActive: "Active",
		noScopes: "No scopes",
		created: "Created {date}",
		expires: "Expires {date}",
		neverUsed: "Never used",
		revoke: "Revoke",
		newTitle: "New MCP token",
		nameLabel: "Name",
		namePlaceholder: "e.g. Claude Desktop",
		scopesLegend: "Scopes",
		scopesHint: "A token can only ever be narrower than your account. Scopes never grant access to a server you do not own.",
		scopesWarn: "Select at least one scope — a token with none would authenticate but authorize nothing, so the hub refuses it.",
		scopeRequiredToast: "Select at least one scope.",
		createFailedToast: "Couldn’t create the MCP token.",
		createButton: "Create token",
		copied: "Token copied to clipboard.",
		copyFailed: "Could not copy — select the token and copy it manually.",
		revealTitle: "Copy your token now",
		revealWarn: "This is the only time this token will ever be shown. Phlix stores only a SHA-256 hash of it, so it cannot be looked up, re-sent or recovered. If you lose it, you must revoke this token and create a new one.",
		copy: "Copy",
		revealUse: "Give it to your MCP client as an {header} header against {endpoint}. Every token starts {prefix}.",
		scopesOf: "Scopes: {list}",
		scopesNone: "none",
		ackSaved: "I have saved this token somewhere safe.",
		done: "Done",
		revokeConfirmTitle: "Revoke this token?",
		revokeConfirmBody: "“{name}” stops working immediately and every MCP client using it loses access. This cannot be undone.",
		revokeToken: "Revoke token",
		unnamed: "Unnamed token"
	},
	syncplay: {
		syncPlay: "SyncPlay",
		inRoom: "In SyncPlay room",
		createRoom: "Create room",
		joinRoom: "Join room",
		leaveRoom: "Leave room",
		leaveConfirm: "Leave “{name}”? Others lose sync if you host.",
		joinedRoom: "Joined {name}.",
		members: "{count} member | {count} members",
		moreMembers: "+{count} more",
		synced: "Synced",
		outOfSync: "Out of sync",
		reSyncing: "Re-syncing…",
		roomName: "Room name",
		roomId: "Room ID",
		create: "Create",
		join: "Join",
		cancel: "Cancel",
		loading: "Loading…",
		noRooms: "No rooms available",
		errorCreate: "Couldn’t create the room.",
		errorJoin: "Couldn’t join the room.",
		errorLeave: "Couldn’t leave the room.",
		errorLoadRooms: "Couldn’t load the rooms.",
		errorRefreshState: "Couldn’t refresh the room state.",
		errorRefreshMembers: "Couldn’t refresh the member list.",
		commandNotDelivered: "Couldn’t deliver the SyncPlay command to the group.",
		yourRole: "You are {role}",
		roleOwner: "Owner",
		roleMember: "Member",
		roleEditor: "Editor",
		roleContributor: "Contributor",
		currentRoom: "Current room",
		notInRoom: "You’re not in a SyncPlay room.",
		notInRoomHint: "Create or join a room to watch together with others.",
		title: "SyncPlay",
		roomNamePlaceholder: "Enter room name",
		roomIdPlaceholder: "Enter room ID",
		waitingForMembers: "Waiting for members…",
		rewind: "Rewind",
		fastForward: "Fast forward",
		playAll: "Play for everyone",
		pauseAll: "Pause for everyone",
		modeSelect: "Create or join a room",
		commandFailed: "That control did not reach the group. Check your connection and try again.",
		commandRejected: "The watch group refused that action.",
		reconnectExhausted: "Couldn’t reconnect to the watch group.",
		cookieCustodyUnavailable: "Watch parties are unavailable under cookie sign-in.",
		roomPassword: "Password",
		passwordOptional: "Leave empty for a password-free room.",
		lockedRoomHint: "This room is password-protected — enter the password to join.",
		lockedRoom: "Password-protected",
		availableRooms: "Rooms"
	},
	library: {
		titlesCount: "{total} title | {total} titles",
		posterUpdated: "Updated poster for “{name}”.",
		nothingToPlay: "Nothing to play yet.",
		markedWatched: "Marked “{name}” as watched.",
		markedUnwatched: "Marked “{name}” as unwatched.",
		itemRemoved: "Removed “{name}”.",
		itemRemoveFailed: "Couldn’t remove “{name}”.",
		unknownError: "Something went wrong.",
		loadTitlesError: "Couldn’t load titles",
		loadTitlesErrorTitle: "Couldn’t load titles",
		noMediaTitle: "No media found",
		noMediaHint: "Try adjusting your filters.",
		metadataUpdated: "Updated metadata for “{name}”."
	},
	browse: {
		continueWatching: "Continue watching",
		nextUp: "Next up",
		recommended: "Recommended",
		mostWatched: "Most watched",
		noLibrariesTitle: "No libraries yet",
		noLibrariesDescription: "Once a library is added it shows up here as its own section.",
		loadNextUpError: "Couldn’t load next up.",
		loadFavoritesError: "Couldn’t load your list.",
		loadRecommendationsError: "Couldn’t load recommendations.",
		loadMostWatchedError: "Couldn’t load most watched.",
		loadingLibraries: "Loading libraries",
		loadLibrariesError: "Couldn’t load libraries.",
		removeConfirm: "Remove “{name}” from the library? This cannot be undone.",
		rowLoadError: "Couldn’t load “{name}”."
	},
	playlist: {
		loadError: "Couldn’t load this playlist.",
		loadErrorTitle: "Couldn’t load this playlist",
		itemsCount: "{count} item | {count} items",
		play: "Play",
		delete: "Delete playlist",
		deleteConfirm: "Delete playlist {name} ({items})? This cannot be undone.",
		readOnly: "Shared playlist. Only its owner (or an admin) can change it.",
		emptyTitle: "This playlist is empty",
		emptyHintManage: "Add titles from any card’s ⋯ menu with “Add to playlist”.",
		emptyHintReadOnly: "Only the playlist’s owner can add titles.",
		removeAria: "Remove {name} from playlist",
		loading: "Loading playlist…",
		removed: "Removed “{name}” from the playlist.",
		removeFailed: "Couldn’t remove from the playlist.",
		undo: "Undo",
		restoreFailed: "Couldn’t restore to the playlist.",
		deleted: "Deleted playlist “{name}”.",
		deleteFailed: "Couldn’t delete the playlist.",
		pickerChoice: "Playlist choice",
		existingTab: "Existing playlist",
		newTab: "New playlist",
		loadingPlaylists: "Loading playlists…",
		noPlaylistsTitle: "No playlists yet",
		noPlaylistsHint: "Switch to “New playlist” to create your first one.",
		selectLabel: "Playlist",
		selectPlaceholder: "Select a playlist…",
		noLibraryId: "A new playlist can’t be created for this item because the media item’s library is unknown to this app.",
		nameLabel: "Playlist name",
		namePlaceholder: "My playlist",
		manage: "Manage playlists →",
		sharedReadOnly: "{name} (shared, read-only)",
		add: "Add",
		loadListFailed: "Couldn’t load playlists.",
		addedTo: "Added to playlist “{name}”.",
		addFailed: "Couldn’t add to the playlist.",
		createFailed: "Couldn’t create the playlist.",
		createdAddFailed: "Created the playlist, but couldn’t add the item.",
		deleteEmpty: "Delete empty playlist",
		emptyDeleted: "Deleted the empty playlist.",
		emptyDeleteFailed: "Couldn’t delete the empty playlist.",
		confirmDelete: "Delete"
	},
	bulk: {
		selected: "{total} selected",
		selectAll: "Select all",
		clear: "Clear selection",
		selectMode: "Select",
		done: "Done",
		selectItem: "Select “{name}”",
		deselectItem: "Deselect “{name}”",
		removeFromPlaylist: "Remove from playlist",
		pickPlaylist: "Choose a playlist",
		addedCount: "Added {total} title to “{name}”. | Added {total} titles to “{name}”.",
		markWatchedCount: "Marked {total} title as watched. | Marked {total} titles as watched.",
		alreadyWatched: "All selected titles are already watched.",
		removedCount: "Removed {total} title from the playlist. | Removed {total} titles from the playlist.",
		failedCount: "{total} title couldn’t be saved. | {total} titles couldn’t be saved."
	},
	music: {
		title: "Music library",
		titleColumn: "Title",
		nav: "Music",
		artists: "Artists",
		albums: "Albums",
		tracks: "Tracks",
		play: "Play",
		pause: "Pause",
		previous: "Previous track",
		next: "Next track",
		seek: "Seek",
		noArtists: "No artists found",
		noAlbums: "No albums found",
		noTracks: "No tracks found",
		albumCount: "{count} album | {count} albums",
		trackCount: "{count} track | {count} tracks",
		year: "Year",
		duration: "Duration",
		nowPlaying: "Now playing",
		loading: "Loading…",
		streamError: "Playback unavailable — the stream link may have expired.",
		crossfade: "Crossfade",
		crossfadeDuration: "Crossfade duration",
		crossfadeSeconds: "{seconds}s",
		gapless: "Gapless playback",
		audioQuality: "Audio quality",
		qualityLow: "Low",
		qualityMedium: "Medium",
		qualityHigh: "High",
		qualityLossless: "Lossless",
		allTracks: "All tracks",
		searchTracks: "Search tracks…",
		playAll: "Play all",
		matching: "matching “{query}”",
		noTracksMatch: "No tracks match your search.",
		selectTrack: "Select a track to play",
		artist: "Artist",
		album: "Album",
		of: "of",
		artistsTotal: "{total} artist | {total} artists",
		albumsTotal: "{total} album | {total} albums",
		tracksTotal: "{total} track | {total} tracks",
		tracksOnPage: "{total} track on this page | {total} tracks on this page",
		showingRange: "Showing {from}–{to} of {total}",
		pageOf: "Page {page} of {pages}",
		firstPage: "First page",
		prevPage: "Previous page",
		nextPage: "Next page",
		lastPage: "Last page",
		jumpToPage: "Jump to page",
		pageLoadFailed: "Couldn’t load that page. Your place is unchanged — try again.",
		pagination: "Pagination",
		paginationOf: "{label} pagination",
		shuffle: "Shuffle",
		queue: "Queue",
		queueEmpty: "Queue is empty",
		removeFromQueue: "Remove from queue",
		albumNotFound: "Album not found",
		artistNotFound: "Artist not found",
		artistsNotFound: "No artists found",
		artistsDescription: "Browse all artists in your library",
		trackListing: "Track listing",
		searchTracksAria: "Search tracks",
		musicTracksAria: "Music tracks"
	},
	books: {
		loadFailed: "Couldn’t load your books. Please try again.",
		missingBookId: "No book was selected. Choose one from your library.",
		notFound: "Book not found"
	},
	photos: { undated: "Undated" },
	search: {
		showingOf: "Showing {shown} of {total} results",
		inputLabel: "Search movies, shows, music, books",
		requestFailed: "Couldn’t complete your search. Check your connection and try again.",
		title: "Search",
		inputPlaceholder: "Search movies, shows, music, books...",
		submit: "Search",
		searching: "Searching…",
		failedTitle: "Search failed",
		emptyTitle: "Search your library",
		emptyDescription: "Enter a query above to find movies, shows, music, books, and more.",
		noResultsTitle: "No results for “{query}”",
		noResultsDescription: "Try a different spelling or fewer words.",
		kindMovie: "Movies",
		kindSeries: "Series",
		kindSeason: "Seasons",
		kindEpisode: "Episodes",
		kindTrack: "Tracks",
		kindMusic: "Music",
		kindAlbum: "Albums",
		kindArtist: "Artists",
		kindVideo: "Videos",
		kindAudio: "Audio",
		kindBook: "Books",
		kindPhoto: "Photos",
		kindAudiobook: "Audiobooks",
		kindOther: "Other"
	},
	settings: {
		theme: "Theme",
		themeCatalogueUnavailable: "Theme catalog unavailable — showing the built-in themes.",
		themeLoadFailed: "Couldn’t load themes.",
		themeSavedLocally: "Saved on this device only — the server could not store it.",
		accent: "Accent",
		accentColor: "Accent color",
		display: "Display",
		atmosphere: "Atmosphere",
		playback: "Playback",
		subtitles: "Subtitles",
		density: "Density",
		gridDensity: "Grid density",
		cardSize: "Card size",
		motion: "Motion",
		filmGrainGlow: "Film-grain + ambient glow",
		autoplayNext: "Autoplay next episode",
		defaultVolume: "Default volume",
		defaultQuality: "Default quality",
		crossfade: "Crossfade",
		crossfadeDuration: "Crossfade duration",
		gaplessEnabled: "Gapless playback",
		preferredAudioQuality: "Audio quality",
		loudnessNormalization: "Loudness normalization",
		loudnessNormalizationHelp: "Smooths volume jumps between items while playing in this browser. Server-side broadcast-standard normalization is a separate operator setting.",
		defaultLanguage: "Default language",
		defaultSubtitleLanguage: "Default subtitle language",
		captionSize: "Caption size",
		captionColor: "Caption color",
		captionBackground: "Caption background",
		captionEdge: "Caption edge",
		resetAll: "Reset all preferences",
		resetConfirm: "Press again to confirm the reset",
		resetDone: "Preferences reset to defaults.",
		preferences: "Preferences",
		title: "Settings",
		sectionsLabel: "Settings sections",
		tabAppearance: "Appearance",
		tabPlayback: "Playback",
		tabSecurity: "Security",
		tabSessions: "Sessions",
		tabServer: "Server",
		unsaved: "Unsaved",
		saveGroup: "Save {name}",
		groupSaved: "{name} settings saved.",
		groupSaveError: "Couldn’t save {name} settings.",
		loadFailed: "Couldn’t load settings.",
		loadErrorTitle: "Couldn’t load settings",
		passkeyNotCreated: "No passkey was created. Try again."
	},
	sessions: {
		eyebrow: "Your account",
		title: "Device sessions",
		desc: "Review the devices signed in to your account and sign out the ones you don’t recognize.",
		cardTitle: "Active sessions",
		count: "{count} active session | {count} active sessions",
		truncated: "{count}+ active sessions (showing the {count} most recently used)",
		thisDevice: "This device",
		unknownDevice: "Unknown device",
		created: "Signed in {date}",
		lastUsed: "Last used {date}",
		lastUsedAt: "Last used {date}, {time} (server time)",
		refresh: "Refresh",
		loading: "Loading sessions…",
		revoke: "Sign out",
		revokeDevice: "Sign out {device}",
		revokeAll: "Sign out others",
		revokeConfirm: "Sign out this session? The device will need to sign in again.",
		revokeConfirmDevice: "Sign out {device}? The device will need to sign in again.",
		revokeAllConfirm: "Sign out {count} other session? That device will need to sign in again. | Sign out all {count} other sessions? Every device except this one will need to sign in again.",
		revokeSuccess: "Signed out of that device.",
		revokeError: "Couldn’t sign out that session.",
		revokeOthersSuccess: "{count} other session signed out. | {count} other sessions signed out.",
		revokeOthersError: "Couldn’t finish signing out the other sessions.",
		loadErrorTitle: "Couldn’t load sessions",
		loadError: "Couldn’t load your sessions. Check your connection and try again.",
		emptyTitle: "No active sessions",
		emptyDescription: "No sessions were returned. Refresh to check again."
	},
	explore: { title: "Explore similar titles" },
	recommendations: { title: "For you" },
	history: {
		title: "Watch history",
		minutesWatched: "{minutes} min | {minutes} min"
	},
	season: {
		play: "Play",
		watchlist: "My list",
		inFavorites: "In my list",
		addFavorite: "Add to my list",
		removeFavorite: "Remove from my list",
		markWatched: "Mark watched",
		watched: "Watched",
		markWatchedAria: "Mark as watched",
		markUnwatchedAria: "Mark as unwatched",
		noEpisodes: "No episodes to play yet",
		loadingAria: "Loading season",
		loadError: "Couldn’t load this season.",
		loadErrorTitle: "Couldn’t load this season",
		backToSeries: "Back to series",
		episodes: "Episodes",
		notFound: "Season not found",
		notFoundDescription: "{series} has no such season."
	},
	parental: {
		title: "Parental controls",
		schedules: "Schedules",
		tags: "Tags",
		streamLimits: "Stream limits",
		createSchedule: "Create schedule",
		editSchedule: "Edit schedule",
		scheduleName: "Name",
		scheduleNamePlaceholder: "e.g. Weekday Evenings",
		startTime: "Start time",
		endTime: "End time",
		days: "Days",
		active: "Active",
		inactive: "Inactive",
		addTag: "Add tag",
		tagName: "Tag name",
		tagNamePlaceholder: "e.g. kids, restricted, work",
		tagType: "Tag type",
		tagBlocked: "Blocked",
		tagAllowed: "Allowed",
		updateLimits: "Update limits",
		maxConcurrentStreams: "Max concurrent streams",
		maxBandwidth: "Max total bandwidth (Kbps)",
		maxBandwidthPlaceholder: "Leave empty for no limit",
		noProfileSelected: "No profile selected",
		noProfileSelectedHint: "Parental controls apply to one profile at a time. Pick a profile to edit its controls.",
		noSchedules: "No access schedules",
		noSchedulesHint: "Create schedules to limit when this profile can access content.",
		noTags: "No tags",
		noTagsHint: "Add tags to block or allow specific content categories.",
		scheduleUpdated: "Schedule updated.",
		scheduleCreated: "Schedule created.",
		scheduleDeleted: "Schedule deleted.",
		tagAdded: "Tag added.",
		tagRemoved: "Tag removed.",
		streamLimitsUpdated: "Stream limits updated.",
		deleteScheduleConfirm: "Delete schedule {name}?",
		removeTagConfirm: "Remove tag {tag}?",
		loadErrorSchedules: "Couldn’t load schedules.",
		loadErrorSchedulesTitle: "Couldn’t load schedules",
		loadErrorTags: "Couldn’t load tags.",
		loadErrorTagsTitle: "Couldn’t load tags",
		loadErrorStreamLimits: "Couldn’t load stream limits.",
		loadErrorStreamLimitsTitle: "Couldn’t load stream limits",
		scheduleSaveError: "Couldn’t save schedule.",
		scheduleDeleteError: "Couldn’t delete schedule.",
		tagAddError: "Couldn’t add tag.",
		tagRemoveError: "Couldn’t remove tag.",
		streamLimitsSaveError: "Couldn’t update stream limits.",
		profileLoadError: "Couldn’t load this profile.",
		retry: "Retry"
	},
	admin: {
		"transcoding.title": "Transcoding",
		"transcoding.preferredAccelerator": "Preferred accelerator",
		"transcoding.hdrOutput": "HDR output",
		"transcoding.toneMapMode": "Tone map mode",
		"transcoding.help": "Configure hardware-accelerated encoding and HDR tone-mapping for transcoding. The server detects available accelerators from FFmpeg on startup.",
		"transcoding.accelHelp": "Choose which accelerator to prefer when hardware encoding is available. Software (CPU) encoding is always available as a fallback.",
		"transcoding.readonlyHelp": "Detected accelerators are shown for reference only: server-side persistence for the preferred accelerator is not exposed yet (W18), so this selection is read-only.",
		"transcoding.hdrHelp": "Control HDR-to-SDR tone mapping for displays that cannot handle native HDR.",
		"transcoding.noAccelerators": "No accelerators detected.",
		"transcoding.software": "Software",
		"transcoding.hardware": "Hardware",
		"transcoding.ffmpegVersion": "FFmpeg {version}",
		"transcoding.unknownVersion": "unknown",
		"transcoding.toneNone": "None — passthrough, no tone mapping",
		"transcoding.toneZscale": "Zscale — lightweight filmic tone mapping",
		"transcoding.toneLibplacebo": "Libplacebo — high-quality HDR → SDR mapping",
		"transcoding.saveButton": "Save transcoding settings",
		"transcoding.saved": "Transcoding settings saved.",
		"transcoding.saveError": "Couldn’t save transcoding settings.",
		"transcoding.loadErrorTitle": "Couldn’t load transcoding settings",
		settingsRejected: "The server rejected these settings — nothing was saved.",
		settingsRejectAllMethods: "At least one sign-in method must stay enabled. Keep at least one turned on and save again.",
		settingsRejectAdminLockout: "This change would leave an active administrator with no usable way to sign in. Enable another sign-in method for them first, then save again.",
		settingsForbidden: "You no longer have permission to change server settings. Sign in again as an administrator and try again.",
		settingsConflict: "The server could not apply those settings in its current state. Reload the settings and try again.",
		signupRejected: "Signup request from {name} rejected.",
		rejectSignupConfirm: "Reject the signup request from {name}?",
		"metrics.inMbps": "In (Mbps)",
		"metrics.outMbps": "Out (Mbps)",
		"metrics.requests": "Requests",
		"metrics.errors": "Errors"
	},
	filter: {
		searchHint: "Search titles, people, genres…",
		searchAria: "Search media",
		clearSearchAria: "Clear search",
		sortBy: "Sort by",
		sortAscending: "Sort ascending",
		sortDescending: "Sort descending",
		sortArtist: "Artist",
		sortName: "Name",
		sortDateAdded: "Date added",
		sortRuntime: "Runtime",
		sortGenre: "Genre",
		filters: "Filters",
		viewModeGroup: "View mode",
		viewGrid: "Grid view",
		viewList: "List view",
		viewBackdrop: "Backdrop view",
		viewTable: "Table view",
		genres: "Genres",
		addGenre: "Add a genre…",
		rating: "Rating",
		type: "Type",
		metadata: "Metadata",
		matchStatusGroup: "Metadata match status",
		matched: "Matched",
		unmatched: "Unmatched",
		year: "Year",
		ratingRange: "Rating range",
		yearFrom: "Year from",
		yearTo: "Year to",
		yearFromHint: "From",
		yearToHint: "To",
		min: "Min",
		max: "Max",
		minRating: "Minimum rating",
		maxRating: "Maximum rating",
		presets: "Presets",
		presetName: "Preset name",
		save: "Save",
		saveCurrent: "Save current",
		noPresets: "No saved presets",
		clearAll: "Clear all",
		deletePreset: "Delete preset {name}",
		removePill: "Remove {label}",
		pillFrom: "From {year}",
		pillTo: "To {year}",
		pillMinRating: "Min {rating}★",
		pillMaxRating: "Max {rating}★"
	},
	match: {
		subjectNoYear: "Find the right TMDB entry for {name}.",
		subjectWithYear: "Find the right TMDB entry for {name} ({year}).",
		search: "Search",
		titlePlaceholder: "Title to search for",
		yearPlaceholder: "Any",
		sourceInfo: "Source info",
		fileLabel: "File:",
		pathLabel: "Path:",
		tryAgain: "Try again",
		searching: "Searching TMDB",
		noResults: "No results found",
		noResultsHint: "Try a different title or clear the year.",
		useThis: "Use this",
		noDetails: "No match details were found for that result. Try another."
	},
	network: {
		statusHealthy: "Network Healthy",
		statusDegraded: "Network Degraded",
		statusOffline: "Network Offline",
		statusLoading: "Loading health status…",
		statusUnavailable: "Unable to load health status"
	},
	detail: {
		director: "Director",
		studios: "Studios",
		showNameTitles: "Show {name} titles",
		showTitlesWith: "Show titles with {name}",
		noOverview: "No overview available.",
		playTrailer: "Play Trailer",
		links: "Links",
		openExternal: "Open on {provider} (opens in a new tab)",
		crew: "Crew",
		cast: "Cast",
		files: "Files",
		moreLikeThis: "More like this",
		trailerModalTitle: "Trailer — {name}",
		trailerFrameTitle: "{name} trailer",
		notYetAvailable: "{action} isn’t available yet."
	},
	series: {
		seasons: "Seasons",
		loadingSeasons: "Loading seasons",
		noSeasons: "This series has no seasons available to watch.",
		episodeCount: "{count} episode | {count} episodes",
		treeAria: "Seasons and episodes",
		playEpisode: "Play {title}",
		viewEpisode: "View {title}",
		filesInfo: "Files info for {title}",
		filesInfoExpanded: "Files info for {title} (expanded)",
		collapseFiles: "Collapse files",
		expandFiles: "Expand files",
		filesLoading: "Loading…",
		noFiles: "No files"
	},
	rating: {
		none: "No rating",
		outOfTen: "{score} out of 10",
		signInToRate: "Sign in to rate",
		rateStar: "Rate {star} out of {max} stars",
		saved: "Rating saved."
	},
	source: {
		unknownMark: "unknown",
		notKnownSource: "Not a known source",
		moveUp: "Move {name} up",
		moveDown: "Move {name} down",
		empty: "No sources — add one below.",
		addPlaceholder: "Add a source…",
		add: "Add a source",
		addLabeled: "Add a source to {label}"
	},
	inspector: {
		title: "Item data",
		titled: "Item data — {name}",
		hint: "Read-only view of this item’s stored data (no changes are saved).",
		noItem: "No item selected.",
		copied: "Copied",
		copyJson: "Copy JSON"
	}
}, cu = /\{(\w+)\}/g;
function $(e) {
	let t = {};
	for (let n of Object.keys(Q)) {
		let r = Q[n], i = e?.[n];
		t[n] = i && typeof i == "object" ? {
			...r,
			...i
		} : { ...r };
	}
	return t;
}
function lu(e) {
	let t = $(e);
	return (e, n) => {
		let r = e.indexOf("."), i = r === -1 ? "" : e.slice(0, r), a = r === -1 ? "" : e.slice(r + 1), o = t[i], s = o ? o[a] : void 0;
		return typeof s == "string" ? function(e, t) {
			return t ? e.replace(cu, (e, n) => {
				let r = t[n];
				return r == null ? e : String(r);
			}) : e;
		}(uu(s, n), n) : e;
	};
}
function uu(e, t) {
	if (!Z(e)) return e;
	let n = t?.count, r = typeof n == "number" ? n : Number(n);
	if (!Number.isFinite(r)) {
		let t = e.split("|");
		return t[t.length - 1].trim();
	}
	return X(e, r);
}
export { Z as a, su as c, au as d, te as f, W as i, Y as l, lu as n, J as o, $ as r, q as s, Q as t, X as u };

//# sourceMappingURL=messages-DK5SZmXa.js.map