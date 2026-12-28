import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as ee, createTextVNode as o, createVNode as s, defineComponent as c, inject as te, onMounted as ne, onUnmounted as re, openBlock as l, ref as u, renderList as ie, toDisplayString as d, unref as f, vModelSelect as p, watch as ae, withCtx as m, withDirectives as h, withModifiers as oe } from "vue";
import { i as se } from "./client-BG7cRzUF.js";
import { t as ce } from "./useToastStore-C-q9iRWV.js";
import { r as g } from "./wireErrors-C6wuD2F7.js";
import { n as le } from "./debounce-Cz3OzTuk.js";
import { t as _ } from "./Badge-CS9ZZWvN.js";
import { t as v } from "./Button-NYKBtkzu.js";
import { t as ue } from "./Skeleton-BVcWFcX5.js";
import { t as y } from "./EmptyState-CJL3Q2sF.js";
import { t as de } from "./PageHint-C96kUqbP.js";
import { t as b } from "./hubHelpLinks-D0zq6Fpj.js";
import { t as et } from "./Modal-DnWhqiEY.js";
import { t as x } from "./Input-BTnYdTr_.js";
import { t as tt } from "./useImageSrc-CaP_4WBe.js";
import { f as S } from "./messages-1Ug7UduQ.js";
// src/pages/RequestsPage.vue?vue&type=script&setup=true&lang.ts
var nt = {
	class: "requests",
	"aria-labelledby": "requests-heading"
}, rt = { class: "requests__head" }, it = {
	key: 0,
	class: "requests__skel"
}, at = { class: "requests__toolbar" }, ot = { class: "requests__filter-group" }, st = {
	key: 0,
	class: "requests__count",
	role: "status"
}, ct = {
	key: 1,
	class: "requests__list"
}, lt = {
	class: "request-card__poster",
	"aria-hidden": "true"
}, ut = ["src", "alt"], dt = {
	key: 1,
	class: "request-card__poster-placeholder"
}, en = { class: "request-card__body" }, tn = { class: "request-card__title-row" }, nn = { class: "request-card__title" }, rn = { class: "request-card__badges" }, C = { class: "request-card__meta" }, w = { class: "request-card__tmdb" }, T = {
	key: 0,
	class: "request-card__episode"
}, E = { class: "request-card__date" }, an = {
	key: 0,
	class: "request-card__rejection"
}, on = { class: "request-card__actions" }, sn = { class: "request-form__row" }, cn = { class: "request-form__field" }, ln = { class: "request-form__field" }, un = { class: "request-form__field" }, dn = { class: "request-form__field" }, D = {
	key: 0,
	class: "request-form__row"
}, er = { class: "request-form__field" }, tr = { class: "request-form__field" }, O = "Couldn’t load requests", k = /*#__PURE__*/ S(/* @__PURE__ */ c({
	__name: "RequestsPage",
	props: { client: {} },
	setup(c) {
		let { imgSrc: S } = tt(), k = te("phlixConfig", null), A = c.client ?? se, j = ce(), M = u([]), N = u(!0), P = u(null), F = u(!1), I = u("movie"), L = u(""), R = u(""), z = u(""), B = u(""), V = u(""), H = u(!1), U = u(""), W = u(""), G = u("all"), K = le((e) => {
			W.value = e.trim().toLowerCase();
		}, 500);
		ae(U, (e) => K(e));
		let nr = t(() => W.value !== "" || G.value !== "all");
		function rr() {
			K.cancel(), U.value = "", W.value = "", G.value = "all";
		}
		let ir = t(() => [...M.value].sort((e, t) => new Date(t.created_at).getTime() - new Date(e.created_at).getTime())), q = t(() => {
			let e = W.value, t = G.value;
			return ir.value.filter((n) => {
				let r = t === "all" || n.status === t, i = e === "" || n.title.toLowerCase().includes(e);
				return r && i;
			});
		}), J = 0;
		async function Y(e = !1) {
			let t = ++J;
			e && (N.value = !0), P.value = null;
			try {
				let e = await A.get("/api/v1/me/requests");
				if (t !== J) return;
				M.value = e.requests ?? [];
			} catch (e) {
				if (t !== J) return;
				P.value = g(e, O, k?.locale), j.error(P.value);
			} finally {
				e && t === J && (N.value = !1);
			}
		}
		async function X() {
			if (L.value && R.value.trim()) {
				H.value = !0;
				try {
					let e = {
						type: I.value,
						tmdb_id: Number(L.value),
						title: R.value.trim()
					};
					z.value.trim() && (e.poster_url = z.value.trim()), I.value === "series" && (B.value !== "" && (e.season = Number(B.value)), V.value !== "" && (e.episode = Number(V.value))), await A.post("/api/v1/me/requests", e), j.success("Request submitted."), Z(), F.value = !1, await Y();
				} catch (e) {
					j.error(g(e, "Couldn’t submit request.", k?.locale));
				} finally {
					H.value = !1;
				}
			}
		}
		async function ar(e) {
			try {
				await A.delete(`/api/v1/me/requests/${e}`), j.success("Request deleted."), await Y();
			} catch (e) {
				j.error(g(e, "Couldn’t delete request.", k?.locale));
			}
		}
		function Z() {
			I.value = "movie", L.value = "", R.value = "", z.value = "", B.value = "", V.value = "";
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
		function $(e) {
			switch (e) {
				case "pending": return {
					tone: "warning",
					label: "Pending"
				};
				case "approved": return {
					tone: "info",
					label: "Approved"
				};
				case "available": return {
					tone: "success",
					label: "Available"
				};
				case "rejected": return {
					tone: "error",
					label: "Rejected"
				};
				default: return {
					tone: "neutral",
					label: e
				};
			}
		}
		return ne(() => Y(!0)), re(() => K.cancel()), (t, c) => (l(), i("section", nt, [
			a("header", rt, [c[13] ||= a("div", { class: "requests__head-text" }, [a("h1", {
				id: "requests-heading",
				class: "requests__title"
			}, "Media requests"), a("p", { class: "requests__subtitle" }, "Request movies or TV series to be added to your library.")], -1), s(v, {
				variant: "solid",
				size: "sm",
				onClick: c[0] ||= (e) => F.value = !0
			}, {
				default: m(() => [...c[12] ||= [o("New request", -1)]]),
				_: 1
			})]),
			s(de, {
				links: f(b).requests.links,
				details: f(b).requests.details
			}, {
				default: m(() => [...c[14] ||= [
					o(" Ask a server owner to add a specific movie or show. ", -1),
					a("strong", null, "New request", -1),
					o(" takes the title and its TMDB id; a request moves from Pending to Approved or Rejected as the owner acts on it. Requesting something does not download it. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			N.value ? (l(), i("div", it, [s(ue, {
				variant: "text",
				lines: 6
			})])) : P.value ? (l(), n(y, {
				key: 1,
				icon: "alert",
				title: O,
				description: P.value && P.value !== O ? P.value : void 0,
				role: "alert"
			}, {
				actions: m(() => [s(v, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[1] ||= (e) => Y(!0)
				}, {
					default: m(() => [...c[15] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : M.value.length === 0 ? (l(), n(y, {
				key: 2,
				icon: "film",
				title: "No requests yet",
				description: "Movies or series you request will appear here."
			})) : (l(), i(e, { key: 3 }, [a("div", at, [
				s(x, {
					modelValue: U.value,
					"onUpdate:modelValue": c[2] ||= (e) => U.value = e,
					class: "requests__search",
					label: "Search requests",
					type: "search",
					dir: "auto",
					placeholder: "Filter by title…"
				}, null, 8, ["modelValue"]),
				a("div", ot, [c[17] ||= a("label", {
					class: "requests__filter-label",
					for: "requests-status"
				}, "Status", -1), h(a("select", {
					id: "requests-status",
					"onUpdate:modelValue": c[3] ||= (e) => G.value = e,
					class: "requests__filter"
				}, [...c[16] ||= [ee("<option value=\"all\" data-v-6404f20a>All</option><option value=\"pending\" data-v-6404f20a>Pending</option><option value=\"approved\" data-v-6404f20a>Approved</option><option value=\"available\" data-v-6404f20a>Available</option><option value=\"rejected\" data-v-6404f20a>Rejected</option>", 5)]], 512), [[p, G.value]])]),
				nr.value ? (l(), i("p", st, d(q.value.length.toLocaleString()) + " of " + d(M.value.length.toLocaleString()) + " shown ", 1)) : r("", !0)
			]), q.value.length === 0 ? (l(), n(y, {
				key: 0,
				icon: "search",
				title: "No matching requests",
				description: "Nothing matches your search or filter. Try clearing them."
			}, {
				actions: m(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: rr
				}, {
					default: m(() => [...c[18] ||= [o("Clear filters", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (l(), i("div", ct, [(l(!0), i(e, null, ie(q.value, (e) => (l(), i("article", {
				key: e.id,
				class: "request-card"
			}, [
				a("div", lt, [e.poster_url ? (l(), i("img", {
					key: 0,
					src: f(S)(e.poster_url),
					alt: e.title,
					class: "request-card__poster-img",
					loading: "lazy"
				}, null, 8, ut)) : (l(), i("div", dt, [...c[19] ||= [a("svg", {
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
				a("div", en, [
					a("div", tn, [a("h2", nn, d(e.title), 1), a("div", rn, [s(_, { tone: Q(e.type).tone }, {
						default: m(() => [o(d(Q(e.type).label), 1)]),
						_: 2
					}, 1032, ["tone"]), s(_, { tone: $(e.status).tone }, {
						default: m(() => [o(d($(e.status).label), 1)]),
						_: 2
					}, 1032, ["tone"])])]),
					a("div", C, [
						a("span", w, "TMDB " + d(e.tmdb_id), 1),
						e.type === "series" ? (l(), i("span", T, " S" + d(String(e.season).padStart(2, "0")) + "E" + d(String(e.episode).padStart(2, "0")), 1)) : r("", !0),
						a("span", E, "Submitted " + d(function(e) {
							return new Date(e).toLocaleString();
						}(e.created_at)), 1)
					]),
					e.status === "rejected" && e.rejection_reason ? (l(), i("p", an, d(e.rejection_reason), 1)) : r("", !0)
				]),
				a("div", on, [s(v, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Delete request for ${e.title}`,
					onClick: (t) => ar(e.id)
				}, {
					default: m(() => [...c[20] ||= [o(" Delete ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])
			]))), 128))]))], 64)),
			s(et, {
				modelValue: F.value,
				"onUpdate:modelValue": c[11] ||= (e) => F.value = e,
				title: "New media request",
				size: "md",
				onClose: Z
			}, {
				footer: m(() => [s(v, {
					variant: "ghost",
					size: "sm",
					onClick: c[10] ||= (e) => {
						F.value = !1, Z();
					}
				}, {
					default: m(() => [...c[23] ||= [o(" Cancel ", -1)]]),
					_: 1
				}), s(v, {
					variant: "solid",
					size: "sm",
					disabled: !L.value || !R.value.trim() || H.value,
					loading: H.value,
					onClick: X
				}, {
					default: m(() => [...c[24] ||= [o(" Submit request ", -1)]]),
					_: 1
				}, 8, ["disabled", "loading"])]),
				default: m(() => [a("form", {
					class: "request-form",
					onSubmit: oe(X, ["prevent"])
				}, [
					a("div", sn, [a("div", cn, [c[22] ||= a("label", {
						class: "request-form__label",
						for: "req-type"
					}, "Type", -1), h(a("select", {
						id: "req-type",
						"onUpdate:modelValue": c[4] ||= (e) => I.value = e,
						class: "request-form__select"
					}, [...c[21] ||= [a("option", { value: "movie" }, "Movie", -1), a("option", { value: "series" }, "TV series", -1)]], 512), [[p, I.value]])]), a("div", ln, [s(x, {
						modelValue: L.value,
						"onUpdate:modelValue": c[5] ||= (e) => L.value = e,
						label: "TMDB ID",
						type: "number",
						placeholder: "e.g. 550",
						min: 1
					}, null, 8, ["modelValue"])])]),
					a("div", un, [s(x, {
						modelValue: R.value,
						"onUpdate:modelValue": c[6] ||= (e) => R.value = e,
						label: "Title",
						type: "text",
						dir: "auto",
						placeholder: "e.g. The Matrix"
					}, null, 8, ["modelValue"])]),
					a("div", dn, [s(x, {
						modelValue: z.value,
						"onUpdate:modelValue": c[7] ||= (e) => z.value = e,
						label: "Poster URL (optional)",
						type: "text",
						placeholder: "https://image.tmdb.org/t/p/w500/..."
					}, null, 8, ["modelValue"])]),
					I.value === "series" ? (l(), i("div", D, [a("div", er, [s(x, {
						modelValue: B.value,
						"onUpdate:modelValue": c[8] ||= (e) => B.value = e,
						label: "Season",
						type: "number",
						placeholder: "e.g. 1",
						min: 1
					}, null, 8, ["modelValue"])]), a("div", tr, [s(x, {
						modelValue: V.value,
						"onUpdate:modelValue": c[9] ||= (e) => V.value = e,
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
}), [["__scopeId", "data-v-6404f20a"]]);
export { k as default };

//# sourceMappingURL=RequestsPage-DLmB3r4v.js.map