import { Fragment as e, computed as t, createBlock as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, normalizeClass as ee, onMounted as te, openBlock as l, ref as u, renderList as ne, toDisplayString as d, unref as f, withCtx as p, withModifiers as re } from "vue";
import { L as m, S as ie, t as ae } from "./client-B6JBH9Bq.js";
import { t as oe } from "./useToastStore-C-q9iRWV.js";
import { n as h } from "./useMessages-GL8WQjvH.js";
import { r as se, t as ce } from "./wireErrors-DnB4vTAI.js";
import { t as g } from "./Badge-EFGTgCXr.js";
import { t as le } from "./PageHint-BACy9HjS.js";
import { t as _ } from "./helpLinks-CN9XVFOD.js";
import { t as v } from "./Button-NsYddPs-.js";
import { t as ue } from "./Select-Btv2mAHR.js";
import { t as de } from "./Switch-avDDkWAb.js";
import { t as et } from "./Skeleton-iPg0HIoW.js";
import { t as tt } from "./EmptyState-Cd1jDiuj.js";
import { f as y } from "./messages-BRovIb0Y.js";
// src/api/admin/transcoding.ts
var b = class extends Error {
	constructor(e, t) {
		super(`Endpoint unrouted server-side: ${e} ${t} is not registered by phlix-server (W18); refused client-side instead of minting a request that could only 404.`), this.name = "EndpointUnroutedError";
	}
}, x = {
	none: !0,
	zscale: !0,
	libplacebo: !0
};
function S(e) {
	return typeof e == "string" && Object.hasOwn(x, e);
}
var nt = class {
	constructor(e) {
		m(this, "client", void 0), this.client = e;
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
		throw new b("PUT", "/api/v1/admin/transcoding/accelerators");
	}
	async getToneMapping() {
		let e = await this.client.get("/api/v1/admin/transcoding/tone-mapping"), t = e?.tone_mapping_mode;
		return {
			prefer_hdr_output: e?.prefer_hdr_output === !0,
			tone_mapping_mode: S(t) ? t : "none"
		};
	}
	async setToneMapping(e) {
		await this.client.put("/api/v1/admin/transcoding/tone-mapping", e);
	}
}, rt = {
	class: "transcoding-settings",
	"aria-labelledby": "transcoding-heading"
}, it = { class: "transcoding-settings__head" }, at = {
	id: "transcoding-heading",
	class: "transcoding-settings__title"
}, ot = {
	key: 0,
	class: "transcoding-settings__skel"
}, C = { class: "transcoding-settings__meta" }, w = { class: "transcoding-settings__fieldset" }, T = { class: "transcoding-settings__legend" }, E = {
	key: 0,
	class: "transcoding-settings__help"
}, D = {
	key: 1,
	class: "transcoding-settings__empty-accel"
}, O = {
	key: 2,
	class: "transcoding-settings__accelerators"
}, k = [
	"value",
	"checked",
	"disabled",
	"onChange"
], A = { class: "transcoding-settings__accel-name" }, j = { class: "transcoding-settings__accel-encoders" }, M = { class: "transcoding-settings__fieldset" }, N = { class: "transcoding-settings__legend" }, P = { class: "transcoding-settings__row" }, F = { class: "transcoding-settings__field" }, st = {
	class: "transcoding-settings__label",
	for: "tone-map-mode"
}, ct = { class: "transcoding-settings__actions" }, I = "Couldn’t load transcoding settings", L = /*#__PURE__*/ y(/* @__PURE__ */ s({
	__name: "TranscodingSettingsPage",
	props: { client: {} },
	setup(s) {
		let m = s, y = c("apiBase", ""), b = t(() => typeof y == "string" ? y : y?.value ?? ""), x = new nt(m.client ?? new ae({ baseUrl: b.value })), S = oe(), { t: L } = h(), R = c("phlixConfig", null), lt = [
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
		], z = u([]), B = u(""), V = u(null), H = u(!1), U = u("none"), W = u(!0), G = u(!1), K = u(null), q = u(null), J = u(!1), Y = u("none"), ut = t(() => V.value !== q.value), X = t(() => H.value !== J.value), Z = t(() => U.value !== Y.value), dt = t(() => ut.value || X.value || Z.value);
		function Q(e, t, n) {
			q.value = e, J.value = t, Y.value = n;
		}
		async function $() {
			W.value = !0, K.value = null;
			try {
				let [e, t] = await Promise.all([x.getAccelerators(), x.getToneMapping()]);
				z.value = e.accelerators, B.value = e.ffmpegVersion, V.value = e.preferredAccelerator, H.value = t.prefer_hdr_output, U.value = t.tone_mapping_mode, Q(e.preferredAccelerator, t.prefer_hdr_output, t.tone_mapping_mode);
			} catch (e) {
				K.value = se(e, I, R?.locale), S.error(K.value);
			} finally {
				W.value = !1;
			}
		}
		async function en() {
			G.value = !0;
			try {
				(X.value || Z.value) && await x.setToneMapping({
					prefer_hdr_output: H.value,
					tone_mapping_mode: U.value
				}), S.success("Transcoding settings saved."), Q(V.value, H.value, U.value);
			} catch (e) {
				S.error(ie(ce(e), R?.locale, "Couldn’t save transcoding settings."));
			} finally {
				G.value = !1;
			}
		}
		return te($), (t, s) => (l(), r("section", rt, [
			i("header", it, [i("h1", at, d(f(L)("admin.transcoding.title")), 1)]),
			o(le, {
				links: f(_).transcoding.links,
				details: f(_).transcoding.details
			}, {
				default: p(() => [...s[2] ||= [a(" Configure hardware-accelerated encoding and HDR tone-mapping for transcoding. The server detects available accelerators from FFmpeg on startup. ", -1)]]),
				_: 1
			}, 8, ["links", "details"]),
			W.value ? (l(), r("div", ot, [o(et, {
				variant: "text",
				lines: 8
			})])) : K.value ? (l(), n(tt, {
				key: 1,
				icon: "alert",
				title: I,
				description: K.value && K.value !== I ? K.value : void 0,
				role: "alert"
			}, {
				actions: p(() => [o(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: p(() => [a(d(f(L)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : (l(), r(e, { key: 2 }, [i("div", C, [o(g, { tone: "neutral" }, {
				default: p(() => [a("FFmpeg " + d(B.value || "unknown"), 1)]),
				_: 1
			})]), i("form", {
				class: "transcoding-settings__form",
				onSubmit: re(en, ["prevent"])
			}, [
				i("fieldset", w, [
					i("legend", T, d(f(L)("admin.transcoding.preferredAccelerator")), 1),
					s[5] ||= i("p", { class: "transcoding-settings__help" }, " Choose which accelerator to prefer when hardware encoding is available. Software (CPU) encoding is always available as a fallback. ", -1),
					(l(), r("p", E, " Detected accelerators are shown for reference only: server-side persistence for the preferred accelerator is not exposed yet (W18), so this selection is read-only. ")),
					z.value.length === 0 ? (l(), r("div", D, " No accelerators detected. ")) : (l(), r("div", O, [(l(!0), r(e, null, ne(z.value, (e) => (l(), r("label", {
						key: e.name,
						class: ee(["transcoding-settings__accel", { "transcoding-settings__accel--selected": V.value === e.name }])
					}, [
						i("input", {
							type: "radio",
							name: "accelerator",
							value: e.name,
							checked: V.value === e.name,
							disabled: !0,
							class: "transcoding-settings__radio",
							onChange: (t) => V.value = e.name
						}, null, 40, k),
						i("span", A, [a(d(e.name) + " ", 1), e.isHardware ? (l(), n(g, {
							key: 1,
							tone: "accent"
						}, {
							default: p(() => [...s[4] ||= [a("Hardware", -1)]]),
							_: 1
						})) : (l(), n(g, {
							key: 0,
							tone: "neutral"
						}, {
							default: p(() => [...s[3] ||= [a("Software", -1)]]),
							_: 1
						}))]),
						i("span", j, d(e.encoders.join(", ")), 1)
					], 2))), 128))]))
				]),
				i("fieldset", M, [
					i("legend", N, d(f(L)("admin.transcoding.hdrOutput")), 1),
					s[7] ||= i("p", { class: "transcoding-settings__help" }, " Control HDR-to-SDR tone mapping for displays that cannot handle native HDR. ", -1),
					i("div", P, [o(de, {
						"model-value": H.value,
						label: f(L)("admin.transcoding.hdrOutput"),
						"onUpdate:modelValue": s[0] ||= (e) => {
							H.value = e;
						}
					}, null, 8, ["model-value", "label"]), s[6] ||= i("span", { class: "transcoding-settings__toggle-label" }, "Prefer HDR output", -1)]),
					i("div", F, [i("label", st, d(f(L)("admin.transcoding.toneMapMode")), 1), o(ue, {
						id: "tone-map-mode",
						"model-value": U.value,
						options: lt,
						label: f(L)("admin.transcoding.toneMapMode"),
						"onUpdate:modelValue": s[1] ||= (e) => {
							U.value = e;
						}
					}, null, 8, ["model-value", "label"])])
				]),
				i("div", ct, [o(v, {
					type: "submit",
					variant: "solid",
					size: "sm",
					disabled: !dt.value,
					loading: G.value
				}, {
					default: p(() => [...s[8] ||= [a(" Save transcoding settings ", -1)]]),
					_: 1
				}, 8, ["disabled", "loading"])])
			], 32)], 64))
		]));
	}
}), [["__scopeId", "data-v-afde52ec"]]);
export { L as default };

//# sourceMappingURL=TranscodingSettingsPage-RvFI8rez.js.map