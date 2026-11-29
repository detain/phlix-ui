import { O as e, b as t, t as n } from "./client-CYiLOVY3.js";
import { t as ee } from "./useToastStore-C4gUSEOn.js";
import { t as r } from "./useMessages-DSxCHSss.js";
import { r as te, t as ne } from "./wireErrors-mdQKKtrm.js";
import { t as i } from "./Badge-D7vacFbh.js";
import { t as re } from "./PageHint-BNCNYCEq.js";
import { t as a } from "./helpLinks-3xhEuW25.js";
import { t as o } from "./Button-BQPTR6UK.js";
import { t as ie } from "./Select-B2ikCCFt.js";
import { t as ae } from "./Switch-mq-yUiPK.js";
import { t as oe } from "./Skeleton-DDhrDRE7.js";
import { t as se } from "./EmptyState-DjfWh3kt.js";
import { n as s } from "./Icon-55iG1rR7.js";
import { Fragment as c, computed as l, createBlock as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, inject as g, normalizeClass as _, onMounted as ce, openBlock as v, ref as y, renderList as le, toDisplayString as b, unref as x, withCtx as S, withModifiers as ue } from "vue";
// src/api/admin/transcoding.ts
var de = class {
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
		let e = await this.client.get("/api/v1/admin/transcoding/tone-mapping");
		return {
			prefer_hdr_output: e.data?.prefer_hdr_output === !0,
			tone_map_mode: e.data?.tone_map_mode ?? "none"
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
}, C = {
	key: 1,
	class: "transcoding-settings__empty-accel"
}, w = {
	key: 2,
	class: "transcoding-settings__accelerators"
}, T = [
	"value",
	"checked",
	"disabled",
	"onChange"
], E = { class: "transcoding-settings__accel-name" }, D = { class: "transcoding-settings__accel-encoders" }, O = { class: "transcoding-settings__fieldset" }, k = { class: "transcoding-settings__legend" }, A = { class: "transcoding-settings__row" }, j = { class: "transcoding-settings__field" }, M = {
	class: "transcoding-settings__label",
	for: "tone-map-mode"
}, N = { class: "transcoding-settings__actions" }, P = /*#__PURE__*/ s(/* @__PURE__ */ h({
	__name: "TranscodingSettingsPage",
	props: { client: {} },
	setup(e) {
		let s = e, h = g("apiBase", ""), P = l(() => typeof h == "string" ? h : h?.value ?? ""), F = new de(s.client ?? new n({ baseUrl: P.value })), I = ee(), { t: L } = r(), R = g("phlixConfig", null), be = [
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
		], z = y([]), B = y(""), V = y(null), H = y(!1), U = y("none"), W = y(!0), G = y(!1), K = y(null), q = y(null), J = y(!1), Y = y("none"), xe = l(() => V.value !== q.value), X = l(() => H.value !== J.value), Z = l(() => U.value !== Y.value), Se = l(() => xe.value || X.value || Z.value);
		function Q(e, t, n) {
			q.value = e, J.value = t, Y.value = n;
		}
		async function $() {
			W.value = !0, K.value = null;
			try {
				let [e, t] = await Promise.all([F.getAccelerators(), F.getToneMapping()]);
				z.value = e.accelerators, B.value = e.ffmpegVersion, V.value = e.preferredAccelerator, H.value = t.prefer_hdr_output, U.value = t.tone_map_mode, Q(e.preferredAccelerator, t.prefer_hdr_output, t.tone_map_mode);
			} catch (e) {
				K.value = te(e, "Failed to load transcoding settings.", R?.locale), I.error(K.value);
			} finally {
				W.value = !1;
			}
		}
		async function Ce() {
			G.value = !0;
			try {
				(X.value || Z.value) && await F.setToneMapping({
					prefer_hdr_output: H.value,
					tone_map_mode: U.value
				}), I.success("Transcoding settings saved."), Q(V.value, H.value, U.value);
			} catch (e) {
				I.error(t(ne(e), R?.locale, "Failed to save transcoding settings."));
			} finally {
				G.value = !1;
			}
		}
		return ce($), (e, t) => (v(), d("section", fe, [
			f("header", pe, [f("h1", me, b(x(L)("admin.transcoding.title")), 1)]),
			m(re, {
				links: x(a).transcoding.links,
				details: x(a).transcoding.details
			}, {
				default: S(() => [...t[2] ||= [p(" Configure hardware-accelerated encoding and HDR tone-mapping for transcoding. The server detects available accelerators from FFmpeg on startup. ", -1)]]),
				_: 1
			}, 8, ["links", "details"]),
			W.value ? (v(), d("div", he, [m(oe, {
				variant: "text",
				lines: 8
			})])) : K.value ? (v(), u(se, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load transcoding settings",
				description: K.value
			}, {
				actions: S(() => [m(o, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: S(() => [p(b(x(L)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (v(), d(c, { key: 2 }, [f("div", ge, [m(i, { tone: "neutral" }, {
				default: S(() => [p("FFmpeg " + b(B.value || "unknown"), 1)]),
				_: 1
			})]), f("form", {
				class: "transcoding-settings__form",
				onSubmit: ue(Ce, ["prevent"])
			}, [
				f("fieldset", _e, [
					f("legend", ve, b(x(L)("admin.transcoding.preferredAccelerator")), 1),
					t[5] ||= f("p", { class: "transcoding-settings__help" }, " Choose which accelerator to prefer when hardware encoding is available. Software (CPU) encoding is always available as a fallback. ", -1),
					(v(), d("p", ye, " Detected accelerators are shown for reference only: server-side persistence for the preferred accelerator is not exposed yet (W18), so this selection is read-only. ")),
					z.value.length === 0 ? (v(), d("div", C, " No accelerators detected. ")) : (v(), d("div", w, [(v(!0), d(c, null, le(z.value, (e) => (v(), d("label", {
						key: e.name,
						class: _(["transcoding-settings__accel", { "transcoding-settings__accel--selected": V.value === e.name }])
					}, [
						f("input", {
							type: "radio",
							name: "accelerator",
							value: e.name,
							checked: V.value === e.name,
							disabled: !0,
							class: "transcoding-settings__radio",
							onChange: (t) => V.value = e.name
						}, null, 40, T),
						f("span", E, [p(b(e.name) + " ", 1), e.isHardware ? (v(), u(i, {
							key: 1,
							tone: "accent"
						}, {
							default: S(() => [...t[4] ||= [p("hardware", -1)]]),
							_: 1
						})) : (v(), u(i, {
							key: 0,
							tone: "neutral"
						}, {
							default: S(() => [...t[3] ||= [p("software", -1)]]),
							_: 1
						}))]),
						f("span", D, b(e.encoders.join(", ")), 1)
					], 2))), 128))]))
				]),
				f("fieldset", O, [
					f("legend", k, b(x(L)("admin.transcoding.hdrOutput")), 1),
					t[7] ||= f("p", { class: "transcoding-settings__help" }, " Control HDR-to-SDR tone mapping for displays that cannot handle native HDR. ", -1),
					f("div", A, [m(ae, {
						"model-value": H.value,
						label: x(L)("admin.transcoding.hdrOutput"),
						"onUpdate:modelValue": t[0] ||= (e) => {
							H.value = e;
						}
					}, null, 8, ["model-value", "label"]), t[6] ||= f("span", { class: "transcoding-settings__toggle-label" }, "Prefer HDR output", -1)]),
					f("div", j, [f("label", M, b(x(L)("admin.transcoding.toneMapMode")), 1), m(ie, {
						id: "tone-map-mode",
						"model-value": U.value,
						options: be,
						label: x(L)("admin.transcoding.toneMapMode"),
						"onUpdate:modelValue": t[1] ||= (e) => {
							U.value = e;
						}
					}, null, 8, ["model-value", "label"])])
				]),
				f("div", N, [m(o, {
					type: "submit",
					variant: "solid",
					size: "sm",
					disabled: !Se.value,
					loading: G.value
				}, {
					default: S(() => [...t[8] ||= [p(" Save transcoding settings ", -1)]]),
					_: 1
				}, 8, ["disabled", "loading"])])
			], 32)], 64))
		]));
	}
}), [["__scopeId", "data-v-990c49de"]]);
export { P as default };

//# sourceMappingURL=TranscodingSettingsPage-C0UW1iCt.js.map