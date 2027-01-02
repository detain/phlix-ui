import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, normalizeClass as u, onMounted as ee, openBlock as d, ref as f, renderList as p, toDisplayString as m, unref as h, withCtx as g } from "vue";
import { t as te } from "./client-atArSQuh.js";
import { t as ne } from "./cast-DfswhSYy.js";
import { t as re } from "./useToastStore-C-q9iRWV.js";
import { r as _ } from "./wireErrors-C8rdHvcP.js";
import { r as v } from "./listbox-CDmE1tAs.js";
import { t as ie } from "./Badge-CU4oiu5A.js";
import { t as ae } from "./PageHint-CmS4_z9e.js";
import { t as y } from "./helpLinks-CN9XVFOD.js";
import { t as b } from "./Button-CvISsL1K.js";
import { t as oe } from "./Slider-D4YcUPpx.js";
import { t as x } from "./Skeleton-BYvmo4Wh.js";
import { t as S } from "./EmptyState-C6OX1yXY.js";
import { t as C } from "./Icon-CW9FfPUX.js";
import { t as w } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/admin/CastDevicesPage.vue?vue&type=script&setup=true&lang.ts
var se = {
	class: "admin-cast",
	"aria-labelledby": "cast-heading"
}, ce = [
	"id",
	"aria-selected",
	"aria-controls",
	"tabindex",
	"onClick"
], le = ["id", "aria-labelledby"], ue = { class: "admin-cast__subtitle" }, de = {
	key: 0,
	class: "admin-cast__grid",
	"aria-busy": "true"
}, et = {
	key: 3,
	class: "admin-cast__grid",
	role: "list"
}, tt = [
	"aria-pressed",
	"aria-label",
	"onClick"
], nt = {
	class: "device-card__icon",
	"aria-hidden": "true"
}, rt = { class: "device-card__info" }, it = ["title"], at = ["title"], ot = {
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
}, nn = { class: "admin-cast__time" }, rn = { class: "admin-cast__time" }, T = { class: "admin-cast__buttons" }, E = "Couldn’t load Chromecast devices", an = "Couldn’t load AirPlay devices", D = /*#__PURE__*/ w(/* @__PURE__ */ c({
	__name: "CastDevicesPage",
	props: { client: {} },
	setup(c) {
		let w = [{
			id: "chromecast",
			label: "Chromecast",
			icon: "cast"
		}, {
			id: "airplay",
			label: "AirPlay",
			icon: "tv"
		}], D = c, O = l("apiBase", ""), k = l("phlixConfig", null), on = t(() => typeof O == "string" ? O : O?.value ?? ""), A = new ne(D.client ?? new te({ baseUrl: on.value })), j = re();
		function M(e) {
			if (e === null) return "--:--";
			let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
			return n > 0 ? `${n}:${String(r).padStart(2, "0")}:${String(i).padStart(2, "0")}` : `${r}:${String(i).padStart(2, "0")}`;
		}
		let N = f("chromecast"), P = f(null), F = f([]), I = f([]), L = f(!0), R = f(!0), z = f(null), B = f(null), V = f(null), H = f(null), U = f(!1), W = f(!1), G = t(() => N.value === "chromecast" ? F.value : I.value), sn = t(() => N.value === "chromecast" ? L.value : R.value), K = t(() => N.value === "chromecast" ? z.value : B.value), q = t(() => w.find((e) => e.id === N.value)?.label ?? ""), cn = t(() => w.find((e) => e.id === N.value)?.icon ?? "cast"), J = t(() => `Couldn’t load ${q.value} devices`), ln = t(() => N.value === "chromecast"), un = t(() => G.value.find((e) => e.device_id === V.value)?.name ?? "");
		async function Y() {
			L.value = !0, z.value = null;
			try {
				F.value = await A.listCastDevices();
			} catch (e) {
				z.value = _(e, E, k?.locale), j.error(z.value);
			} finally {
				L.value = !1;
			}
		}
		async function X() {
			R.value = !0, B.value = null;
			try {
				I.value = await A.listAirPlayDevices();
			} catch (e) {
				B.value = _(e, an, k?.locale), j.error(B.value);
			} finally {
				R.value = !1;
			}
		}
		function Z() {
			N.value === "chromecast" ? Y() : X();
		}
		async function dn(e, t) {
			U.value = !0, H.value = null;
			try {
				if (e === "chromecast") {
					let e = await A.getCastStatus(t);
					if (e.device_id !== V.value) return;
					H.value = {
						isPlaying: e.transport_state === "PLAYING",
						position: e.position_seconds,
						duration: e.duration_seconds,
						mediaTitle: e.media_title,
						deviceId: e.device_id
					};
				} else {
					let e = await A.getAirPlayStatus(t);
					if (e.device_id !== V.value) return;
					H.value = {
						isPlaying: e.transport_state === "PLAYING",
						position: null,
						duration: null,
						mediaTitle: e.media_title,
						deviceId: e.device_id
					};
				}
			} catch (e) {
				j.error(_(e, "Couldn’t load playback state.", k?.locale));
			} finally {
				V.value === t && (U.value = !1);
			}
		}
		async function Q(e, t) {
			try {
				if (e === "chromecast") {
					let e = await A.getCastStatus(t);
					if (e.device_id !== V.value) return;
					H.value = {
						isPlaying: e.transport_state === "PLAYING",
						position: e.position_seconds,
						duration: e.duration_seconds,
						mediaTitle: e.media_title,
						deviceId: e.device_id
					};
				} else {
					let e = await A.getAirPlayStatus(t);
					if (e.device_id !== V.value) return;
					H.value = {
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
			e !== N.value && (N.value = e, V.value = null, H.value = null);
		}
		function er(e) {
			let t = w.map((e) => ({
				value: e.id,
				label: e.label
			})), n = w.findIndex((e) => e.id === N.value), r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowDown":
					r = v(t, n, 1);
					break;
				case "ArrowLeft":
				case "ArrowUp":
					r = v(t, n, -1);
					break;
				case "Home":
					r = v(t, -1, 1);
					break;
				case "End":
					r = v(t, 0, -1);
					break;
				default: return;
			}
			r >= 0 && (e.preventDefault(), $(w[r].id), function(e) {
				P.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
			}(r));
		}
		async function tr() {
			let e = V.value;
			if (e) {
				W.value = !0;
				try {
					let t = N.value === "chromecast" ? await A.castPlay(e) : await A.airPlayPlay(e);
					if (!t.success) {
						j.error(t.message || "Play failed.");
						return;
					}
					H.value &&= {
						...H.value,
						isPlaying: !0
					}, Q(N.value, e);
				} catch (e) {
					j.error(_(e, "Play failed.", k?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		async function nr() {
			let e = V.value;
			if (e) {
				W.value = !0;
				try {
					let t = N.value === "chromecast" ? await A.castPause(e) : await A.airPlayPause(e);
					if (!t.success) {
						j.error(t.message || "Pause failed.");
						return;
					}
					H.value &&= {
						...H.value,
						isPlaying: !1
					}, Q(N.value, e);
				} catch (e) {
					j.error(_(e, "Pause failed.", k?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		async function rr() {
			let e = V.value;
			if (e) {
				W.value = !0;
				try {
					let t = N.value === "chromecast" ? await A.castStop(e) : await A.airPlayStop(e);
					if (!t.success) {
						j.error(t.message || "Stop failed.");
						return;
					}
					H.value &&= {
						...H.value,
						isPlaying: !1,
						position: null
					}, Q(N.value, e);
				} catch (e) {
					j.error(_(e, "Stop failed.", k?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		async function ir(e) {
			let t = V.value;
			if (t && N.value === "chromecast") {
				W.value = !0;
				try {
					let n = await A.castSeek(t, e);
					if (!n.success) {
						j.error(n.message || "Seek failed.");
						return;
					}
					H.value &&= {
						...H.value,
						position: e
					}, Q(N.value, t);
				} catch (e) {
					j.error(_(e, "Seek failed.", k?.locale));
				} finally {
					W.value = !1;
				}
			}
		}
		return ee(() => {
			Y(), X();
		}), (t, c) => (d(), i("section", se, [
			c[8] ||= a("header", { class: "admin-cast__head" }, [a("h1", {
				id: "cast-heading",
				class: "admin-cast__title"
			}, "Cast devices")], -1),
			s(ae, {
				links: h(y).cast.links,
				details: h(y).cast.details
			}, {
				default: g(() => [...c[0] ||= [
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
				ref: P,
				class: "admin-cast__tabs",
				role: "tablist",
				"aria-label": "Device type",
				onKeydown: er
			}, [(d(), i(e, null, p(w, (e) => a("button", {
				id: `cast-tab-${e.id}`,
				key: e.id,
				type: "button",
				role: "tab",
				"aria-selected": N.value === e.id,
				"aria-controls": `panel-${e.id}`,
				tabindex: N.value === e.id ? 0 : -1,
				class: u(["admin-cast__tab", { "admin-cast__tab--active": N.value === e.id }]),
				onClick: (t) => $(e.id)
			}, [s(C, {
				name: e.icon,
				class: "admin-cast__tab-icon"
			}, null, 8, ["name"]), o(" " + m(e.label), 1)], 10, ce)), 64))], 544),
			a("div", {
				id: `panel-${N.value}`,
				role: "tabpanel",
				"aria-labelledby": `cast-tab-${N.value}`,
				class: "admin-cast__panel"
			}, [
				a("h2", ue, m(q.value) + " devices", 1),
				sn.value ? (d(), i("div", de, [s(x, {
					variant: "rect",
					height: "64px"
				}), s(x, {
					variant: "rect",
					height: "64px"
				})])) : K.value ? (d(), n(S, {
					key: 1,
					icon: "alert",
					title: J.value,
					description: K.value && K.value !== J.value ? K.value : void 0,
					role: "alert"
				}, {
					actions: g(() => [s(b, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: Z
					}, {
						default: g(() => [...c[1] ||= [o("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : G.value.length === 0 ? (d(), n(S, {
					key: 2,
					icon: "cast",
					title: `No ${q.value} devices discovered`,
					description: "Devices appear here once they are discovered on your network."
				}, null, 8, ["title"])) : (d(), i("ul", et, [(d(!0), i(e, null, p(G.value, (e) => (d(), i("li", { key: e.device_id }, [a("button", {
					type: "button",
					class: u(["device-card", { "device-card--selected": V.value === e.device_id }]),
					"aria-pressed": V.value === e.device_id,
					"aria-label": `Select ${e.name}`,
					onClick: (t) => function(e) {
						V.value = e, dn(N.value, e);
					}(e.device_id)
				}, [a("span", nt, [s(C, { name: cn.value }, null, 8, ["name"])]), a("span", rt, [a("span", {
					class: "device-card__name",
					title: e.name
				}, m(e.name), 9, it), a("span", {
					class: "device-card__model",
					title: `${e.model} - ${e.host}`
				}, m(e.model), 9, at)])], 10, tt)]))), 128))])),
				V.value ? (d(), i("section", {
					key: V.value,
					class: "admin-cast__session",
					"aria-labelledby": "transport-heading"
				}, [c[7] ||= a("h2", {
					id: "transport-heading",
					class: "admin-cast__subtitle"
				}, "Playback controls", -1), U.value ? (d(), i("div", ot, [...c[2] ||= [a("p", {
					role: "status",
					class: "admin-cast__muted"
				}, "Loading playback state.", -1)]])) : H.value ? (d(), i("div", ct, [
					a("div", lt, [a("p", ut, m(H.value.mediaTitle || "No media"), 1), a("p", dt, [s(ie, { tone: H.value.isPlaying ? "success" : "neutral" }, {
						default: g(() => [o(m(H.value.isPlaying ? "Playing" : "Paused"), 1)]),
						_: 1
					}, 8, ["tone"]), a("span", en, "on " + m(un.value), 1)])]),
					ln.value && H.value.duration !== null ? (d(), i("div", tn, [
						a("span", nn, m(M(H.value.position)), 1),
						s(oe, {
							"model-value": H.value.position ?? 0,
							min: 0,
							max: H.value.duration ?? 100,
							step: 1,
							disabled: W.value,
							label: "Seek position",
							"format-value": M,
							class: "admin-cast__slider",
							onChange: ir
						}, null, 8, [
							"model-value",
							"max",
							"disabled"
						]),
						a("span", rn, m(M(H.value.duration)), 1)
					])) : r("", !0),
					a("div", T, [
						s(b, {
							variant: "solid",
							size: "sm",
							"left-icon": "play",
							disabled: H.value.isPlaying || W.value,
							onClick: tr
						}, {
							default: g(() => [...c[4] ||= [o(" Play ", -1)]]),
							_: 1
						}, 8, ["disabled"]),
						s(b, {
							variant: "outline",
							size: "sm",
							"left-icon": "pause",
							disabled: !H.value.isPlaying || W.value,
							onClick: nr
						}, {
							default: g(() => [...c[5] ||= [o(" Pause ", -1)]]),
							_: 1
						}, 8, ["disabled"]),
						s(b, {
							variant: "outline",
							size: "sm",
							"left-icon": "x",
							disabled: W.value,
							onClick: rr
						}, {
							default: g(() => [...c[6] ||= [o(" Stop ", -1)]]),
							_: 1
						}, 8, ["disabled"])
					])
				])) : (d(), i("div", st, [...c[3] ||= [a("p", { class: "admin-cast__muted" }, "Select a device to view playback controls.", -1)]]))])) : r("", !0)
			], 8, le)
		]));
	}
}), [["__scopeId", "data-v-24c84660"]]);
export { D as default };

//# sourceMappingURL=CastDevicesPage-BDiZUbdG.js.map