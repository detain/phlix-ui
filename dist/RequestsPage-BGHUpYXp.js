import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as ee, createTextVNode as o, createVNode as s, defineComponent as c, inject as te, onMounted as ne, onUnmounted as re, openBlock as l, ref as u, renderList as ie, toDisplayString as d, unref as f, vModelSelect as p, watch as m, withCtx as h, withDirectives as g, withModifiers as ae } from "vue";
import { i as oe } from "./client-atArSQuh.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { r as ce } from "./useProfileStore-BftxzT9w.js";
import { r as _ } from "./wireErrors-C8rdHvcP.js";
import { n as le } from "./debounce-Cz3OzTuk.js";
import { t as v } from "./Badge-CU4oiu5A.js";
import { t as y } from "./Button-CvISsL1K.js";
import { t as ue } from "./Skeleton-BYvmo4Wh.js";
import { t as b } from "./EmptyState-C6OX1yXY.js";
import { t as de } from "./PageHint-CmS4_z9e.js";
import { t as x } from "./hubHelpLinks-D0zq6Fpj.js";
import { t as et } from "./Modal-A9ByWEK8.js";
import { t as tt } from "./ConfirmDialog-BA6E4RIP.js";
import { t as S } from "./Input-CyO2BmwZ.js";
import { t as nt } from "./useImageSrc-CaP_4WBe.js";
import { t as C } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/RequestsPage.vue?vue&type=script&setup=true&lang.ts
var rt = {
	class: "requests",
	"aria-labelledby": "requests-heading"
}, it = { class: "requests__head" }, at = {
	key: 0,
	class: "requests__skel"
}, ot = { class: "requests__toolbar" }, st = { class: "requests__filter-group" }, ct = {
	key: 0,
	class: "requests__count",
	role: "status"
}, lt = {
	key: 1,
	class: "requests__list"
}, ut = {
	class: "request-card__poster",
	"aria-hidden": "true"
}, dt = ["src", "alt"], en = {
	key: 1,
	class: "request-card__poster-placeholder"
}, tn = { class: "request-card__body" }, nn = { class: "request-card__title-row" }, rn = { class: "request-card__title" }, an = { class: "request-card__badges" }, on = { class: "request-card__meta" }, sn = { class: "request-card__tmdb" }, cn = {
	key: 0,
	class: "request-card__episode"
}, ln = { class: "request-card__date" }, un = {
	key: 0,
	class: "request-card__rejection"
}, dn = { class: "request-card__actions" }, er = { class: "request-form__row" }, tr = { class: "request-form__field" }, nr = { class: "request-form__field" }, rr = { class: "request-form__field" }, ir = { class: "request-form__field" }, ar = {
	key: 0,
	class: "request-form__row"
}, or = { class: "request-form__field" }, sr = { class: "request-form__field" }, w = "Couldn’t load requests", T = /*#__PURE__*/ C(/* @__PURE__ */ c({
	__name: "RequestsPage",
	props: { client: {} },
	setup(c) {
		let { imgSrc: C } = nt(), T = te("phlixConfig", null), E = c.client ?? oe, D = se(), cr = ce(), O = u([]), k = u(!0), A = u(null), j = u(!1), M = u("movie"), N = u(""), P = u(""), F = u(""), I = u(""), L = u(""), R = u(!1), z = u(null), B = u(null);
		m(N, (e) => {
			e !== "" && e !== null && (z.value = null);
		}), m(P, (e) => {
			e.trim() && (B.value = null);
		});
		let V = u(""), H = u(""), U = u("all"), W = le((e) => {
			H.value = e.trim().toLowerCase();
		}, 500);
		m(V, (e) => W(e));
		let lr = t(() => H.value !== "" || U.value !== "all");
		function ur() {
			W.cancel(), V.value = "", H.value = "", U.value = "all";
		}
		let dr = t(() => [...O.value].sort((e, t) => new Date(t.created_at).getTime() - new Date(e.created_at).getTime())), G = t(() => {
			let e = H.value, t = U.value;
			return dr.value.filter((n) => {
				let r = t === "all" || n.status === t, i = e === "" || n.title.toLowerCase().includes(e);
				return r && i;
			});
		}), K = 0;
		async function q(e = !1) {
			let t = ++K;
			e && (k.value = !0), A.value = null;
			try {
				let e = await E.get("/api/v1/me/requests");
				if (t !== K) return;
				O.value = e.requests ?? [];
			} catch (e) {
				if (t !== K) return;
				A.value = _(e, w, T?.locale), D.error(A.value);
			} finally {
				e && t === K && (k.value = !1);
			}
		}
		async function J() {
			if (z.value = N.value === "" || N.value === null ? "TMDB ID is required." : null, B.value = P.value.trim() ? null : "Title is required.", !(z.value || B.value)) {
				R.value = !0;
				try {
					let e = {
						type: M.value,
						tmdb_id: Number(N.value),
						title: P.value.trim()
					};
					F.value.trim() && (e.poster_url = F.value.trim()), M.value === "series" && (I.value !== "" && (e.season = Number(I.value)), L.value !== "" && (e.episode = Number(L.value))), await E.post("/api/v1/me/requests", e), D.success("Request submitted."), Z(), j.value = !1, await q();
				} catch (e) {
					D.error(_(e, "Couldn’t submit request.", T?.locale));
				} finally {
					R.value = !1;
				}
			}
		}
		let Y = u(null), X = u(/* @__PURE__ */ new Set());
		function ei(e) {
			e || (Y.value = null);
		}
		async function ti() {
			let e = Y.value;
			if (!(e === null || X.value.has(e.id))) {
				X.value = new Set(X.value).add(e.id);
				try {
					await E.delete(`/api/v1/me/requests/${e.id}`), D.success("Request deleted."), await q();
				} catch (e) {
					D.error(_(e, "Couldn’t delete request.", T?.locale));
				} finally {
					let t = new Set(X.value);
					t.delete(e.id), X.value = t;
				}
			}
		}
		function Z() {
			M.value = "movie", N.value = "", P.value = "", F.value = "", I.value = "", L.value = "", z.value = null, B.value = null;
		}
		function Q(e) {
			return e === "series" ? {
				tone: "info",
				label: "Series"
			} : {
				tone: "accent",
				label: "Movie"
			};
		}
		let $ = {
			pending: {
				tone: "warning",
				label: "Pending"
			},
			approved: {
				tone: "info",
				label: "Approved"
			},
			available: {
				tone: "success",
				label: "Available"
			},
			rejected: {
				tone: "error",
				label: "Rejected"
			}
		};
		function ni(e) {
			return function(e) {
				return Object.prototype.hasOwnProperty.call($, e);
			}(e) ? $[e] : {
				tone: "neutral",
				label: e
			};
		}
		return ne(() => q(!0)), m(() => cr.epoch, () => void q(!0)), re(() => W.cancel()), (t, c) => (l(), i("section", rt, [
			a("header", it, [c[13] ||= a("div", { class: "requests__head-text" }, [a("h1", {
				id: "requests-heading",
				class: "requests__title"
			}, "Media requests"), a("p", { class: "requests__subtitle" }, "Request movies or TV series to be added to your library.")], -1), s(y, {
				variant: "solid",
				size: "sm",
				onClick: c[0] ||= (e) => j.value = !0
			}, {
				default: h(() => [...c[12] ||= [o("New request", -1)]]),
				_: 1
			})]),
			s(de, {
				links: f(x).requests.links,
				details: f(x).requests.details
			}, {
				default: h(() => [...c[14] ||= [
					o(" Ask a server owner to add a specific movie or show. ", -1),
					a("strong", null, "New request", -1),
					o(" takes the title and its TMDB id; a request moves from Pending to Approved or Rejected as the owner acts on it. Requesting something does not download it. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			k.value ? (l(), i("div", at, [s(ue, {
				variant: "text",
				lines: 6
			})])) : A.value ? (l(), n(b, {
				key: 1,
				icon: "alert",
				title: w,
				description: A.value && A.value !== w ? A.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [s(y, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[1] ||= (e) => q(!0)
				}, {
					default: h(() => [...c[15] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : O.value.length === 0 ? (l(), n(b, {
				key: 2,
				icon: "film",
				title: "No requests yet",
				description: "Movies or series you request will appear here."
			})) : (l(), i(e, { key: 3 }, [a("div", ot, [
				s(S, {
					modelValue: V.value,
					"onUpdate:modelValue": c[2] ||= (e) => V.value = e,
					class: "requests__search",
					label: "Search requests",
					type: "search",
					dir: "auto",
					placeholder: "Filter by title…"
				}, null, 8, ["modelValue"]),
				a("div", st, [c[17] ||= a("label", {
					class: "requests__filter-label",
					for: "requests-status"
				}, "Status", -1), g(a("select", {
					id: "requests-status",
					"onUpdate:modelValue": c[3] ||= (e) => U.value = e,
					class: "requests__filter"
				}, [...c[16] ||= [ee("<option value=\"all\" data-v-35a4de3b>All</option><option value=\"pending\" data-v-35a4de3b>Pending</option><option value=\"approved\" data-v-35a4de3b>Approved</option><option value=\"available\" data-v-35a4de3b>Available</option><option value=\"rejected\" data-v-35a4de3b>Rejected</option>", 5)]], 512), [[p, U.value]])]),
				lr.value ? (l(), i("p", ct, d(G.value.length.toLocaleString()) + " of " + d(O.value.length.toLocaleString()) + " shown ", 1)) : r("", !0)
			]), G.value.length === 0 ? (l(), n(b, {
				key: 0,
				icon: "search",
				title: "No matching requests",
				description: "Nothing matches your search or filter. Try clearing them."
			}, {
				actions: h(() => [s(y, {
					variant: "ghost",
					size: "sm",
					onClick: ur
				}, {
					default: h(() => [...c[18] ||= [o("Clear filters", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (l(), i("div", lt, [(l(!0), i(e, null, ie(G.value, (e) => (l(), i("article", {
				key: e.id,
				class: "request-card"
			}, [
				a("div", ut, [e.poster_url ? (l(), i("img", {
					key: 0,
					src: f(C)(e.poster_url),
					alt: e.title,
					class: "request-card__poster-img",
					loading: "lazy"
				}, null, 8, dt)) : (l(), i("div", en, [...c[19] ||= [a("svg", {
					viewBox: "0 0 24 24",
					fill: "none",
					stroke: "currentColor",
					"stroke-width": "1.5",
					"aria-hidden": "true"
				}, [
					a("rect", {
						x: "3",
						y: "3",
						width: "18",
						height: "18",
						rx: "2"
					}),
					a("circle", {
						cx: "8.5",
						cy: "8.5",
						r: "1.5"
					}),
					a("path", { d: "M21 15l-5-5L5 21" })
				], -1)]]))]),
				a("div", tn, [
					a("div", nn, [a("h2", rn, d(e.title), 1), a("div", an, [s(v, { tone: Q(e.type).tone }, {
						default: h(() => [o(d(Q(e.type).label), 1)]),
						_: 2
					}, 1032, ["tone"]), s(v, { tone: ni(e.status).tone }, {
						default: h(() => [o(d(ni(e.status).label), 1)]),
						_: 2
					}, 1032, ["tone"])])]),
					a("div", on, [
						a("span", sn, "TMDB " + d(e.tmdb_id), 1),
						e.type === "series" ? (l(), i("span", cn, " S" + d(String(e.season).padStart(2, "0")) + "E" + d(String(e.episode).padStart(2, "0")), 1)) : r("", !0),
						a("span", ln, "Submitted " + d(function(e) {
							return new Date(e).toLocaleString();
						}(e.created_at)), 1)
					]),
					e.status === "rejected" && e.rejection_reason ? (l(), i("p", un, d(e.rejection_reason), 1)) : r("", !0)
				]),
				a("div", dn, [s(y, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Delete request for ${e.title}`,
					loading: X.value.has(e.id),
					onClick: (t) => function(e) {
						Y.value = e;
					}(e)
				}, {
					default: h(() => [...c[20] ||= [o(" Delete ", -1)]]),
					_: 1
				}, 8, [
					"aria-label",
					"loading",
					"onClick"
				])])
			]))), 128))]))], 64)),
			s(et, {
				modelValue: j.value,
				"onUpdate:modelValue": c[11] ||= (e) => j.value = e,
				title: "New media request",
				size: "md",
				onClose: Z
			}, {
				footer: h(() => [s(y, {
					variant: "ghost",
					size: "sm",
					onClick: c[10] ||= (e) => {
						j.value = !1, Z();
					}
				}, {
					default: h(() => [...c[23] ||= [o(" Cancel ", -1)]]),
					_: 1
				}), s(y, {
					variant: "solid",
					size: "sm",
					loading: R.value,
					onClick: J
				}, {
					default: h(() => [...c[24] ||= [o(" Submit request ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("form", {
					class: "request-form",
					onSubmit: ae(J, ["prevent"])
				}, [
					a("div", er, [a("div", tr, [c[22] ||= a("label", {
						class: "request-form__label",
						for: "req-type"
					}, "Type", -1), g(a("select", {
						id: "req-type",
						"onUpdate:modelValue": c[4] ||= (e) => M.value = e,
						class: "request-form__select"
					}, [...c[21] ||= [a("option", { value: "movie" }, "Movie", -1), a("option", { value: "series" }, "TV series", -1)]], 512), [[p, M.value]])]), a("div", nr, [s(S, {
						modelValue: N.value,
						"onUpdate:modelValue": c[5] ||= (e) => N.value = e,
						label: "TMDB ID",
						type: "number",
						placeholder: "e.g. 550",
						min: 1,
						error: z.value
					}, null, 8, ["modelValue", "error"])])]),
					a("div", rr, [s(S, {
						modelValue: P.value,
						"onUpdate:modelValue": c[6] ||= (e) => P.value = e,
						label: "Title",
						type: "text",
						dir: "auto",
						placeholder: "e.g. The Matrix",
						error: B.value
					}, null, 8, ["modelValue", "error"])]),
					a("div", ir, [s(S, {
						modelValue: F.value,
						"onUpdate:modelValue": c[7] ||= (e) => F.value = e,
						label: "Poster URL (optional)",
						type: "text",
						placeholder: "https://image.tmdb.org/t/p/w500/..."
					}, null, 8, ["modelValue"])]),
					M.value === "series" ? (l(), i("div", ar, [a("div", or, [s(S, {
						modelValue: I.value,
						"onUpdate:modelValue": c[8] ||= (e) => I.value = e,
						label: "Season",
						type: "number",
						placeholder: "e.g. 1",
						min: 1
					}, null, 8, ["modelValue"])]), a("div", sr, [s(S, {
						modelValue: L.value,
						"onUpdate:modelValue": c[9] ||= (e) => L.value = e,
						label: "Episode",
						type: "number",
						placeholder: "e.g. 1",
						min: 1
					}, null, 8, ["modelValue"])])])) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"]),
			s(tt, {
				open: Y.value !== null,
				message: "This request is deleted immediately and cannot be undone.",
				"confirm-label": "Delete request",
				danger: "",
				"onUpdate:open": ei,
				onConfirm: ti
			}, null, 8, ["open"])
		]));
	}
}), [["__scopeId", "data-v-35a4de3b"]]);
export { T as default };

//# sourceMappingURL=RequestsPage-BGHUpYXp.js.map