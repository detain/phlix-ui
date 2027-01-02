import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as u, openBlock as d, ref as f, renderList as p, toDisplayString as m, unref as h, withCtx as g } from "vue";
import { useRouter as ee } from "vue-router";
import { n as _ } from "./useMessages-du0UkR0w.js";
import { n as v } from "./useApiBase-BXD5Hbq6.js";
import { t as te } from "./useImageSrc-CaP_4WBe.js";
import { t as ne } from "./client-xVUBlPak.js";
import { r as y } from "./wireErrors-DSe3aD-u.js";
import { t as re } from "./libraries-D35YGpRB.js";
import { t as b } from "./Icon-CW9FfPUX.js";
import { t as x } from "./Button-CvISsL1K.js";
import { t as ie } from "./MusicPager-Lwc6ozwy.js";
import { t as S } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/AudiobooksPage.vue?vue&type=script&setup=true&lang.ts
var C = { class: "audiobooks-page" }, w = {
	key: 0,
	class: "audiobooks-page__toolbar"
}, T = {
	class: "audiobooks-page__library-label",
	for: "audiobooks-library"
}, E = ["value", "disabled"], ae = ["value"], oe = {
	key: 1,
	class: "audiobooks-page__error",
	role: "alert"
}, se = {
	key: 2,
	class: "audiobooks-page__loading",
	role: "status",
	"aria-busy": "true"
}, ce = {
	key: 3,
	class: "audiobooks-page__error",
	role: "alert"
}, le = {
	key: 4,
	class: "audiobooks-page__empty",
	role: "status"
}, D = {
	id: "audiobooks-grid",
	class: "audiobooks-page__grid"
}, O = ["onClick"], k = { class: "audiobook-card__cover" }, A = ["src", "alt"], j = {
	key: 1,
	class: "audiobook-card__placeholder"
}, M = { class: "audiobook-card__info" }, N = { class: "audiobook-card__title" }, P = {
	key: 0,
	class: "audiobook-card__author"
}, F = {
	key: 1,
	class: "audiobook-card__narrator"
}, I = {
	key: 2,
	class: "audiobook-card__duration"
}, L = /*#__PURE__*/ S(/* @__PURE__ */ c({
	__name: "AudiobooksPage",
	setup(c) {
		let S = ee(), { t: L } = _(), R = l("phlixConfig", null), z = v(), { imgSrc: B } = te(), V = f([]), H = f(!1), U = f(null), W = f([]), G = f(null), K = f(0), q = f(100), J = f(0), ue = t(() => G.value !== null), de = t(() => W.value.length > 1);
		function Y() {
			return new ne({ baseUrl: z.value });
		}
		async function X(e) {
			let t = G.value;
			if (t !== null) {
				H.value = !0, U.value = null, Q.value = null;
				try {
					let n = await Y().get("/api/v1/audiobooks", {
						library_id: t,
						limit: "100",
						offset: String(e)
					}), r = W.value.find((e) => e.id === t);
					V.value = n.audiobooks ?? [], q.value = typeof n.limit == "number" && n.limit > 0 ? n.limit : 100, K.value = typeof n.offset == "number" ? n.offset : e, J.value = typeof r?.item_count == "number" && r.item_count > 0 ? r.item_count : 0;
				} catch (t) {
					U.value = y(t, L("audiobooks.loadFailed"), R?.locale), Q.value = e;
				} finally {
					H.value = !1;
				}
			}
		}
		async function Z() {
			H.value = !0, U.value = null;
			let e = Y().get("/api/v1/audiobooks", {
				limit: "100",
				offset: "0"
			}), t = re(z.value), n = [], r = !1, i = null;
			try {
				n = (await e).audiobooks ?? [];
			} catch (e) {
				r = !0, i = e;
			}
			let a = [];
			try {
				a = (await t).filter((e) => e.type === "audiobook");
			} catch {}
			H.value = !1;
			let o = a[0];
			o === void 0 ? r ? (U.value = y(i, L("audiobooks.loadFailed"), R?.locale), V.value = []) : (V.value = n, K.value = 0, q.value = 100, J.value = 0) : (W.value = a, G.value = o.id, await X(0));
		}
		let Q = f(null);
		function $() {
			G.value === null ? Z() : X(Q.value ?? K.value);
		}
		u(() => {
			Z();
		});
		function et(e) {
			let t = e.target.value;
			t && t !== G.value && (G.value = t, X(0));
		}
		function tt(e) {
			e !== K.value && X(e);
		}
		function nt(e) {
			if (!e || e <= 0) return "—";
			let t = Math.floor(e / 1e3), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60);
			return n > 0 ? `${n}h ${r}m` : `${r}m`;
		}
		return (t, c) => (d(), i("div", C, [
			c[4] ||= a("header", { class: "audiobooks-page__header" }, [a("h1", { class: "audiobooks-page__title" }, "Audiobooks"), a("p", { class: "audiobooks-page__description" }, "Your audiobook library")], -1),
			de.value ? (d(), i("div", w, [a("label", T, [c[0] ||= o(" Library ", -1), a("select", {
				id: "audiobooks-library",
				class: "audiobooks-page__library-select",
				value: G.value ?? "",
				disabled: H.value,
				"data-testid": "audiobooks-library",
				onChange: et
			}, [(d(!0), i(e, null, p(W.value, (e) => (d(), i("option", {
				key: e.id,
				value: e.id
			}, m(e.name), 9, ae))), 128))], 40, E)])])) : r("", !0),
			!H.value && U.value && V.value.length > 0 ? (d(), i("div", oe, [
				s(b, {
					name: "alert-circle",
					class: "audiobooks-page__error-icon"
				}),
				a("p", null, m(U.value), 1),
				s(x, {
					variant: "outline",
					size: "sm",
					"data-testid": "audiobooks-retry",
					onClick: $
				}, {
					default: g(() => [o(m(h(L)("common.retry")), 1)]),
					_: 1
				})
			])) : r("", !0),
			H.value ? (d(), i("div", se, [(d(), i(e, null, p(12, (e) => a("div", {
				key: e,
				class: "audiobook-skel"
			}, [...c[1] ||= [
				a("div", { class: "audiobook-skel__cover" }, null, -1),
				a("div", { class: "audiobook-skel__title" }, null, -1),
				a("div", { class: "audiobook-skel__author" }, null, -1)
			]])), 64))])) : U.value && V.value.length === 0 ? (d(), i("div", ce, [
				s(b, {
					name: "alert-circle",
					class: "audiobooks-page__error-icon"
				}),
				a("p", null, m(U.value), 1),
				s(x, {
					variant: "outline",
					size: "sm",
					"data-testid": "audiobooks-retry",
					onClick: $
				}, {
					default: g(() => [o(m(h(L)("common.retry")), 1)]),
					_: 1
				})
			])) : V.value.length === 0 ? (d(), i("div", le, [
				s(b, {
					name: "bookmark",
					class: "audiobooks-page__empty-icon"
				}),
				c[2] ||= a("p", null, "No audiobooks found in your library.", -1),
				c[3] ||= a("p", { class: "audiobooks-page__empty-hint" }, " Add an audiobook library to start browsing your collection. ", -1)
			])) : (d(), i(e, { key: 5 }, [a("div", D, [(d(!0), i(e, null, p(V.value, (e) => (d(), i("button", {
				key: e.id,
				type: "button",
				class: "audiobook-card",
				onClick: (t) => function(e) {
					S.push({
						name: "audiobook-detail",
						params: { id: e.id }
					});
				}(e)
			}, [a("div", k, [e.cover_url ? (d(), i("img", {
				key: 0,
				src: h(B)(e.cover_url),
				alt: e.name,
				class: "audiobook-card__img",
				loading: "lazy"
			}, null, 8, A)) : (d(), i("div", j, [s(b, {
				name: "bookmark",
				class: "audiobook-card__placeholder-icon"
			})]))]), a("div", M, [
				a("h3", N, m(e.name), 1),
				e.metadata?.author ? (d(), i("span", P, m(e.metadata.author), 1)) : r("", !0),
				e.metadata?.narrator ? (d(), i("span", F, " Narrated by " + m(e.metadata.narrator), 1)) : r("", !0),
				e.metadata?.duration_ms ? (d(), i("span", I, m(nt(e.metadata.duration_ms)), 1)) : r("", !0)
			])], 8, O))), 128))]), ue.value ? (d(), n(ie, {
				key: 0,
				"data-pager": "audiobooks",
				offset: K.value,
				limit: q.value,
				total: J.value,
				disabled: H.value,
				label: "Audiobooks",
				controls: "audiobooks-grid",
				onGo: tt
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled"
			])) : r("", !0)], 64))
		]));
	}
}), [["__scopeId", "data-v-4fc879fb"]]);
export { L as default };

//# sourceMappingURL=AudiobooksPage-5egNlzRZ.js.map