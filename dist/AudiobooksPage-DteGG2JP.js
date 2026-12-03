import { n as e } from "./useApiBase-DXTBY90j.js";
import { t } from "./useImageSrc-CSM61b-l.js";
import { t as n } from "./client-WlRfSKmL.js";
import { t as r } from "./libraries-DpQMW5Qo.js";
import { d as i, f as a } from "./messages-DJWXoUr6.js";
import { t as o } from "./MusicPager-DA4zqL3J.js";
import { Fragment as s, computed as c, createBlock as l, createCommentVNode as u, createElementBlock as d, createElementVNode as f, createTextVNode as p, createVNode as m, defineComponent as h, onMounted as g, openBlock as _, ref as v, renderList as y, toDisplayString as b, unref as x } from "vue";
import { useRouter as S } from "vue-router";
// src/pages/AudiobooksPage.vue?vue&type=script&setup=true&lang.ts
var C = { class: "audiobooks-page" }, w = {
	key: 0,
	class: "audiobooks-page__toolbar"
}, T = {
	class: "audiobooks-page__library-label",
	for: "audiobooks-library"
}, E = ["value", "disabled"], D = ["value"], ee = {
	key: 1,
	class: "audiobooks-page__error",
	role: "alert"
}, te = {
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
}, B = /*#__PURE__*/ a(/* @__PURE__ */ h({
	__name: "AudiobooksPage",
	setup(a) {
		let h = S(), B = e(), { imgSrc: V } = t(), H = v([]), U = v(!1), W = v(null), G = v([]), K = v(null), q = v(0), J = v(100), Y = v(0), X = c(() => K.value !== null), Z = c(() => G.value.length > 1);
		function Q() {
			return new n({ baseUrl: B.value });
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
					W.value = "Could not load audiobooks";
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
			}), t = r(B.value), n = [], i = !1;
			try {
				n = (await e).audiobooks ?? [];
			} catch {
				i = !0;
			}
			let a = [];
			try {
				a = (await t).filter((e) => e.type === "audiobook");
			} catch {}
			U.value = !1;
			let o = a[0];
			o === void 0 ? i ? (W.value = "Could not load audiobooks", H.value = []) : (H.value = n, q.value = 0, J.value = 100, Y.value = 0) : (G.value = a, K.value = o.id, await $(0));
		}
		g(() => {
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
			h.push({
				name: "audiobook-detail",
				params: { id: e.id }
			});
		}
		function oe(e) {
			if (!e || e <= 0) return "—";
			let t = Math.floor(e / 1e3), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60);
			return n > 0 ? `${n}h ${r}m` : `${r}m`;
		}
		return (e, t) => (_(), d("div", C, [
			t[4] ||= f("header", { class: "audiobooks-page__header" }, [f("h1", { class: "audiobooks-page__title" }, "Audiobooks"), f("p", { class: "audiobooks-page__description" }, "Your audiobook library")], -1),
			Z.value ? (_(), d("div", w, [f("label", T, [t[0] ||= p(" Library ", -1), f("select", {
				id: "audiobooks-library",
				class: "audiobooks-page__library-select",
				value: K.value ?? "",
				disabled: U.value,
				"data-testid": "audiobooks-library",
				onChange: re
			}, [(_(!0), d(s, null, y(G.value, (e) => (_(), d("option", {
				key: e.id,
				value: e.id
			}, b(e.name), 9, D))), 128))], 40, E)])])) : u("", !0),
			!U.value && W.value && H.value.length > 0 ? (_(), d("div", ee, [m(i, {
				name: "alert-circle",
				class: "audiobooks-page__error-icon"
			}), f("p", null, b(W.value), 1)])) : u("", !0),
			U.value ? (_(), d("div", te, [(_(), d(s, null, y(12, (e) => f("div", {
				key: e,
				class: "audiobook-skel"
			}, [...t[1] ||= [
				f("div", { class: "audiobook-skel__cover" }, null, -1),
				f("div", { class: "audiobook-skel__title" }, null, -1),
				f("div", { class: "audiobook-skel__author" }, null, -1)
			]])), 64))])) : W.value && H.value.length === 0 ? (_(), d("div", O, [m(i, {
				name: "alert-circle",
				class: "audiobooks-page__error-icon"
			}), f("p", null, b(W.value), 1)])) : H.value.length === 0 ? (_(), d("div", k, [
				m(i, {
					name: "bookmark",
					class: "audiobooks-page__empty-icon"
				}),
				t[2] ||= f("p", null, "No audiobooks found in your library.", -1),
				t[3] ||= f("p", { class: "audiobooks-page__empty-hint" }, " Add an audiobook library to start browsing your collection. ", -1)
			])) : (_(), d(s, { key: 5 }, [f("div", A, [(_(!0), d(s, null, y(H.value, (e) => (_(), d("button", {
				key: e.id,
				type: "button",
				class: "audiobook-card",
				onClick: (t) => ae(e)
			}, [f("div", M, [e.cover_url ? (_(), d("img", {
				key: 0,
				src: x(V)(e.cover_url),
				alt: e.name,
				class: "audiobook-card__img",
				loading: "lazy"
			}, null, 8, N)) : (_(), d("div", P, [m(i, {
				name: "bookmark",
				class: "audiobook-card__placeholder-icon"
			})]))]), f("div", F, [
				f("h3", I, b(e.name), 1),
				e.metadata?.author ? (_(), d("span", L, b(e.metadata.author), 1)) : u("", !0),
				e.metadata?.narrator ? (_(), d("span", R, " Narrated by " + b(e.metadata.narrator), 1)) : u("", !0),
				e.metadata?.duration_ms ? (_(), d("span", z, b(oe(e.metadata.duration_ms)), 1)) : u("", !0)
			])], 8, j))), 128))]), X.value ? (_(), l(o, {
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
			])) : u("", !0)], 64))
		]));
	}
}), [["__scopeId", "data-v-d8198c41"]]);
export { B as default };

//# sourceMappingURL=AudiobooksPage-DteGG2JP.js.map