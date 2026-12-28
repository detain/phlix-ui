import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createStaticVNode as ee, createTextVNode as o, createVNode as s, defineComponent as c, inject as te, onMounted as ne, onUnmounted as re, openBlock as l, ref as u, renderList as ie, toDisplayString as d, unref as f, vModelSelect as p, watch as m, withCtx as h, withDirectives as g, withModifiers as ae } from "vue";
import { i as oe } from "./client-rwzPLkyt.js";
import { t as se } from "./useToastStore-C-q9iRWV.js";
import { r as _ } from "./wireErrors-45dNZS2d.js";
import { n as ce } from "./debounce-Cz3OzTuk.js";
import { t as v } from "./Badge-u0QdzKlo.js";
import { t as y } from "./Button-n-RtX8oL.js";
import { t as le } from "./Skeleton-C0omMph1.js";
import { t as b } from "./EmptyState-DV5LJXhi.js";
import { t as ue } from "./PageHint-DL2folj6.js";
import { t as x } from "./hubHelpLinks-D0zq6Fpj.js";
import { t as de } from "./Modal-CyH7BJ5H.js";
import { t as S } from "./Input-Dc0C1E8F.js";
import { t as et } from "./useImageSrc-CaP_4WBe.js";
import { f as C } from "./messages-CGC3Uf5_.js";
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
}, w = { class: "request-card__date" }, sn = {
	key: 0,
	class: "request-card__rejection"
}, cn = { class: "request-card__actions" }, ln = { class: "request-form__row" }, un = { class: "request-form__field" }, dn = { class: "request-form__field" }, er = { class: "request-form__field" }, tr = { class: "request-form__field" }, nr = {
	key: 0,
	class: "request-form__row"
}, rr = { class: "request-form__field" }, T = { class: "request-form__field" }, E = "Couldn’t load requests", D = /*#__PURE__*/ C(/* @__PURE__ */ c({
	__name: "RequestsPage",
	props: { client: {} },
	setup(c) {
		let { imgSrc: C } = et(), D = te("phlixConfig", null), O = c.client ?? oe, k = se(), A = u([]), j = u(!0), M = u(null), N = u(!1), P = u("movie"), F = u(""), I = u(""), L = u(""), R = u(""), z = u(""), B = u(!1), V = u(null), H = u(null);
		m(F, (e) => {
			e !== "" && e !== null && (V.value = null);
		}), m(I, (e) => {
			e.trim() && (H.value = null);
		});
		let U = u(""), W = u(""), G = u("all"), K = ce((e) => {
			W.value = e.trim().toLowerCase();
		}, 500);
		m(U, (e) => K(e));
		let ir = t(() => W.value !== "" || G.value !== "all");
		function ar() {
			K.cancel(), U.value = "", W.value = "", G.value = "all";
		}
		let or = t(() => [...A.value].sort((e, t) => new Date(t.created_at).getTime() - new Date(e.created_at).getTime())), q = t(() => {
			let e = W.value, t = G.value;
			return or.value.filter((n) => {
				let r = t === "all" || n.status === t, i = e === "" || n.title.toLowerCase().includes(e);
				return r && i;
			});
		}), J = 0;
		async function Y(e = !1) {
			let t = ++J;
			e && (j.value = !0), M.value = null;
			try {
				let e = await O.get("/api/v1/me/requests");
				if (t !== J) return;
				A.value = e.requests ?? [];
			} catch (e) {
				if (t !== J) return;
				M.value = _(e, E, D?.locale), k.error(M.value);
			} finally {
				e && t === J && (j.value = !1);
			}
		}
		async function X() {
			if (V.value = F.value === "" || F.value === null ? "TMDB ID is required." : null, H.value = I.value.trim() ? null : "Title is required.", !(V.value || H.value)) {
				B.value = !0;
				try {
					let e = {
						type: P.value,
						tmdb_id: Number(F.value),
						title: I.value.trim()
					};
					L.value.trim() && (e.poster_url = L.value.trim()), P.value === "series" && (R.value !== "" && (e.season = Number(R.value)), z.value !== "" && (e.episode = Number(z.value))), await O.post("/api/v1/me/requests", e), k.success("Request submitted."), Z(), N.value = !1, await Y();
				} catch (e) {
					k.error(_(e, "Couldn’t submit request.", D?.locale));
				} finally {
					B.value = !1;
				}
			}
		}
		async function sr(e) {
			try {
				await O.delete(`/api/v1/me/requests/${e}`), k.success("Request deleted."), await Y();
			} catch (e) {
				k.error(_(e, "Couldn’t delete request.", D?.locale));
			}
		}
		function Z() {
			P.value = "movie", F.value = "", I.value = "", L.value = "", R.value = "", z.value = "", V.value = null, H.value = null;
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
		return ne(() => Y(!0)), re(() => K.cancel()), (t, c) => (l(), i("section", tt, [
			a("header", nt, [c[13] ||= a("div", { class: "requests__head-text" }, [a("h1", {
				id: "requests-heading",
				class: "requests__title"
			}, "Media requests"), a("p", { class: "requests__subtitle" }, "Request movies or TV series to be added to your library.")], -1), s(y, {
				variant: "solid",
				size: "sm",
				onClick: c[0] ||= (e) => N.value = !0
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
			j.value ? (l(), i("div", rt, [s(le, {
				variant: "text",
				lines: 6
			})])) : M.value ? (l(), n(b, {
				key: 1,
				icon: "alert",
				title: E,
				description: M.value && M.value !== E ? M.value : void 0,
				role: "alert"
			}, {
				actions: h(() => [s(y, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: c[1] ||= (e) => Y(!0)
				}, {
					default: h(() => [...c[15] ||= [o("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : A.value.length === 0 ? (l(), n(b, {
				key: 2,
				icon: "film",
				title: "No requests yet",
				description: "Movies or series you request will appear here."
			})) : (l(), i(e, { key: 3 }, [a("div", it, [
				s(S, {
					modelValue: U.value,
					"onUpdate:modelValue": c[2] ||= (e) => U.value = e,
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
					"onUpdate:modelValue": c[3] ||= (e) => G.value = e,
					class: "requests__filter"
				}, [...c[16] ||= [ee("<option value=\"all\" data-v-f2fc7050>All</option><option value=\"pending\" data-v-f2fc7050>Pending</option><option value=\"approved\" data-v-f2fc7050>Approved</option><option value=\"available\" data-v-f2fc7050>Available</option><option value=\"rejected\" data-v-f2fc7050>Rejected</option>", 5)]], 512), [[p, G.value]])]),
				ir.value ? (l(), i("p", ot, d(q.value.length.toLocaleString()) + " of " + d(A.value.length.toLocaleString()) + " shown ", 1)) : r("", !0)
			]), q.value.length === 0 ? (l(), n(b, {
				key: 0,
				icon: "search",
				title: "No matching requests",
				description: "Nothing matches your search or filter. Try clearing them."
			}, {
				actions: h(() => [s(y, {
					variant: "ghost",
					size: "sm",
					onClick: ar
				}, {
					default: h(() => [...c[18] ||= [o("Clear filters", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (l(), i("div", st, [(l(!0), i(e, null, ie(q.value, (e) => (l(), i("article", {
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
					a("div", en, [a("h2", tn, d(e.title), 1), a("div", nn, [s(v, { tone: Q(e.type).tone }, {
						default: h(() => [o(d(Q(e.type).label), 1)]),
						_: 2
					}, 1032, ["tone"]), s(v, { tone: $(e.status).tone }, {
						default: h(() => [o(d($(e.status).label), 1)]),
						_: 2
					}, 1032, ["tone"])])]),
					a("div", rn, [
						a("span", an, "TMDB " + d(e.tmdb_id), 1),
						e.type === "series" ? (l(), i("span", on, " S" + d(String(e.season).padStart(2, "0")) + "E" + d(String(e.episode).padStart(2, "0")), 1)) : r("", !0),
						a("span", w, "Submitted " + d(function(e) {
							return new Date(e).toLocaleString();
						}(e.created_at)), 1)
					]),
					e.status === "rejected" && e.rejection_reason ? (l(), i("p", sn, d(e.rejection_reason), 1)) : r("", !0)
				]),
				a("div", cn, [s(y, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Delete request for ${e.title}`,
					onClick: (t) => sr(e.id)
				}, {
					default: h(() => [...c[20] ||= [o(" Delete ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])
			]))), 128))]))], 64)),
			s(de, {
				modelValue: N.value,
				"onUpdate:modelValue": c[11] ||= (e) => N.value = e,
				title: "New media request",
				size: "md",
				onClose: Z
			}, {
				footer: h(() => [s(y, {
					variant: "ghost",
					size: "sm",
					onClick: c[10] ||= (e) => {
						N.value = !1, Z();
					}
				}, {
					default: h(() => [...c[23] ||= [o(" Cancel ", -1)]]),
					_: 1
				}), s(y, {
					variant: "solid",
					size: "sm",
					loading: B.value,
					onClick: X
				}, {
					default: h(() => [...c[24] ||= [o(" Submit request ", -1)]]),
					_: 1
				}, 8, ["loading"])]),
				default: h(() => [a("form", {
					class: "request-form",
					onSubmit: ae(X, ["prevent"])
				}, [
					a("div", ln, [a("div", un, [c[22] ||= a("label", {
						class: "request-form__label",
						for: "req-type"
					}, "Type", -1), g(a("select", {
						id: "req-type",
						"onUpdate:modelValue": c[4] ||= (e) => P.value = e,
						class: "request-form__select"
					}, [...c[21] ||= [a("option", { value: "movie" }, "Movie", -1), a("option", { value: "series" }, "TV series", -1)]], 512), [[p, P.value]])]), a("div", dn, [s(S, {
						modelValue: F.value,
						"onUpdate:modelValue": c[5] ||= (e) => F.value = e,
						label: "TMDB ID",
						type: "number",
						placeholder: "e.g. 550",
						min: 1,
						error: V.value
					}, null, 8, ["modelValue", "error"])])]),
					a("div", er, [s(S, {
						modelValue: I.value,
						"onUpdate:modelValue": c[6] ||= (e) => I.value = e,
						label: "Title",
						type: "text",
						dir: "auto",
						placeholder: "e.g. The Matrix",
						error: H.value
					}, null, 8, ["modelValue", "error"])]),
					a("div", tr, [s(S, {
						modelValue: L.value,
						"onUpdate:modelValue": c[7] ||= (e) => L.value = e,
						label: "Poster URL (optional)",
						type: "text",
						placeholder: "https://image.tmdb.org/t/p/w500/..."
					}, null, 8, ["modelValue"])]),
					P.value === "series" ? (l(), i("div", nr, [a("div", rr, [s(S, {
						modelValue: R.value,
						"onUpdate:modelValue": c[8] ||= (e) => R.value = e,
						label: "Season",
						type: "number",
						placeholder: "e.g. 1",
						min: 1
					}, null, 8, ["modelValue"])]), a("div", T, [s(S, {
						modelValue: z.value,
						"onUpdate:modelValue": c[9] ||= (e) => z.value = e,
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
}), [["__scopeId", "data-v-f2fc7050"]]);
export { D as default };

//# sourceMappingURL=RequestsPage-Bd06_m9m.js.map