import { t as e } from "./client-BgW9vvQv.js";
import { r as t } from "./wireErrors-DOtiuZUq.js";
import { n } from "./useApiBase-DXTBY90j.js";
import { r } from "./useProfileStore-BauJc2D1.js";
import { i } from "./usePageTitle-j6j9gAmo.js";
import { t as a } from "./Button-vXcAhJq4.js";
import { d as o, f as s } from "./messages-CJrHtZON.js";
import { t as c } from "./EmptyState-BkTKUlNZ.js";
import { t as l } from "./Spinner-Dlurm9HU.js";
import { Fragment as u, createBlock as d, createCommentVNode as f, createElementBlock as p, createElementVNode as m, createTextVNode as h, createVNode as g, defineComponent as _, inject as v, onMounted as y, openBlock as b, ref as x, renderList as S, toDisplayString as C, watch as w, withCtx as T } from "vue";
import { useRouter as E } from "vue-router";
// src/pages/PlaylistsPage.vue?vue&type=script&setup=true&lang.ts
var D = { class: "playlists-page" }, O = {
	key: 3,
	class: "playlists-page__grid"
}, k = ["aria-label", "onClick"], A = { class: "playlist-tile__art" }, j = ["title"], M = {
	key: 0,
	class: "playlist-tile__meta"
}, N = "Couldn’t load playlists", P = /*#__PURE__*/ s(/* @__PURE__ */ _({
	__name: "PlaylistsPage",
	props: { client: {} },
	setup(s) {
		let _ = v("phlixConfig", null), P = s, F = n(), I = r();
		function L() {
			return P.client ?? new e({ baseUrl: F.value });
		}
		let R = E();
		i(() => "Playlists");
		let z = x([]), B = x(!0), V = x(null), H = 0;
		async function U() {
			let e = ++H;
			B.value = !0, V.value = null;
			try {
				let t = await L().getPlaylists();
				if (e !== H) return;
				z.value = t.sort((e, t) => (t.updated_at ?? "").localeCompare(e.updated_at ?? ""));
			} catch (n) {
				e === H && (V.value = t(n, N, _?.locale));
			} finally {
				e === H && (B.value = !1);
			}
		}
		function W(e) {
			R?.hasRoute("playlist") && R.push({
				name: "playlist",
				params: { id: e.id }
			});
		}
		function G() {
			R?.hasRoute("browse") && R.push({ name: "browse" });
		}
		return y(() => void U()), w(() => I.epoch, () => void U()), (e, t) => (b(), p("div", D, [t[2] ||= m("header", { class: "playlists-page__head" }, [m("h1", { class: "playlists-page__title" }, "Playlists"), m("p", { class: "playlists-page__hint" }, " Add any title to a playlist from its ⋯ menu; your playlists collect here. ")], -1), B.value ? (b(), d(l, {
			key: 0,
			label: "Loading playlists…"
		})) : V.value ? (b(), d(c, {
			key: 1,
			icon: "alert",
			title: N,
			description: V.value && V.value !== N ? V.value : void 0
		}, {
			actions: T(() => [g(a, {
				variant: "solid",
				size: "sm",
				"left-icon": "refresh",
				onClick: U
			}, {
				default: T(() => [...t[0] ||= [h("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["description"])) : z.value.length === 0 ? (b(), d(c, {
			key: 2,
			icon: "list",
			title: "No playlists yet",
			description: "Open any title’s menu and choose “Add to playlist” to create your first one."
		}, {
			actions: T(() => [g(a, {
				variant: "ghost",
				size: "sm",
				onClick: G
			}, {
				default: T(() => [...t[1] ||= [h("Browse titles", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (b(), p("ul", O, [(b(!0), p(u, null, S(z.value, (e) => (b(), p("li", { key: e.id }, [m("button", {
			type: "button",
			class: "playlist-tile",
			"aria-label": `Open playlist ${e.name}`,
			onClick: (t) => W(e)
		}, [
			m("span", A, [g(o, { name: "list" })]),
			m("span", {
				class: "playlist-tile__name",
				title: e.name
			}, C(e.name), 9, j),
			e.updated_at ? (b(), p("span", M, " Updated " + C(e.updated_at.slice(0, 10)), 1)) : f("", !0)
		], 8, k)]))), 128))]))]));
	}
}), [["__scopeId", "data-v-41ce554b"]]);
export { P as default };

//# sourceMappingURL=PlaylistsPage-QxcSF0GI.js.map