import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as ee, createTextVNode as o, createVNode as s, defineComponent as c, inject as te, onMounted as ne, onUnmounted as re, openBlock as l, ref as u, renderList as ie, toDisplayString as d, unref as f, vModelSelect as p, watch as m, withCtx as h, withDirectives as g, withModifiers as ae } from "vue";
import { i as oe } from "./client-Gi6lB8DW.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { r as _ } from "./wireErrors-DEq1PSP-.js";
import { n as ce } from "./debounce-Cz3OzTuk.js";
import { t as v } from "./Badge-CU4oiu5A.js";
import { t as y } from "./Button-CvISsL1K.js";
import { t as le } from "./Skeleton-BYvmo4Wh.js";
import { t as b } from "./EmptyState-C0b6xKuh.js";
import { t as ue } from "./PageHint-KVXh9h1w.js";
import { t as x } from "./hubHelpLinks-D0zq6Fpj.js";
import { t as de } from "./Modal-D8eqothL.js";
import { t as S } from "./Input-BVLaI22y.js";
import { t as et } from "./useImageSrc-CaP_4WBe.js";
import { t as C } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/RequestsPage.vue?vue&type=script&setup=true&lang.ts
var tt = {
	class: "requests",
	"aria-labelledby": "requests-heading"
}, nt = { class: "requests__head" }, rt = {
	key: 0,
	class: "requests__skel"
}, it = { class: "requests__toolbar" }, at = { class: "requests__filter-group" }, ot = {
	key: 0,
	class: "requests__count",
	role: "status"
}, st = {
	key: 1,
	class: "requests__list"
}, ct = {
	class: "request-card__poster",
	"aria-hidden": "true"
}, lt = ["src", "alt"], ut = {
	key: 1,
	class: "request-card__poster-placeholder"
}, dt = { class: "request-card__body" }, en = { class: "request-card__title-row" }, tn = { class: "request-card__title" }, nn = { class: "request-card__badges" }, rn = { class: "request-card__meta" }, an = { class: "request-card__tmdb" }, on = {
	key: 0,
	class: "request-card__episode"
}, sn = { class: "request-card__date" }, cn = {
	key: 0,
	class: "request-card__rejection"
}, ln = { class: "request-card__actions" }, un = { class: "request-form__row" }, dn = { class: "request-form__field" }, er = { class: "request-form__field" }, tr = { class: "request-form__field" }, nr = { class: "request-form__field" }, rr = {
	key: 0,
	class: "request-form__row"
}, ir = { class: "request-form__field" }, w = { class: "request-form__field" }, T = "Couldn’t load requests", E = /*#__PURE__*/ C(/* @__PURE__ */ c({
	__name: "RequestsPage",
	props: { client: {} },
	setup(c) {
		let { imgSrc: C } = et(), E = te("phlixConfig", null), D = c.client ?? oe, O = se(), k = u([]), A = u(!0), j = u(null), M = u(!1), N = u("movie"), P = u(""), F = u(""), I = u(""), L = u(""), R = u(""), z = u(!1), B = u(null), V = u(null);
		m(P, (e) => {
			e !== "" && e !== null && (B.value = null);
		}), m(F, (e) => {
			e.trim() && (V.value = null);
		});
		let H = u(""), U = u(""), W = u("all"), G = ce((e) => {
			U.value = e.trim().toLowerCase();
		}, 500);
		m(H, (e) => G(e));
		let ar = t(() => U.value !== "" || W.value !== "all");
		function or() {
			G.cancel(), H.value = "", U.value = "", W.value = "all";
		}
		let sr = t(() => [...k.value].sort((e, t) => new Date(t.created_at).getTime() - new Date(e.created_at).getTime())), K = t(() => {
			let e = U.value, t = W.value;
			return sr.value.filter((n) => {
				let r = t === "all" || n.status === t, i = e === "" || n.title.toLowerCase().includes(e);
				return r && i;
			});
		}), q = 0;
		async function J(e = !1) {
			let t = ++q;
			e && (A.value = !0), j.value = null;
			try {
				let e = await D.get("/api/v1/me/requests");
				if (t !== q) return;
				k.value = e.requests ?? [];
			} catch (e) {
				if (t !== q) return;
				j.value = _(e, T, E?.locale), O.error(j.value);
			} finally {
				e && t === q && (A.value = !1);
			}
		}
		async function Y() {
			if (B.value = P.value === "" || P.value === null ? "TMDB ID is required." : null, V.value = F.value.trim() ? null : "Title is required.", !(B.value || V.value)) {
				z.value = !0;
				try {
					let e = {
						type: N.value,
						tmdb_id: Number(P.value),
						title: F.value.trim()
					};
					I.value.trim() && (e.poster_url = I.value.trim()), N.value === "series" && (L.value !== "" && (e.season = Number(L.value)), R.value !== "" && (e.episode = Number(R.value))), await D.post("/api/v1/me/requests", e), O.success("Request submitted."), X(), M.value = !1, await J();
				} catch (e) {
					O.error(_(e, "Couldn’t submit request.", E?.locale));
				} finally {
					z.value = !1;
				}
			}
		}
		async function cr(e) {
			try {
				await D.delete(`/api/v1/me/requests/${e}`), O.success("Request deleted."), await J();
			} catch (e) {
				O.error(_(e, "Couldn’t delete request.", E?.locale));
			}
		}
		function X() {
			N.value = "movie", P.value = "", F.value = "", I.value = "", L.value = "", R.value = "", B.value = null, V.value = null;
		}
		function Z(e) {
			return e === "series" ? {
				tone: "info",
				label: "Series"
			} : {
				tone: "accent",
				label: "Movie"
			};
		}
		let Q = {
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
		function $(e) {
			return function(e) {
				return Object.prototype.hasOwnProperty.call(Q, e);
			}(e) ? Q[e] : {
				tone: "neutral",
				label: e
			};
		}
		return ne(() => J(!0)), re(() => G.cancel()), (t, c) => (l(), i("section", tt, [
			a("header", nt, [c[13] ||= a("div", { class: "requests__head-text" }, [a("h1", {
				id: "requests-heading",
				class: "requests__title"
			}, "Media requests"), a("p", { class: "requests__subtitle" }, "Request movies or TV series to be added to your library.")], -1), s(y, {
				variant: "solid",
				size: "sm",
				onClick: c[0] ||= (e) => M.value = !0
			}, {
				default: h(() => [...c[12] ||= [o("New request", -1)]]),
				_: 1
			})]),
			s(ue, {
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
			A.value ? (l(), i("div", rt, [s(le, {
				variant: "text",
				lines: 6
			})])) : j.value ? (l(), n(b, {
				key: 1,
				icon: "alert",
				title: T,
				description: j.value && j.value !== T ? j.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [s(y, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[1] ||= (e) => J(!0)
				}, {
					default: h(() => [...c[15] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : k.value.length === 0 ? (l(), n(b, {
				key: 2,
				icon: "film",
				title: "No requests yet",
				description: "Movies or series you request will appear here."
			})) : (l(), i(e, { key: 3 }, [a("div", it, [
				s(S, {
					modelValue: H.value,
					"onUpdate:modelValue": c[2] ||= (e) => H.value = e,
					class: "requests__search",
					label: "Search requests",
					type: "search",
					dir: "auto",
					placeholder: "Filter by title…"
				}, null, 8, ["modelValue"]),
				a("div", at, [c[17] ||= a("label", {
					class: "requests__filter-label",
					for: "requests-status"
				}, "Status", -1), g(a("select", {
					id: "requests-status",
					"onUpdate:modelValue": c[3] ||= (e) => W.value = e,
					class: "requests__filter"
				}, [...c[16] ||= [ee("<option value=\"all\" data-v-45f27eca>All</option><option value=\"pending\" data-v-45f27eca>Pending</option><option value=\"approved\" data-v-45f27eca>Approved</option><option value=\"available\" data-v-45f27eca>Available</option><option value=\"rejected\" data-v-45f27eca>Rejected</option>", 5)]], 512), [[p, W.value]])]),
				ar.value ? (l(), i("p", ot, d(K.value.length.toLocaleString()) + " of " + d(k.value.length.toLocaleString()) + " shown ", 1)) : r("", !0)
			]), K.value.length === 0 ? (l(), n(b, {
				key: 0,
				icon: "search",
				title: "No matching requests",
				description: "Nothing matches your search or filter. Try clearing them."
			}, {
				actions: h(() => [s(y, {
					variant: "ghost",
					size: "sm",
					onClick: or
				}, {
					default: h(() => [...c[18] ||= [o("Clear filters", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (l(), i("div", st, [(l(!0), i(e, null, ie(K.value, (e) => (l(), i("article", {
				key: e.id,
				class: "request-card"
			}, [
				a("div", ct, [e.poster_url ? (l(), i("img", {
					key: 0,
					src: f(C)(e.poster_url),
					alt: e.title,
					class: "request-card__poster-img",
					loading: "lazy"
				}, null, 8, lt)) : (l(), i("div", ut, [...c[19] ||= [a("svg", {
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
				a("div", dt, [
					a("div", en, [a("h2", tn, d(e.title), 1), a("div", nn, [s(v, { tone: Z(e.type).tone }, {
						default: h(() => [o(d(Z(e.type).label), 1)]),
						_: 2
					}, 1032, ["tone"]), s(v, { tone: $(e.status).tone }, {
						default: h(() => [o(d($(e.status).label), 1)]),
						_: 2
					}, 1032, ["tone"])])]),
					a("div", rn, [
						a("span", an, "TMDB " + d(e.tmdb_id), 1),
						e.type === "series" ? (l(), i("span", on, " S" + d(String(e.season).padStart(2, "0")) + "E" + d(String(e.episode).padStart(2, "0")), 1)) : r("", !0),
						a("span", sn, "Submitted " + d(function(e) {
							return new Date(e).toLocaleString();
						}(e.created_at)), 1)
					]),
					e.status === "rejected" && e.rejection_reason ? (l(), i("p", cn, d(e.rejection_reason), 1)) : r("", !0)
				]),
				a("div", ln, [s(y, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Delete request for ${e.title}`,
					onClick: (t) => cr(e.id)
				}, {
					default: h(() => [...c[20] ||= [o(" Delete ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])
			]))), 128))]))], 64)),
			s(de, {
				modelValue: M.value,
				"onUpdate:modelValue": c[11] ||= (e) => M.value = e,
				title: "New media request",
				size: "md",
				onClose: X
			}, {
				footer: h(() => [s(y, {
					variant: "ghost",
					size: "sm",
					onClick: c[10] ||= (e) => {
						M.value = !1, X();
					}
				}, {
					default: h(() => [...c[23] ||= [o(" Cancel ", -1)]]),
					_: 1
				}), s(y, {
					variant: "solid",
					size: "sm",
					loading: z.value,
					onClick: Y
				}, {
					default: h(() => [...c[24] ||= [o(" Submit request ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("form", {
					class: "request-form",
					onSubmit: ae(Y, ["prevent"])
				}, [
					a("div", un, [a("div", dn, [c[22] ||= a("label", {
						class: "request-form__label",
						for: "req-type"
					}, "Type", -1), g(a("select", {
						id: "req-type",
						"onUpdate:modelValue": c[4] ||= (e) => N.value = e,
						class: "request-form__select"
					}, [...c[21] ||= [a("option", { value: "movie" }, "Movie", -1), a("option", { value: "series" }, "TV series", -1)]], 512), [[p, N.value]])]), a("div", er, [s(S, {
						modelValue: P.value,
						"onUpdate:modelValue": c[5] ||= (e) => P.value = e,
						label: "TMDB ID",
						type: "number",
						placeholder: "e.g. 550",
						min: 1,
						error: B.value
					}, null, 8, ["modelValue", "error"])])]),
					a("div", tr, [s(S, {
						modelValue: F.value,
						"onUpdate:modelValue": c[6] ||= (e) => F.value = e,
						label: "Title",
						type: "text",
						dir: "auto",
						placeholder: "e.g. The Matrix",
						error: V.value
					}, null, 8, ["modelValue", "error"])]),
					a("div", nr, [s(S, {
						modelValue: I.value,
						"onUpdate:modelValue": c[7] ||= (e) => I.value = e,
						label: "Poster URL (optional)",
						type: "text",
						placeholder: "https://image.tmdb.org/t/p/w500/..."
					}, null, 8, ["modelValue"])]),
					N.value === "series" ? (l(), i("div", rr, [a("div", ir, [s(S, {
						modelValue: L.value,
						"onUpdate:modelValue": c[8] ||= (e) => L.value = e,
						label: "Season",
						type: "number",
						placeholder: "e.g. 1",
						min: 1
					}, null, 8, ["modelValue"])]), a("div", w, [s(S, {
						modelValue: R.value,
						"onUpdate:modelValue": c[9] ||= (e) => R.value = e,
						label: "Episode",
						type: "number",
						placeholder: "e.g. 1",
						min: 1
					}, null, 8, ["modelValue"])])])) : r("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-45f27eca"]]);
export { E as default };

//# sourceMappingURL=RequestsPage-DEMq8usV.js.map