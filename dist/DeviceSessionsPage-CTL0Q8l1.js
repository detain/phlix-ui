import { t as e } from "./rolldown-runtime-CGnMp29N.js";
import { t } from "./useApiBase-DXTBY90j.js";
import { t as n } from "./EmptyState-Cz57Fqfn.js";
import { t as r } from "./Spinner-Ddx9twB8.js";
import { t as i } from "./Button-Cw7aBDq5.js";
import { t as ee } from "./IconButton-V5CNsbhk.js";
import { t as te } from "./ConfirmDialog-DG4AvfRS.js";
import { d as ne, f as a } from "./messages-Ca6dwCDv.js";
import { t as re } from "./useToastStore-C4gUSEOn.js";
import { n as ie } from "./useMessages-ToYaSjFX.js";
import { r as o } from "./wireErrors-DvtBiFAE.js";
import { M as s, t as c } from "./client-BWfrGOLT.js";
import { Fragment as ae, computed as l, createBlock as u, createCommentVNode as d, createElementBlock as f, createElementVNode as p, createTextVNode as m, createVNode as h, defineComponent as g, inject as _, nextTick as oe, onMounted as se, openBlock as v, ref as y, renderList as ce, toDisplayString as b, unref as x, withCtx as S } from "vue";
// src/api/deviceSessions.ts
var C = "/api/v1/auth/sessions", w = class extends Error {
	constructor() {
		super("Malformed /api/v1/auth/sessions envelope: missing or non-array \"sessions\""), this.name = "MalformedSessionsEnvelopeError";
	}
};
async function le(e, t) {
	let n = (await new c({ baseUrl: e }).get(C, void 0, t))?.sessions;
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
	await new c({ baseUrl: e }).delete(`${C}/${encodeURIComponent(t)}`, n);
}
function ue(e) {
	return e instanceof s && e.status === 404;
}
// src/pages/DeviceSessionsPage.vue?vue&type=script&setup=true&lang.ts
var de = { class: "device-sessions-page" }, fe = { class: "device-sessions-page__head" }, pe = { class: "device-sessions-page__eyebrow" }, me = { class: "device-sessions-page__title" }, E = { class: "device-sessions-page__desc" }, D = { class: "device-sessions-page__card" }, O = { class: "device-sessions-page__card-header" }, k = { class: "device-sessions-page__card-heading" }, A = {
	key: 0,
	class: "device-sessions-page__count",
	"data-testid": "sessions-count"
}, j = { class: "device-sessions-page__card-actions" }, M = { class: "device-sessions-page__card-body" }, N = {
	key: 3,
	class: "session-list"
}, P = { class: "session-item__icon" }, F = { class: "session-item__info" }, I = { class: "session-item__label" }, L = {
	key: 0,
	class: "session-item__badge",
	"data-testid": "session-current-badge"
}, R = {
	key: 0,
	class: "session-item__meta"
}, z = /*@__PURE__*/ g({
	__name: "DeviceSessionsPage",
	setup(e) {
		let a = t(), s = re(), { t: c } = ie(), g = _("phlixConfig", null), C = y([]), z = y(!0), B = y(null), V = y(null), H = y(!1), U = y(null), W = l(() => C.value.filter((e) => !e.current)), he = l(() => W.value.length > 0), G = l(() => V.value !== null || H.value), ge = l(() => C.value.length >= 200), K = y(null);
		async function q() {
			z.value = !0, B.value = null;
			try {
				C.value = await le(a.value);
			} catch (e) {
				B.value = e instanceof w ? c("sessions.loadError") : o(e, c("sessions.loadError"), g?.locale);
			} finally {
				z.value = !1;
			}
		}
		async function J() {
			if (await q(), await oe(), typeof document > "u") return;
			let e = document.activeElement;
			e !== null && e !== document.body && e.isConnected || K.value?.focus();
		}
		function Y() {
			J();
		}
		function X(e) {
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
		function Z(e) {
			if (!e) return null;
			let t = /^\d{4}-\d{2}-\d{2}[ T](\d{2}):(\d{2})/.exec(e);
			return t ? `${t[1]}:${t[2]}` : null;
		}
		function Q(e) {
			return e.device_name ?? c("sessions.unknownDevice");
		}
		function _e(e) {
			return e.device_type === "tv" ? "tv" : "monitor";
		}
		function $(e) {
			let t = X(e.created_at), n = X(e.last_used_at), r = [];
			if (t && r.push(c("sessions.created", { date: t })), n) {
				let t = Z(e.last_used_at);
				r.push(t ? c("sessions.lastUsedAt", {
					date: n,
					time: t
				}) : c("sessions.lastUsed", { date: n }));
			}
			return r.join(" · ");
		}
		let ve = l(() => {
			let e = U.value;
			if (e?.kind === "others") return c("sessions.revokeAllConfirm", { count: W.value.length });
			let t = e ? C.value.find((t) => t.id === e.id) : void 0;
			return t ? c("sessions.revokeConfirmDevice", { device: Q(t) }) : c("sessions.revokeConfirm");
		});
		function ye(e) {
			U.value = {
				kind: "one",
				id: e
			};
		}
		function be() {
			U.value = { kind: "others" };
		}
		function xe(e) {
			e || (U.value = null);
		}
		async function Se() {
			let e = U.value;
			if (U.value = null, !e) return;
			if (e.kind === "one") {
				V.value = e.id;
				try {
					await T(a.value, e.id), s.success(c("sessions.revokeSuccess"));
				} catch (e) {
					s.error(o(e, c("sessions.revokeError"), g?.locale));
				} finally {
					V.value = null;
				}
				await J();
				return;
			}
			let t = W.value.map((e) => e.id);
			H.value = !0;
			let n = null;
			for (let e of t) {
				V.value = e;
				try {
					await T(a.value, e);
				} catch (e) {
					if (ue(e)) continue;
					n = e;
					break;
				}
			}
			V.value = null, H.value = !1, n === null ? s.success(c("sessions.revokeOthersSuccess", { count: t.length })) : s.error(o(n, c("sessions.revokeOthersError"), g?.locale)), await J();
		}
		return se(() => {
			q();
		}), (e, t) => (v(), f("div", de, [
			p("header", fe, [
				p("p", pe, b(x(c)("sessions.eyebrow")), 1),
				p("h2", me, b(x(c)("sessions.title")), 1),
				p("p", E, b(x(c)("sessions.desc")), 1)
			]),
			p("section", D, [p("header", O, [p("div", k, [p("h2", {
				ref_key: "parkEl",
				ref: K,
				class: "device-sessions-page__card-title",
				tabindex: "-1",
				"data-testid": "sessions-card-title"
			}, b(x(c)("sessions.cardTitle")), 513), !z.value && !B.value ? (v(), f("span", A, b(ge.value ? x(c)("sessions.truncated", { count: x(200) }) : x(c)("sessions.count", { count: C.value.length })), 1)) : d("", !0)]), p("div", j, [h(i, {
				variant: "ghost",
				size: "sm",
				"left-icon": "refresh",
				loading: z.value,
				disabled: G.value,
				"data-testid": "sessions-refresh",
				onClick: Y
			}, {
				default: S(() => [m(b(x(c)("sessions.refresh")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"]), he.value ? (v(), u(i, {
				key: 0,
				variant: "ghost",
				size: "sm",
				loading: H.value,
				disabled: G.value && !H.value,
				"data-testid": "sessions-revoke-others",
				onClick: be
			}, {
				default: S(() => [m(b(x(c)("sessions.revokeAll")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"])) : d("", !0)])]), p("div", M, [z.value ? (v(), u(r, {
				key: 0,
				label: x(c)("sessions.loading")
			}, null, 8, ["label"])) : B.value ? (v(), u(n, {
				key: 1,
				icon: "alert",
				title: x(c)("sessions.loadErrorTitle"),
				description: B.value
			}, {
				actions: S(() => [h(i, {
					variant: "solid",
					size: "sm",
					"left-icon": "refresh",
					"data-testid": "sessions-retry",
					onClick: Y
				}, {
					default: S(() => [m(b(x(c)("sessions.refresh")), 1)]),
					_: 1
				})]),
				_: 1
			}, 8, ["title", "description"])) : C.value.length === 0 ? (v(), u(n, {
				key: 2,
				icon: "monitor",
				title: x(c)("sessions.emptyTitle"),
				description: x(c)("sessions.emptyDescription")
			}, null, 8, ["title", "description"])) : (v(), f("ul", N, [(v(!0), f(ae, null, ce(C.value, (e) => (v(), f("li", {
				key: e.id,
				class: "session-item",
				"data-testid": "session-item"
			}, [
				p("div", P, [h(ne, { name: _e(e) }, null, 8, ["name"])]),
				p("div", F, [p("span", I, [m(b(Q(e)) + " ", 1), e.current ? (v(), f("span", L, b(x(c)("sessions.thisDevice")), 1)) : d("", !0)]), $(e) ? (v(), f("span", R, b($(e)), 1)) : d("", !0)]),
				e.current ? d("", !0) : (v(), u(ee, {
					key: 0,
					name: "trash",
					size: "sm",
					class: "session-item__revoke",
					label: x(c)("sessions.revokeDevice", { device: Q(e) }),
					loading: V.value === e.id,
					disabled: G.value && V.value !== e.id,
					"data-testid": `session-revoke-${e.id}`,
					onClick: (t) => ye(e.id)
				}, null, 8, [
					"label",
					"loading",
					"disabled",
					"data-testid",
					"onClick"
				]))
			]))), 128))]))])]),
			h(te, {
				open: U.value !== null,
				message: ve.value,
				"confirm-label": U.value?.kind === "others" ? x(c)("sessions.revokeAll") : x(c)("sessions.revoke"),
				danger: "",
				"onUpdate:open": xe,
				onConfirm: Se
			}, null, 8, [
				"open",
				"message",
				"confirm-label"
			])
		]));
	}
}), B = /* @__PURE__ */ e({ default: () => V }), V = /*#__PURE__*/ a(z, [["__scopeId", "data-v-1f6cb8e0"]]);
export { B as n, V as t };

//# sourceMappingURL=DeviceSessionsPage-CTL0Q8l1.js.map