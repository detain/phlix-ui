import { F as e, t } from "./client-BWfrGOLT.js";
import { t as n } from "./cast-De15Zc38.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { n as i } from "./listbox-Dr6NFVBJ.js";
import { t as ee } from "./Badge-DFbUExY4.js";
import { t as te } from "./PageHint-7S_d7nxC.js";
import { t as a } from "./helpLinks-3xhEuW25.js";
import { t as o } from "./Button-Cw7aBDq5.js";
import { t as s } from "./Slider-Qa4DyZ-W.js";
import { t as c } from "./Skeleton-D_aTkTGr.js";
import { t as l } from "./EmptyState-Cz57Fqfn.js";
import { d as u, f as d } from "./messages-Ca6dwCDv.js";
import { Fragment as f, computed as p, createBlock as m, createCommentVNode as h, createElementBlock as g, createElementVNode as _, createTextVNode as v, createVNode as y, defineComponent as b, inject as ne, normalizeClass as x, onMounted as re, openBlock as S, ref as C, renderList as w, toDisplayString as T, unref as E, withCtx as D } from "vue";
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
}, we = { class: "admin-cast__time" }, O = { class: "admin-cast__time" }, k = { class: "admin-cast__buttons" }, A = /*#__PURE__*/ d(/* @__PURE__ */ b({
	__name: "CastDevicesPage",
	props: { client: {} },
	setup(d) {
		let b = [{
			id: "chromecast",
			label: "Chromecast",
			icon: "cast"
		}, {
			id: "airplay",
			label: "AirPlay",
			icon: "tv"
		}], A = d, j = ne("apiBase", ""), Te = p(() => typeof j == "string" ? j : j?.value ?? ""), M = new n(A.client ?? new t({ baseUrl: Te.value })), N = r();
		function P(e) {
			if (e === null) return "--:--";
			let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60;
			return n > 0 ? `${n}:${String(r).padStart(2, "0")}:${String(i).padStart(2, "0")}` : `${r}:${String(i).padStart(2, "0")}`;
		}
		let F = C("chromecast"), I = C(null), L = C([]), R = C([]), z = C(!0), B = C(!0), V = C(null), H = C(null), U = C(null), W = C(null), G = C(!1), K = C(!1), q = p(() => F.value === "chromecast" ? L.value : R.value), Ee = p(() => F.value === "chromecast" ? z.value : B.value), J = p(() => F.value === "chromecast" ? V.value : H.value), Y = p(() => b.find((e) => e.id === F.value)?.label ?? ""), De = p(() => b.find((e) => e.id === F.value)?.icon ?? "cast"), Oe = p(() => F.value === "chromecast"), ke = p(() => q.value.find((e) => e.device_id === U.value)?.name ?? "");
		async function X() {
			z.value = !0, V.value = null;
			try {
				L.value = await M.listCastDevices();
			} catch (t) {
				V.value = e(t, "Failed to load Chromecast devices."), N.error(V.value);
			} finally {
				z.value = !1;
			}
		}
		async function Z() {
			B.value = !0, H.value = null;
			try {
				R.value = await M.listAirPlayDevices();
			} catch (t) {
				H.value = e(t, "Failed to load AirPlay devices."), N.error(H.value);
			} finally {
				B.value = !1;
			}
		}
		function Ae() {
			F.value === "chromecast" ? X() : Z();
		}
		async function je(t, n) {
			G.value = !0, W.value = null;
			try {
				if (t === "chromecast") {
					let e = await M.getCastStatus(n);
					W.value = {
						isPlaying: e.transport_state === "PLAYING",
						position: e.position_seconds,
						duration: e.duration_seconds,
						mediaTitle: e.media_title,
						deviceId: e.device_id
					};
				} else {
					let e = await M.getAirPlayStatus(n);
					W.value = {
						isPlaying: e.transport_state === "PLAYING",
						position: null,
						duration: null,
						mediaTitle: e.media_title,
						deviceId: e.device_id
					};
				}
			} catch (t) {
				N.error(e(t, "Failed to load playback state."));
			} finally {
				G.value = !1;
			}
		}
		async function Q(e, t) {
			try {
				if (e === "chromecast") {
					let e = await M.getCastStatus(t);
					W.value = {
						isPlaying: e.transport_state === "PLAYING",
						position: e.position_seconds,
						duration: e.duration_seconds,
						mediaTitle: e.media_title,
						deviceId: e.device_id
					};
				} else {
					let e = await M.getAirPlayStatus(t);
					W.value = {
						isPlaying: e.transport_state === "PLAYING",
						position: null,
						duration: null,
						mediaTitle: e.media_title,
						deviceId: e.device_id
					};
				}
			} catch {}
		}
		function Me(e) {
			U.value = e, je(F.value, e);
		}
		function $(e) {
			e !== F.value && (F.value = e, U.value = null, W.value = null);
		}
		function Ne(e) {
			I.value?.querySelectorAll("[role=\"tab\"]")[e]?.focus();
		}
		function Pe(e) {
			let t = b.map((e) => ({
				value: e.id,
				label: e.label
			})), n = b.findIndex((e) => e.id === F.value), r;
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
			r >= 0 && (e.preventDefault(), $(b[r].id), Ne(r));
		}
		async function Fe() {
			let t = U.value;
			if (t) {
				K.value = !0;
				try {
					let e = F.value === "chromecast" ? await M.castPlay(t) : await M.airPlayPlay(t);
					if (!e.success) {
						N.error(e.message || "Play failed.");
						return;
					}
					W.value &&= {
						...W.value,
						isPlaying: !0
					}, Q(F.value, t);
				} catch (t) {
					N.error(e(t, "Play failed."));
				} finally {
					K.value = !1;
				}
			}
		}
		async function Ie() {
			let t = U.value;
			if (t) {
				K.value = !0;
				try {
					let e = F.value === "chromecast" ? await M.castPause(t) : await M.airPlayPause(t);
					if (!e.success) {
						N.error(e.message || "Pause failed.");
						return;
					}
					W.value &&= {
						...W.value,
						isPlaying: !1
					}, Q(F.value, t);
				} catch (t) {
					N.error(e(t, "Pause failed."));
				} finally {
					K.value = !1;
				}
			}
		}
		async function Le() {
			let t = U.value;
			if (t) {
				K.value = !0;
				try {
					let e = F.value === "chromecast" ? await M.castStop(t) : await M.airPlayStop(t);
					if (!e.success) {
						N.error(e.message || "Stop failed.");
						return;
					}
					W.value &&= {
						...W.value,
						isPlaying: !1,
						position: null
					}, Q(F.value, t);
				} catch (t) {
					N.error(e(t, "Stop failed."));
				} finally {
					K.value = !1;
				}
			}
		}
		async function Re(t) {
			let n = U.value;
			if (n && F.value === "chromecast") {
				K.value = !0;
				try {
					let e = await M.castSeek(n, t);
					if (!e.success) {
						N.error(e.message || "Seek failed.");
						return;
					}
					W.value &&= {
						...W.value,
						position: t
					}, Q(F.value, n);
				} catch (t) {
					N.error(e(t, "Seek failed."));
				} finally {
					K.value = !1;
				}
			}
		}
		return re(() => {
			X(), Z();
		}), (e, t) => (S(), g("section", ie, [
			t[8] ||= _("header", { class: "admin-cast__head" }, [_("h1", {
				id: "cast-heading",
				class: "admin-cast__title"
			}, "Cast Devices")], -1),
			y(te, {
				links: E(a).cast.links,
				details: E(a).cast.details
			}, {
				default: D(() => [...t[0] ||= [
					v(" See the ", -1),
					_("strong", null, "Chromecast", -1),
					v(" and ", -1),
					_("strong", null, "AirPlay", -1),
					v(" devices Phlix has found on your network and control what they're playing. Switch between the two with the tabs, click a device to select it, then use ", -1),
					_("strong", null, "Play", -1),
					v(", ", -1),
					_("strong", null, "Pause", -1),
					v(", and ", -1),
					_("strong", null, "Stop", -1),
					v(" to control it — for Chromecast you can also drag the position slider to seek. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			_("div", {
				ref_key: "tablistEl",
				ref: I,
				class: "admin-cast__tabs",
				role: "tablist",
				"aria-label": "Device type",
				onKeydown: Pe
			}, [(S(), g(f, null, w(b, (e) => _("button", {
				id: `cast-tab-${e.id}`,
				key: e.id,
				type: "button",
				role: "tab",
				"aria-selected": F.value === e.id,
				"aria-controls": `panel-${e.id}`,
				tabindex: F.value === e.id ? 0 : -1,
				class: x(["admin-cast__tab", { "admin-cast__tab--active": F.value === e.id }]),
				onClick: (t) => $(e.id)
			}, [y(u, {
				name: e.icon,
				class: "admin-cast__tab-icon"
			}, null, 8, ["name"]), v(" " + T(e.label), 1)], 10, ae)), 64))], 544),
			_("div", {
				id: `panel-${F.value}`,
				role: "tabpanel",
				"aria-labelledby": `cast-tab-${F.value}`,
				class: "admin-cast__panel"
			}, [
				_("h2", se, T(Y.value) + " Devices", 1),
				Ee.value ? (S(), g("div", ce, [y(c, {
					variant: "rect",
					height: "64px"
				}), y(c, {
					variant: "rect",
					height: "64px"
				})])) : J.value ? (S(), m(l, {
					key: 1,
					icon: "alert",
					title: `Couldn’t load ${Y.value} devices`,
					description: J.value
				}, {
					actions: D(() => [y(o, {
						variant: "solid",
						size: "sm",
						"left-icon": "rewind",
						onClick: Ae
					}, {
						default: D(() => [...t[1] ||= [v("Retry", -1)]]),
						_: 1
					})]),
					_: 1
				}, 8, ["title", "description"])) : q.value.length === 0 ? (S(), m(l, {
					key: 2,
					icon: "cast",
					title: `No ${Y.value} devices discovered`,
					description: "Devices appear here once they are discovered on your network."
				}, null, 8, ["title"])) : (S(), g("ul", le, [(S(!0), g(f, null, w(q.value, (e) => (S(), g("li", { key: e.device_id }, [_("button", {
					type: "button",
					class: x(["device-card", { "device-card--selected": U.value === e.device_id }]),
					"aria-pressed": U.value === e.device_id,
					"aria-label": `Select ${e.name}`,
					onClick: (t) => Me(e.device_id)
				}, [_("span", de, [y(u, { name: De.value }, null, 8, ["name"])]), _("span", fe, [_("span", {
					class: "device-card__name",
					title: e.name
				}, T(e.name), 9, pe), _("span", {
					class: "device-card__model",
					title: `${e.model} - ${e.host}`
				}, T(e.model), 9, me)])], 10, ue)]))), 128))])),
				U.value ? (S(), g("section", he, [t[7] ||= _("h2", {
					id: "transport-heading",
					class: "admin-cast__subtitle"
				}, "Playback Controls", -1), G.value ? (S(), g("div", ge, [...t[2] ||= [_("p", {
					role: "status",
					class: "admin-cast__muted"
				}, "Loading playback state.", -1)]])) : W.value ? (S(), g("div", ve, [
					_("div", ye, [_("p", be, T(W.value.mediaTitle || "No media"), 1), _("p", xe, [y(ee, { tone: W.value.isPlaying ? "success" : "neutral" }, {
						default: D(() => [v(T(W.value.isPlaying ? "Playing" : "Paused"), 1)]),
						_: 1
					}, 8, ["tone"]), _("span", Se, "on " + T(ke.value), 1)])]),
					Oe.value && W.value.duration !== null ? (S(), g("div", Ce, [
						_("span", we, T(P(W.value.position)), 1),
						y(s, {
							"model-value": W.value.position ?? 0,
							min: 0,
							max: W.value.duration ?? 100,
							step: 1,
							disabled: K.value,
							label: "Seek position",
							"format-value": P,
							class: "admin-cast__slider",
							onChange: Re
						}, null, 8, [
							"model-value",
							"max",
							"disabled"
						]),
						_("span", O, T(P(W.value.duration)), 1)
					])) : h("", !0),
					_("div", k, [
						y(o, {
							variant: "solid",
							size: "sm",
							"left-icon": "play",
							disabled: W.value.isPlaying || K.value,
							onClick: Fe
						}, {
							default: D(() => [...t[4] ||= [v(" Play ", -1)]]),
							_: 1
						}, 8, ["disabled"]),
						y(o, {
							variant: "outline",
							size: "sm",
							"left-icon": "pause",
							disabled: !W.value.isPlaying || K.value,
							onClick: Ie
						}, {
							default: D(() => [...t[5] ||= [v(" Pause ", -1)]]),
							_: 1
						}, 8, ["disabled"]),
						y(o, {
							variant: "outline",
							size: "sm",
							"left-icon": "x",
							disabled: K.value,
							onClick: Le
						}, {
							default: D(() => [...t[6] ||= [v(" Stop ", -1)]]),
							_: 1
						}, 8, ["disabled"])
					])
				])) : (S(), g("div", _e, [...t[3] ||= [_("p", { class: "admin-cast__muted" }, "Select a device to view playback controls.", -1)]]))])) : h("", !0)
			], 8, oe)
		]));
	}
}), [["__scopeId", "data-v-965a5370"]]);
export { A as default };

//# sourceMappingURL=CastDevicesPage-D9S03xe9.js.map