import { Fragment as e, computed as t, createBlock as n, createElementBlock as r, createElementVNode as i, createTextVNode as a, createVNode as o, defineComponent as s, inject as c, normalizeClass as ee, onMounted as te, openBlock as l, ref as u, renderList as ne, toDisplayString as d, unref as f, withCtx as p, withModifiers as re } from "vue";
import { R as m, S as ie, t as ae } from "./client-BWZ05dEV.js";
import { t as oe } from "./useToastStore-C-q9iRWV.js";
import { n as se } from "./useMessages-js6mzIvO.js";
import { r as ce, t as le } from "./wireErrors-XXRZpLT4.js";
import { t as h } from "./Badge-CU4oiu5A.js";
import { t as ue } from "./PageHint-CW1Uz1nm.js";
import { t as g } from "./helpLinks-CN9XVFOD.js";
import { t as _ } from "./Button-CvISsL1K.js";
import { t as de } from "./Select-Dvw9YqYi.js";
import { t as et } from "./Switch-D1A8ICzK.js";
import { t as tt } from "./Skeleton-BYvmo4Wh.js";
import { t as nt } from "./EmptyState-C0b6xKuh.js";
import { t as v } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/api/admin/transcoding.ts
var y = class extends Error {
	constructor(e, t) {
		super(`Endpoint unrouted server-side: ${e} ${t} is not registered by phlix-server (W18); refused client-side instead of minting a request that could only 404.`), this.name = "EndpointUnroutedError";
	}
}, b = {
	none: !0,
	zscale: !0,
	libplacebo: !0
};
function x(e) {
	return typeof e == "string" && Object.hasOwn(b, e);
}
var rt = class {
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
		throw new y("PUT", "/api/v1/admin/transcoding/accelerators");
	}
	async getToneMapping() {
		let e = await this.client.get("/api/v1/admin/transcoding/tone-mapping"), t = e?.tone_mapping_mode;
		return {
			prefer_hdr_output: e?.prefer_hdr_output === !0,
			tone_mapping_mode: x(t) ? t : "none"
		};
	}
	async setToneMapping(e) {
		await this.client.put("/api/v1/admin/transcoding/tone-mapping", e);
	}
}, it = {
	class: "transcoding-settings",
	"aria-labelledby": "transcoding-heading"
}, at = { class: "transcoding-settings__head" }, ot = {
	id: "transcoding-heading",
	class: "transcoding-settings__title"
}, st = {
	key: 0,
	class: "transcoding-settings__skel"
}, S = { class: "transcoding-settings__meta" }, C = { class: "transcoding-settings__fieldset" }, w = { class: "transcoding-settings__legend" }, T = { class: "transcoding-settings__help" }, E = {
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
], A = { class: "transcoding-settings__accel-name" }, j = { class: "transcoding-settings__accel-encoders" }, M = { class: "transcoding-settings__fieldset" }, N = { class: "transcoding-settings__legend" }, P = { class: "transcoding-settings__help" }, ct = { class: "transcoding-settings__row" }, lt = { class: "transcoding-settings__field" }, ut = {
	class: "transcoding-settings__label",
	for: "tone-map-mode"
}, dt = { class: "transcoding-settings__actions" }, F = /*#__PURE__*/ v(/* @__PURE__ */ s({
	__name: "TranscodingSettingsPage",
	props: { client: {} },
	setup(s) {
		let m = s, v = c("apiBase", ""), y = t(() => typeof v == "string" ? v : v?.value ?? ""), b = new rt(m.client ?? new ae({ baseUrl: y.value })), x = oe(), { t: F } = se(), I = c("phlixConfig", null), en = t(() => [
			{
				value: "none",
				label: F("admin.transcoding.toneNone")
			},
			{
				value: "zscale",
				label: F("admin.transcoding.toneZscale")
			},
			{
				value: "libplacebo",
				label: F("admin.transcoding.toneLibplacebo")
			}
		]), L = u([]), R = u(""), z = u(null), B = u(!1), V = u("none"), H = u(!0), U = u(!1), W = t(() => F("admin.transcoding.loadErrorTitle")), G = u(null), K = u(null), q = u(!1), J = u("none"), tn = t(() => z.value !== K.value), Y = t(() => B.value !== q.value), X = t(() => V.value !== J.value), Z = t(() => tn.value || Y.value || X.value);
		function Q(e, t, n) {
			K.value = e, q.value = t, J.value = n;
		}
		async function $() {
			H.value = !0, G.value = null;
			try {
				let [e, t] = await Promise.all([b.getAccelerators(), b.getToneMapping()]);
				L.value = e.accelerators, R.value = e.ffmpegVersion, z.value = e.preferredAccelerator, B.value = t.prefer_hdr_output, V.value = t.tone_mapping_mode, Q(e.preferredAccelerator, t.prefer_hdr_output, t.tone_mapping_mode);
			} catch (e) {
				G.value = ce(e, W.value, I?.locale), x.error(G.value);
			} finally {
				H.value = !1;
			}
		}
		async function nn() {
			U.value = !0;
			try {
				(Y.value || X.value) && await b.setToneMapping({
					prefer_hdr_output: B.value,
					tone_mapping_mode: V.value
				}), x.success(F("admin.transcoding.saved")), Q(z.value, B.value, V.value);
			} catch (e) {
				x.error(ie(le(e), I?.locale, F("admin.transcoding.saveError")));
			} finally {
				U.value = !1;
			}
		}
		return te($), (t, s) => (l(), r("section", it, [
			i("header", at, [i("h1", ot, d(f(F)("admin.transcoding.title")), 1)]),
			o(ue, {
				links: f(g).transcoding.links,
				details: f(g).transcoding.details
			}, {
				default: p(() => [a(d(f(F)("admin.transcoding.help")), 1)]),
				_: 1
			}, 8, ["links", "details"]),
			H.value ? (l(), r("div", st, [o(tt, {
				variant: "text",
				lines: 8
			})])) : G.value ? (l(), n(nt, {
				key: 1,
				icon: "alert",
				title: W.value,
				description: G.value && G.value !== W.value ? G.value : void 0,
				role: "alert"
			}, {
				actions: p(() => [o(_, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: $
				}, {
					default: p(() => [a(d(f(F)("common.retry")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : (l(), r(e, { key: 2 }, [i("div", S, [o(h, { tone: "neutral" }, {
				default: p(() => [a(d(f(F)("admin.transcoding.ffmpegVersion", { version: R.value || f(F)("admin.transcoding.unknownVersion") })), 1)]),
				_: 1
			})]), i("form", {
				class: "transcoding-settings__form",
				onSubmit: re(nn, ["prevent"])
			}, [
				i("fieldset", C, [
					i("legend", w, d(f(F)("admin.transcoding.preferredAccelerator")), 1),
					i("p", T, d(f(F)("admin.transcoding.accelHelp")), 1),
					(l(), r("p", E, d(f(F)("admin.transcoding.readonlyHelp")), 1)),
					L.value.length === 0 ? (l(), r("div", D, d(f(F)("admin.transcoding.noAccelerators")), 1)) : (l(), r("div", O, [(l(!0), r(e, null, ne(L.value, (e) => (l(), r("label", {
						key: e.name,
						class: ee(["transcoding-settings__accel", { "transcoding-settings__accel--selected": z.value === e.name }])
					}, [
						i("input", {
							type: "radio",
							name: "accelerator",
							value: e.name,
							checked: z.value === e.name,
							disabled: !0,
							class: "transcoding-settings__radio",
							onChange: (t) => z.value = e.name
						}, null, 40, k),
						i("span", A, [a(d(e.name) + " ", 1), e.isHardware ? (l(), n(h, {
							key: 1,
							tone: "accent"
						}, {
							default: p(() => [a(d(f(F)("admin.transcoding.hardware")), 1)]),
							_: 1
						})) : (l(), n(h, {
							key: 0,
							tone: "neutral"
						}, {
							default: p(() => [a(d(f(F)("admin.transcoding.software")), 1)]),
							_: 1
						}))]),
						i("span", j, d(e.encoders.join(", ")), 1)
					], 2))), 128))]))
				]),
				i("fieldset", M, [
					i("legend", N, d(f(F)("admin.transcoding.hdrOutput")), 1),
					i("p", P, d(f(F)("admin.transcoding.hdrHelp")), 1),
					i("div", ct, [o(et, {
						"model-value": B.value,
						label: f(F)("admin.transcoding.hdrOutput"),
						"onUpdate:modelValue": s[0] ||= (e) => {
							B.value = e;
						}
					}, null, 8, ["model-value", "label"])]),
					i("div", lt, [i("label", ut, d(f(F)("admin.transcoding.toneMapMode")), 1), o(de, {
						id: "tone-map-mode",
						"model-value": V.value,
						options: en.value,
						label: f(F)("admin.transcoding.toneMapMode"),
						"onUpdate:modelValue": s[1] ||= (e) => {
							V.value = e;
						}
					}, null, 8, [
						"model-value",
						"options",
						"label"
					])])
				]),
				i("div", dt, [o(_, {
					type: "submit",
					variant: "solid",
					size: "sm",
					disabled: !Z.value,
					loading: U.value
				}, {
					default: p(() => [a(d(f(F)("admin.transcoding.saveButton")), 1)]),
					_: 1
				}, 8, ["disabled", "loading"])])
			], 32)], 64))
		]));
	}
}), [["__scopeId", "data-v-ce741928"]]);
export { F as default };

//# sourceMappingURL=TranscodingSettingsPage-BI3B4dIx.js.map