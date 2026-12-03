import { L as e, S as t, t as n } from "./client-CUJH-9ca.js";
import { t as r } from "./useToastStore-C4gUSEOn.js";
import { n as ee } from "./useMessages-ToYaSjFX.js";
import { r as te, t as ne } from "./wireErrors-CnJPI8tG.js";
import { t as i } from "./Badge-DFbUExY4.js";
import { t as a } from "./PageHint-7S_d7nxC.js";
import { t as o } from "./helpLinks-3xhEuW25.js";
import { t as s } from "./Button-Cw7aBDq5.js";
import { t as re } from "./Select-CP6rhuYs.js";
import { t as ie } from "./Switch-BfBVqF_w.js";
import { t as ae } from "./Skeleton-D_aTkTGr.js";
import { t as oe } from "./EmptyState-Cz57Fqfn.js";
import { f as c } from "./messages-Ca6dwCDv.js";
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
}, ge = { class: "transcoding-settings__meta" }, _e = { class: "transcoding-settings__fieldset" }, ve = { class: "transcoding-settings__legend" }, T = {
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
}, ye = { class: "transcoding-settings__actions" }, I = /*#__PURE__*/ c(/* @__PURE__ */ g({
	__name: "TranscodingSettingsPage",
	props: { client: {} },
	setup(e) {
		let c = e, g = _("apiBase", ""), C = u(() => typeof g == "string" ? g : g?.value ?? ""), w = new de(c.client ?? new n({ baseUrl: C.value })), I = r(), { t: L } = ee(), R = _("phlixConfig", null), be = [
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
		], z = y([]), B = y(""), V = y(null), H = y(!1), U = y("none"), W = y(!0), G = y(!1), K = y(null), q = y(null), J = y(!1), Y = y("none"), xe = u(() => V.value !== q.value), X = u(() => H.value !== J.value), Z = u(() => U.value !== Y.value), Se = u(() => xe.value || X.value || Z.value);
		function Q(e, t, n) {
			q.value = e, J.value = t, Y.value = n;
		}
		async function $() {
			W.value = !0, K.value = null;
			try {
				let [e, t] = await Promise.all([w.getAccelerators(), w.getToneMapping()]);
				z.value = e.accelerators, B.value = e.ffmpegVersion, V.value = e.preferredAccelerator, H.value = t.prefer_hdr_output, U.value = t.tone_mapping_mode, Q(e.preferredAccelerator, t.prefer_hdr_output, t.tone_mapping_mode);
			} catch (e) {
				K.value = te(e, "Failed to load transcoding settings.", R?.locale), I.error(K.value);
			} finally {
				W.value = !1;
			}
		}
		async function Ce() {
			G.value = !0;
			try {
				(X.value || Z.value) && await w.setToneMapping({
					prefer_hdr_output: H.value,
					tone_mapping_mode: U.value
				}), I.success("Transcoding settings saved."), Q(V.value, H.value, U.value);
			} catch (e) {
				I.error(t(ne(e), R?.locale, "Failed to save transcoding settings."));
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
				title: "Couldn’t load transcoding settings",
				description: K.value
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
				onSubmit: ue(Ce, ["prevent"])
			}, [
				p("fieldset", _e, [
					p("legend", ve, b(x(L)("admin.transcoding.preferredAccelerator")), 1),
					t[5] ||= p("p", { class: "transcoding-settings__help" }, " Choose which accelerator to prefer when hardware encoding is available. Software (CPU) encoding is always available as a fallback. ", -1),
					(v(), f("p", T, " Detected accelerators are shown for reference only: server-side persistence for the preferred accelerator is not exposed yet (W18), so this selection is read-only. ")),
					z.value.length === 0 ? (v(), f("div", E, " No accelerators detected. ")) : (v(), f("div", D, [(v(!0), f(l, null, le(z.value, (e) => (v(), f("label", {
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
						}, null, 40, O),
						p("span", k, [m(b(e.name) + " ", 1), e.isHardware ? (v(), d(i, {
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
						p("span", A, b(e.encoders.join(", ")), 1)
					], 2))), 128))]))
				]),
				p("fieldset", j, [
					p("legend", M, b(x(L)("admin.transcoding.hdrOutput")), 1),
					t[7] ||= p("p", { class: "transcoding-settings__help" }, " Control HDR-to-SDR tone mapping for displays that cannot handle native HDR. ", -1),
					p("div", N, [h(ie, {
						"model-value": H.value,
						label: x(L)("admin.transcoding.hdrOutput"),
						"onUpdate:modelValue": t[0] ||= (e) => {
							H.value = e;
						}
					}, null, 8, ["model-value", "label"]), t[6] ||= p("span", { class: "transcoding-settings__toggle-label" }, "Prefer HDR output", -1)]),
					p("div", P, [p("label", F, b(x(L)("admin.transcoding.toneMapMode")), 1), h(re, {
						id: "tone-map-mode",
						"model-value": U.value,
						options: be,
						label: x(L)("admin.transcoding.toneMapMode"),
						"onUpdate:modelValue": t[1] ||= (e) => {
							U.value = e;
						}
					}, null, 8, ["model-value", "label"])])
				]),
				p("div", ye, [h(s, {
					type: "submit",
					variant: "solid",
					size: "sm",
					disabled: !Se.value,
					loading: G.value
				}, {
					default: S(() => [...t[8] ||= [m(" Save transcoding settings ", -1)]]),
					_: 1
				}, 8, ["disabled", "loading"])])
			], 32)], 64))
		]));
	}
}), [["__scopeId", "data-v-530bced8"]]);
export { I as default };

//# sourceMappingURL=TranscodingSettingsPage-DwhpWX6P.js.map