import { t as e } from "./client-WlRfSKmL.js";
import { r as t } from "./wireErrors-IWJvig7q.js";
import { n } from "./useApiBase-DXTBY90j.js";
import { r } from "./useProfileStore-8GyawqXu.js";
import { i } from "./usePageTitle-j6j9gAmo.js";
import { t as a } from "./Button-BL2R8l_1.js";
import { d as o, f as s } from "./messages-DJWXoUr6.js";
import { t as c } from "./EmptyState-Bb6NljWZ.js";
import { t as l } from "./Spinner-Z5mLjZNW.js";
import { Fragment as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, inject as v, onMounted as y, openBlock as b, ref as x, renderList as S, toDisplayString as C, watch as w, withCtx as T } from "vue";
import { useRouter as E } from "vue-router";
// src/pages/PlaylistsPage.vue?vue&type=script&setup=true&lang.ts
var D = { class: "playlists-page" }, O = {
	key: 3,
	class: "playlists-page__grid"
}, k = ["aria-label", "onClick"], A = { class: "playlist-tile__art" }, j = ["title"], M = {
	key: 0,
	class: "playlist-tile__meta"
}, N = /*#__PURE__*/ s(/* @__PURE__ */ _({
	__name: "PlaylistsPage",
	props: { client: {} },
	setup(s) {
		let _ = v("phlixConfig", null), N = s, P = n(), F = r();
		function I() {
			return N.client ?? new e({ baseUrl: P.value });
		}
		let L = E();
		i(() => "Playlists");
		let R = x([]), z = x(!0), B = x(null), V = 0;
		async function H() {
			let e = ++V;
			z.value = !0, B.value = null;
			try {
				let t = await I().getPlaylists();
				if (e !== V) return;
				R.value = t.sort((e, t) => (t.updated_at ?? "").localeCompare(e.updated_at ?? ""));
			} catch (n) {
				e === V && (B.value = t(n, "Failed to load playlists.", _?.locale));
			} finally {
				e === V && (z.value = !1);
			}
		}
		function U(e) {
			L?.hasRoute("playlist") && L.push({
				name: "playlist",
				params: { id: e.id }
			});
		}
		function W() {
			L?.hasRoute("browse") && L.push({ name: "browse" });
		}
		return y(() => void H()), w(() => F.epoch, () => void H()), (e, t) => (b(), p("div", D, [t[2] ||= m("header", { class: "playlists-page__head" }, [m("h1", { class: "playlists-page__title" }, "Playlists"), m("p", { class: "playlists-page__hint" }, " Add any title to a playlist from its ⋯ menu; your playlists collect here. ")], -1), z.value ? (b(), d(l, {
			key: 0,
			label: "Loading playlists…"
		})) : B.value ? (b(), d(c, {
			key: 1,
			icon: "alert",
			title: "Couldn’t load playlists",
			description: B.value
		}, {
			actions: T(() => [g(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "refresh",
				onClick: H
			}, {
				default: T(() => [...t[0] ||= [h("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : R.value.length === 0 ? (b(), d(c, {
			key: 2,
			icon: "list",
			title: "No playlists yet",
			description: "Open any title’s menu and choose “Add to playlist” to create your first one."
		}, {
			actions: T(() => [g(a, {
				variant: "ghost",
				size: "sm",
				onClick: W
			}, {
				default: T(() => [...t[1] ||= [h("Browse titles", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (b(), p("ul", O, [(b(!0), p(u, null, S(R.value, (e) => (b(), p("li", { key: e.id }, [m("button", {
			type: "button",
			class: "playlist-tile",
			"aria-label": `Open playlist ${e.name}`,
			onClick: (t) => U(e)
		}, [
			m("span", A, [g(o, { name: "list" })]),
			m("span", {
				class: "playlist-tile__name",
				title: e.name
			}, C(e.name), 9, j),
			e.updated_at ? (b(), p("span", M, " Updated " + C(e.updated_at.slice(0, 10)), 1)) : f("", !0)
		], 8, k)]))), 128))]))]));
	}
}), [["__scopeId", "data-v-005574eb"]]);
export { N as default };

//# sourceMappingURL=PlaylistsPage-2IObSZSk.js.map