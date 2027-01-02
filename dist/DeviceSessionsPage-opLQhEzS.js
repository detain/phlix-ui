import { t as e } from "./rolldown-runtime-BMBA7GOT.js";
import { Fragment as t, computed as n, createBlock as r, createCommentVNode as i, createElementBlock as a, createElementVNode as o, createTextVNode as s, createVNode as c, defineComponent as l, inject as ee, nextTick as te, onMounted as ne, openBlock as u, ref as d, renderList as re, toDisplayString as f, unref as p, withCtx as m } from "vue";
import { t as h } from "./useApiBase-BXD5Hbq6.js";
import { t as g } from "./EmptyState-C0b6xKuh.js";
import { t as _ } from "./Spinner-D13j5S0J.js";
import { t as v } from "./Button-CvISsL1K.js";
import { t as ie } from "./IconButton-8aotsTxz.js";
import { t as ae } from "./ConfirmDialog-S-Mx-ZKj.js";
import { t as oe } from "./Icon-CW9FfPUX.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { n as ce } from "./useMessages-jvpG1uPT.js";
import { r as y } from "./wireErrors-B2uk8Cbg.js";
import { N as b, t as x } from "./client-zzAxaS7L.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/api/deviceSessions.ts
var C = "/api/v1/auth/sessions", w = class extends Error {
	constructor() {
		super("Malformed /api/v1/auth/sessions envelope: missing or non-array \"sessions\""), this.name = "MalformedSessionsEnvelopeError";
	}
};
async function le(e, t) {
	let n = (await new x({ baseUrl: e }).get(C, void 0, t))?.sessions;
	if (!Array.isArray(n)) throw new w();
	let r = [];
	for (let e of n) {
		if (typeof e != "object" || !e) continue;
		let t = e;
		typeof t.id == "string" && t.id !== "" && r.push({
			id: t.id,
			current: t.current === !0,
			created_at: typeof t.created_at == "string" ? t.created_at : null,
			last_used_at: typeof t.last_used_at == "string" ? t.last_used_at : null,
			device_type: typeof t.device_type == "string" && t.device_type !== "" ? t.device_type : null,
			device_name: typeof t.device_name == "string" && t.device_name !== "" ? t.device_name : null
		});
	}
	return r;
}
async function T(e, t, n) {
	await new x({ baseUrl: e }).delete(`${C}/${encodeURIComponent(t)}`, n);
}
function ue(e) {
	return e instanceof b && e.status === 404;
}
// src/pages/DeviceSessionsPage.vue?vue&type=script&setup=true&lang.ts
var de = { class: "device-sessions-page" }, et = { class: "device-sessions-page__head" }, tt = { class: "device-sessions-page__eyebrow" }, E = { class: "device-sessions-page__title" }, D = { class: "device-sessions-page__desc" }, O = { class: "device-sessions-page__card" }, k = { class: "device-sessions-page__card-header" }, A = { class: "device-sessions-page__card-heading" }, j = {
	key: 0,
	class: "device-sessions-page__count",
	"data-testid": "sessions-count"
}, M = { class: "device-sessions-page__card-actions" }, N = { class: "device-sessions-page__card-body" }, P = {
	key: 3,
	class: "session-list"
}, F = { class: "session-item__icon" }, I = { class: "session-item__info" }, L = { class: "session-item__label" }, R = {
	key: 0,
	class: "session-item__badge",
	"data-testid": "session-current-badge"
}, z = {
	key: 0,
	class: "session-item__meta"
}, B = /*@__PURE__*/ l({
	__name: "DeviceSessionsPage",
	setup(e) {
		let l = h(), b = se(), { t: x } = ce(), S = ee("phlixConfig", null), C = d([]), B = d(!0), V = d(null), H = d(null), U = d(!1), W = d(null), G = n(() => C.value.filter((e) => !e.current)), nt = n(() => G.value.length > 0), K = n(() => H.value !== null || U.value), rt = n(() => C.value.length >= 200), q = d(null);
		async function J() {
			B.value = !0, V.value = null;
			try {
				C.value = await le(l.value);
			} catch (e) {
				V.value = e instanceof w ? x("sessions.loadError") : y(e, x("sessions.loadError"), S?.locale);
			} finally {
				B.value = !1;
			}
		}
		async function Y() {
			if (await J(), await te(), typeof document > "u") return;
			let e = document.activeElement;
			e !== null && e !== document.body && e.isConnected || q.value?.focus();
		}
		function X() {
			Y();
		}
		function Z(e) {
			if (!e) return null;
			let t = /^(\d{4})-(\d{2})-(\d{2})/.exec(e);
			if (!t) return null;
			let [, n, r, i] = t;
			return new Date(Number(n), Number(r) - 1, Number(i)).toLocaleDateString(void 0, {
				year: "numeric",
				month: "short",
				day: "numeric"
			});
		}
		function it(e) {
			if (!e) return null;
			let t = /^\d{4}-\d{2}-\d{2}[ T](\d{2}):(\d{2})/.exec(e);
			return t ? `${t[1]}:${t[2]}` : null;
		}
		function Q(e) {
			return e.device_name ?? x("sessions.unknownDevice");
		}
		function $(e) {
			let t = Z(e.created_at), n = Z(e.last_used_at), r = [];
			if (t && r.push(x("sessions.created", { date: t })), n) {
				let t = it(e.last_used_at);
				r.push(t ? x("sessions.lastUsedAt", {
					date: n,
					time: t
				}) : x("sessions.lastUsed", { date: n }));
			}
			return r.join(" · ");
		}
		let at = n(() => {
			let e = W.value;
			if (e?.kind === "others") return x("sessions.revokeAllConfirm", { count: G.value.length });
			let t = e ? C.value.find((t) => t.id === e.id) : void 0;
			return t ? x("sessions.revokeConfirmDevice", { device: Q(t) }) : x("sessions.revokeConfirm");
		});
		function ot() {
			W.value = { kind: "others" };
		}
		function st(e) {
			e || (W.value = null);
		}
		async function ct() {
			let e = W.value;
			if (W.value = null, !e) return;
			if (e.kind === "one") {
				H.value = e.id;
				try {
					await T(l.value, e.id), b.success(x("sessions.revokeSuccess"));
				} catch (e) {
					b.error(y(e, x("sessions.revokeError"), S?.locale));
				} finally {
					H.value = null;
				}
				await Y();
				return;
			}
			let t = G.value.map((e) => e.id);
			U.value = !0;
			let n = null;
			for (let e of t) {
				H.value = e;
				try {
					await T(l.value, e);
				} catch (e) {
					if (ue(e)) continue;
					n = e;
					break;
				}
			}
			H.value = null, U.value = !1, n === null ? b.success(x("sessions.revokeOthersSuccess", { count: t.length })) : b.error(y(n, x("sessions.revokeOthersError"), S?.locale)), await Y();
		}
		return ne(() => {
			J();
		}), (e, n) => (u(), a("div", de, [
			o("header", et, [
				o("p", tt, f(p(x)("sessions.eyebrow")), 1),
				o("h2", E, f(p(x)("sessions.title")), 1),
				o("p", D, f(p(x)("sessions.desc")), 1)
			]),
			o("section", O, [o("header", k, [o("div", A, [o("h2", {
				ref_key: "parkEl",
				ref: q,
				class: "device-sessions-page__card-title",
				tabindex: "-1",
				"data-testid": "sessions-card-title"
			}, f(p(x)("sessions.cardTitle")), 513), !B.value && !V.value ? (u(), a("span", j, f(rt.value ? p(x)("sessions.truncated", { count: p(200) }) : p(x)("sessions.count", { count: C.value.length })), 1)) : i("", !0)]), o("div", M, [c(v, {
				variant: "ghost",
				size: "sm",
				"left-icon": "refresh",
				loading: B.value,
				disabled: K.value,
				"data-testid": "sessions-refresh",
				onClick: X
			}, {
				default: m(() => [s(f(p(x)("sessions.refresh")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"]), nt.value ? (u(), r(v, {
				key: 0,
				variant: "ghost",
				size: "sm",
				loading: U.value,
				disabled: K.value && !U.value,
				"data-testid": "sessions-revoke-others",
				onClick: ot
			}, {
				default: m(() => [s(f(p(x)("sessions.revokeAll")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"])) : i("", !0)])]), o("div", N, [B.value ? (u(), r(_, {
				key: 0,
				label: p(x)("sessions.loading")
			}, null, 8, ["label"])) : V.value ? (u(), r(g, {
				key: 1,
				icon: "alert",
				title: p(x)("sessions.loadErrorTitle"),
				description: V.value,
				role: "alert"
			}, {
				actions: m(() => [c(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "refresh",
					"data-testid": "sessions-retry",
					onClick: X
				}, {
					default: m(() => [s(f(p(x)("sessions.refresh")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : C.value.length === 0 ? (u(), r(g, {
				key: 2,
				icon: "monitor",
				title: p(x)("sessions.emptyTitle"),
				description: p(x)("sessions.emptyDescription")
			}, null, 8, ["title", "description"])) : (u(), a("ul", P, [(u(!0), a(t, null, re(C.value, (e) => (u(), a("li", {
				key: e.id,
				class: "session-item",
				"data-testid": "session-item"
			}, [
				o("div", F, [c(oe, { name: e.device_type === "tv" ? "tv" : "monitor" }, null, 8, ["name"])]),
				o("div", I, [o("span", L, [s(f(Q(e)) + " ", 1), e.current ? (u(), a("span", R, f(p(x)("sessions.thisDevice")), 1)) : i("", !0)]), $(e) ? (u(), a("span", z, f($(e)), 1)) : i("", !0)]),
				e.current ? i("", !0) : (u(), r(ie, {
					key: 0,
					name: "trash",
					size: "sm",
					class: "session-item__revoke",
					label: p(x)("sessions.revokeDevice", { device: Q(e) }),
					loading: H.value === e.id,
					disabled: K.value && H.value !== e.id,
					"data-testid": `session-revoke-${e.id}`,
					onClick: (t) => function(e) {
						W.value = {
							kind: "one",
							id: e
						};
					}(e.id)
				}, null, 8, [
					"label",
					"loading",
					"disabled",
					"data-testid",
					"onClick"
				]))
			]))), 128))]))])]),
			c(ae, {
				open: W.value !== null,
				message: at.value,
				"confirm-label": W.value?.kind === "others" ? p(x)("sessions.revokeAll") : p(x)("sessions.revoke"),
				danger: "",
				"onUpdate:open": st,
				onConfirm: ct
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), V = /* @__PURE__ */ e({ default: () => H }), H = /*#__PURE__*/ S(B, [["__scopeId", "data-v-dc4666c6"]]);
export { V as n, H as t };

//# sourceMappingURL=DeviceSessionsPage-opLQhEzS.js.map