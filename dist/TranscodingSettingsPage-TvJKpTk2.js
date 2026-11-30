import { O as e, b as t, t as n } from "./client-Uq9jxPhg.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { n as te } from "./useMessages-Qytepu1j.js";
import { r as ne, t as r } from "./wireErrors-BkDu4Iek.js";
import { t as i } from "./Badge-D7vacFbh.js";
import { t as re } from "./PageHint-CbvgasGc.js";
import { t as a } from "./helpLinks-3xhEuW25.js";
import { t as o } from "./Button-BQPTR6UK.js";
import { t as ie } from "./Select-yiJF2MmE.js";
import { t as ae } from "./Switch-DnTqiBCp.js";
import { t as oe } from "./Skeleton-GS8NHLEh.js";
import { t as se } from "./EmptyState-DjfWh3kt.js";
import { n as s } from "./Icon-55iG1rR7.js";
import { Fragment as c, computed as l, createBlock as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, inject as g, normalizeClass as ce, onMounted as le, openBlock as _, ref as v, renderList as ue, toDisplayString as y, unref as b, withCtx as x, withModifiers as de } from "vue";
// src/api/admin/transcoding.ts
var S = {
	none: !0,
	zscale: !0,
	libplacebo: !0
};
function C(e) {
	return typeof e == "string" && Object.hasOwn(S, e);
}
var fe = class {
	constructor(t) {
		e(this, "client", void 0), this.client = t;
	}
	async getAccelerators() {
		let e = await this.client.get("/api/v1/admin/transcoding/accelerators");
		return {
			accelerators: Array.isArray(e.data?.accelerators) ? e.data.accelerators : [],
			ffmpegVersion: typeof e.data?.ffmpegVersion == "string" ? e.data.ffmpegVersion : "",
			preferredAccelerator: e.data?.preferredAccelerator ?? null
		};
	}
	async setPreferredAccelerator(e) {
		await this.client.put("/api/v1/admin/transcoding/accelerators", { name: e });
	}
	async getToneMapping() {
		let e = await this.client.get("/api/v1/admin/transcoding/tone-mapping"), t = e.data?.tone_map_mode;
		return {
			prefer_hdr_output: e.data?.prefer_hdr_output === !0,
			tone_map_mode: C(t) ? t : "none"
		};
	}
	async setToneMapping(e) {
		await this.client.put("/api/v1/admin/transcoding/tone-mapping", e);
	}
}, pe = {
	class: "transcoding-settings",
	"aria-labelledby": "transcoding-heading"
}, me = { class: "transcoding-settings__head" }, he = {
	id: "transcoding-heading",
	class: "transcoding-settings__title"
}, ge = {
	key: 0,
	class: "transcoding-settings__skel"
}, _e = { class: "transcoding-settings__meta" }, ve = { class: "transcoding-settings__fieldset" }, w = { class: "transcoding-settings__legend" }, T = {
	key: 0,
	class: "transcoding-settings__help"
}, E = {
	key: 1,
	class: "transcoding-settings__empty-accel"
}, D = {
	key: 2,
	class: "transcoding-settings__accelerators"
}, O = [
	"value",
	"checked",
	"disabled",
	"onChange"
], k = { class: "transcoding-settings__accel-name" }, A = { class: "transcoding-settings__accel-encoders" }, j = { class: "transcoding-settings__fieldset" }, M = { class: "transcoding-settings__legend" }, N = { class: "transcoding-settings__row" }, P = { class: "transcoding-settings__field" }, F = {
	class: "transcoding-settings__label",
	for: "tone-map-mode"
}, ye = { class: "transcoding-settings__actions" }, I = /*#__PURE__*/ s(/* @__PURE__ */ h({
	__name: "TranscodingSettingsPage",
	props: { client: {} },
	setup(e) {
		let s = e, h = g("apiBase", ""), S = l(() => typeof h == "string" ? h : h?.value ?? ""), C = new fe(s.client ?? new n({ baseUrl: S.value })), I = ee(), { t: L } = te(), R = g("phlixConfig", null), be = [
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
		], z = v([]), B = v(""), V = v(null), H = v(!1), U = v("none"), W = v(!0), G = v(!1), K = v(null), q = v(null), J = v(!1), Y = v("none"), xe = l(() => V.value !== q.value), X = l(() => H.value !== J.value), Z = l(() => U.value !== Y.value), Se = l(() => xe.value || X.value || Z.value);
		function Q(e, t, n) {
			q.value = e, J.value = t, Y.value = n;
		}
		async function $() {
			W.value = !0, K.value = null;
			try {
				let [e, t] = await Promise.all([C.getAccelerators(), C.getToneMapping()]);
				z.value = e.accelerators, B.value = e.ffmpegVersion, V.value = e.preferredAccelerator, H.value = t.prefer_hdr_output, U.value = t.tone_map_mode, Q(e.preferredAccelerator, t.prefer_hdr_output, t.tone_map_mode);
			} catch (e) {
				K.value = ne(e, "Failed to load transcoding settings.", R?.locale), I.error(K.value);
			} finally {
				W.value = !1;
			}
		}
		async function Ce() {
			G.value = !0;
			try {
				(X.value || Z.value) && await C.setToneMapping({
					prefer_hdr_output: H.value,
					tone_map_mode: U.value
				}), I.success("Transcoding settings saved."), Q(V.value, H.value, U.value);
			} catch (e) {
				I.error(t(r(e), R?.locale, "Failed to save transcoding settings."));
			} finally {
				G.value = !1;
			}
		}
		return le($), (e, t) => (_(), d("section", pe, [
			f("header", me, [f("h1", he, y(b(L)("admin.transcoding.title")), 1)]),
			m(re, {
				links: b(a).transcoding.links,
				details: b(a).transcoding.details
			}, {
				default: x(() => [...t[2] ||= [p(" Configure hardware-accelerated encoding and HDR tone-mapping for transcoding. The server detects available accelerators from FFmpeg on startup. ", -1)]]),
				_: 1
			}, 8, ["links", "details"]),
			W.value ? (_(), d("div", ge, [m(oe, {
				variant: "text",
				lines: 8
			})])) : K.value ? (_(), u(se, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load transcoding settings",
				description: K.value
			}, {
				actions: x(() => [m(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: x(() => [p(y(b(L)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (_(), d(c, { key: 2 }, [f("div", _e, [m(i, { tone: "neutral" }, {
				default: x(() => [p("FFmpeg " + y(B.value || "unknown"), 1)]),
				_: 1
			})]), f("form", {
				class: "transcoding-settings__form",
				onSubmit: de(Ce, ["prevent"])
			}, [
				f("fieldset", ve, [
					f("legend", w, y(b(L)("admin.transcoding.preferredAccelerator")), 1),
					t[5] ||= f("p", { class: "transcoding-settings__help" }, " Choose which accelerator to prefer when hardware encoding is available. Software (CPU) encoding is always available as a fallback. ", -1),
					(_(), d("p", T, " Detected accelerators are shown for reference only: server-side persistence for the preferred accelerator is not exposed yet (W18), so this selection is read-only. ")),
					z.value.length === 0 ? (_(), d("div", E, " No accelerators detected. ")) : (_(), d("div", D, [(_(!0), d(c, null, ue(z.value, (e) => (_(), d("label", {
						key: e.name,
						class: ce(["transcoding-settings__accel", { "transcoding-settings__accel--selected": V.value === e.name }])
					}, [
						f("input", {
							type: "radio",
							name: "accelerator",
							value: e.name,
							checked: V.value === e.name,
							disabled: !0,
							class: "transcoding-settings__radio",
							onChange: (t) => V.value = e.name
						}, null, 40, O),
						f("span", k, [p(y(e.name) + " ", 1), e.isHardware ? (_(), u(i, {
							key: 1,
							tone: "accent"
						}, {
							default: x(() => [...t[4] ||= [p("hardware", -1)]]),
							_: 1
						})) : (_(), u(i, {
							key: 0,
							tone: "neutral"
						}, {
							default: x(() => [...t[3] ||= [p("software", -1)]]),
							_: 1
						}))]),
						f("span", A, y(e.encoders.join(", ")), 1)
					], 2))), 128))]))
				]),
				f("fieldset", j, [
					f("legend", M, y(b(L)("admin.transcoding.hdrOutput")), 1),
					t[7] ||= f("p", { class: "transcoding-settings__help" }, " Control HDR-to-SDR tone mapping for displays that cannot handle native HDR. ", -1),
					f("div", N, [m(ae, {
						"model-value": H.value,
						label: b(L)("admin.transcoding.hdrOutput"),
						"onUpdate:modelValue": t[0] ||= (e) => {
							H.value = e;
						}
					}, null, 8, ["model-value", "label"]), t[6] ||= f("span", { class: "transcoding-settings__toggle-label" }, "Prefer HDR output", -1)]),
					f("div", P, [f("label", F, y(b(L)("admin.transcoding.toneMapMode")), 1), m(ie, {
						id: "tone-map-mode",
						"model-value": U.value,
						options: be,
						label: b(L)("admin.transcoding.toneMapMode"),
						"onUpdate:modelValue": t[1] ||= (e) => {
							U.value = e;
						}
					}, null, 8, ["model-value", "label"])])
				]),
				f("div", ye, [m(o, {
					type: "submit",
					variant: "solid",
					size: "sm",
					disabled: !Se.value,
					loading: G.value
				}, {
					default: x(() => [...t[8] ||= [p(" Save transcoding settings ", -1)]]),
					_: 1
				}, 8, ["disabled", "loading"])])
			], 32)], 64))
		]));
	}
}), [["__scopeId", "data-v-990c49de"]]);
export { I as default };

//# sourceMappingURL=TranscodingSettingsPage-TvJKpTk2.js.map