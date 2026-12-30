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
}), l = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, u = o({
	name: "lucide-pause",
	render: function(e, t) {
		return c(), n("svg", l, [...t[0] ||= [r("g", {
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
}), d = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, f = o({
	name: "lucide-skip-back",
	render: function(e, t) {
		return c(), n("svg", d, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432zM3 20V4"
		}, null, -1)]]);
	}
}), p = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, m = o({
	name: "lucide-skip-forward",
	render: function(e, t) {
		return c(), n("svg", p, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M21 4v16M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"
		}, null, -1)]]);
	}
}), h = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, g = o({
	name: "lucide-rotate-ccw",
	render: function(e, t) {
		return c(), n("svg", h, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "M3 12a9 9 0 1 0 9-9a9.75 9.75 0 0 0-6.74 2.74L3 8" }), r("path", { d: "M3 3v5h5" })], -1)]]);
	}
}), _ = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, v = o({
	name: "lucide-rotate-cw",
	render: function(e, t) {
		return c(), n("svg", _, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }), r("path", { d: "M21 3v5h-5" })], -1)]]);
	}
}), y = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, b = o({
	name: "lucide-volume-2",
	render: function(e, t) {
		return c(), n("svg", y, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6m3.364 3.364a9 9 0 0 0 0-12.728"
		}, null, -1)]]);
	}
}), x = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, S = o({
	name: "lucide-volume-1",
	render: function(e, t) {
		return c(), n("svg", x, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6"
		}, null, -1)]]);
	}
}), C = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, w = o({
	name: "lucide-volume-x",
	render: function(e, t) {
		return c(), n("svg", C, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298zm5.5 9.798l5-5m-5 0l5 5"
		}, null, -1)]]);
	}
}), T = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, E = o({
	name: "lucide-shuffle",
	render: function(e, t) {
		return c(), n("svg", T, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "m18 14l4 4l-4 4m0-20l4 4l-4 4" }), r("path", { d: "M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22M2 6h1.972a4 4 0 0 1 3.6 2.2M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" })], -1)]]);
	}
}), D = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, O = o({
	name: "lucide-repeat",
	render: function(e, t) {
		return c(), n("svg", D, [...t[0] ||= [r("g", {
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
}), k = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, A = o({
	name: "lucide-repeat-1",
	render: function(e, t) {
		return c(), n("svg", k, [...t[0] ||= [r("g", {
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
}), j = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, M = o({
	name: "lucide-list-music",
	render: function(e, t) {
		return c(), n("svg", j, [...t[0] ||= [r("g", {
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
}), N = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, P = o({
	name: "lucide-captions",
	render: function(e, t) {
		return c(), n("svg", N, [...t[0] ||= [r("g", {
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
}), F = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, I = o({
	name: "lucide-captions-off",
	render: function(e, t) {
		return c(), n("svg", F, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10.5 5H19a2 2 0 0 1 2 2v8.5M17 11h-.5m2.5 8H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M2 2l20 20M7 11h4m-4 4h2.5"
		}, null, -1)]]);
	}
}), L = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, R = o({
	name: "lucide-picture-in-picture-2",
	render: function(e, t) {
		return c(), n("svg", L, [...t[0] ||= [r("g", {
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
}), z = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, B = o({
	name: "lucide-rectangle-horizontal",
	render: function(e, t) {
		return c(), n("svg", z, [...t[0] ||= [r("rect", {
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
}), V = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, H = o({
	name: "lucide-maximize",
	render: function(e, t) {
		return c(), n("svg", V, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"
		}, null, -1)]]);
	}
}), U = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, W = o({
	name: "lucide-minimize",
	render: function(e, t) {
		return c(), n("svg", U, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3m8 0v-3a2 2 0 0 1 2-2h3"
		}, null, -1)]]);
	}
}), G = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, K = o({
	name: "lucide-maximize-2",
	render: function(e, t) {
		return c(), n("svg", G, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M15 3h6v6m0-6l-7 7M3 21l7-7m-1 7H3v-6"
		}, null, -1)]]);
	}
}), q = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, J = o({
	name: "lucide-cast",
	render: function(e, t) {
		return c(), n("svg", q, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6M2 12a9 9 0 0 1 8 8m-8-4a5 5 0 0 1 4 4m-4 0h.01"
		}, null, -1)]]);
	}
}), Y = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, X = o({
	name: "lucide-settings",
	render: function(e, t) {
		return c(), n("svg", Y, [...t[0] ||= [r("g", {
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
}), ie = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ae = o({
	name: "lucide-gauge",
	render: function(e, t) {
		return c(), n("svg", ie, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m12 14l4-4M3.34 19a10 10 0 1 1 17.32 0"
		}, null, -1)]]);
	}
}), oe = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, se = o({
	name: "lucide-film",
	render: function(e, t) {
		return c(), n("svg", oe, [...t[0] ||= [r("g", {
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
}), ce = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, le = o({
	name: "lucide-image",
	render: function(e, t) {
		return c(), n("svg", ce, [...t[0] ||= [r("g", {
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
}), ue = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, de = o({
	name: "lucide-music",
	render: function(e, t) {
		return c(), n("svg", ue, [...t[0] ||= [r("g", {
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
}), et = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, tt = o({
	name: "lucide-tv",
	render: function(e, t) {
		return c(), n("svg", et, [...t[0] ||= [r("g", {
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
}), nt = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, rt = o({
	name: "lucide-book",
	render: function(e, t) {
		return c(), n("svg", nt, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"
		}, null, -1)]]);
	}
}), it = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, at = o({
	name: "lucide-headphones",
	render: function(e, t) {
		return c(), n("svg", it, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"
		}, null, -1)]]);
	}
}), ot = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, st = o({
	name: "lucide-disc-3",
	render: function(e, t) {
		return c(), n("svg", ot, [...t[0] ||= [i("<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M6 12c0-1.7.7-3.2 1.8-4.2\"></path><circle cx=\"12\" cy=\"12\" r=\"2\"></circle><path d=\"M18 12c0 1.7-.7 3.2-1.8 4.2\"></path></g>", 1)]]);
	}
}), ct = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, lt = o({
	name: "lucide-mic-2",
	render: function(e, t) {
		return c(), n("svg", ct, [...t[0] ||= [r("g", {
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
}), ut = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, dt = o({
	name: "lucide-video",
	render: function(e, t) {
		return c(), n("svg", ut, [...t[0] ||= [r("g", {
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
}), en = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, tn = o({
	name: "lucide-search",
	render: function(e, t) {
		return c(), n("svg", en, [...t[0] ||= [r("g", {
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
}), nn = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, rn = o({
	name: "lucide-sliders-horizontal",
	render: function(e, t) {
		return c(), n("svg", nn, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10 5H3m9 14H3M14 3v4m2 10v4m5-9h-9m9 7h-5m5-14h-7m-6 5v4m0-2H3"
		}, null, -1)]]);
	}
}), an = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, on = o({
	name: "lucide-calendar",
	render: function(e, t) {
		return c(), n("svg", an, [...t[0] ||= [r("g", {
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
}), sn = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, cn = o({
	name: "lucide-arrow-up-down",
	render: function(e, t) {
		return c(), n("svg", sn, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m21 16l-4 4l-4-4m4 4V4M3 8l4-4l4 4M7 4v16"
		}, null, -1)]]);
	}
}), ln = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, un = o({
	name: "lucide-star",
	render: function(e, t) {
		return c(), n("svg", ln, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"
		}, null, -1)]]);
	}
}), dn = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, er = o({
	name: "lucide-list",
	render: function(e, t) {
		return c(), n("svg", dn, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13"
		}, null, -1)]]);
	}
}), tr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, nr = o({
	name: "lucide-layout-grid",
	render: function(e, t) {
		return c(), n("svg", tr, [...t[0] ||= [i("<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"></rect></g>", 1)]]);
	}
}), rr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ir = o({
	name: "lucide-gallery-horizontal",
	render: function(e, t) {
		return c(), n("svg", rr, [...t[0] ||= [r("g", {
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
}), ar = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, or = o({
	name: "lucide-table",
	render: function(e, t) {
		return c(), n("svg", ar, [...t[0] ||= [r("g", {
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
}), sr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, cr = o({
	name: "lucide-plus",
	render: function(e, t) {
		return c(), n("svg", sr, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M5 12h14m-7-7v14"
		}, null, -1)]]);
	}
}), lr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ur = o({
	name: "lucide-info",
	render: function(e, t) {
		return c(), n("svg", lr, [...t[0] ||= [r("g", {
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
}), dr = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ei = o({
	name: "lucide-x",
	render: function(e, t) {
		return c(), n("svg", dr, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M18 6L6 18M6 6l12 12"
		}, null, -1)]]);
	}
}), ti = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ni = o({
	name: "lucide-check",
	render: function(e, t) {
		return c(), n("svg", ti, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M20 6L9 17l-5-5"
		}, null, -1)]]);
	}
}), ri = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ii = o({
	name: "lucide-lock",
	render: function(e, t) {
		return c(), n("svg", ri, [...t[0] ||= [r("g", {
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
}), ai = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, oi = o({
	name: "lucide-bookmark",
	render: function(e, t) {
		return c(), n("svg", ai, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
		}, null, -1)]]);
	}
}), si = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ci = o({
	name: "lucide-bookmark-plus",
	render: function(e, t) {
		return c(), n("svg", si, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M12 7v6m3-3H9m8-7a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
		}, null, -1)]]);
	}
}), li = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ui = o({
	name: "lucide-heart",
	render: function(e, t) {
		return c(), n("svg", li, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676a.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
		}, null, -1)]]);
	}
}), di = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ea = o({
	name: "lucide-thumbs-up",
	render: function(e, t) {
		return c(), n("svg", di, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88M7 10v12"
		}, null, -1)]]);
	}
}), ta = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, na = o({
	name: "lucide-thumbs-down",
	render: function(e, t) {
		return c(), n("svg", ta, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88M17 14V2"
		}, null, -1)]]);
	}
}), ra = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ia = o({
	name: "lucide-user",
	render: function(e, t) {
		return c(), n("svg", ra, [...t[0] ||= [r("g", {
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
}), aa = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, oa = o({
	name: "lucide-users",
	render: function(e, t) {
		return c(), n("svg", aa, [...t[0] ||= [r("g", {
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
}), sa = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ca = o({
	name: "lucide-log-out",
	render: function(e, t) {
		return c(), n("svg", sa, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m16 17l5-5l-5-5m5 5H9m0 9H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
		}, null, -1)]]);
	}
}), la = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ua = o({
	name: "lucide-menu",
	render: function(e, t) {
		return c(), n("svg", la, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M4 5h16M4 12h16M4 19h16"
		}, null, -1)]]);
	}
}), da = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, eo = o({
	name: "lucide-more-horizontal",
	render: function(e, t) {
		return c(), n("svg", da, [...t[0] ||= [r("g", {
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
}), to = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, no = o({
	name: "lucide-eye",
	render: function(e, t) {
		return c(), n("svg", to, [...t[0] ||= [r("g", {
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
}), ro = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, io = o({
	name: "lucide-eye-off",
	render: function(e, t) {
		return c(), n("svg", ro, [...t[0] ||= [r("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [r("path", { d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575a1 1 0 0 1 0 .696a10.8 10.8 0 0 1-1.444 2.49m-6.41-.679a3 3 0 0 1-4.242-4.242" }), r("path", { d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151a1 1 0 0 1 0-.696a10.75 10.75 0 0 1 4.446-5.143M2 2l20 20" })], -1)]]);
	}
}), ao = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, oo = o({
	name: "lucide-key",
	render: function(e, t) {
		return c(), n("svg", ao, [...t[0] ||= [r("g", {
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
}), so = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, co = o({
	name: "lucide-trash",
	render: function(e, t) {
		return c(), n("svg", so, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10 11v6m4-6v6m5-11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
		}, null, -1)]]);
	}
}), lo = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, uo = o({
	name: "lucide-arrow-left",
	render: function(e, t) {
		return c(), n("svg", lo, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m12 19l-7-7l7-7m7 7H5"
		}, null, -1)]]);
	}
}), es = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ts = o({
	name: "lucide-arrow-right",
	render: function(e, t) {
		return c(), n("svg", es, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M5 12h14m-7-7l7 7l-7 7"
		}, null, -1)]]);
	}
}), ns = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, rs = o({
	name: "lucide-arrow-up",
	render: function(e, t) {
		return c(), n("svg", ns, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m5 12l7-7l7 7m-7 7V5"
		}, null, -1)]]);
	}
}), is = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, as = o({
	name: "lucide-arrow-down",
	render: function(e, t) {
		return c(), n("svg", is, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M12 5v14m7-7l-7 7l-7-7"
		}, null, -1)]]);
	}
}), os = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ss = o({
	name: "lucide-chevron-down",
	render: function(e, t) {
		return c(), n("svg", os, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m6 9l6 6l6-6"
		}, null, -1)]]);
	}
}), cs = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ls = o({
	name: "lucide-chevron-up",
	render: function(e, t) {
		return c(), n("svg", cs, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m18 15l-6-6l-6 6"
		}, null, -1)]]);
	}
}), us = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ds = o({
	name: "lucide-chevron-left",
	render: function(e, t) {
		return c(), n("svg", us, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m15 18l-6-6l6-6"
		}, null, -1)]]);
	}
}), ec = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, tc = o({
	name: "lucide-chevron-right",
	render: function(e, t) {
		return c(), n("svg", ec, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m9 18l6-6l-6-6"
		}, null, -1)]]);
	}
}), nc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, rc = o({
	name: "lucide-chevrons-left",
	render: function(e, t) {
		return c(), n("svg", nc, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m11 17l-5-5l5-5m7 10l-5-5l5-5"
		}, null, -1)]]);
	}
}), ic = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ac = o({
	name: "lucide-chevrons-right",
	render: function(e, t) {
		return c(), n("svg", ic, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m6 17l5-5l-5-5m7 10l5-5l-5-5"
		}, null, -1)]]);
	}
}), oc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, sc = o({
	name: "lucide-loader-circle",
	render: function(e, t) {
		return c(), n("svg", oc, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M21 12a9 9 0 1 1-6.219-8.56"
		}, null, -1)]]);
	}
}), cc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Z = o({
	name: "lucide-circle-alert",
	render: function(e, t) {
		return c(), n("svg", cc, [...t[0] ||= [r("g", {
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
}), Q = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, lc = o({
	name: "lucide-circle-check",
	render: function(e, t) {
		return c(), n("svg", Q, [...t[0] ||= [r("g", {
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
}), uc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, dc = o({
	name: "lucide-circle-x",
	render: function(e, t) {
		return c(), n("svg", uc, [...t[0] ||= [r("g", {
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
}), el = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, tl = o({
	name: "lucide-sun",
	render: function(e, t) {
		return c(), n("svg", el, [...t[0] ||= [r("g", {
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
}), nl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, rl = o({
	name: "lucide-moon",
	render: function(e, t) {
		return c(), n("svg", nl, [...t[0] ||= [r("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
		}, null, -1)]]);
	}
}), il = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, al = o({
	name: "lucide-monitor",
	render: function(e, t) {
		return c(), n("svg", il, [...t[0] ||= [r("g", {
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
}), ol = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, $ = {
	play: re,
	pause: u,
	"skip-back": f,
	"skip-forward": m,
	rewind: g,
	forward: v,
	volume: b,
	"volume-low": S,
	mute: w,
	shuffle: E,
	repeat: O,
	"repeat-1": A,
	"list-music": M,
	captions: P,
	"captions-off": I,
	pip: R,
	theater: B,
	fullscreen: H,
	"fullscreen-exit": W,
	expand: K,
	cast: J,
	settings: X,
	speed: ae,
	film: se,
	image: le,
	music: de,
	tv: tt,
	book: rt,
	headphones: at,
	disc: st,
	mic: lt,
	video: dt,
	search: tn,
	filter: rn,
	calendar: on,
	sort: cn,
	star: un,
	list: er,
	grid: nr,
	backdrop: ir,
	table: or,
	plus: cr,
	info: ur,
	x: ei,
	check: ni,
	lock: ii,
	bookmark: oi,
	"bookmark-plus": ci,
	heart: ui,
	"thumbs-up": ea,
	"thumbs-down": na,
	user: ia,
	users: oa,
	"log-out": ca,
	menu: ua,
	more: eo,
	eye: no,
	"eye-off": io,
	refresh: v,
	key: oo,
	trash: co,
	"arrow-left": uo,
	"arrow-right": ts,
	"arrow-up": rs,
	"arrow-down": as,
	"chevron-down": ss,
	"chevron-up": ls,
	"chevron-left": ds,
	"chevron-right": tc,
	"chevrons-left": rc,
	"chevrons-right": ac,
	spinner: sc,
	alert: Z,
	"alert-circle": Z,
	success: lc,
	error: dc,
	sun: tl,
	moon: rl,
	monitor: al,
	"external-link": o({
		name: "lucide-external-link",
		render: function(e, t) {
			return c(), n("svg", ol, [...t[0] ||= [r("path", {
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
Object.keys($);
// src/components/Icon.vue
var sl = /* @__PURE__ */ a({
	__name: "Icon",
	props: {
		name: {},
		size: { default: void 0 },
		label: { default: void 0 },
		strokeWidth: { default: void 0 }
	},
	setup(n) {
		let r = n, i = e(() => $[r.name]), a = e(() => r.size === void 0 ? void 0 : typeof r.size == "number" ? `${r.size}px` : r.size);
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
});
export { te as n, sl as t };

//# sourceMappingURL=Icon-CkPyiVbe.js.map