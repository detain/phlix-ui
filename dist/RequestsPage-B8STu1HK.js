import { i as e } from "./client-CeOWigCl.js";
import { t } from "./useToastStore-C4gUSEOn.js";
import { r as n } from "./wireErrors-D3U4fL0a.js";
import { n as r } from "./debounce-BnRz-bwe.js";
import { t as i } from "./Badge-Ig175Oq8.js";
import { t as a } from "./Button-BL2R8l_1.js";
import { t as ee } from "./Skeleton-DZ88oZf2.js";
import { t as o } from "./EmptyState-Bb6NljWZ.js";
import { t as te } from "./PageHint-C5JRxIfZ.js";
import { t as s } from "./hubHelpLinks-BNMhK6oW.js";
import { t as ne } from "./Modal-riQDi8kI.js";
import { t as c } from "./Input-Bj4Dresw.js";
import { t as re } from "./useImageSrc-CSM61b-l.js";
import { f as l } from "./messages-DJWXoUr6.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createStaticVNode as ie, createTextVNode as g, createVNode as _, defineComponent as v, inject as ae, onMounted as oe, onUnmounted as se, openBlock as y, ref as b, renderList as x, toDisplayString as S, unref as C, vModelSelect as w, watch as ce, withCtx as T, withDirectives as E, withModifiers as le } from "vue";
// src/pages/RequestsPage.vue?vue&type=script&setup=true&lang.ts
var ue = {
	class: "requests",
	"aria-labelledby": "requests-heading"
}, de = { class: "requests__head" }, fe = {
	key: 0,
	class: "requests__skel"
}, pe = { class: "requests__toolbar" }, me = { class: "requests__filter-group" }, he = {
	key: 0,
	class: "requests__count",
	role: "status"
}, ge = {
	key: 1,
	class: "requests__list"
}, _e = {
	class: "request-card__poster",
	"aria-hidden": "true"
}, ve = ["src", "alt"], ye = {
	key: 1,
	class: "request-card__poster-placeholder"
}, be = { class: "request-card__body" }, xe = { class: "request-card__title-row" }, Se = { class: "request-card__title" }, Ce = { class: "request-card__badges" }, we = { class: "request-card__meta" }, Te = { class: "request-card__tmdb" }, D = {
	key: 0,
	class: "request-card__episode"
}, O = { class: "request-card__date" }, Ee = {
	key: 0,
	class: "request-card__rejection"
}, De = { class: "request-card__actions" }, Oe = { class: "request-form__row" }, ke = { class: "request-form__field" }, Ae = { class: "request-form__field" }, je = { class: "request-form__field" }, Me = { class: "request-form__field" }, Ne = {
	key: 0,
	class: "request-form__row"
}, Pe = { class: "request-form__field" }, Fe = { class: "request-form__field" }, k = /*#__PURE__*/ l(/* @__PURE__ */ v({
	__name: "RequestsPage",
	props: { client: {} },
	setup(l) {
		let { imgSrc: v } = re(), k = ae("phlixConfig", null), A = l.client ?? e, j = t(), M = b([]), N = b(!0), P = b(null), F = b(!1), I = b("movie"), L = b(""), R = b(""), z = b(""), B = b(""), V = b(""), H = b(!1), U = b(""), W = b(""), G = b("all"), K = r((e) => {
			W.value = e.trim().toLowerCase();
		}, 500);
		ce(U, (e) => K(e));
		let Ie = d(() => W.value !== "" || G.value !== "all");
		function Le() {
			K.cancel(), U.value = "", W.value = "", G.value = "all";
		}
		let Re = d(() => [...M.value].sort((e, t) => new Date(t.created_at).getTime() - new Date(e.created_at).getTime())), q = d(() => {
			let e = W.value, t = G.value;
			return Re.value.filter((n) => {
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
				P.value = n(e, "Failed to load requests.", k?.locale), j.error(P.value);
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
					j.error(n(e, "Failed to submit request.", k?.locale));
				} finally {
					H.value = !1;
				}
			}
		}
		async function ze(e) {
			try {
				await A.delete(`/api/v1/me/requests/${e}`), j.success("Request deleted."), await Y();
			} catch (e) {
				j.error(n(e, "Failed to delete request.", k?.locale));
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
		function Be(e) {
			return new Date(e).toLocaleString();
		}
		return oe(() => Y(!0)), se(() => K.cancel()), (e, t) => (y(), m("section", ue, [
			h("header", de, [t[13] ||= h("div", { class: "requests__head-text" }, [h("h1", {
				id: "requests-heading",
				class: "requests__title"
			}, "Media requests"), h("p", { class: "requests__subtitle" }, "Request movies or TV series to be added to your library.")], -1), _(a, {
				variant: "solid",
				size: "sm",
				onClick: t[0] ||= (e) => F.value = !0
			}, {
				default: T(() => [...t[12] ||= [g("New request", -1)]]),
				_: 1
			})]),
			_(te, {
				links: C(s).requests.links,
				details: C(s).requests.details
			}, {
				default: T(() => [...t[14] ||= [
					g(" Ask a server owner to add a specific movie or show. ", -1),
					h("strong", null, "New request", -1),
					g(" takes the title and its TMDB id; a request moves from Pending to Approved or Rejected as the owner acts on it. Requesting something does not download it. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			N.value ? (y(), m("div", fe, [_(ee, {
				variant: "text",
				lines: 6
			})])) : P.value ? (y(), f(o, {
				key: 1,
				icon: "alert",
				title: "Couldn’t load requests",
				description: P.value
			}, {
				actions: T(() => [_(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[1] ||= (e) => Y(!0)
				}, {
					default: T(() => [...t[15] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : M.value.length === 0 ? (y(), f(o, {
				key: 2,
				icon: "film",
				title: "No requests yet",
				description: "Movies or series you request will appear here."
			})) : (y(), m(u, { key: 3 }, [h("div", pe, [
				_(c, {
					modelValue: U.value,
					"onUpdate:modelValue": t[2] ||= (e) => U.value = e,
					class: "requests__search",
					label: "Search requests",
					type: "search",
					dir: "auto",
					placeholder: "Filter by title…"
				}, null, 8, ["modelValue"]),
				h("div", me, [t[17] ||= h("label", {
					class: "requests__filter-label",
					for: "requests-status"
				}, "Status", -1), E(h("select", {
					id: "requests-status",
					"onUpdate:modelValue": t[3] ||= (e) => G.value = e,
					class: "requests__filter"
				}, [...t[16] ||= [ie("<option value=\"all\" data-v-f3cd7a50>All</option><option value=\"pending\" data-v-f3cd7a50>Pending</option><option value=\"approved\" data-v-f3cd7a50>Approved</option><option value=\"available\" data-v-f3cd7a50>Available</option><option value=\"rejected\" data-v-f3cd7a50>Rejected</option>", 5)]], 512), [[w, G.value]])]),
				Ie.value ? (y(), m("p", he, S(q.value.length) + " of " + S(M.value.length) + " shown ", 1)) : p("", !0)
			]), q.value.length === 0 ? (y(), f(o, {
				key: 0,
				icon: "search",
				title: "No matching requests",
				description: "Nothing matches your search or filter. Try clearing them."
			}, {
				actions: T(() => [_(a, {
					variant: "ghost",
					size: "sm",
					onClick: Le
				}, {
					default: T(() => [...t[18] ||= [g("Clear filters", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (y(), m("div", ge, [(y(!0), m(u, null, x(q.value, (e) => (y(), m("article", {
				key: e.id,
				class: "request-card"
			}, [
				h("div", _e, [e.poster_url ? (y(), m("img", {
					key: 0,
					src: C(v)(e.poster_url),
					alt: e.title,
					class: "request-card__poster-img",
					loading: "lazy"
				}, null, 8, ve)) : (y(), m("div", ye, [...t[19] ||= [h("svg", {
					viewBox: "0 0 24 24",
					fill: "none",
					stroke: "currentColor",
					"stroke-width": "1.5",
					"aria-hidden": "true"
				}, [
					h("rect", {
						x: "3",
						y: "3",
						width: "18",
						height: "18",
						rx: "2"
					}),
					h("circle", {
						cx: "8.5",
						cy: "8.5",
						r: "1.5"
					}),
					h("path", { d: "M21 15l-5-5L5 21" })
				], -1)]]))]),
				h("div", be, [
					h("div", xe, [h("h2", Se, S(e.title), 1), h("div", Ce, [_(i, { tone: Q(e.type).tone }, {
						default: T(() => [g(S(Q(e.type).label), 1)]),
						_: 2
					}, 1032, ["tone"]), _(i, { tone: $(e.status).tone }, {
						default: T(() => [g(S($(e.status).label), 1)]),
						_: 2
					}, 1032, ["tone"])])]),
					h("div", we, [
						h("span", Te, "TMDB " + S(e.tmdb_id), 1),
						e.type === "series" ? (y(), m("span", D, " S" + S(String(e.season).padStart(2, "0")) + "E" + S(String(e.episode).padStart(2, "0")), 1)) : p("", !0),
						h("span", O, "Submitted " + S(Be(e.created_at)), 1)
					]),
					e.status === "rejected" && e.rejection_reason ? (y(), m("p", Ee, S(e.rejection_reason), 1)) : p("", !0)
				]),
				h("div", De, [_(a, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Delete request for ${e.title}`,
					onClick: (t) => ze(e.id)
				}, {
					default: T(() => [...t[20] ||= [g(" Delete ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])
			]))), 128))]))], 64)),
			_(ne, {
				modelValue: F.value,
				"onUpdate:modelValue": t[11] ||= (e) => F.value = e,
				title: "New media request",
				size: "md",
				onClose: Z
			}, {
				footer: T(() => [_(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[10] ||= (e) => {
						F.value = !1, Z();
					}
				}, {
					default: T(() => [...t[23] ||= [g(" Cancel ", -1)]]),
					_: 1
				}), _(a, {
					variant: "solid",
					size: "sm",
					disabled: !L.value || !R.value.trim() || H.value,
					loading: H.value,
					onClick: X
				}, {
					default: T(() => [...t[24] ||= [g(" Submit request ", -1)]]),
					_: 1
				}, 8, ["disabled", "loading"])]),
				default: T(() => [h("form", {
					class: "request-form",
					onSubmit: le(X, ["prevent"])
				}, [
					h("div", Oe, [h("div", ke, [t[22] ||= h("label", {
						class: "request-form__label",
						for: "req-type"
					}, "Type", -1), E(h("select", {
						id: "req-type",
						"onUpdate:modelValue": t[4] ||= (e) => I.value = e,
						class: "request-form__select"
					}, [...t[21] ||= [h("option", { value: "movie" }, "Movie", -1), h("option", { value: "series" }, "TV Series", -1)]], 512), [[w, I.value]])]), h("div", Ae, [_(c, {
						modelValue: L.value,
						"onUpdate:modelValue": t[5] ||= (e) => L.value = e,
						label: "TMDB ID",
						type: "number",
						placeholder: "e.g. 550",
						min: 1
					}, null, 8, ["modelValue"])])]),
					h("div", je, [_(c, {
						modelValue: R.value,
						"onUpdate:modelValue": t[6] ||= (e) => R.value = e,
						label: "Title",
						type: "text",
						dir: "auto",
						placeholder: "e.g. The Matrix"
					}, null, 8, ["modelValue"])]),
					h("div", Me, [_(c, {
						modelValue: z.value,
						"onUpdate:modelValue": t[7] ||= (e) => z.value = e,
						label: "Poster URL (optional)",
						type: "text",
						placeholder: "https://image.tmdb.org/t/p/w500/..."
					}, null, 8, ["modelValue"])]),
					I.value === "series" ? (y(), m("div", Ne, [h("div", Pe, [_(c, {
						modelValue: B.value,
						"onUpdate:modelValue": t[8] ||= (e) => B.value = e,
						label: "Season",
						type: "number",
						placeholder: "e.g. 1",
						min: 1
					}, null, 8, ["modelValue"])]), h("div", Fe, [_(c, {
						modelValue: V.value,
						"onUpdate:modelValue": t[9] ||= (e) => V.value = e,
						label: "Episode",
						type: "number",
						placeholder: "e.g. 1",
						min: 1
					}, null, 8, ["modelValue"])])])) : p("", !0)
				], 32)]),
				_: 1
			}, 8, ["modelValue"])
		]));
	}
}), [["__scopeId", "data-v-f3cd7a50"]]);
export { k as default };

//# sourceMappingURL=RequestsPage-B8STu1HK.js.map