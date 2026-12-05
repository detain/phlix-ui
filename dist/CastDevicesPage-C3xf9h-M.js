import { t as e } from "./client-BgW9vvQv.js";
import { t } from "./cast-CXdUBwj4.js";
import { t as n } from "./useToastStore-C4gUSEOn.js";
import { r } from "./wireErrors-DOtiuZUq.js";
import { n as i } from "./listbox-Dr6NFVBJ.js";
import { t as ee } from "./Badge-WI8cqfTf.js";
import { t as te } from "./PageHint-DW6JDPyw.js";
import { t as a } from "./helpLinks-BiOTyPos.js";
import { t as o } from "./Button-vXcAhJq4.js";
import { t as ne } from "./Slider-mcAmkIHp.js";
import { t as s } from "./Skeleton-hadcC6aV.js";
import { t as c } from "./EmptyState-BkTKUlNZ.js";
import { d as l, f as u } from "./messages-CJrHtZON.js";
import { Fragment as d, computed as f, createBlock as p, createCommentVNode as m, createElementBlock as h, createElementVNode as g, createTextVNode as _, createVNode as v, defineComponent as y, inject as b, normalizeClass as x, onMounted as re, openBlock as S, ref as C, renderList as w, toDisplayString as T, unref as E, withCtx as D } from "vue";
// src/pages/admin/CastDevicesPage.vue?vue&type=script&setup=true&lang.ts
var ie = {
	class: "admin-cast",
	"aria-labelledby": "cast-heading"
}, ae = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"onClick"
], oe = ["id", "aria-labelledby"], se = { class: "admin-cast__subtitle" }, ce = {
	key: 0,
	class: "admin-cast__grid",
	"aria-busy": "true"
}, le = {
	key: 3,
	class: "admin-cast__grid",
	role: "list"
}, ue = [
	"aria-pressed",
	"aria-label",
	"onClick"
], de = {
	class: "device-card__icon",
	"aria-hidden": "true"
}, fe = { class: "device-card__info" }, pe = ["title"], me = ["title"], he = {
	key: 4,
	class: "admin-cast__session",
	"aria-labelledby": "transport-heading"
}, ge = {
	key: 0,
	class: "admin-cast__player",
	"aria-live": "polite"
}, _e = {
	key: 1,
	class: "admin-cast__player"
}, ve = {
	key: 2,
	class: "admin-cast__player"
}, ye = { class: "admin-cast__nowplaying" }, be = { class: "admin-cast__media" }, xe = { class: "admin-cast__note" }, Se = { class: "admin-cast__muted" }, Ce = {
	key: 0,
	class: "admin-cast__seek",
	role: "group",
	"aria-label": "Seek"
}, we = { class: "admin-cast__time" }, Te = { class: "admin-cast__time" }, Ee = { class: "admin-cast__buttons" }, De = "Couldn’t load Chromecast devices", Oe = "Couldn’t load AirPlay devices", O = /*#__PURE__*/ u(/* @__PURE__ */ y({
	__name: "CastDevicesPage",
	props: { client: {} },
	setup(u) {
		let y = [{
			id: "chromecast",
			label: "Chromecast",
			icon: "cast"
		}, {
			id: "airplay",
			label: "AirPlay",
			icon: "tv"
		}], O = u, k = b("apiBase", ""), A = b("phlixConfig", null), ke = f(() => typeof k == "string" ? k : k?.value ?? ""), j = new t(O.client ?? new e({ baseUrl: ke.value })), M = n();
		function N(e) {
			if (e === null) return "--:--";
			let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
			return n > 0 ? `${n}:${String(r).padStart(2, "0")}:${String(i).padStart(2, "0")}` : `${r}:${String(i).padStart(2, "0")}`;
		}
		let P = C("chromecast"), F = C(null), I = C([]), L = C([]), R = C(!0), z = C(!0), B = C(null), V = C(null), H = C(null), U = C(null), W = C(!1), G = C(!1), K = f(() => P.value === "chromecast" ? I.value : L.value), Ae = f(() => P.value === "chromecast" ? R.value : z.value), q = f(() => P.value === "chromecast" ? B.value : V.value), J = f(() => y.find((e) => e.id === P.value)?.label ?? ""), je = f(() => y.find((e) => e.id === P.value)?.icon ?? "cast"), Y = f(() => `Couldn’t load ${J.value} devices`), Me = f(() => P.value === "chromecast"), Ne = f(() => K.value.find((e) => e.device_id === H.value)?.name ?? "");
		async function X() {
			R.value = !0, B.value = null;
			try {
				I.value = await j.listCastDevices();
			} catch (e) {
				B.value = r(e, De, A?.locale), M.error(B.value);
			} finally {
				R.value = !1;
			}
		}
		async function Z() {
			z.value = !0, V.value = null;
			try {
				L.value = await j.listAirPlayDevices();
			} catch (e) {
				V.value = r(e, Oe, A?.locale), M.error(V.value);
			} finally {
				z.value = !1;
			}
		}
		function Pe() {
			P.value === "chromecast" ? X() : Z();
		}
		async function Fe(e, t) {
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
				M.error(r(e, "Couldn’t load playback state.", A?.locale));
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
		function Ie(e) {
			H.value = e, Fe(P.value, e);
		}
		function $(e) {
			e !== P.value && (P.value = e, H.value = null, U.value = null);
		}
		function Le(e) {
			F.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
		}
		function Re(e) {
			let t = y.map((e) => ({
				value: e.id,
				label: e.label
			})), n = y.findIndex((e) => e.id === P.value), r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					r = i(t, n, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					r = i(t, n, -1);
					break;
				case "Home":
					r = i(t, -1, 1);
					break;
				case "End":
					r = i(t, 0, -1);
					break;
				default: return;
			}
			r >= 0 && (e.preventDefault(), $(y[r].id), Le(r));
		}
		async function ze() {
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
					M.error(r(e, "Play failed.", A?.locale));
				} finally {
					G.value = !1;
				}
			}
		}
		async function Be() {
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
					M.error(r(e, "Pause failed.", A?.locale));
				} finally {
					G.value = !1;
				}
			}
		}
		async function Ve() {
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
					M.error(r(e, "Stop failed.", A?.locale));
				} finally {
					G.value = !1;
				}
			}
		}
		async function He(e) {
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
					M.error(r(e, "Seek failed.", A?.locale));
				} finally {
					G.value = !1;
				}
			}
		}
		return re(() => {
			X(), Z();
		}), (e, t) => (S(), h("section", ie, [
			t[8] ||= g("header", { class: "admin-cast__head" }, [g("h1", {
				id: "cast-heading",
				class: "admin-cast__title"
			}, "Cast devices")], -1),
			v(te, {
				links: E(a).cast.links,
				details: E(a).cast.details
			}, {
				default: D(() => [...t[0] ||= [
					_(" See the ", -1),
					g("strong", null, "Chromecast", -1),
					_(" and ", -1),
					g("strong", null, "AirPlay", -1),
					_(" devices Phlix has found on your network and control what they're playing. Switch between the two with the tabs, click a device to select it, then use ", -1),
					g("strong", null, "Play", -1),
					_(", ", -1),
					g("strong", null, "Pause", -1),
					_(", and ", -1),
					g("strong", null, "Stop", -1),
					_(" to control it — for Chromecast you can also drag the position slider to seek. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			g("div", {
				ref_key: "tablistEl",
				ref: F,
				class: "admin-cast__tabs",
				role: "tablist",
				"aria-label": "Device type",
				onKeydown: Re
			}, [(S(), h(d, null, w(y, (e) => g("button", {
				id: `cast-tab-${e.id}`,
				key: e.id,
				type: "button",
				role: "tab",
				"aria-selected": P.value === e.id,
				"aria-controls": `panel-${e.id}`,
				tabindex: P.value === e.id ? 0 : -1,
				class: x(["admin-cast__tab", { "admin-cast__tab--active": P.value === e.id }]),
				onClick: (t) => $(e.id)
			}, [v(l, {
				name: e.icon,
				class: "admin-cast__tab-icon"
			}, null, 8, ["name"]), _(" " + T(e.label), 1)], 10, ae)), 64))], 544),
			g("div", {
				id: `panel-${P.value}`,
				role: "tabpanel",
				"aria-labelledby": `cast-tab-${P.value}`,
				class: "admin-cast__panel"
			}, [
				g("h2", se, T(J.value) + " devices", 1),
				Ae.value ? (S(), h("div", ce, [v(s, {
					variant: "rect",
					height: "64px"
				}), v(s, {
					variant: "rect",
					height: "64px"
				})])) : q.value ? (S(), p(c, {
					key: 1,
					icon: "alert",
					title: Y.value,
					description: q.value && q.value !== Y.value ? q.value : void 0
				}, {
					actions: D(() => [v(o, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: Pe
					}, {
						default: D(() => [...t[1] ||= [_("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : K.value.length === 0 ? (S(), p(c, {
					key: 2,
					icon: "cast",
					title: `No ${J.value} devices discovered`,
					description: "Devices appear here once they are discovered on your network."
				}, null, 8, ["title"])) : (S(), h("ul", le, [(S(!0), h(d, null, w(K.value, (e) => (S(), h("li", { key: e.device_id }, [g("button", {
					type: "button",
					class: x(["device-card", { "device-card--selected": H.value === e.device_id }]),
					"aria-pressed": H.value === e.device_id,
					"aria-label": `Select ${e.name}`,
					onClick: (t) => Ie(e.device_id)
				}, [g("span", de, [v(l, { name: je.value }, null, 8, ["name"])]), g("span", fe, [g("span", {
					class: "device-card__name",
					title: e.name
				}, T(e.name), 9, pe), g("span", {
					class: "device-card__model",
					title: `${e.model} - ${e.host}`
				}, T(e.model), 9, me)])], 10, ue)]))), 128))])),
				H.value ? (S(), h("section", he, [t[7] ||= g("h2", {
					id: "transport-heading",
					class: "admin-cast__subtitle"
				}, "Playback controls", -1), W.value ? (S(), h("div", ge, [...t[2] ||= [g("p", {
					role: "status",
					class: "admin-cast__muted"
				}, "Loading playback state.", -1)]])) : U.value ? (S(), h("div", ve, [
					g("div", ye, [g("p", be, T(U.value.mediaTitle || "No media"), 1), g("p", xe, [v(ee, { tone: U.value.isPlaying ? "success" : "neutral" }, {
						default: D(() => [_(T(U.value.isPlaying ? "Playing" : "Paused"), 1)]),
						_: 1
					}, 8, ["tone"]), g("span", Se, "on " + T(Ne.value), 1)])]),
					Me.value && U.value.duration !== null ? (S(), h("div", Ce, [
						g("span", we, T(N(U.value.position)), 1),
						v(ne, {
							"model-value": U.value.position ?? 0,
							min: 0,
							max: U.value.duration ?? 100,
							step: 1,
							disabled: G.value,
							label: "Seek position",
							"format-value": N,
							class: "admin-cast__slider",
							onChange: He
						}, null, 8, [
							"model-value",
							"max",
							"disabled"
						]),
						g("span", Te, T(N(U.value.duration)), 1)
					])) : m("", !0),
					g("div", Ee, [
						v(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "play",
							disabled: U.value.isPlaying || G.value,
							onClick: ze
						}, {
							default: D(() => [...t[4] ||= [_(" Play ", -1)]]),
							_: 1
						}, 8, ["disabled"]),
						v(o, {
							variant: "outline",
							size: "sm",
							"left-icon": "pause",
							disabled: !U.value.isPlaying || G.value,
							onClick: Be
						}, {
							default: D(() => [...t[5] ||= [_(" Pause ", -1)]]),
							_: 1
						}, 8, ["disabled"]),
						v(o, {
							variant: "outline",
							size: "sm",
							"left-icon": "x",
							disabled: G.value,
							onClick: Ve
						}, {
							default: D(() => [...t[6] ||= [_(" Stop ", -1)]]),
							_: 1
						}, 8, ["disabled"])
					])
				])) : (S(), h("div", _e, [...t[3] ||= [g("p", { class: "admin-cast__muted" }, "Select a device to view playback controls.", -1)]]))])) : m("", !0)
			], 8, oe)
		]));
	}
}), [["__scopeId", "data-v-1bbf5edd"]]);
export { O as default };

//# sourceMappingURL=CastDevicesPage-C3xf9h-M.js.map