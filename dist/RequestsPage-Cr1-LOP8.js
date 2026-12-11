import { i as e } from "./client-CK5-Gw7N.js";
import { t } from "./useToastStore-C4gUSEOn.js";
import { r as n } from "./wireErrors-DheLYjp4.js";
import { n as r } from "./debounce-BnRz-bwe.js";
import { t as i } from "./Badge-WI8cqfTf.js";
import { t as a } from "./Button-vXcAhJq4.js";
import { t as ee } from "./Skeleton-hadcC6aV.js";
import { t as o } from "./EmptyState-BkTKUlNZ.js";
import { t as te } from "./PageHint-DW6JDPyw.js";
import { t as s } from "./hubHelpLinks-Cd1Fx0ej.js";
import { t as ne } from "./Modal-B8-acZLs.js";
import { t as c } from "./Input-DzvRKhje.js";
import { t as re } from "./useImageSrc-CSM61b-l.js";
import { f as l } from "./messages-CJrHtZON.js";
import { Fragment as u, computed as d, createBlock as f, createCommentVNode as p, createElementBlock as m, createElementVNode as h, createStaticVNode as ie, createTextVNode as g, createVNode as _, defineComponent as v, inject as ae, onMounted as oe, onUnmounted as se, openBlock as y, ref as b, renderList as ce, toDisplayString as x, unref as S, vModelSelect as C, watch as le, withCtx as w, withDirectives as T, withModifiers as ue } from "vue";
// src/pages/RequestsPage.vue?vue&type=script&setup=true&lang.ts
var de = {
	class: "requests",
	"aria-labelledby": "requests-heading"
}, fe = { class: "requests__head" }, pe = {
	key: 0,
	class: "requests__skel"
}, me = { class: "requests__toolbar" }, he = { class: "requests__filter-group" }, ge = {
	key: 0,
	class: "requests__count",
	role: "status"
}, _e = {
	key: 1,
	class: "requests__list"
}, ve = {
	class: "request-card__poster",
	"aria-hidden": "true"
}, ye = ["src", "alt"], be = {
	key: 1,
	class: "request-card__poster-placeholder"
}, xe = { class: "request-card__body" }, Se = { class: "request-card__title-row" }, Ce = { class: "request-card__title" }, we = { class: "request-card__badges" }, Te = { class: "request-card__meta" }, Ee = { class: "request-card__tmdb" }, De = {
	key: 0,
	class: "request-card__episode"
}, E = { class: "request-card__date" }, Oe = {
	key: 0,
	class: "request-card__rejection"
}, ke = { class: "request-card__actions" }, Ae = { class: "request-form__row" }, je = { class: "request-form__field" }, Me = { class: "request-form__field" }, Ne = { class: "request-form__field" }, Pe = { class: "request-form__field" }, Fe = {
	key: 0,
	class: "request-form__row"
}, Ie = { class: "request-form__field" }, Le = { class: "request-form__field" }, D = "Couldn’t load requests", O = /*#__PURE__*/ l(/* @__PURE__ */ v({
	__name: "RequestsPage",
	props: { client: {} },
	setup(l) {
		let { imgSrc: v } = re(), O = ae("phlixConfig", null), k = l.client ?? e, A = t(), j = b([]), M = b(!0), N = b(null), P = b(!1), F = b("movie"), I = b(""), L = b(""), R = b(""), z = b(""), B = b(""), V = b(!1), H = b(""), U = b(""), W = b("all"), G = r((e) => {
			U.value = e.trim().toLowerCase();
		}, 500);
		le(H, (e) => G(e));
		let Re = d(() => U.value !== "" || W.value !== "all");
		function ze() {
			G.cancel(), H.value = "", U.value = "", W.value = "all";
		}
		let Be = d(() => [...j.value].sort((e, t) => new Date(t.created_at).getTime() - new Date(e.created_at).getTime())), K = d(() => {
			let e = U.value, t = W.value;
			return Be.value.filter((n) => {
				let r = t === "all" || n.status === t, i = e === "" || n.title.toLowerCase().includes(e);
				return r && i;
			});
		}), q = 0;
		async function J(e = !1) {
			let t = ++q;
			e && (M.value = !0), N.value = null;
			try {
				let e = await k.get("/api/v1/me/requests");
				if (t !== q) return;
				j.value = e.requests ?? [];
			} catch (e) {
				if (t !== q) return;
				N.value = n(e, D, O?.locale), A.error(N.value);
			} finally {
				e && t === q && (M.value = !1);
			}
		}
		async function Y() {
			if (I.value && L.value.trim()) {
				V.value = !0;
				try {
					let e = {
						type: F.value,
						tmdb_id: Number(I.value),
						title: L.value.trim()
					};
					R.value.trim() && (e.poster_url = R.value.trim()), F.value === "series" && (z.value !== "" && (e.season = Number(z.value)), B.value !== "" && (e.episode = Number(B.value))), await k.post("/api/v1/me/requests", e), A.success("Request submitted."), Z(), P.value = !1, await J();
				} catch (e) {
					A.error(n(e, "Couldn’t submit request.", O?.locale));
				} finally {
					V.value = !1;
				}
			}
		}
		async function X(e) {
			try {
				await k.delete(`/api/v1/me/requests/${e}`), A.success("Request deleted."), await J();
			} catch (e) {
				A.error(n(e, "Couldn’t delete request.", O?.locale));
			}
		}
		function Z() {
			F.value = "movie", I.value = "", L.value = "", R.value = "", z.value = "", B.value = "";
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
		function Ve(e) {
			return new Date(e).toLocaleString();
		}
		return oe(() => J(!0)), se(() => G.cancel()), (e, t) => (y(), m("section", de, [
			h("header", fe, [t[13] ||= h("div", { class: "requests__head-text" }, [h("h1", {
				id: "requests-heading",
				class: "requests__title"
			}, "Media requests"), h("p", { class: "requests__subtitle" }, "Request movies or TV series to be added to your library.")], -1), _(a, {
				variant: "solid",
				size: "sm",
				onClick: t[0] ||= (e) => P.value = !0
			}, {
				default: w(() => [...t[12] ||= [g("New request", -1)]]),
				_: 1
			})]),
			_(te, {
				links: S(s).requests.links,
				details: S(s).requests.details
			}, {
				default: w(() => [...t[14] ||= [
					g(" Ask a server owner to add a specific movie or show. ", -1),
					h("strong", null, "New request", -1),
					g(" takes the title and its TMDB id; a request moves from Pending to Approved or Rejected as the owner acts on it. Requesting something does not download it. ", -1)
				]]),
				_: 1
			}, 8, ["links", "details"]),
			M.value ? (y(), m("div", pe, [_(ee, {
				variant: "text",
				lines: 6
			})])) : N.value ? (y(), f(o, {
				key: 1,
				icon: "alert",
				title: D,
				description: N.value && N.value !== D ? N.value : void 0
			}, {
				actions: w(() => [_(a, {
					variant: "solid",
					size: "sm",
					"left-icon": "rewind",
					onClick: t[1] ||= (e) => J(!0)
				}, {
					default: w(() => [...t[15] ||= [g("Retry", -1)]]),
					_: 1
				})]),
				_: 1
			}, 8, ["description"])) : j.value.length === 0 ? (y(), f(o, {
				key: 2,
				icon: "film",
				title: "No requests yet",
				description: "Movies or series you request will appear here."
			})) : (y(), m(u, { key: 3 }, [h("div", me, [
				_(c, {
					modelValue: H.value,
					"onUpdate:modelValue": t[2] ||= (e) => H.value = e,
					class: "requests__search",
					label: "Search requests",
					type: "search",
					dir: "auto",
					placeholder: "Filter by title…"
				}, null, 8, ["modelValue"]),
				h("div", he, [t[17] ||= h("label", {
					class: "requests__filter-label",
					for: "requests-status"
				}, "Status", -1), T(h("select", {
					id: "requests-status",
					"onUpdate:modelValue": t[3] ||= (e) => W.value = e,
					class: "requests__filter"
				}, [...t[16] ||= [ie("<option value=\"all\" data-v-0958d30a>All</option><option value=\"pending\" data-v-0958d30a>Pending</option><option value=\"approved\" data-v-0958d30a>Approved</option><option value=\"available\" data-v-0958d30a>Available</option><option value=\"rejected\" data-v-0958d30a>Rejected</option>", 5)]], 512), [[C, W.value]])]),
				Re.value ? (y(), m("p", ge, x(K.value.length.toLocaleString()) + " of " + x(j.value.length.toLocaleString()) + " shown ", 1)) : p("", !0)
			]), K.value.length === 0 ? (y(), f(o, {
				key: 0,
				icon: "search",
				title: "No matching requests",
				description: "Nothing matches your search or filter. Try clearing them."
			}, {
				actions: w(() => [_(a, {
					variant: "ghost",
					size: "sm",
					onClick: ze
				}, {
					default: w(() => [...t[18] ||= [g("Clear filters", -1)]]),
					_: 1
				})]),
				_: 1
			})) : (y(), m("div", _e, [(y(!0), m(u, null, ce(K.value, (e) => (y(), m("article", {
				key: e.id,
				class: "request-card"
			}, [
				h("div", ve, [e.poster_url ? (y(), m("img", {
					key: 0,
					src: S(v)(e.poster_url),
					alt: e.title,
					class: "request-card__poster-img",
					loading: "lazy"
				}, null, 8, ye)) : (y(), m("div", be, [...t[19] ||= [h("svg", {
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
				h("div", xe, [
					h("div", Se, [h("h2", Ce, x(e.title), 1), h("div", we, [_(i, { tone: Q(e.type).tone }, {
						default: w(() => [g(x(Q(e.type).label), 1)]),
						_: 2
					}, 1032, ["tone"]), _(i, { tone: $(e.status).tone }, {
						default: w(() => [g(x($(e.status).label), 1)]),
						_: 2
					}, 1032, ["tone"])])]),
					h("div", Te, [
						h("span", Ee, "TMDB " + x(e.tmdb_id), 1),
						e.type === "series" ? (y(), m("span", De, " S" + x(String(e.season).padStart(2, "0")) + "E" + x(String(e.episode).padStart(2, "0")), 1)) : p("", !0),
						h("span", E, "Submitted " + x(Ve(e.created_at)), 1)
					]),
					e.status === "rejected" && e.rejection_reason ? (y(), m("p", Oe, x(e.rejection_reason), 1)) : p("", !0)
				]),
				h("div", ke, [_(a, {
					variant: "ghost",
					size: "sm",
					"aria-label": `Delete request for ${e.title}`,
					onClick: (t) => X(e.id)
				}, {
					default: w(() => [...t[20] ||= [g(" Delete ", -1)]]),
					_: 1
				}, 8, ["aria-label", "onClick"])])
			]))), 128))]))], 64)),
			_(ne, {
				modelValue: P.value,
				"onUpdate:modelValue": t[11] ||= (e) => P.value = e,
				title: "New media request",
				size: "md",
				onClose: Z
			}, {
				footer: w(() => [_(a, {
					variant: "ghost",
					size: "sm",
					onClick: t[10] ||= (e) => {
						P.value = !1, Z();
					}
				}, {
					default: w(() => [...t[23] ||= [g(" Cancel ", -1)]]),
					_: 1
				}), _(a, {
					variant: "solid",
					size: "sm",
					disabled: !I.value || !L.value.trim() || V.value,
					loading: V.value,
					onClick: Y
				}, {
					default: w(() => [...t[24] ||= [g(" Submit request ", -1)]]),
					_: 1
				}, 8, ["disabled", "loading"])]),
				default: w(() => [h("form", {
					class: "request-form",
					onSubmit: ue(Y, ["prevent"])
				}, [
					h("div", Ae, [h("div", je, [t[22] ||= h("label", {
						class: "request-form__label",
						for: "req-type"
					}, "Type", -1), T(h("select", {
						id: "req-type",
						"onUpdate:modelValue": t[4] ||= (e) => F.value = e,
						class: "request-form__select"
					}, [...t[21] ||= [h("option", { value: "movie" }, "Movie", -1), h("option", { value: "series" }, "TV series", -1)]], 512), [[C, F.value]])]), h("div", Me, [_(c, {
						modelValue: I.value,
						"onUpdate:modelValue": t[5] ||= (e) => I.value = e,
						label: "TMDB ID",
						type: "number",
						placeholder: "e.g. 550",
						min: 1
					}, null, 8, ["modelValue"])])]),
					h("div", Ne, [_(c, {
						modelValue: L.value,
						"onUpdate:modelValue": t[6] ||= (e) => L.value = e,
						label: "Title",
						type: "text",
						dir: "auto",
						placeholder: "e.g. The Matrix"
					}, null, 8, ["modelValue"])]),
					h("div", Pe, [_(c, {
						modelValue: R.value,
						"onUpdate:modelValue": t[7] ||= (e) => R.value = e,
						label: "Poster URL (optional)",
						type: "text",
						placeholder: "https://image.tmdb.org/t/p/w500/..."
					}, null, 8, ["modelValue"])]),
					F.value === "series" ? (y(), m("div", Fe, [h("div", Ie, [_(c, {
						modelValue: z.value,
						"onUpdate:modelValue": t[8] ||= (e) => z.value = e,
						label: "Season",
						type: "number",
						placeholder: "e.g. 1",
						min: 1
					}, null, 8, ["modelValue"])]), h("div", Le, [_(c, {
						modelValue: B.value,
						"onUpdate:modelValue": t[9] ||= (e) => B.value = e,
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
}), [["__scopeId", "data-v-0958d30a"]]);
export { O as default };

//# sourceMappingURL=RequestsPage-Cr1-LOP8.js.map