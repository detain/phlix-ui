import { L as e, S as t, t as n } from "./client-CK5-Gw7N.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { n as ee } from "./useMessages-YyT0f4xD.js";
import { r as te, t as ne } from "./wireErrors-DheLYjp4.js";
import { t as i } from "./Badge-WI8cqfTf.js";
import { t as a } from "./PageHint-DW6JDPyw.js";
import { t as o } from "./helpLinks-BiOTyPos.js";
import { t as s } from "./Button-vXcAhJq4.js";
import { t as re } from "./Select-DVYWeYbz.js";
import { t as ie } from "./Switch-Fjrzr4Hv.js";
import { t as ae } from "./Skeleton-hadcC6aV.js";
import { t as oe } from "./EmptyState-BkTKUlNZ.js";
import { f as c } from "./messages-CJrHtZON.js";
import { Fragment as l, computed as u, createBlock as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, inject as _, normalizeClass as se, onMounted as ce, openBlock as v, ref as y, renderList as le, toDisplayString as b, unref as x, withCtx as S, withModifiers as ue } from "vue";
// src/api/admin/transcoding.ts
var C = {
	none: !0,
	zscale: !0,
	libplacebo: !0
};
function w(e) {
	return typeof e == "string" && Object.hasOwn(C, e);
}
var de = class {
	constructor(t) {
		e(this, "client", void 0), this.client = t;
	}
	async getAccelerators() {
		let e = await this.client.get("/api/v1/admin/transcoding/accelerators"), t = e?.accelerators, n = e?.ffmpeg_version, r = e?.preferred_accelerator;
		return {
			accelerators: Array.isArray(t) ? t : [],
			ffmpegVersion: typeof n == "string" ? n : "",
			preferredAccelerator: typeof r == "string" ? r : null
		};
	}
	async setPreferredAccelerator(e) {
		await this.client.put("/api/v1/admin/transcoding/accelerators", { name: e });
	}
	async getToneMapping() {
		let e = await this.client.get("/api/v1/admin/transcoding/tone-mapping"), t = e?.tone_mapping_mode;
		return {
			prefer_hdr_output: e?.prefer_hdr_output === !0,
			tone_mapping_mode: w(t) ? t : "none"
		};
	}
	async setToneMapping(e) {
		await this.client.put("/api/v1/admin/transcoding/tone-mapping", e);
	}
}, fe = {
	class: "transcoding-settings",
	"aria-labelledby": "transcoding-heading"
}, pe = { class: "transcoding-settings__head" }, me = {
	id: "transcoding-heading",
	class: "transcoding-settings__title"
}, he = {
	key: 0,
	class: "transcoding-settings__skel"
}, ge = { class: "transcoding-settings__meta" }, _e = { class: "transcoding-settings__fieldset" }, ve = { class: "transcoding-settings__legend" }, ye = {
	key: 0,
	class: "transcoding-settings__help"
}, T = {
	key: 1,
	class: "transcoding-settings__empty-accel"
}, E = {
	key: 2,
	class: "transcoding-settings__accelerators"
}, D = [
	"value",
	"checked",
	"disabled",
	"onChange"
], O = { class: "transcoding-settings__accel-name" }, k = { class: "transcoding-settings__accel-encoders" }, A = { class: "transcoding-settings__fieldset" }, j = { class: "transcoding-settings__legend" }, M = { class: "transcoding-settings__row" }, N = { class: "transcoding-settings__field" }, P = {
	class: "transcoding-settings__label",
	for: "tone-map-mode"
}, be = { class: "transcoding-settings__actions" }, F = "Couldn’t load transcoding settings", I = /*#__PURE__*/ c(/* @__PURE__ */ g({
	__name: "TranscodingSettingsPage",
	props: { client: {} },
	setup(e) {
		let c = e, g = _("apiBase", ""), C = u(() => typeof g == "string" ? g : g?.value ?? ""), w = new de(c.client ?? new n({ baseUrl: C.value })), I = r(), { t: L } = ee(), R = _("phlixConfig", null), xe = [
			{
				value: "none",
				label: "None — passthrough, no tone mapping"
			},
			{
				value: "zscale",
				label: "Zscale — lightweight filmic tone mapping"
			},
			{
				value: "libplacebo",
				label: "Libplacebo — high-quality HDR → SDR mapping"
			}
		], z = y([]), B = y(""), V = y(null), H = y(!1), U = y("none"), W = y(!0), G = y(!1), K = y(null), q = y(null), J = y(!1), Y = y("none"), Se = u(() => V.value !== q.value), X = u(() => H.value !== J.value), Z = u(() => U.value !== Y.value), Ce = u(() => Se.value || X.value || Z.value);
		function Q(e, t, n) {
			q.value = e, J.value = t, Y.value = n;
		}
		async function $() {
			W.value = !0, K.value = null;
			try {
				let [e, t] = await Promise.all([w.getAccelerators(), w.getToneMapping()]);
				z.value = e.accelerators, B.value = e.ffmpegVersion, V.value = e.preferredAccelerator, H.value = t.prefer_hdr_output, U.value = t.tone_mapping_mode, Q(e.preferredAccelerator, t.prefer_hdr_output, t.tone_mapping_mode);
			} catch (e) {
				K.value = te(e, F, R?.locale), I.error(K.value);
			} finally {
				W.value = !1;
			}
		}
		async function we() {
			G.value = !0;
			try {
				(X.value || Z.value) && await w.setToneMapping({
					prefer_hdr_output: H.value,
					tone_mapping_mode: U.value
				}), I.success("Transcoding settings saved."), Q(V.value, H.value, U.value);
			} catch (e) {
				I.error(t(ne(e), R?.locale, "Couldn’t save transcoding settings."));
			} finally {
				G.value = !1;
			}
		}
		return ce($), (e, t) => (v(), f("section", fe, [
			p("header", pe, [p("h1", me, b(x(L)("admin.transcoding.title")), 1)]),
			h(a, {
				links: x(o).transcoding.links,
				details: x(o).transcoding.details
			}, {
				default: S(() => [...t[2] ||= [m(" Configure hardware-accelerated encoding and HDR tone-mapping for transcoding. The server detects available accelerators from FFmpeg on startup. ", -1)]]),
				_: 1
			}, 8, ["links", "details"]),
			W.value ? (v(), f("div", he, [h(ae, {
				variant: "text",
				lines: 8
			})])) : K.value ? (v(), d(oe, {
				key: 1,
				icon: "alert",
				title: F,
				description: K.value && K.value !== F ? K.value : void 0
			}, {
				actions: S(() => [h(s, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: S(() => [m(b(x(L)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (v(), f(l, { key: 2 }, [p("div", ge, [h(i, { tone: "neutral" }, {
				default: S(() => [m("FFmpeg " + b(B.value || "unknown"), 1)]),
				_: 1
			})]), p("form", {
				class: "transcoding-settings__form",
				onSubmit: ue(we, ["prevent"])
			}, [
				p("fieldset", _e, [
					p("legend", ve, b(x(L)("admin.transcoding.preferredAccelerator")), 1),
					t[5] ||= p("p", { class: "transcoding-settings__help" }, " Choose which accelerator to prefer when hardware encoding is available. Software (CPU) encoding is always available as a fallback. ", -1),
					(v(), f("p", ye, " Detected accelerators are shown for reference only: server-side persistence for the preferred accelerator is not exposed yet (W18), so this selection is read-only. ")),
					z.value.length === 0 ? (v(), f("div", T, " No accelerators detected. ")) : (v(), f("div", E, [(v(!0), f(l, null, le(z.value, (e) => (v(), f("label", {
						key: e.name,
						class: se(["transcoding-settings__accel", { "transcoding-settings__accel--selected": V.value === e.name }])
					}, [
						p("input", {
							type: "radio",
							name: "accelerator",
							value: e.name,
							checked: V.value === e.name,
							disabled: !0,
							class: "transcoding-settings__radio",
							onChange: (t) => V.value = e.name
						}, null, 40, D),
						p("span", O, [m(b(e.name) + " ", 1), e.isHardware ? (v(), d(i, {
							key: 1,
							tone: "accent"
						}, {
							default: S(() => [...t[4] ||= [m("hardware", -1)]]),
							_: 1
						})) : (v(), d(i, {
							key: 0,
							tone: "neutral"
						}, {
							default: S(() => [...t[3] ||= [m("software", -1)]]),
							_: 1
						}))]),
						p("span", k, b(e.encoders.join(", ")), 1)
					], 2))), 128))]))
				]),
				p("fieldset", A, [
					p("legend", j, b(x(L)("admin.transcoding.hdrOutput")), 1),
					t[7] ||= p("p", { class: "transcoding-settings__help" }, " Control HDR-to-SDR tone mapping for displays that cannot handle native HDR. ", -1),
					p("div", M, [h(ie, {
						"model-value": H.value,
						label: x(L)("admin.transcoding.hdrOutput"),
						"onUpdate:modelValue": t[0] ||= (e) => {
							H.value = e;
						}
					}, null, 8, ["model-value", "label"]), t[6] ||= p("span", { class: "transcoding-settings__toggle-label" }, "Prefer HDR output", -1)]),
					p("div", N, [p("label", P, b(x(L)("admin.transcoding.toneMapMode")), 1), h(re, {
						id: "tone-map-mode",
						"model-value": U.value,
						options: xe,
						label: x(L)("admin.transcoding.toneMapMode"),
						"onUpdate:modelValue": t[1] ||= (e) => {
							U.value = e;
						}
					}, null, 8, ["model-value", "label"])])
				]),
				p("div", be, [h(s, {
					type: "submit",
					variant: "solid",
					size: "sm",
					disabled: !Ce.value,
					loading: G.value
				}, {
					default: S(() => [...t[8] ||= [m(" Save transcoding settings ", -1)]]),
					_: 1
				}, 8, ["disabled", "loading"])])
			], 32)], 64))
		]));
	}
}), [["__scopeId", "data-v-755f1a65"]]);
export { I as default };

//# sourceMappingURL=TranscodingSettingsPage-DMBah3z7.js.map