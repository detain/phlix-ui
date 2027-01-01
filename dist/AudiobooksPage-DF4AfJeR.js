import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, onMounted as l, openBlock as u, ref as d, renderList as f, toDisplayString as p, unref as m } from "vue";
import { useRouter as h } from "vue-router";
import { n as g } from "./useApiBase-BXD5Hbq6.js";
import { t as _ } from "./useImageSrc-CaP_4WBe.js";
import { t as v } from "./client-Gi6lB8DW.js";
import { t as ee } from "./libraries-CmWPm0-g.js";
import { t as y } from "./Icon-CW9FfPUX.js";
import { t as b } from "./MusicPager-CP650pJr.js";
import { t as x } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/AudiobooksPage.vue?vue&type=script&setup=true&lang.ts
var S = { class: "audiobooks-page" }, C = {
	key: 0,
	class: "audiobooks-page__toolbar"
}, w = {
	class: "audiobooks-page__library-label",
	for: "audiobooks-library"
}, te = ["value", "disabled"], T = ["value"], E = {
	key: 1,
	class: "audiobooks-page__error",
	role: "alert"
}, D = {
	key: 2,
	class: "audiobooks-page__loading",
	role: "status",
	"aria-busy": "true"
}, O = {
	key: 3,
	class: "audiobooks-page__error",
	role: "alert"
}, k = {
	key: 4,
	class: "audiobooks-page__empty",
	role: "status"
}, A = {
	id: "audiobooks-grid",
	class: "audiobooks-page__grid"
}, j = ["onClick"], M = { class: "audiobook-card__cover" }, N = ["src", "alt"], P = {
	key: 1,
	class: "audiobook-card__placeholder"
}, F = { class: "audiobook-card__info" }, I = { class: "audiobook-card__title" }, L = {
	key: 0,
	class: "audiobook-card__author"
}, R = {
	key: 1,
	class: "audiobook-card__narrator"
}, z = {
	key: 2,
	class: "audiobook-card__duration"
}, B = /*#__PURE__*/ x(/* @__PURE__ */ c({
	__name: "AudiobooksPage",
	setup(c) {
		let x = h(), B = g(), { imgSrc: V } = _(), H = d([]), U = d(!1), W = d(null), G = d([]), K = d(null), q = d(0), J = d(100), Y = d(0), X = t(() => K.value !== null), Z = t(() => G.value.length > 1);
		function Q() {
			return new v({ baseUrl: B.value });
		}
		async function $(e) {
			let t = K.value;
			if (t !== null) {
				U.value = !0, W.value = null;
				try {
					let n = await Q().get("/api/v1/audiobooks", {
						library_id: t,
						limit: "100",
						offset: String(e)
					}), r = G.value.find((e) => e.id === t);
					H.value = n.audiobooks ?? [], J.value = typeof n.limit == "number" && n.limit > 0 ? n.limit : 100, q.value = typeof n.offset == "number" ? n.offset : e, Y.value = typeof r?.item_count == "number" && r.item_count > 0 ? r.item_count : 0;
				} catch {
					W.value = "Couldn’t load audiobooks";
				} finally {
					U.value = !1;
				}
			}
		}
		async function ne() {
			U.value = !0, W.value = null;
			let e = Q().get("/api/v1/audiobooks", {
				limit: "100",
				offset: "0"
			}), t = ee(B.value), n = [], r = !1;
			try {
				n = (await e).audiobooks ?? [];
			} catch {
				r = !0;
			}
			let i = [];
			try {
				i = (await t).filter((e) => e.type === "audiobook");
			} catch {}
			U.value = !1;
			let a = i[0];
			a === void 0 ? r ? (W.value = "Couldn’t load audiobooks", H.value = []) : (H.value = n, q.value = 0, J.value = 100, Y.value = 0) : (G.value = i, K.value = a.id, await $(0));
		}
		l(() => {
			ne();
		});
		function re(e) {
			let t = e.target.value;
			t && t !== K.value && (K.value = t, $(0));
		}
		function ie(e) {
			e !== q.value && $(e);
		}
		function ae(e) {
			if (!e || e <= 0) return "—";
			let t = Math.floor(e / 1e3), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60);
			return n > 0 ? `${n}h ${r}m` : `${r}m`;
		}
		return (t, c) => (u(), i("div", S, [
			c[4] ||= a("header", { class: "audiobooks-page__header" }, [a("h1", { class: "audiobooks-page__title" }, "Audiobooks"), a("p", { class: "audiobooks-page__description" }, "Your audiobook library")], -1),
			Z.value ? (u(), i("div", C, [a("label", w, [c[0] ||= o(" Library ", -1), a("select", {
				id: "audiobooks-library",
				class: "audiobooks-page__library-select",
				value: K.value ?? "",
				disabled: U.value,
				"data-testid": "audiobooks-library",
				onChange: re
			}, [(u(!0), i(e, null, f(G.value, (e) => (u(), i("option", {
				key: e.id,
				value: e.id
			}, p(e.name), 9, T))), 128))], 40, te)])])) : r("", !0),
			!U.value && W.value && H.value.length > 0 ? (u(), i("div", E, [s(y, {
				name: "alert-circle",
				class: "audiobooks-page__error-icon"
			}), a("p", null, p(W.value), 1)])) : r("", !0),
			U.value ? (u(), i("div", D, [(u(), i(e, null, f(12, (e) => a("div", {
				key: e,
				class: "audiobook-skel"
			}, [...c[1] ||= [
				a("div", { class: "audiobook-skel__cover" }, null, -1),
				a("div", { class: "audiobook-skel__title" }, null, -1),
				a("div", { class: "audiobook-skel__author" }, null, -1)
			]])), 64))])) : W.value && H.value.length === 0 ? (u(), i("div", O, [s(y, {
				name: "alert-circle",
				class: "audiobooks-page__error-icon"
			}), a("p", null, p(W.value), 1)])) : H.value.length === 0 ? (u(), i("div", k, [
				s(y, {
					name: "bookmark",
					class: "audiobooks-page__empty-icon"
				}),
				c[2] ||= a("p", null, "No audiobooks found in your library.", -1),
				c[3] ||= a("p", { class: "audiobooks-page__empty-hint" }, " Add an audiobook library to start browsing your collection. ", -1)
			])) : (u(), i(e, { key: 5 }, [a("div", A, [(u(!0), i(e, null, f(H.value, (e) => (u(), i("button", {
				key: e.id,
				type: "button",
				class: "audiobook-card",
				onClick: (t) => function(e) {
					x.push({
						name: "audiobook-detail",
						params: { id: e.id }
					});
				}(e)
			}, [a("div", M, [e.cover_url ? (u(), i("img", {
				key: 0,
				src: m(V)(e.cover_url),
				alt: e.name,
				class: "audiobook-card__img",
				loading: "lazy"
			}, null, 8, N)) : (u(), i("div", P, [s(y, {
				name: "bookmark",
				class: "audiobook-card__placeholder-icon"
			})]))]), a("div", F, [
				a("h3", I, p(e.name), 1),
				e.metadata?.author ? (u(), i("span", L, p(e.metadata.author), 1)) : r("", !0),
				e.metadata?.narrator ? (u(), i("span", R, " Narrated by " + p(e.metadata.narrator), 1)) : r("", !0),
				e.metadata?.duration_ms ? (u(), i("span", z, p(ae(e.metadata.duration_ms)), 1)) : r("", !0)
			])], 8, j))), 128))]), X.value ? (u(), n(b, {
				key: 0,
				"data-pager": "audiobooks",
				offset: q.value,
				limit: J.value,
				total: Y.value,
				disabled: U.value,
				label: "Audiobooks",
				controls: "audiobooks-grid",
				onGo: ie
			}, null, 8, [
				"offset",
				"limit",
				"total",
				"disabled"
			])) : r("", !0)], 64))
		]));
	}
}), [["__scopeId", "data-v-3dae5c84"]]);
export { B as default };

//# sourceMappingURL=AudiobooksPage-DF4AfJeR.js.map