import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as u, onMounted as d, openBlock as f, ref as p, renderList as m, toDisplayString as h, unref as g, withCtx as _ } from "vue";
import { t as ee } from "./client-JDvsMsXQ.js";
import { t as te } from "./cast-DAx09nlA.js";
import { t as ne } from "./useToastStore-C-q9iRWV.js";
import { r as v } from "./wireErrors-Cim-4l8r.js";
import { n as y } from "./listbox-DGqPjnqk.js";
import { t as re } from "./Badge-ClodXBNC.js";
import { t as ie } from "./PageHint-DAUeKcAH.js";
import { t as b } from "./helpLinks-CN9XVFOD.js";
import { t as x } from "./Button-DSWy2jtg.js";
import { t as ae } from "./Slider-BIm_mU42.js";
import { t as S } from "./Skeleton-YbXvfX01.js";
import { t as C } from "./EmptyState-5tkeNtyu.js";
import { d as w, f as T } from "./messages-CNOgo03i.js";
// src/pages/admin/CastDevicesPage.vue?vue&type=script&setup=true&lang.ts
var oe = {
	class: "admin-cast",
	"aria-labelledby": "cast-heading"
}, se = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"onClick"
], ce = ["id", "aria-labelledby"], le = { class: "admin-cast__subtitle" }, ue = {
	key: 0,
	class: "admin-cast__grid",
	"aria-busy": "true"
}, de = {
	key: 3,
	class: "admin-cast__grid",
	role: "list"
}, et = [
	"aria-pressed",
	"aria-label",
	"onClick"
], tt = {
	class: "device-card__icon",
	"aria-hidden": "true"
}, nt = { class: "device-card__info" }, rt = ["title"], it = ["title"], at = {
	key: 4,
	class: "admin-cast__session",
	"aria-labelledby": "transport-heading"
}, ot = {
	key: 0,
	class: "admin-cast__player",
	"aria-live": "polite"
}, st = {
	key: 1,
	class: "admin-cast__player"
}, ct = {
	key: 2,
	class: "admin-cast__player"
}, lt = { class: "admin-cast__nowplaying" }, ut = { class: "admin-cast__media" }, dt = { class: "admin-cast__note" }, en = { class: "admin-cast__muted" }, tn = {
	key: 0,
	class: "admin-cast__seek",
	role: "group",
	"aria-label": "Seek"
}, nn = { class: "admin-cast__time" }, E = { class: "admin-cast__time" }, D = { class: "admin-cast__buttons" }, rn = "Couldn’t load Chromecast devices", an = "Couldn’t load AirPlay devices", O = /*#__PURE__*/ T(/* @__PURE__ */ c({
	__name: "CastDevicesPage",
	props: { client: {} },
	setup(c) {
		let T = [{
			id: "chromecast",
			label: "Chromecast",
			icon: "cast"
		}, {
			id: "airplay",
			label: "AirPlay",
			icon: "tv"
		}], O = c, k = l("apiBase", ""), A = l("phlixConfig", null), on = t(() => typeof k == "string" ? k : k?.value ?? ""), j = new te(O.client ?? new ee({ baseUrl: on.value })), M = ne();
		function N(e) {
			if (e === null) return "--:--";
			let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
			return n > 0 ? `${n}:${String(r).padStart(2, "0")}:${String(i).padStart(2, "0")}` : `${r}:${String(i).padStart(2, "0")}`;
		}
		let P = p("chromecast"), F = p(null), I = p([]), L = p([]), R = p(!0), z = p(!0), B = p(null), V = p(null), H = p(null), U = p(null), W = p(!1), G = p(!1), K = t(() => P.value === "chromecast" ? I.value : L.value), sn = t(() => P.value === "chromecast" ? R.value : z.value), q = t(() => P.value === "chromecast" ? B.value : V.value), J = t(() => T.find((e) => e.id === P.value)?.label ?? ""), cn = t(() => T.find((e) => e.id === P.value)?.icon ?? "cast"), Y = t(() => `Couldn’t load ${J.value} devices`), ln = t(() => P.value === "chromecast"), un = t(() => K.value.find((e) => e.device_id === H.value)?.name ?? "");
		async function X() {
			R.value = !0, B.value = null;
			try {
				I.value = await j.listCastDevices();
			} catch (e) {
				B.value = v(e, rn, A?.locale), M.error(B.value);
			} finally {
				R.value = !1;
			}
		}
		async function Z() {
			z.value = !0, V.value = null;
			try {
				L.value = await j.listAirPlayDevices();
			} catch (e) {
				V.value = v(e, an, A?.locale), M.error(V.value);
			} finally {
				z.value = !1;
			}
		}
		function dn() {
			P.value === "chromecast" ? X() : Z();
		}
		async function er(e, t) {
			W.value = !0, U.value = null;
			try {
				if (e === "chromecast") {
					let e = await j.getCastStatus(t);
					U.value = {
						isPlaying: e.transport_state === "PLAYING",
						position: e.position_seconds,
						duration: e.duration_seconds,
						mediaTitle: e.media_title,
						deviceId: e.device_id
					};
				} else {
					let e = await j.getAirPlayStatus(t);
					U.value = {
						isPlaying: e.transport_state === "PLAYING",
						position: null,
						duration: null,
						mediaTitle: e.media_title,
						deviceId: e.device_id
					};
				}
			} catch (e) {
				M.error(v(e, "Couldn’t load playback state.", A?.locale));
			} finally {
				W.value = !1;
			}
		}
		async function Q(e, t) {
			try {
				if (e === "chromecast") {
					let e = await j.getCastStatus(t);
					U.value = {
						isPlaying: e.transport_state === "PLAYING",
						position: e.position_seconds,
						duration: e.duration_seconds,
						mediaTitle: e.media_title,
						deviceId: e.device_id
					};
				} else {
					let e = await j.getAirPlayStatus(t);
					U.value = {
						isPlaying: e.transport_state === "PLAYING",
						position: null,
						duration: null,
						mediaTitle: e.media_title,
						deviceId: e.device_id
					};
				}
			} catch {}
		}
		function $(e) {
			e !== P.value && (P.value = e, H.value = null, U.value = null);
		}
		function tr(e) {
			let t = T.map((e) => ({
				value: e.id,
				label: e.label
			})), n = T.findIndex((e) => e.id === P.value), r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					r = y(t, n, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					r = y(t, n, -1);
					break;
				case "Home":
					r = y(t, -1, 1);
					break;
				case "End":
					r = y(t, 0, -1);
					break;
				default: return;
			}
			r >= 0 && (e.preventDefault(), $(T[r].id), function(e) {
				F.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
			}(r));
		}
		async function nr() {
			let e = H.value;
			if (e) {
				G.value = !0;
				try {
					let t = P.value === "chromecast" ? await j.castPlay(e) : await j.airPlayPlay(e);
					if (!t.success) {
						M.error(t.message || "Play failed.");
						return;
					}
					U.value &&= {
						...U.value,
						isPlaying: !0
					}, Q(P.value, e);
				} catch (e) {
					M.error(v(e, "Play failed.", A?.locale));
				} finally {
					G.value = !1;
				}
			}
		}
		async function rr() {
			let e = H.value;
			if (e) {
				G.value = !0;
				try {
					let t = P.value === "chromecast" ? await j.castPause(e) : await j.airPlayPause(e);
					if (!t.success) {
						M.error(t.message || "Pause failed.");
						return;
					}
					U.value &&= {
						...U.value,
						isPlaying: !1
					}, Q(P.value, e);
				} catch (e) {
					M.error(v(e, "Pause failed.", A?.locale));
				} finally {
					G.value = !1;
				}
			}
		}
		async function ir() {
			let e = H.value;
			if (e) {
				G.value = !0;
				try {
					let t = P.value === "chromecast" ? await j.castStop(e) : await j.airPlayStop(e);
					if (!t.success) {
						M.error(t.message || "Stop failed.");
						return;
					}
					U.value &&= {
						...U.value,
						isPlaying: !1,
						position: null
					}, Q(P.value, e);
				} catch (e) {
					M.error(v(e, "Stop failed.", A?.locale));
				} finally {
					G.value = !1;
				}
			}
		}
		async function ar(e) {
			let t = H.value;
			if (t && P.value === "chromecast") {
				G.value = !0;
				try {
					let n = await j.castSeek(t, e);
					if (!n.success) {
						M.error(n.message || "Seek failed.");
						return;
					}
					U.value &&= {
						...U.value,
						position: e
					}, Q(P.value, t);
				} catch (e) {
					M.error(v(e, "Seek failed.", A?.locale));
				} finally {
					G.value = !1;
				}
			}
		}
		return d(() => {
			X(), Z();
		}), (t, c) => (f(), i("section", oe, [
			c[8] ||= a("header", { class: "admin-cast__head" }, [a("h1", {
				id: "cast-heading",
				class: "admin-cast__title"
			}, "Cast devices")], -1),
			s(ie, {
				links: g(b).cast.links,
				details: g(b).cast.details
			}, {
				default: _(() => [...c[0] ||= [
					o(" See the ", -1),
					a("strong", null, "Chromecast", -1),
					o(" and ", -1),
					a("strong", null, "AirPlay", -1),
					o(" devices Phlix has found on your network and control what they’re playing. Switch between the two with the tabs, click a device to select it, then use ", -1),
					a("strong", null, "Play", -1),
					o(", ", -1),
					a("strong", null, "Pause", -1),
					o(", and ", -1),
					a("strong", null, "Stop", -1),
					o(" to control it — for Chromecast you can also drag the position slider to seek. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			a("div", {
				ref_key: "tablistEl",
				ref: F,
				class: "admin-cast__tabs",
				role: "tablist",
				"aria-label": "Device type",
				onKeydown: tr
			}, [(f(), i(e, null, m(T, (e) => a("button", {
				id: `cast-tab-${e.id}`,
				key: e.id,
				type: "button",
				role: "tab",
				"aria-selected": P.value === e.id,
				"aria-controls": `panel-${e.id}`,
				tabindex: P.value === e.id ? 0 : -1,
				class: u(["admin-cast__tab", { "admin-cast__tab--active": P.value === e.id }]),
				onClick: (t) => $(e.id)
			}, [s(w, {
				name: e.icon,
				class: "admin-cast__tab-icon"
			}, null, 8, ["name"]), o(" " + h(e.label), 1)], 10, se)), 64))], 544),
			a("div", {
				id: `panel-${P.value}`,
				role: "tabpanel",
				"aria-labelledby": `cast-tab-${P.value}`,
				class: "admin-cast__panel"
			}, [
				a("h2", le, h(J.value) + " devices", 1),
				sn.value ? (f(), i("div", ue, [s(S, {
					variant: "rect",
					height: "64px"
				}), s(S, {
					variant: "rect",
					height: "64px"
				})])) : q.value ? (f(), n(C, {
					key: 1,
					icon: "alert",
					title: Y.value,
					description: q.value && q.value !== Y.value ? q.value : void 0,
					role: "alert"
				}, {
					actions: _(() => [s(x, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: dn
					}, {
						default: _(() => [...c[1] ||= [o("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : K.value.length === 0 ? (f(), n(C, {
					key: 2,
					icon: "cast",
					title: `No ${J.value} devices discovered`,
					description: "Devices appear here once they are discovered on your network."
				}, null, 8, ["title"])) : (f(), i("ul", de, [(f(!0), i(e, null, m(K.value, (e) => (f(), i("li", { key: e.device_id }, [a("button", {
					type: "button",
					class: u(["device-card", { "device-card--selected": H.value === e.device_id }]),
					"aria-pressed": H.value === e.device_id,
					"aria-label": `Select ${e.name}`,
					onClick: (t) => function(e) {
						H.value = e, er(P.value, e);
					}(e.device_id)
				}, [a("span", tt, [s(w, { name: cn.value }, null, 8, ["name"])]), a("span", nt, [a("span", {
					class: "device-card__name",
					title: e.name
				}, h(e.name), 9, rt), a("span", {
					class: "device-card__model",
					title: `${e.model} - ${e.host}`
				}, h(e.model), 9, it)])], 10, et)]))), 128))])),
				H.value ? (f(), i("section", at, [c[7] ||= a("h2", {
					id: "transport-heading",
					class: "admin-cast__subtitle"
				}, "Playback controls", -1), W.value ? (f(), i("div", ot, [...c[2] ||= [a("p", {
					role: "status",
					class: "admin-cast__muted"
				}, "Loading playback state.", -1)]])) : U.value ? (f(), i("div", ct, [
					a("div", lt, [a("p", ut, h(U.value.mediaTitle || "No media"), 1), a("p", dt, [s(re, { tone: U.value.isPlaying ? "success" : "neutral" }, {
						default: _(() => [o(h(U.value.isPlaying ? "Playing" : "Paused"), 1)]),
						_: 1
					}, 8, ["tone"]), a("span", en, "on " + h(un.value), 1)])]),
					ln.value && U.value.duration !== null ? (f(), i("div", tn, [
						a("span", nn, h(N(U.value.position)), 1),
						s(ae, {
							"model-value": U.value.position ?? 0,
							min: 0,
							max: U.value.duration ?? 100,
							step: 1,
							disabled: G.value,
							label: "Seek position",
							"format-value": N,
							class: "admin-cast__slider",
							onChange: ar
						}, null, 8, [
							"model-value",
							"max",
							"disabled"
						]),
						a("span", E, h(N(U.value.duration)), 1)
					])) : r("", !0),
					a("div", D, [
						s(x, {
							variant: "solid",
							size: "sm",
							"left-icon": "play",
							disabled: U.value.isPlaying || G.value,
							onClick: nr
						}, {
							default: _(() => [...c[4] ||= [o(" Play ", -1)]]),
							_: 1
						}, 8, ["disabled"]),
						s(x, {
							variant: "outline",
							size: "sm",
							"left-icon": "pause",
							disabled: !U.value.isPlaying || G.value,
							onClick: rr
						}, {
							default: _(() => [...c[5] ||= [o(" Pause ", -1)]]),
							_: 1
						}, 8, ["disabled"]),
						s(x, {
							variant: "outline",
							size: "sm",
							"left-icon": "x",
							disabled: G.value,
							onClick: ir
						}, {
							default: _(() => [...c[6] ||= [o(" Stop ", -1)]]),
							_: 1
						}, 8, ["disabled"])
					])
				])) : (f(), i("div", st, [...c[3] ||= [a("p", { class: "admin-cast__muted" }, "Select a device to view playback controls.", -1)]]))])) : r("", !0)
			], 8, ce)
		]));
	}
}), [["__scopeId", "data-v-ade6a348"]]);
export { O as default };

//# sourceMappingURL=CastDevicesPage-DqyDIjP1.js.map