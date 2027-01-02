import { Fragment as e, computed as t, createBlock as n, createCommentVNode as r, createElementBlock as i, createElementVNode as a, createTextVNode as o, createVNode as s, defineComponent as c, inject as l, onMounted as u, openBlock as d, ref as f, renderList as p, toDisplayString as m, watch as h, withCtx as g } from "vue";
import { useRouter as _ } from "vue-router";
import { t as v } from "./client-atArSQuh.js";
import { r as y } from "./wireErrors-C8rdHvcP.js";
import { n as b } from "./useApiBase-BXD5Hbq6.js";
import { r as x } from "./useProfileStore-BftxzT9w.js";
import { i as S } from "./usePageTitle-B0s_b3Ed.js";
import { n as C } from "./useMessages-DSwvWYMl.js";
import { t as w } from "./Button-CvISsL1K.js";
import { t as T } from "./Icon-CW9FfPUX.js";
import { t as E } from "./EmptyState-C6OX1yXY.js";
import { t as D } from "./Spinner-Bfhgdlnf.js";
import { t as O } from "./_plugin-vue_export-helper-Djzt4Yr7.js";
// src/pages/PlaylistsPage.vue?vue&type=script&setup=true&lang.ts
var k = { class: "playlists-page" }, A = {
	key: 3,
	class: "playlists-page__grid"
}, j = ["aria-label", "onClick"], M = { class: "playlist-tile__art" }, N = ["title"], P = {
	key: 0,
	class: "playlist-tile__meta"
}, F = /*#__PURE__*/ O(/* @__PURE__ */ c({
	__name: "PlaylistsPage",
	props: { client: {} },
	setup(c) {
		let O = l("phlixConfig", null), F = c, I = b(), L = x();
		function R() {
			return F.client ?? new v({ baseUrl: I.value });
		}
		let z = _(), { t: B } = C();
		S(() => "Playlists");
		let V = f([]), H = f(!0), U = t(() => B("playlist.loadListErrorTitle")), W = f(null), G = 0;
		async function K() {
			let e = ++G;
			H.value = !0, W.value = null;
			try {
				let t = await R().getPlaylists();
				if (e !== G) return;
				V.value = t.sort((e, t) => (t.updated_at ?? "").localeCompare(e.updated_at ?? ""));
			} catch (t) {
				e === G && (W.value = y(t, U.value, O?.locale));
			} finally {
				e === G && (H.value = !1);
			}
		}
		function q() {
			z?.hasRoute("browse") && z.push({ name: "browse" });
		}
		return u(() => void K()), h(() => L.epoch, () => void K()), (t, c) => (d(), i("div", k, [c[2] ||= a("header", { class: "playlists-page__head" }, [a("h1", { class: "playlists-page__title" }, "Playlists"), a("p", { class: "playlists-page__hint" }, " Add any title to a playlist from its ⋯ menu; your playlists collect here. ")], -1), H.value ? (d(), n(D, {
			key: 0,
			label: "Loading playlists…"
		})) : W.value ? (d(), n(E, {
			key: 1,
			icon: "alert",
			title: U.value,
			description: W.value && W.value !== U.value ? W.value : void 0,
			role: "alert"
		}, {
			actions: g(() => [s(w, {
				variant: "solid",
				size: "sm",
				"left-icon": "refresh",
				onClick: K
			}, {
				default: g(() => [...c[0] ||= [o("Retry", -1)]]),
				_: 1
			})]),
			_: 1
		}, 8, ["title", "description"])) : V.value.length === 0 ? (d(), n(E, {
			key: 2,
			icon: "list",
			title: "No playlists yet",
			description: "Open any title’s menu and choose “Add to playlist” to create your first one."
		}, {
			actions: g(() => [s(w, {
				variant: "ghost",
				size: "sm",
				onClick: q
			}, {
				default: g(() => [...c[1] ||= [o("Browse titles", -1)]]),
				_: 1
			})]),
			_: 1
		})) : (d(), i("ul", A, [(d(!0), i(e, null, p(V.value, (e) => (d(), i("li", { key: e.id }, [a("button", {
			type: "button",
			class: "playlist-tile",
			"aria-label": `Open playlist ${e.name}`,
			onClick: (t) => function(e) {
				z?.hasRoute("playlist") && z.push({
					name: "playlist",
					params: { id: e.id }
				});
			}(e)
		}, [
			a("span", M, [s(T, { name: "list" })]),
			a("span", {
				class: "playlist-tile__name",
				title: e.name
			}, m(e.name), 9, N),
			e.updated_at ? (d(), i("span", P, " Updated " + m(e.updated_at.slice(0, 10)), 1)) : r("", !0)
		], 8, j)]))), 128))]))]));
	}
}), [["__scopeId", "data-v-c45f7332"]]);
export { F as default };

//# sourceMappingURL=PlaylistsPage-BGIjt4dD.js.map