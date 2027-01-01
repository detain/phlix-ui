import { Fragment as e, Teleport as t, Transition as n, computed as r, createBlock as i, createCommentVNode as a, createElementBlock as o, createElementVNode as s, createStaticVNode as c, createTextVNode as l, createVNode as u, defineComponent as d, inject as f, markRaw as p, mergeModels as m, mergeProps as h, nextTick as g, normalizeClass as _, normalizeStyle as v, onBeforeUnmount as y, onMounted as b, onScopeDispose as x, openBlock as S, ref as C, renderList as w, renderSlot as T, resolveDynamicComponent as E, shallowReactive as D, shallowRef as O, toDisplayString as k, toRef as A, toValue as j, unref as M, useId as N, useModel as P, vModelDynamic as F, vModelText as I, watch as L, withCtx as R, withDirectives as z, withKeys as B, withModifiers as V } from "vue";
import { routerKey as ee } from "vue-router";
import { defineStore as H, getActivePinia as U } from "pinia";
new Set(/* @__PURE__ */ "--accent.--accent-hover.--accent-active.--accent-soft.--accent-ring.--accent-text.--bg.--surface.--surface-2.--surface-3.--surface-glass.--surface-glass-strong.--text.--text-muted.--text-subtle.--text-faint.--text-on-accent.--border.--border-subtle.--border-strong.--error.--error-bg.--success.--success-bg.--warning.--warning-bg.--info.--info-bg.--grain-opacity.--vignette.--ambient.--scrim.--scrim-blur.--color-bg.--color-surface.--color-surface-hover.--color-surface-elevated.--color-surface-active.--color-text.--color-text-secondary.--color-text-muted.--color-muted.--surface-1.--color-text-subtle.--color-primary.--color-primary-hover.--color-primary-active.--color-border.--color-border-subtle.--color-error.--color-error-bg.--color-success.--color-success-bg.--color-warning.--color-warning-bg.--color-info.--color-info-bg".split("."));
var te = 128, ne = /^#(?:[0-9A-Fa-f]{3}|[0-9A-Fa-f]{4}|[0-9A-Fa-f]{6}|[0-9A-Fa-f]{8})$/, re = /^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)$/, ie = /^[+-]?(?:[0-9]+(?:\.[0-9]+)?|\.[0-9]+)[Pp][Xx]$/, ae = "[+-]?(?:[0-9]+(?:\\.[0-9]+)?|\\.[0-9]+)(?:%|deg)?", oe = RegExp(`^(?:rgba?|hsla?)\\((?: *)${ae}(?:(?: *)[,/](?: *)${ae}){2,3}(?: *)\\)$`, "i"), se = ["transparent", "currentcolor"];
function ce(e) {
	let t = e.trim();
	return t === "" || t.length > te ? !1 : se.includes(t.toLowerCase()) ? !0 : ne.test(t) || oe.test(t) || re.test(t) || ie.test(t);
}
// src/components/player/quality.ts
var le = "auto", ue = "original";
function de(e) {
	return e >= 2160 ? "2160p" : e >= 1440 ? "1440p" : e >= 1080 ? "1080p" : e >= 720 ? "720p" : e >= 480 ? "480p" : e >= 360 ? "360p" : "240p";
}
function fe(e) {
	return e >= 2160 ? "4K" : de(e);
}
function pe(e) {
	let t = /* @__PURE__ */ new Set(), n = [];
	for (let r of [...e].sort((e, t) => t.height - e.height)) {
		let e = de(r.height);
		t.has(e) || (t.add(e), n.push({
			value: e,
			label: fe(r.height)
		}));
	}
	return n;
}
function me(e, t) {
	if (t === "auto") return -1;
	let n = -1, r = -1;
	for (let i of e) de(i.height) === t && i.bitrate > r && (n = i.index, r = i.bitrate);
	return n;
}
function he(e, t) {
	if (!t || !(t.height > 0)) return -1;
	let n = -1, r = 1e400;
	for (let i of e) {
		if (i.height !== t.height) continue;
		let e = Math.abs(i.bitrate - t.bitrate);
		e < r && (n = i.index, r = e);
	}
	if (n >= 0) return n;
	let i = -1, a = 1e400;
	for (let n of e) if (n.height >= t.height) {
		let e = n.height - t.height;
		e < a && (i = n.index, a = e);
	}
	return i;
}
function ge(e) {
	let t = -1, n = -1, r = -1;
	for (let i of e) (i.height > n || i.height === n && i.bitrate > r) && (t = i.index, n = i.height, r = i.bitrate);
	return t;
}
function _e(e, t) {
	if (t < 0) return le;
	let n = e.find((e) => e.index === t);
	return n ? de(n.height) : le;
}
var ve = {
	low: 0,
	medium: 8e5,
	high: 14e5,
	lossless: 5e6
};
function ye(e) {
	return e === "low" || e === "medium" || e === "high" || e === "lossless" ? ve[e] : ve.high;
}
// src/stores/usePreferencesStore.ts
var be = {
	size: "md",
	textColor: "#ffffff",
	background: "none",
	edge: "drop-shadow"
}, W = [
	"sm",
	"md",
	"lg",
	"xl"
], xe = [
	"none",
	"semi",
	"solid"
], Se = [
	"none",
	"drop-shadow",
	"outline",
	"raised"
];
function Ce(e) {
	let t = { ...be };
	if (typeof e != "object" || !e || Array.isArray(e)) return t;
	let n = e;
	typeof n.size == "string" && W.includes(n.size) && (t.size = n.size);
	let r = typeof n.textColor == "string" ? n.textColor.trim() : "";
	return r !== "" && ce(r) && (t.textColor = r), typeof n.background == "string" && xe.includes(n.background) && (t.background = n.background), typeof n.edge == "string" && Se.includes(n.edge) && (t.edge = n.edge), t;
}
var we = {
	theme: "nocturne",
	accent: null,
	density: "comfortable",
	cardSize: 200,
	gridDensity: "comfy",
	viewMode: "grid",
	reducedMotion: "auto",
	autoplay: !0,
	defaultVolume: 1,
	defaultQuality: "auto",
	defaultSubtitleLang: null,
	defaultAudioLang: null,
	subtitlePreferenceSet: !1,
	captionStyle: { ...be },
	atmosphere: !0,
	tv: !1,
	filterPresets: [],
	showMarkerTimeline: !0,
	crossfadeDuration: 0,
	crossfadeFadeIn: .5,
	crossfadeFadeOut: .5,
	gaplessEnabled: !0,
	preferredAudioQuality: "high",
	subtitleOffsetSeconds: 0,
	audioOffsetSeconds: 0,
	loudnessNormalization: !1,
	screensaver: !1,
	screensaverDelaySeconds: 300
};
function Te(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function Ee() {
	let e = globalThis.crypto;
	if (typeof e?.randomUUID == "function") return e.randomUUID();
	if (typeof e?.getRandomValues == "function") {
		let t = e.getRandomValues(/* @__PURE__ */ new Uint8Array(16));
		t[6] = t[6] & 15 | 64, t[8] = t[8] & 63 | 128;
		let n = [...t].map((e) => e.toString(16).padStart(2, "0")).join("");
		return `${n.slice(0, 8)}-${n.slice(8, 12)}-${n.slice(12, 16)}-${n.slice(16, 20)}-${n.slice(20)}`;
	}
	let t = () => Math.floor(Math.random() * 65536).toString(16).padStart(4, "0");
	return `${t()}${t()}-${t()}-${t()}-${t()}-${t()}${t()}${t()}`;
}
function et() {
	return `preset-${Ee()}`;
}
function tt(e) {
	if (!Array.isArray(e)) return [];
	let t = [], n = /* @__PURE__ */ new Set();
	for (let r of e) {
		if (!Te(r) || typeof r.name != "string") continue;
		let e = typeof r.id == "string" && r.id !== "" ? r.id : et();
		if (n.has(e)) continue;
		n.add(e);
		let i = {};
		if (Te(r.query)) for (let [e, t] of Object.entries(r.query)) typeof t == "string" ? i[e] = t : Array.isArray(t) && t.every((e) => typeof e == "string") && (i[e] = [...t]);
		t.push({
			id: e,
			name: r.name,
			query: i
		});
	}
	return t;
}
var G = "phlix.prefs";
function nt() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
function rt() {
	return !(nt() || typeof window < "u" && window.__PHLIX__?.defaultTv === !0);
}
function it() {
	return typeof window < "u" && typeof window.matchMedia == "function" && window.matchMedia("(prefers-color-scheme: light)").matches ? "daylight" : we.theme;
}
function at(e, t) {
	if (!Te(e)) return {};
	let n = {};
	for (let r of Object.keys(t)) {
		let i = e[r];
		if (i === void 0) continue;
		let a = t[r];
		if (a === null) (typeof i == "string" || i === null) && (n[r] = i);
		else {
			switch (typeof a) {
				case "string":
					typeof i == "string" && (n[r] = i);
					continue;
				case "number":
					typeof i == "number" && Number.isFinite(i) && (n[r] = i);
					continue;
				case "boolean":
					typeof i == "boolean" && (n[r] = i);
					continue;
			}
			r === "captionStyle" ? n[r] = Ce(i) : r === "filterPresets" && (n[r] = tt(i));
		}
	}
	return n;
}
function ot() {
	let e = {
		...we,
		atmosphere: rt(),
		theme: it()
	};
	if (typeof localStorage > "u") return e;
	try {
		let t = localStorage.getItem(G);
		return t ? {
			...e,
			...at(JSON.parse(t), e)
		} : e;
	} catch {
		return e;
	}
}
var st = H("phlix-prefs", () => {
	let e = ot(), t = C(e.theme), n = C(e.accent), i = C(e.density), a = C(e.cardSize), o = C(e.gridDensity), s = C(e.viewMode), c = C(e.reducedMotion), l = C(e.autoplay), u = C(e.defaultVolume), d = C(e.defaultQuality), f = C(e.defaultSubtitleLang), p = C(e.defaultAudioLang), m = C(e.subtitlePreferenceSet), h = C({
		...be,
		...e.captionStyle
	}), g = C(e.atmosphere), _ = C(e.tv), v = C(e.filterPresets ? [...e.filterPresets] : []), y = C(e.showMarkerTimeline), b = C(e.crossfadeDuration), S = C(e.crossfadeFadeIn), w = C(e.crossfadeFadeOut), T = C(e.gaplessEnabled), E = C(e.preferredAudioQuality), D = C(e.subtitleOffsetSeconds), O = C(e.audioOffsetSeconds), k = C(e.loudnessNormalization), A = C(e.screensaver), j = C(e.screensaverDelaySeconds), M = C(nt()), N = null, P = (e) => {
		M.value = e.matches;
	};
	typeof window < "u" && typeof window.matchMedia == "function" && (N = window.matchMedia("(prefers-reduced-motion: reduce)")).addEventListener?.("change", P);
	let F = r(() => c.value === "on" || c.value !== "off" && M.value);
	function I() {
		return {
			theme: t.value,
			accent: n.value,
			density: i.value,
			cardSize: a.value,
			gridDensity: o.value,
			viewMode: s.value,
			reducedMotion: c.value,
			autoplay: l.value,
			defaultVolume: u.value,
			defaultQuality: d.value,
			defaultSubtitleLang: f.value,
			defaultAudioLang: p.value,
			subtitlePreferenceSet: m.value,
			captionStyle: h.value,
			atmosphere: g.value,
			tv: _.value,
			filterPresets: v.value,
			showMarkerTimeline: y.value,
			crossfadeDuration: b.value,
			crossfadeFadeIn: S.value,
			crossfadeFadeOut: w.value,
			gaplessEnabled: T.value,
			preferredAudioQuality: E.value,
			subtitleOffsetSeconds: D.value,
			audioOffsetSeconds: O.value,
			loudnessNormalization: k.value,
			screensaver: A.value,
			screensaverDelaySeconds: j.value
		};
	}
	let R = null;
	function z() {
		R !== null && (clearTimeout(R), R = null);
		let e = I();
		if (typeof localStorage < "u") try {
			localStorage.setItem(G, JSON.stringify(e));
		} catch {}
	}
	return L(I, (e) => {
		R !== null && clearTimeout(R), R = setTimeout(() => {
			R = null;
			try {
				localStorage.setItem(G, JSON.stringify(e));
			} catch {}
		}, 250);
	}, { deep: !0 }), typeof window < "u" && window.addEventListener("pagehide", z), x(() => {
		R !== null && (clearTimeout(R), R = null), typeof window < "u" && window.removeEventListener("pagehide", z), N &&= (N.removeEventListener?.("change", P), null);
	}), {
		theme: t,
		accent: n,
		density: i,
		cardSize: a,
		gridDensity: o,
		viewMode: s,
		reducedMotion: c,
		autoplay: l,
		defaultVolume: u,
		defaultQuality: d,
		defaultSubtitleLang: f,
		defaultAudioLang: p,
		subtitlePreferenceSet: m,
		captionStyle: h,
		atmosphere: g,
		tv: _,
		filterPresets: v,
		showMarkerTimeline: y,
		crossfadeDuration: b,
		crossfadeFadeIn: S,
		crossfadeFadeOut: w,
		gaplessEnabled: T,
		preferredAudioQuality: E,
		subtitleOffsetSeconds: D,
		audioOffsetSeconds: O,
		loudnessNormalization: k,
		screensaver: A,
		screensaverDelaySeconds: j,
		systemReduced: M,
		effectiveReducedMotion: F,
		snapshot: I,
		audioQualityMinAutoBitrate: function() {
			return ye(E.value);
		},
		saveFilterPreset: function(e, t) {
			let n = e.trim(), r = v.value.findIndex((e) => e.name === n), i = {
				id: r >= 0 ? v.value[r].id : et(),
				name: n,
				query: t
			};
			return r >= 0 ? v.value.splice(r, 1, i) : v.value.push(i), i;
		},
		removeFilterPreset: function(e) {
			v.value = v.value.filter((t) => t.id !== e);
		},
		reset: function() {
			let e = we;
			t.value = it(), n.value = e.accent, i.value = e.density, a.value = e.cardSize, o.value = e.gridDensity, s.value = e.viewMode, c.value = e.reducedMotion, l.value = e.autoplay, u.value = e.defaultVolume, d.value = e.defaultQuality, f.value = e.defaultSubtitleLang, p.value = e.defaultAudioLang, m.value = e.subtitlePreferenceSet, h.value = { ...be }, g.value = rt(), _.value = e.tv, v.value = [...e.filterPresets], y.value = e.showMarkerTimeline, b.value = e.crossfadeDuration, S.value = e.crossfadeFadeIn, w.value = e.crossfadeFadeOut, T.value = e.gaplessEnabled, E.value = e.preferredAudioQuality, D.value = e.subtitleOffsetSeconds, O.value = e.audioOffsetSeconds, k.value = e.loudnessNormalization, A.value = e.screensaver, j.value = e.screensaverDelaySeconds;
		}
	};
});
// \0@oxc-project+runtime@0.163.0/helpers/esm/typeof.js
function ct(e) {
	"@babel/helpers - typeof";
	return ct = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, ct(e);
}
// \0@oxc-project+runtime@0.163.0/helpers/esm/toPrimitive.js
function lt(e, t) {
	if (ct(e) != "object" || !e) return e;
	var n;
	if (typeof Symbol < "u" && (n = e[Symbol.toPrimitive]) !== void 0) {
		var r = n.call(e, t || "default");
		if (ct(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
// \0@oxc-project+runtime@0.163.0/helpers/esm/defineProperty.js
function ut(e, t, n) {
	return (t = function(e) {
		var t = lt(e, "string");
		return ct(t) == "symbol" ? t : t + "";
	}(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
// src/api/errors.ts
var K = class extends Error {
	constructor(e, t, n = null) {
		super(e), ut(this, "status", void 0), ut(this, "body", void 0), this.status = t, this.body = n, this.name = "ApiError";
	}
}, dt = class extends Error {
	constructor(e = "You appear to be offline. Check your connection and try again.") {
		super(e), this.name = "NetworkError";
	}
}, ft = class extends Error {
	constructor(e = "The request timed out. Please try again.") {
		super(e), this.name = "TimeoutError";
	}
};
function pt(e, t = "Something went wrong.") {
	return e instanceof Error && e.message ? e.message : t;
}
// node_modules/@phlix/contracts/dist/phlix-contracts.js
var mt = /* @__PURE__ */ "id.name.sort_title.type.path.library_id.poster_url.poster_srcset.backdrop_url.backdrop_srcset.genres.year.rating.runtime.duration.overview.actors.director.parent_id.season_number.episode_number.episode_title.air_date.artist.album.created_at.updated_at".split("."), ht = [
	"streams",
	"cast",
	"crew",
	"tags",
	"production_companies",
	"studio",
	"backdrop_url_large",
	"theme_audio_url",
	"trailer_url",
	"trailer_key",
	"trailer_site",
	"logo_url",
	"external_ids"
];
[...mt, ...ht];
var gt = {
	SERVERS_READ: "mcp:servers:read",
	LIBRARY_READ: "mcp:library:read",
	PLAYBACK_READ: "mcp:playback:read",
	PLAYBACK_CONTROL: "mcp:playback:control"
};
gt.SERVERS_READ, gt.LIBRARY_READ, gt.PLAYBACK_READ, gt.PLAYBACK_CONTROL;
var q = {
	auth: {
		REQUIRED: "auth.required",
		NOT_ADMIN: "auth.not_admin",
		INVALID_TOKEN: "auth.invalid_token",
		USER_NOT_FOUND: "auth.user_not_found",
		SIGNUPS_DISABLED: "auth.signups_disabled",
		ACCOUNT_PENDING: "auth.account_pending",
		ACCOUNT_DISABLED: "auth.account_disabled",
		PASSWORD_CHANGE_REQUIRED: "auth.password_change_required",
		UNAUTHENTICATED: "auth.unauthenticated",
		ENROLLMENT_EXPIRED: "auth.enrollment_expired",
		SERVER_MISMATCH: "auth.server_mismatch",
		MISSING_CREDENTIALS: "auth.missing_credentials",
		INVALID_CREDENTIALS: "auth.invalid_credentials"
	},
	hub: {
		NOT_ENROLLED: "hub.not_enrolled",
		TOKEN_REQUIRED: "hub.token_required",
		JWT_INVALID: "hub.jwt_invalid",
		PROTOCOL_UNSUPPORTED: "hub.protocol_unsupported",
		INTERNAL_ERROR: "hub.internal_error"
	},
	claim: {
		CODE_NOT_FOUND: "claim.code_not_found",
		CODE_EXPIRED: "claim.code_expired",
		CODE_ALREADY_CLAIMED: "claim.code_already_claimed"
	},
	server: {
		NOT_FOUND: "server.not_found",
		NOT_OWNED: "server.not_owned",
		RELAY_UNAVAILABLE: "server.relay_unavailable",
		OFFLINE: "server.offline",
		NO_TUNNEL: "server.no_tunnel",
		KEY_INVALID: "server.key_invalid"
	},
	proxy: { SCOPE_DENIED: "proxy.scope_denied" },
	quota: { EXCEEDED: "quota.exceeded" },
	stream: {
		LIMIT: "stream.limit",
		LIMIT_EXCEEDED: "stream.limit_exceeded"
	},
	access: { SCHEDULED: "access.scheduled" },
	gateway: { TIMEOUT: "gateway.timeout" },
	relay: {
		CLIENT_WS_ENDPOINT: "relay.client_ws_endpoint",
		WS_HTTP_ENDPOINT: "relay.ws_http_endpoint",
		ENCODE_ERROR: "relay.encode_error"
	},
	mcp: {
		UNKNOWN_TOOL: "mcp.unknown_tool",
		SCOPE_DENIED: "mcp.scope_denied",
		STREAMING_UNSUPPORTED: "mcp.streaming_unsupported",
		SSE_NOT_ACCEPTABLE: "mcp.sse_not_acceptable",
		UNSUPPORTED_PROTOCOL_VERSION: "mcp.unsupported_protocol_version"
	},
	mcp_token: {
		NO_VALID_SCOPES: "mcp_token.no_valid_scopes",
		NOT_FOUND: "mcp_token.not_found"
	},
	alexa: {
		STREAMING_UNSUPPORTED: "alexa.streaming_unsupported",
		MALFORMED_ENVELOPE: "alexa.malformed_envelope",
		VERIFICATION_ERROR: "alexa.verification_error",
		MISSING_CERT_CHAIN_URL: "alexa.missing_cert_chain_url",
		MISSING_SIGNATURE_HEADER: "alexa.missing_signature_header",
		EMPTY_BODY: "alexa.empty_body",
		CERT_URL_REJECTED: "alexa.cert_url_rejected",
		CERT_FETCH_FAILED: "alexa.cert_fetch_failed",
		CERT_CHAIN_MALFORMED: "alexa.cert_chain_malformed",
		SIGNATURE_INVALID: "alexa.signature_invalid",
		CERT_EXPIRED: "alexa.cert_expired",
		CERT_SAN_MISMATCH: "alexa.cert_san_mismatch",
		CERT_CHAIN_UNTRUSTED: "alexa.cert_chain_untrusted",
		TIMESTAMP_MALFORMED: "alexa.timestamp_malformed",
		TIMESTAMP_MISSING: "alexa.timestamp_missing",
		TIMESTAMP_STALE: "alexa.timestamp_stale"
	},
	tls: { ACME_NOT_IMPLEMENTED: "tls.acme_not_implemented" },
	csrf: { INVALID_ORIGIN: "csrf.invalid_origin" },
	user: { NOT_FOUND: "user.not_found" },
	plugin: {
		NAME_REQUIRED: "plugin.name.required",
		NOT_FOUND: "plugin.not_found",
		URL_REQUIRED: "plugin.url.required",
		URL_INVALID_SCHEME: "plugin.url.invalid_scheme",
		URL_BLOCKED: "plugin.url.blocked",
		INSTALL_FAILED: "plugin.install.failed",
		ENABLE_FAILED: "plugin.enable.failed",
		SETTINGS_INVALID: "plugin.settings.invalid",
		SETTINGS_VALIDATION_FAILED: "plugin.settings.validation_failed",
		TEST_NOT_SUPPORTED: "plugin.test_not_supported",
		UPDATE_FAILED: "plugin.update.failed",
		UPDATE_NO_SOURCE: "plugin.update.no_source",
		CATALOG_URL_REQUIRED: "plugin.catalog.url.required",
		CATALOG_URL_DUPLICATE: "plugin.catalog.url.duplicate",
		CATALOG_URL_INVALID: "plugin.catalog.url.invalid",
		AUTO_UPDATE_INVALID: "plugin.auto_update.invalid",
		CATALOG_CHANNEL_INVALID: "plugin.catalog.channel.invalid"
	},
	library: { DELETE_ALL_CONFIRM_REQUIRED: "library.delete_all.confirm_required" },
	metadata: {
		TMDB_UNCONFIGURED: "metadata.tmdb_unconfigured",
		TMDB_UNREACHABLE: "metadata.tmdb_unreachable",
		NO_QUERY: "metadata.no_query",
		BAD_TMDB_ID: "metadata.bad_tmdb_id",
		NO_MATCH: "metadata.no_match"
	},
	poster: {
		MISSING_URL: "poster.missing_url",
		POSTER_NOT_CANDIDATE: "poster.poster_not_candidate"
	},
	profile: {
		USE_SWITCH: "profile.use_switch",
		LAST_PROFILE: "profile.last_profile",
		NO_PIN: "profile.no_pin",
		PIN_MISMATCH: "profile.pin_mismatch",
		NOT_FOUND: "profile.not_found"
	},
	dlna: { FORBIDDEN: "dlna.forbidden" },
	casting: { DISABLED: "casting.disabled" },
	quickconnect: {
		UNAUTHORIZED: "unauthorized",
		INVALID_SECRET: "invalid_secret",
		PAIRING_NOT_PENDING: "pairing_not_pending",
		CONSENT_REQUIRED: "consent_required",
		PAIRING_NOT_FOUND: "pairing_not_found",
		STORAGE_UNAVAILABLE: "storage_unavailable"
	},
	common: {
		RATE_LIMITED: "rate_limited",
		PROVIDER_UNAVAILABLE: "provider_unavailable",
		INVALID_REQUEST: "invalid_request",
		INVALID_BODY: "invalid_body",
		INVALID_PAYLOAD: "invalid_payload",
		UNKNOWN_ERROR: "unknown_error",
		VALIDATION_FAILED: "validation_failed",
		ADMIN_REQUIRED: "admin_required",
		MASTER_ONLY: "master_only",
		INVALID_URL: "invalid_url",
		INVALID_ROLE: "invalid_role",
		INVALID_PERMISSION: "invalid_permission",
		MISSING_URL: "missing_url",
		MISSING_NAME: "missing_name",
		MISSING_PUBLIC_KEY: "missing_public_key",
		MISSING_USER_ID: "missing_user_id",
		MISSING_SERVER_ID: "missing_server_id",
		NOT_SERVER_OWNER: "not_server_owner",
		NOT_FOUND: "not_found"
	},
	federation: {
		PEER_URL_EXISTS: "peer_url_exists",
		PEER_KEY_EXISTS: "peer_key_exists",
		PEER_NOT_FOUND: "peer_not_found",
		OFFER_NOT_FOUND: "offer_not_found",
		OFFER_ALREADY_RESPONDED: "offer_already_responded",
		DELEGATION_NOT_FOUND: "delegation_not_found",
		MISSING_PEER_ID: "missing_peer_id",
		MISSING_OFFER_ID: "missing_offer_id",
		MISSING_DELEGATION_ID: "missing_delegation_id",
		MISSING_LIBRARY_ID: "missing_library_id",
		MISSING_LIBRARY_NAME: "missing_library_name",
		LEAF_HUB_ID_ALREADY_BOUND: "leaf_hub_id_already_bound"
	},
	share: {
		NOT_FOUND: "share_not_found",
		MISSING_SHARE_ID: "missing_share_id",
		MISSING_COLLABORATOR_EMAIL: "missing_collaborator_email",
		EXISTS: "share_exists",
		NOT_OWNER: "not_share_owner",
		MISSING_PERMISSION: "missing_permission"
	},
	invite: {
		MISSING_LINK_ID: "missing_link_id",
		LINK_NOT_FOUND: "invite_link_not_found",
		NOT_LINK_OWNER: "not_link_owner",
		MISSING_TOKEN: "missing_token",
		INVALID: "invalid_invite",
		EXPIRED_OR_EXHAUSTED: "invite_expired_or_exhausted"
	},
	request: {
		INVALID_TYPE: "invalid_type",
		INVALID_TMDB_ID: "invalid_tmdb_id",
		MISSING_TITLE: "missing_title",
		MISSING_REQUEST_ID: "missing_request_id",
		NOT_FOUND: "request_not_found",
		NOT_OWNER: "not_request_owner",
		APPROVE_FAILED: "approve_failed",
		DENY_FAILED: "deny_failed"
	},
	admin: {
		USER_NOT_FOUND: "user_not_found",
		CANNOT_DELETE_SELF: "cannot_delete_self",
		LAST_ADMIN: "last_admin",
		CANNOT_DEMOTE_SELF: "cannot_demote_self",
		INVALID_QUOTA: "invalid_quota",
		INVALID_THROTTLE: "invalid_throttle"
	},
	updates: { CHECK_DISPATCH_FAILED: "update_check_dispatch_failed" },
	identity: {
		MISSING_ID: "identity.missing_id",
		NOT_FOUND: "identity.not_found",
		LAST_SIGN_IN_METHOD: "identity.last_sign_in_method",
		ALREADY_LINKED: "identity.already_linked",
		INVALID: "identity.invalid",
		LINK_UNAVAILABLE: "identity.link_unavailable",
		INVALID_LINK_STATE: "identity.invalid_link_state"
	},
	provider: {
		NOT_CONFIGURED: "provider.not_configured",
		UNKNOWN: "provider.unknown",
		NOT_FOUND: "provider.not_found",
		INVALID_TYPE: "provider.invalid_type",
		MISSING_CLIENT_ID: "provider.missing_client_id",
		MISSING_URL: "provider.missing_url",
		INVALID_URL: "provider.invalid_url"
	},
	oauth: {
		MISSING_CODE: "oauth.missing_code",
		MISSING_STATE: "oauth.missing_state",
		INVALID_STATE: "oauth.invalid_state",
		MISSING_REDIRECT_URI: "oauth.missing_redirect_uri",
		INVALID_REDIRECT_URI: "oauth.invalid_redirect_uri",
		CALLBACK_URL_NOT_CONFIGURED: "oauth.callback_url_not_configured"
	},
	ldap: {
		MISSING_HOST: "ldap.missing_host",
		MISSING_BASE_DN: "ldap.missing_base_dn",
		INVALID_PORT: "ldap.invalid_port",
		CONNECTION_FAILED: "ldap.connection_failed",
		BIND_FAILED: "ldap.bind_failed",
		ERROR: "ldap.error",
		RUNTIME_ERROR: "ldap.runtime_error"
	},
	syncplay: {
		CREATE_FAILED: "syncplay.create_failed",
		JOIN_FAILED: "syncplay.join_failed",
		LEAVE_FAILED: "syncplay.leave_failed",
		GROUP_LIMIT_REACHED: "syncplay.group_limit_reached",
		GROUP_NOT_FOUND: "syncplay.group_not_found",
		INVALID_PASSWORD: "syncplay.invalid_password",
		GROUP_FULL: "syncplay.group_full",
		QUEUE_LIMIT_EXCEEDED: "syncplay.queue_limit_exceeded"
	},
	legacy: {
		UNKNOWN_MESSAGE: "UNKNOWN_MESSAGE",
		HANDLER_ERROR: "HANDLER_ERROR",
		NOT_AUTHENTICATED: "NOT_AUTHENTICATED",
		NOT_IN_GROUP: "NOT_IN_GROUP",
		NOT_HOST: "NOT_HOST",
		INVALID_NEW_HOST: "INVALID_NEW_HOST",
		MEMBER_NOT_FOUND: "MEMBER_NOT_FOUND",
		SAME_HOST: "SAME_HOST",
		CREATE_FAILED: "CREATE_FAILED",
		JOIN_FAILED: "JOIN_FAILED",
		LEAVE_FAILED: "LEAVE_FAILED",
		PROTOCOL_VERSION_MISMATCH: "PROTOCOL_VERSION_MISMATCH"
	}
}, _t = /* @__PURE__ */ "auth.hub.claim.server.proxy.quota.stream.access.gateway.relay.mcp.mcp_token.alexa.tls.csrf.user.plugin.library.metadata.poster.profile.dlna.casting.quickconnect.common.federation.share.invite.request.admin.updates.identity.provider.oauth.ldap.syncplay.legacy".split("."), vt = Object.values(q.auth), yt = Object.values(q.hub), bt = Object.values(q.claim), xt = Object.values(q.server), St = Object.values(q.proxy), Ct = Object.values(q.quota), wt = Object.values(q.stream), Tt = Object.values(q.access), Et = Object.values(q.gateway), en = Object.values(q.relay), tn = Object.values(q.mcp), nn = Object.values(q.mcp_token), rn = Object.values(q.alexa), an = Object.values(q.tls), on = Object.values(q.csrf), sn = Object.values(q.user), cn = Object.values(q.plugin), ln = Object.values(q.library), un = Object.values(q.metadata), dn = Object.values(q.poster), fn = Object.values(q.profile), pn = Object.values(q.dlna), mn = Object.values(q.casting), hn = Object.values(q.quickconnect), gn = Object.values(q.common), _n = Object.values(q.federation), vn = Object.values(q.share), yn = Object.values(q.invite), bn = Object.values(q.request), xn = Object.values(q.admin), Sn = Object.values(q.updates), Cn = Object.values(q.identity), wn = Object.values(q.provider), Tn = Object.values(q.oauth), En = Object.values(q.ldap), er = Object.values(q.syncplay), tr = Object.values(q.legacy), nr = {
	auth: vt,
	hub: yt,
	claim: bt,
	server: xt,
	proxy: St,
	quota: Ct,
	stream: wt,
	access: Tt,
	gateway: Et,
	relay: en,
	mcp: tn,
	mcp_token: nn,
	alexa: rn,
	tls: an,
	csrf: on,
	user: sn,
	plugin: cn,
	library: ln,
	metadata: un,
	poster: dn,
	profile: fn,
	dlna: pn,
	casting: mn,
	quickconnect: hn,
	common: gn,
	federation: _n,
	share: vn,
	invite: yn,
	request: bn,
	admin: xn,
	updates: Sn,
	identity: Cn,
	provider: wn,
	oauth: Tn,
	ldap: En,
	syncplay: er,
	legacy: tr
}, rr = _t.flatMap((e) => nr[e]);
new Set(rr), [...tr, ...er];
var ir = [
	["DELETE", "/api/v1/admin/backup/{id}"],
	["DELETE", "/api/v1/admin/livetv/recordings/{id}"],
	["DELETE", "/api/v1/admin/livetv/series-rules/{id}"],
	["DELETE", "/api/v1/admin/livetv/tuners/{id}"],
	["DELETE", "/api/v1/admin/plugins/catalog/sources"],
	["DELETE", "/api/v1/admin/plugins/{name}"],
	["DELETE", "/api/v1/admin/profiles/{id}"],
	["DELETE", "/api/v1/admin/profiles/{id}/pin"],
	["DELETE", "/api/v1/admin/profiles/{profileId}/schedules/{scheduleId}"],
	["DELETE", "/api/v1/admin/profiles/{profileId}/tags/{tagId}"],
	["DELETE", "/api/v1/admin/users/{id}"],
	["DELETE", "/api/v1/admin/webhooks/subscriptions/{id}"],
	["DELETE", "/api/v1/admin/webhooks/{id}"],
	["DELETE", "/api/v1/auth/sessions/{id}"],
	["DELETE", "/api/v1/collections/{id}"],
	["DELETE", "/api/v1/collections/{id}/items/{mediaItemId}"],
	["DELETE", "/api/v1/libraries/{id}"],
	["DELETE", "/api/v1/libraries/{id}/theme-media"],
	["DELETE", "/api/v1/me/recommendations/{mediaItemId}"],
	["DELETE", "/api/v1/me/webauthn/credentials/{id}"],
	["DELETE", "/api/v1/media/{id}"],
	["DELETE", "/api/v1/media/{id}/favorite"],
	["DELETE", "/api/v1/media/{id}/markers/{markerId}"],
	["DELETE", "/api/v1/media/{id}/rating"],
	["DELETE", "/api/v1/profiles/{profileId}"],
	["DELETE", "/api/v1/profiles/{profileId}/pin"],
	["DELETE", "/api/v1/profiles/{profileId}/schedules/{scheduleId}"],
	["DELETE", "/api/v1/profiles/{profileId}/tags/{tagId}"],
	["DELETE", "/api/v1/sessions/{id}"],
	["DELETE", "/api/v1/users/me/avatar"],
	["DELETE", "/api/v1/users/me/history"],
	["DELETE", "/api/v1/users/me/history/{mediaItemId}"],
	["DELETE", "/auth/identities/{id}"],
	["GET", "/.well-known/jwks.json"],
	["GET", "/admin/health/jobs"],
	["GET", "/api/v1"],
	["GET", "/api/v1/admin/auth-providers"],
	["GET", "/api/v1/admin/auth-providers/github/config"],
	["GET", "/api/v1/admin/auth-providers/github/schema"],
	["GET", "/api/v1/admin/auth-providers/ldap/config"],
	["GET", "/api/v1/admin/auth-providers/ldap/schema"],
	["GET", "/api/v1/admin/auth-providers/oidc/config"],
	["GET", "/api/v1/admin/auth-providers/oidc/schema"],
	["GET", "/api/v1/admin/auth-providers/{name}/config-schema"],
	["GET", "/api/v1/admin/backup/list"],
	["GET", "/api/v1/admin/backup/schedule"],
	["GET", "/api/v1/admin/dashboard/activity"],
	["GET", "/api/v1/admin/dashboard/now-playing"],
	["GET", "/api/v1/admin/dashboard/storage"],
	["GET", "/api/v1/admin/dashboard/top-media"],
	["GET", "/api/v1/admin/dashboard/top-users"],
	["GET", "/api/v1/admin/dlna/status"],
	["GET", "/api/v1/admin/fs/browse"],
	["GET", "/api/v1/admin/libraries/{id}/duplicates"],
	["GET", "/api/v1/admin/livetv/channels"],
	["GET", "/api/v1/admin/livetv/channels/{id}"],
	["GET", "/api/v1/admin/livetv/channels/{id}/stream"],
	["GET", "/api/v1/admin/livetv/guide"],
	["GET", "/api/v1/admin/livetv/guide/programs/{id}"],
	["GET", "/api/v1/admin/livetv/recordings"],
	["GET", "/api/v1/admin/livetv/recordings/series/{seriesId}"],
	["GET", "/api/v1/admin/livetv/recordings/upcoming"],
	["GET", "/api/v1/admin/livetv/recordings/{id}"],
	["GET", "/api/v1/admin/livetv/series-rules"],
	["GET", "/api/v1/admin/livetv/series-rules/{id}"],
	["GET", "/api/v1/admin/livetv/tuners"],
	["GET", "/api/v1/admin/livetv/tuners/scan"],
	["GET", "/api/v1/admin/livetv/tuners/{id}"],
	["GET", "/api/v1/admin/logs"],
	["GET", "/api/v1/admin/logs/tail"],
	["GET", "/api/v1/admin/logs/tail-all"],
	["GET", "/api/v1/admin/maintenance/jobs"],
	["GET", "/api/v1/admin/maintenance/jobs/{id}"],
	["GET", "/api/v1/admin/maintenance/tasks"],
	["GET", "/api/v1/admin/metadata/sources"],
	["GET", "/api/v1/admin/metrics/connections"],
	["GET", "/api/v1/admin/metrics/history"],
	["GET", "/api/v1/admin/metrics/routes"],
	["GET", "/api/v1/admin/metrics/snapshot"],
	["GET", "/api/v1/admin/plugins"],
	["GET", "/api/v1/admin/plugins/auto-update"],
	["GET", "/api/v1/admin/plugins/catalog"],
	["GET", "/api/v1/admin/plugins/catalog/channel"],
	["GET", "/api/v1/admin/plugins/updates"],
	["GET", "/api/v1/admin/plugins/{name}"],
	["GET", "/api/v1/admin/profiles/{id}"],
	["GET", "/api/v1/admin/profiles/{profileId}/active-streams"],
	["GET", "/api/v1/admin/profiles/{profileId}/schedules"],
	["GET", "/api/v1/admin/profiles/{profileId}/schedules/{scheduleId}"],
	["GET", "/api/v1/admin/profiles/{profileId}/stream-limits"],
	["GET", "/api/v1/admin/profiles/{profileId}/tags"],
	["GET", "/api/v1/admin/remote/hub/status"],
	["GET", "/api/v1/admin/remote/portforward/candidates"],
	["GET", "/api/v1/admin/remote/portforward/status"],
	["GET", "/api/v1/admin/remote/relay/status"],
	["GET", "/api/v1/admin/remote/subdomain/status"],
	["GET", "/api/v1/admin/services/lastfm/status"],
	["GET", "/api/v1/admin/services/trakt/status"],
	["GET", "/api/v1/admin/settings"],
	["GET", "/api/v1/admin/stats/playback"],
	["GET", "/api/v1/admin/stats/storage"],
	["GET", "/api/v1/admin/stats/top-media"],
	["GET", "/api/v1/admin/stats/top-users"],
	["GET", "/api/v1/admin/sync/status"],
	["GET", "/api/v1/admin/telemetry/clients"],
	["GET", "/api/v1/admin/transcoding/accelerators"],
	["GET", "/api/v1/admin/transcoding/tone-mapping"],
	["GET", "/api/v1/admin/updates/status"],
	["GET", "/api/v1/admin/users"],
	["GET", "/api/v1/admin/users/{id}"],
	["GET", "/api/v1/admin/users/{userId}/profiles"],
	["GET", "/api/v1/admin/watch-history"],
	["GET", "/api/v1/admin/webhooks"],
	["GET", "/api/v1/admin/webhooks/deliveries"],
	["GET", "/api/v1/admin/webhooks/subscriptions"],
	["GET", "/api/v1/airplay/devices"],
	["GET", "/api/v1/airplay/devices/{id}/status"],
	["GET", "/api/v1/audiobooks"],
	["GET", "/api/v1/audiobooks/{id}"],
	["GET", "/api/v1/audiobooks/{id}/chapters"],
	["GET", "/api/v1/audiobooks/{id}/progress"],
	["GET", "/api/v1/audiobooks/{id}/read"],
	["GET", "/api/v1/audiobooks/{id}/stream"],
	["GET", "/api/v1/auth/me"],
	["GET", "/api/v1/auth/quick-connect/{code}/status"],
	["GET", "/api/v1/auth/sessions"],
	["GET", "/api/v1/books"],
	["GET", "/api/v1/books/{id}"],
	["GET", "/api/v1/books/{id}/cover"],
	["GET", "/api/v1/books/{id}/download"],
	["GET", "/api/v1/books/{id}/progress"],
	["GET", "/api/v1/books/{id}/read"],
	["GET", "/api/v1/cast/devices"],
	["GET", "/api/v1/cast/devices/{id}/status"],
	["GET", "/api/v1/collections"],
	["GET", "/api/v1/collections/{id}"],
	["GET", "/api/v1/dlna/renderers"],
	["GET", "/api/v1/dlna/renderers/{id}/status"],
	["GET", "/api/v1/health/network"],
	["GET", "/api/v1/health/relay"],
	["GET", "/api/v1/libraries"],
	["GET", "/api/v1/libraries/{id}"],
	["GET", "/api/v1/libraries/{id}/items"],
	["GET", "/api/v1/libraries/{id}/scan-history"],
	["GET", "/api/v1/libraries/{id}/scan-status"],
	["GET", "/api/v1/libraries/{id}/theme-media"],
	["GET", "/api/v1/libraries/{libraryId}/collections"],
	["GET", "/api/v1/me/continue-watching"],
	["GET", "/api/v1/me/history"],
	["GET", "/api/v1/me/playback/preferences"],
	["GET", "/api/v1/me/recommendations"],
	["GET", "/api/v1/me/sessions"],
	["GET", "/api/v1/me/webauthn/credentials"],
	["GET", "/api/v1/media"],
	["GET", "/api/v1/media/facets"],
	["GET", "/api/v1/media/index"],
	["GET", "/api/v1/media/letter-index"],
	["GET", "/api/v1/media/most-watched"],
	["GET", "/api/v1/media/search"],
	["GET", "/api/v1/media/search/by-marker"],
	["GET", "/api/v1/media/{id}"],
	["GET", "/api/v1/media/{id}/chapters"],
	["GET", "/api/v1/media/{id}/chapters/{index}/thumbnail"],
	["GET", "/api/v1/media/{id}/collection"],
	["GET", "/api/v1/media/{id}/download"],
	["GET", "/api/v1/media/{id}/extras"],
	["GET", "/api/v1/media/{id}/extras/other"],
	["GET", "/api/v1/media/{id}/markers"],
	["GET", "/api/v1/media/{id}/markers/intro"],
	["GET", "/api/v1/media/{id}/markers/outro"],
	["GET", "/api/v1/media/{id}/markers/search"],
	["GET", "/api/v1/media/{id}/match/search"],
	["GET", "/api/v1/media/{id}/missing-episodes"],
	["GET", "/api/v1/media/{id}/playback"],
	["GET", "/api/v1/media/{id}/playback-info"],
	["GET", "/api/v1/media/{id}/posters"],
	["GET", "/api/v1/media/{id}/ratings"],
	["GET", "/api/v1/media/{id}/similar"],
	["GET", "/api/v1/media/{id}/subtitles"],
	["GET", "/api/v1/media/{id}/subtitles/external/{streamId}"],
	["GET", "/api/v1/media/{id}/subtitles/search"],
	["GET", "/api/v1/media/{id}/subtitles/{index}"],
	["GET", "/api/v1/media/{id}/trailers"],
	["GET", "/api/v1/media/{id}/trickplay"],
	["GET", "/api/v1/music/album"],
	["GET", "/api/v1/music/albums"],
	["GET", "/api/v1/music/albums/{mbid}"],
	["GET", "/api/v1/music/artist"],
	["GET", "/api/v1/music/artists"],
	["GET", "/api/v1/music/artists/{mbid}"],
	["GET", "/api/v1/music/now-playing"],
	["GET", "/api/v1/music/tracks"],
	["GET", "/api/v1/music/tracks/{id}"],
	["GET", "/api/v1/oauth/lastfm"],
	["GET", "/api/v1/oauth/lastfm/callback"],
	["GET", "/api/v1/oauth/trakt"],
	["GET", "/api/v1/oauth/trakt/callback"],
	["GET", "/api/v1/people/{personId}/photo"],
	["GET", "/api/v1/photo/albums"],
	["GET", "/api/v1/photo/albums/{id}"],
	["GET", "/api/v1/photo/photos"],
	["GET", "/api/v1/photo/photos/{id}"],
	["GET", "/api/v1/photo/photos/{id}/full"],
	["GET", "/api/v1/photo/photos/{id}/thumbnail"],
	["GET", "/api/v1/photo/slideshow"],
	["GET", "/api/v1/profiles"],
	["GET", "/api/v1/profiles/{profileId}"],
	["GET", "/api/v1/profiles/{profileId}/active-streams"],
	["GET", "/api/v1/profiles/{profileId}/schedules"],
	["GET", "/api/v1/profiles/{profileId}/schedules/{scheduleId}"],
	["GET", "/api/v1/profiles/{profileId}/stream-limits"],
	["GET", "/api/v1/profiles/{profileId}/tags"],
	["GET", "/api/v1/roku/devices"],
	["GET", "/api/v1/roku/devices/{id}/status"],
	["GET", "/api/v1/servers"],
	["GET", "/api/v1/servers/{id}"],
	["GET", "/api/v1/sessions/{id}/progress"],
	["GET", "/api/v1/shows/{id}/markers/bulk"],
	["GET", "/api/v1/syncplay/groups"],
	["GET", "/api/v1/syncplay/groups/{id}"],
	["GET", "/api/v1/themes"],
	["GET", "/api/v1/themes/{id}"],
	["GET", "/api/v1/transcode/{jobId}/status"],
	["GET", "/api/v1/users/me/continue-watching"],
	["GET", "/api/v1/users/me/favorites"],
	["GET", "/api/v1/users/me/history"],
	["GET", "/api/v1/users/me/next-up"],
	["GET", "/api/v1/users/me/recently-watched"],
	["GET", "/api/v1/users/me/settings"],
	["GET", "/auth/github/authorize"],
	["GET", "/auth/github/callback"],
	["GET", "/auth/identities"],
	["GET", "/auth/identities/link/github"],
	["GET", "/auth/identities/link/oidc"],
	["GET", "/auth/logout"],
	["GET", "/auth/oidc/authorize"],
	["GET", "/auth/oidc/callback"],
	["GET", "/dash/{job_id}/manifest"],
	["GET", "/dash/{job_id}/{file}"],
	["GET", "/health"],
	["GET", "/hls/{job_id}/playlist"],
	["GET", "/hls/{job_id}/{file}"],
	["GET", "/livetv/recording/{id}/stream"],
	["GET", "/livetv/timeshift/{sessionId}/stream"],
	["GET", "/livetv/timeshift/{sessionId}/{segment}"],
	["GET", "/opds/v1.2"],
	["GET", "/opds/v1.2/books/{id}/cover"],
	["GET", "/opds/v1.2/books/{id}/download"],
	["GET", "/opds/v1.2/libraries"],
	["GET", "/opds/v1.2/libraries/{id}"],
	["GET", "/stream/theme-media/item/{mediaItemId}"],
	["GET", "/stream/theme-media/{libraryId}/audio"],
	["GET", "/stream/theme-media/{libraryId}/video"],
	["GET", "/system/info"],
	["GET", "/trickplay/{jobId}/sprite.jpg"],
	["GET", "/trickplay/{jobId}/thumbs.bif"],
	["GET", "/trickplay/{jobId}/timeline.json"],
	["PATCH", "/api/v1/media/{id}/metadata"],
	["POST", "/api/v1/admin/auth-providers/github/config"],
	["POST", "/api/v1/admin/auth-providers/ldap/config"],
	["POST", "/api/v1/admin/auth-providers/ldap/test"],
	["POST", "/api/v1/admin/auth-providers/oidc/config"],
	["POST", "/api/v1/admin/auth-providers/{name}/disable"],
	["POST", "/api/v1/admin/auth-providers/{name}/enable"],
	["POST", "/api/v1/admin/backup/create"],
	["POST", "/api/v1/admin/backup/{id}/restore"],
	["POST", "/api/v1/admin/backup/{id}/upload-s3"],
	["POST", "/api/v1/admin/dlna/start"],
	["POST", "/api/v1/admin/dlna/stop"],
	["POST", "/api/v1/admin/livetv/guide/refresh"],
	["POST", "/api/v1/admin/livetv/recordings"],
	["POST", "/api/v1/admin/livetv/series-rules"],
	["POST", "/api/v1/admin/maintenance/cleanup-orphaned-stats"],
	["POST", "/api/v1/admin/maintenance/dedupe-paths"],
	["POST", "/api/v1/admin/maintenance/reap-scan-jobs"],
	["POST", "/api/v1/admin/maintenance/reap-transcode-jobs"],
	["POST", "/api/v1/admin/maintenance/storage-snapshot"],
	["POST", "/api/v1/admin/media/merge"],
	["POST", "/api/v1/admin/plugins/catalog/sources"],
	["POST", "/api/v1/admin/plugins/install"],
	["POST", "/api/v1/admin/plugins/updates/apply"],
	["POST", "/api/v1/admin/plugins/{name}/disable"],
	["POST", "/api/v1/admin/plugins/{name}/enable"],
	["POST", "/api/v1/admin/plugins/{name}/test"],
	["POST", "/api/v1/admin/plugins/{name}/update"],
	["POST", "/api/v1/admin/profiles/{id}/pin"],
	["POST", "/api/v1/admin/profiles/{profileId}/schedules"],
	["POST", "/api/v1/admin/profiles/{profileId}/tags"],
	["POST", "/api/v1/admin/remote/hub/complete"],
	["POST", "/api/v1/admin/remote/hub/heartbeat"],
	["POST", "/api/v1/admin/remote/hub/pair"],
	["POST", "/api/v1/admin/remote/hub/poll"],
	["POST", "/api/v1/admin/remote/hub/unenroll"],
	["POST", "/api/v1/admin/remote/portforward/disable"],
	["POST", "/api/v1/admin/remote/portforward/enable"],
	["POST", "/api/v1/admin/remote/relay/disable"],
	["POST", "/api/v1/admin/remote/relay/enable"],
	["POST", "/api/v1/admin/remote/relay/ping"],
	["POST", "/api/v1/admin/remote/subdomain/claim"],
	["POST", "/api/v1/admin/remote/subdomain/release"],
	["POST", "/api/v1/admin/restart"],
	["POST", "/api/v1/admin/services/lastfm/disconnect"],
	["POST", "/api/v1/admin/services/trakt/disconnect"],
	["POST", "/api/v1/admin/sync/trash-guides"],
	["POST", "/api/v1/admin/updates/check"],
	["POST", "/api/v1/admin/users"],
	["POST", "/api/v1/admin/users/{id}/approve"],
	["POST", "/api/v1/admin/users/{id}/disable"],
	["POST", "/api/v1/admin/users/{id}/reject"],
	["POST", "/api/v1/admin/users/{id}/reset-password"],
	["POST", "/api/v1/admin/users/{id}/set-admin"],
	["POST", "/api/v1/admin/users/{userId}/profiles"],
	["POST", "/api/v1/admin/webhooks"],
	["POST", "/api/v1/admin/webhooks/subscriptions"],
	["POST", "/api/v1/admin/webhooks/{id}/test"],
	["POST", "/api/v1/airplay/devices/{id}/pause"],
	["POST", "/api/v1/airplay/devices/{id}/resume"],
	["POST", "/api/v1/airplay/devices/{id}/stop"],
	["POST", "/api/v1/airplay/devices/{id}/stream"],
	["POST", "/api/v1/audiobooks/{id}/progress"],
	["POST", "/api/v1/auth/hub-token"],
	["POST", "/api/v1/auth/login"],
	["POST", "/api/v1/auth/logout"],
	["POST", "/api/v1/auth/quick-connect/initiate"],
	["POST", "/api/v1/auth/quick-connect/{code}/approve"],
	["POST", "/api/v1/auth/quick-connect/{code}/token"],
	["POST", "/api/v1/auth/refresh"],
	["POST", "/api/v1/auth/register"],
	["POST", "/api/v1/auth/webauthn/login/options"],
	["POST", "/api/v1/auth/webauthn/login/verify"],
	["POST", "/api/v1/auth/webauthn/register/options"],
	["POST", "/api/v1/auth/webauthn/register/verify"],
	["POST", "/api/v1/books/{id}/progress"],
	["POST", "/api/v1/cast/devices/{id}/cast"],
	["POST", "/api/v1/cast/devices/{id}/pause"],
	["POST", "/api/v1/cast/devices/{id}/play"],
	["POST", "/api/v1/cast/devices/{id}/seek"],
	["POST", "/api/v1/cast/devices/{id}/stop"],
	["POST", "/api/v1/collections"],
	["POST", "/api/v1/collections/{id}/bulk-add"],
	["POST", "/api/v1/collections/{id}/items/{mediaItemId}"],
	["POST", "/api/v1/collections/{id}/refresh"],
	["POST", "/api/v1/dlna/renderers/{id}/pause"],
	["POST", "/api/v1/dlna/renderers/{id}/play"],
	["POST", "/api/v1/dlna/renderers/{id}/seek"],
	["POST", "/api/v1/dlna/renderers/{id}/stop"],
	["POST", "/api/v1/libraries"],
	["POST", "/api/v1/libraries/{id}/clear-artwork"],
	["POST", "/api/v1/libraries/{id}/clear-metadata"],
	["POST", "/api/v1/libraries/{id}/delete-all"],
	["POST", "/api/v1/libraries/{id}/match-metadata"],
	["POST", "/api/v1/libraries/{id}/prune"],
	["POST", "/api/v1/libraries/{id}/refresh-metadata"],
	["POST", "/api/v1/libraries/{id}/regenerate-assets"],
	["POST", "/api/v1/libraries/{id}/rescan"],
	["POST", "/api/v1/libraries/{id}/scan"],
	["POST", "/api/v1/libraries/{id}/theme-media/scan"],
	["POST", "/api/v1/media/{id}/favorite"],
	["POST", "/api/v1/media/{id}/markers"],
	["POST", "/api/v1/media/{id}/match/apply"],
	["POST", "/api/v1/media/{id}/ratings"],
	["POST", "/api/v1/media/{id}/subtitles/download"],
	["POST", "/api/v1/media/{id}/transcode"],
	["POST", "/api/v1/media/{id}/unwatched"],
	["POST", "/api/v1/media/{id}/watched"],
	["POST", "/api/v1/music/scan"],
	["POST", "/api/v1/playlists"],
	["POST", "/api/v1/profiles"],
	["POST", "/api/v1/profiles/{profileId}/avatar"],
	["POST", "/api/v1/profiles/{profileId}/pin"],
	["POST", "/api/v1/profiles/{profileId}/pin/verify"],
	["POST", "/api/v1/profiles/{profileId}/schedules"],
	["POST", "/api/v1/profiles/{profileId}/switch"],
	["POST", "/api/v1/profiles/{profileId}/tags"],
	["POST", "/api/v1/roku/devices/{id}/key/{keyName}"],
	["POST", "/api/v1/roku/devices/{id}/launch/{channelId}"],
	["POST", "/api/v1/roku/devices/{id}/send"],
	["POST", "/api/v1/sessions"],
	["POST", "/api/v1/sessions/{id}/complete"],
	["POST", "/api/v1/sessions/{id}/progress"],
	["POST", "/api/v1/shuffle"],
	["POST", "/api/v1/syncplay/groups"],
	["POST", "/api/v1/syncplay/groups/{id}/join"],
	["POST", "/api/v1/syncplay/groups/{id}/leave"],
	["POST", "/api/v1/telemetry/heartbeat"],
	["POST", "/api/v1/users/me/avatar"],
	["POST", "/auth/identities/link/hub"],
	["POST", "/auth/identities/link/ldap"],
	["POST", "/auth/login"],
	["POST", "/auth/logout"],
	["POST", "/auth/refresh"],
	["POST", "/auth/register"],
	["PUT", "/api/v1/admin/backup/schedule"],
	["PUT", "/api/v1/admin/livetv/channels/{id}"],
	["PUT", "/api/v1/admin/livetv/series-rules/{id}"],
	["PUT", "/api/v1/admin/livetv/tuners/{id}"],
	["PUT", "/api/v1/admin/plugins/auto-update"],
	["PUT", "/api/v1/admin/plugins/catalog/channel"],
	["PUT", "/api/v1/admin/plugins/{name}/settings"],
	["PUT", "/api/v1/admin/profiles/{id}"],
	["PUT", "/api/v1/admin/profiles/{profileId}/schedules/{scheduleId}"],
	["PUT", "/api/v1/admin/profiles/{profileId}/stream-limits"],
	["PUT", "/api/v1/admin/settings"],
	["PUT", "/api/v1/admin/sync/enable"],
	["PUT", "/api/v1/admin/transcoding/tone-mapping"],
	["PUT", "/api/v1/admin/updates/settings"],
	["PUT", "/api/v1/admin/users/{id}"],
	["PUT", "/api/v1/admin/webhooks/{id}"],
	["PUT", "/api/v1/collections/{id}"],
	["PUT", "/api/v1/libraries/{id}"],
	["PUT", "/api/v1/me/playback/preferences"],
	["PUT", "/api/v1/media/{id}/like"],
	["PUT", "/api/v1/media/{id}/poster"],
	["PUT", "/api/v1/media/{id}/rating"],
	["PUT", "/api/v1/profiles/{profileId}"],
	["PUT", "/api/v1/profiles/{profileId}/schedules/{scheduleId}"],
	["PUT", "/api/v1/profiles/{profileId}/stream-limits"],
	["PUT", "/api/v1/users/me/settings"]
], ar = /* @__PURE__ */ new Map();
for (let [e, t] of ir) {
	let n = ar.get(e);
	n === void 0 ? ar.set(e, [t]) : n.push(t);
}
// src/i18n/locales/error-catalogs/en.ts
var or = {
	"auth.required": "Please sign in to continue.",
	"auth.not_admin": "This action requires an administrator account.",
	"auth.invalid_token": "Your sign-in token is invalid or has expired.",
	"auth.user_not_found": "That account no longer exists.",
	"auth.signups_disabled": "New account sign-ups are disabled on this server.",
	"auth.account_pending": "Your account is still awaiting approval.",
	"auth.account_disabled": "This account has been disabled.",
	"auth.password_change_required": "You must change your password before continuing.",
	"auth.unauthenticated": "Sign in before claiming this server.",
	"auth.enrollment_expired": "This server’s enrollment token has expired. Enroll it with the hub again.",
	"auth.server_mismatch": "The enrollment token does not match this server.",
	"auth.missing_credentials": "Enter your password to link this account.",
	"auth.invalid_credentials": "The credentials you entered are not correct.",
	"hub.not_enrolled": "This server is not enrolled with the hub yet.",
	"hub.token_required": "A hub access token is required for this action.",
	"hub.jwt_invalid": "The hub token is invalid or has expired.",
	"hub.protocol_unsupported": "The request did not use the protocol the hub supports.",
	"hub.internal_error": "The hub hit an unexpected error. Try again in a moment.",
	"claim.code_not_found": "That claim code was not found. Check it and try again.",
	"claim.code_expired": "That claim code has expired. Generate a new one and try again.",
	"claim.code_already_claimed": "That claim code has already been used.",
	"server.not_found": "That server could not be found.",
	"server.not_owned": "This server does not belong to your account.",
	"server.relay_unavailable": "This server is online but its secure relay tunnel isn’t connected yet, so its libraries can’t be loaded over the hub. It should reconnect automatically — try again in a moment.",
	"server.offline": "This server is offline, so its libraries can’t be loaded. It will be browsable again once it reconnects to the hub.",
	"server.no_tunnel": "This server is online but its secure relay tunnel isn’t connected yet, so its libraries can’t be loaded over the hub. It should reconnect automatically — try again in a moment.",
	"server.key_invalid": "The server’s signing key failed validation during the claim. Try claiming again.",
	"proxy.scope_denied": "Your access token does not have the scope for this request.",
	"quota.exceeded": "You have reached a quota limit for this account or server.",
	"stream.limit": "You have reached the maximum number of simultaneous streams.",
	"stream.limit_exceeded": "You have reached this server’s limit on simultaneous streams. Stop one and try again.",
	"access.scheduled": "This profile is only available during its scheduled hours. Try again later.",
	"gateway.timeout": "The hub gateway timed out waiting for your server. Try again.",
	"relay.client_ws_endpoint": "This endpoint is a client WebSocket mount — it cannot be opened with a plain request.",
	"relay.ws_http_endpoint": "This endpoint is a relay WebSocket mount — it cannot be opened with a plain request.",
	"relay.encode_error": "The relay failed to encode the message. Try again.",
	"mcp.unknown_tool": "That MCP tool does not exist.",
	"mcp.scope_denied": "Your MCP token does not allow this tool.",
	"mcp.streaming_unsupported": "Streaming responses are not supported on this MCP surface.",
	"mcp.sse_not_acceptable": "This MCP request must accept a Server-Sent Events response.",
	"mcp.unsupported_protocol_version": "This MCP protocol version is not supported.",
	"mcp_token.no_valid_scopes": "None of the requested token scopes are valid.",
	"mcp_token.not_found": "That MCP access token no longer exists.",
	"alexa.streaming_unsupported": "Streaming is not supported through the Alexa adapter.",
	"alexa.malformed_envelope": "The Alexa request envelope was malformed.",
	"alexa.verification_error": "The Alexa request could not be verified. Try again.",
	"alexa.missing_cert_chain_url": "The Alexa request did not include its certificate chain URL.",
	"alexa.missing_signature_header": "The Alexa request did not include a signature header.",
	"alexa.empty_body": "The Alexa request arrived with an empty body.",
	"alexa.cert_url_rejected": "The certificate URL on the Alexa request was outside Amazon’s allowed domains.",
	"alexa.cert_fetch_failed": "The server could not fetch the certificate chain for the Alexa request.",
	"alexa.cert_chain_malformed": "The certificate chain sent with the Alexa request was malformed.",
	"alexa.signature_invalid": "The signature on the Alexa request did not pass verification.",
	"alexa.cert_expired": "The certificate that signed the Alexa request has expired.",
	"alexa.cert_san_mismatch": "The certificate on the Alexa request was not issued for an Alexa domain.",
	"alexa.cert_chain_untrusted": "The Alexa request’s certificate chain does not anchor on Amazon’s root certificate.",
	"alexa.timestamp_malformed": "The timestamp header on the Alexa request was unparseable.",
	"alexa.timestamp_missing": "The Alexa request did not include a timestamp header.",
	"alexa.timestamp_stale": "The timestamp on the Alexa request was too old. Check the server clock.",
	"tls.acme_not_implemented": "Automatic TLS certificate issuance is not available yet.",
	"csrf.invalid_origin": "The request origin failed the CSRF check.",
	"user.not_found": "Your account could not be found.",
	"plugin.name.required": "A plugin name is required.",
	"plugin.not_found": "That plugin could not be found.",
	"plugin.url.required": "A plugin URL is required.",
	"plugin.url.invalid_scheme": "The plugin URL must use http or https.",
	"plugin.url.blocked": "This plugin URL is blocked by server policy.",
	"plugin.install.failed": "Installing the plugin failed.",
	"plugin.enable.failed": "Enabling the plugin failed.",
	"plugin.settings.invalid": "The plugin settings are invalid.",
	"plugin.settings.validation_failed": "The plugin settings failed validation.",
	"plugin.test_not_supported": "This plugin does not support self-tests.",
	"plugin.update.failed": "Updating the plugin failed.",
	"plugin.update.no_source": "This plugin has no update source configured.",
	"plugin.catalog.url.required": "A catalog URL is required.",
	"plugin.catalog.url.duplicate": "That plugin catalog URL is already added.",
	"plugin.catalog.url.invalid": "The plugin catalog URL is invalid.",
	"plugin.auto_update.invalid": "The auto-update setting is invalid.",
	"plugin.catalog.channel.invalid": "The catalog update channel is invalid.",
	"library.delete_all.confirm_required": "Deleting every library at once requires explicit confirmation.",
	"metadata.tmdb_unconfigured": "TMDB lookups are not configured on this server.",
	"metadata.tmdb_unreachable": "The metadata provider could not be reached. Try again later.",
	"metadata.no_query": "Enter a title to search the metadata provider.",
	"metadata.bad_tmdb_id": "That TMDB identifier is not valid.",
	"metadata.no_match": "No metadata match was found for this title.",
	"poster.missing_url": "A poster image URL is required.",
	"poster.poster_not_candidate": "That image is not an available poster candidate for this title.",
	"profile.use_switch": "To change the active profile, switch to it.",
	"profile.last_profile": "This is your last profile, so it cannot be deleted.",
	"profile.no_pin": "This profile has no PIN configured to verify.",
	"profile.pin_mismatch": "That PIN is not correct.",
	"profile.not_found": "That profile no longer exists. Pick another one.",
	"dlna.forbidden": "This device is not allowed to use DLNA on this server.",
	"casting.disabled": "Casting is disabled on this server.",
	unauthorized: "You are not authorized to manage pairing on this server.",
	invalid_secret: "The pairing secret is not valid. Start pairing again.",
	pairing_not_pending: "There is no pairing request waiting for approval.",
	consent_required: "This device must accept the consent prompt before pairing can continue.",
	pairing_not_found: "That pairing request no longer exists.",
	storage_unavailable: "Pairing storage is unavailable right now. Try again later.",
	rate_limited: "Too many requests — wait a moment and try again.",
	provider_unavailable: "The authentication provider is unavailable. Try again later.",
	invalid_request: "The request was not valid.",
	invalid_body: "The request body was missing or malformed.",
	invalid_payload: "The request data was missing or malformed.",
	unknown_error: "An unexpected error occurred.",
	validation_failed: "Some fields did not pass validation.",
	admin_required: "Administrator privileges are required for this action.",
	master_only: "Only the master account can perform this action.",
	invalid_url: "The URL provided is not valid.",
	invalid_role: "The role provided is not valid.",
	invalid_permission: "The permission provided is not valid.",
	missing_url: "A URL is required.",
	missing_name: "A name is required.",
	missing_public_key: "A public key is required.",
	missing_user_id: "A user ID is required.",
	missing_server_id: "A server ID is required.",
	not_server_owner: "Only the owner of this server can manage it.",
	not_found: "The requested resource was not found.",
	peer_url_exists: "A peer with that URL is already added.",
	peer_key_exists: "A peer with that public key is already added.",
	peer_not_found: "That federated peer could not be found.",
	offer_not_found: "That peer offer could not be found.",
	offer_already_responded: "This offer has already been answered.",
	delegation_not_found: "That access delegation could not be found.",
	missing_peer_id: "A peer ID is required.",
	missing_offer_id: "An offer ID is required.",
	missing_delegation_id: "A delegation ID is required.",
	missing_library_id: "A library ID is required.",
	missing_library_name: "A library name is required.",
	leaf_hub_id_already_bound: "That server ID is already linked to a different peer.",
	share_not_found: "That library share could not be found.",
	missing_share_id: "A share ID is required.",
	missing_collaborator_email: "A collaborator email address is required.",
	share_exists: "This library is already shared with that collaborator.",
	not_share_owner: "Only the share owner can manage this share.",
	missing_permission: "A permission level is required.",
	missing_link_id: "An invite link ID is required.",
	invite_link_not_found: "That invite link could not be found.",
	not_link_owner: "Only the owner can manage this invite link.",
	missing_token: "An invite token is required.",
	invalid_invite: "This invite is not valid.",
	invite_expired_or_exhausted: "This invite has expired or has been fully used.",
	invalid_type: "The request type is not valid.",
	invalid_tmdb_id: "The TMDB identifier for this request is not valid.",
	missing_title: "A title is required.",
	missing_request_id: "A request ID is required.",
	request_not_found: "That media request could not be found.",
	not_request_owner: "Only the requester can manage this request.",
	approve_failed: "The request could not be approved.",
	deny_failed: "The request could not be denied.",
	user_not_found: "That user could not be found.",
	cannot_delete_self: "You cannot delete your own account from here.",
	last_admin: "This is the last administrator account, so it cannot be changed this way.",
	cannot_demote_self: "You cannot remove your own administrator role.",
	invalid_quota: "The quota value is not valid.",
	invalid_throttle: "The throttle value is not valid.",
	update_check_dispatch_failed: "The update check could not be started. Try again.",
	"identity.missing_id": "No linked identity was selected for this action.",
	"identity.not_found": "That linked identity could not be found.",
	"identity.last_sign_in_method": "This is the only sign-in method left on your account, so it cannot be unlinked.",
	"identity.already_linked": "That provider account is already linked to a different account here.",
	"identity.invalid": "The provider did not return a usable account identity.",
	"identity.link_unavailable": "Account linking is temporarily unavailable on this server.",
	"identity.invalid_link_state": "The linking request expired before it finished. Start again.",
	"provider.not_configured": "No sign-in provider is configured on this server yet.",
	"provider.unknown": "That sign-in provider is not available on this server.",
	"provider.not_found": "That sign-in provider could not be found.",
	"provider.invalid_type": "That provider cannot be used for this kind of sign-in.",
	"provider.missing_client_id": "The provider client ID is required.",
	"provider.missing_url": "The provider URL is required.",
	"provider.invalid_url": "The provider URL is not valid.",
	"oauth.missing_code": "The sign-in provider returned no authorization code. Try signing in again.",
	"oauth.missing_state": "The sign-in provider returned no state token. Try signing in again.",
	"oauth.invalid_state": "The sign-in attempt no longer matches this browser, or it expired. Try again.",
	"oauth.missing_redirect_uri": "A redirect address is required to continue this sign-in.",
	"oauth.invalid_redirect_uri": "That redirect address is not on the server’s allowed list.",
	"oauth.callback_url_not_configured": "This server has no sign-in callback URL configured yet.",
	"ldap.missing_host": "The LDAP server host is required.",
	"ldap.missing_base_dn": "The LDAP base DN is required.",
	"ldap.invalid_port": "The LDAP port number is not valid.",
	"ldap.connection_failed": "The server could not connect to the LDAP directory.",
	"ldap.bind_failed": "The LDAP credentials could not sign in to the directory.",
	"ldap.error": "The LDAP directory returned an error.",
	"ldap.runtime_error": "The LDAP connection test failed unexpectedly.",
	"syncplay.create_failed": "The watch group could not be created.",
	"syncplay.join_failed": "The watch group could not be joined.",
	"syncplay.leave_failed": "You could not leave the watch group.",
	"syncplay.group_limit_reached": "The maximum number of watch groups has been reached.",
	"syncplay.group_not_found": "That watch group no longer exists.",
	"syncplay.invalid_password": "The group password is not correct.",
	"syncplay.group_full": "That watch group is full.",
	"syncplay.queue_limit_exceeded": "The watch queue has reached its maximum size.",
	UNKNOWN_MESSAGE: "The sync session did not understand that message.",
	HANDLER_ERROR: "The sync session hit an internal error handling your request.",
	NOT_AUTHENTICATED: "Sign in to the sync session before continuing.",
	NOT_IN_GROUP: "You are not in a watch group right now.",
	NOT_HOST: "Only the group host can do that.",
	INVALID_NEW_HOST: "That member cannot take over as host.",
	MEMBER_NOT_FOUND: "That group member could not be found.",
	SAME_HOST: "That member is already the host.",
	CREATE_FAILED: "The watch group could not be created.",
	JOIN_FAILED: "The watch group could not be joined.",
	LEAVE_FAILED: "You could not leave the watch group.",
	PROTOCOL_VERSION_MISMATCH: "This client’s sync protocol does not match the server’s."
};
[...Object.keys({
	es: () => import("./es-C-SYZMoj.js").then((e) => e.ES_ERROR_CATALOG),
	fr: () => import("./fr-Bfp48p7S.js").then((e) => e.FR_ERROR_CATALOG),
	de: () => import("./de-Dkc0-P0A.js").then((e) => e.DE_ERROR_CATALOG),
	it: () => import("./it-Vhh7lkJG.js").then((e) => e.IT_ERROR_CATALOG),
	pt_BR: () => import("./pt_BR-BfEzNR1N.js").then((e) => e.PT_BR_ERROR_CATALOG),
	ja: () => import("./ja-BhiTk21t.js").then((e) => e.JA_ERROR_CATALOG)
})];
var sr = /* @__PURE__ */ new Map(), cr = {
	en: "Something went wrong.",
	es: "Algo salió mal.",
	fr: "Une erreur est survenue.",
	de: "Etwas ist schiefgelaufen.",
	it: "Qualcosa è andato storto.",
	pt_BR: "Algo deu errado.",
	ja: "問題が発生しました。"
}, lr = new Set(rr);
function ur(e) {
	return typeof e == "string" && lr.has(e);
}
var dr = {
	en: or,
	get es() {
		return sr.get("es") ?? or;
	},
	get fr() {
		return sr.get("fr") ?? or;
	},
	get de() {
		return sr.get("de") ?? or;
	},
	get it() {
		return sr.get("it") ?? or;
	},
	get pt_BR() {
		return sr.get("pt_BR") ?? or;
	},
	get ja() {
		return sr.get("ja") ?? or;
	}
};
function fr(e) {
	return typeof e == "string" && Object.prototype.hasOwnProperty.call(dr, e) ? e : "en";
}
function pr(e, t, n) {
	if (ur(e)) {
		let n = dr[fr(t)][e];
		if (typeof n == "string" && n !== "") return n;
		let r = dr.en[e];
		if (typeof r == "string" && r !== "") return r;
	}
	return typeof n == "string" && n.trim() !== "" ? n : cr[fr(t)];
}
// src/utils/plural.ts
var mr = [
	"zero",
	"one",
	"two",
	"few",
	"many",
	"other"
], hr = /* @__PURE__ */ new Map(), gr = "\0";
function _r(e) {
	let t = e?.locale, n = e?.type ?? "cardinal", r = `${t ?? ""}${gr}${n}`, i = hr.get(r);
	return i || (i = new Intl.PluralRules(t, { type: n }), hr.set(r, i)), i;
}
function vr(e, t, n) {
	if (!e.includes("|")) return e;
	let r = e.split("|").map((e) => e.trim());
	if (r.length === 1) return r[0];
	let i = _r(n), a = new Set(i.resolvedOptions().pluralCategories), o = mr.filter((e) => a.has(e)), s = {};
	return o.forEach((e, t) => {
		s[e] = r[Math.min(t, r.length - 1)];
	}), function(e, t, n) {
		let r = t[function(e, t) {
			return Number.isFinite(e) ? _r(t).select(e) : "other";
		}(e, n)];
		return r === void 0 ? t.other : r;
	}(t, {
		...s,
		other: s.other ?? r[r.length - 1]
	}, n);
}
// src/i18n/messages.ts
var yr = {
	common: {
		retry: "Retry",
		close: "Close",
		dismiss: "Dismiss",
		loading: "Loading",
		notifications: "Notifications",
		noMatches: "No matches",
		noOptions: "No options",
		detailsUnavailable: "Details for “{name}” aren’t available in this app.",
		missingMediaId: "No item was selected. Choose one from your library.",
		missingSeasonId: "No season was selected. Choose one from the series page.",
		searchPlaceholder: "Search…",
		selectPlaceholder: "Select…",
		breadcrumb: "Breadcrumb",
		pageOf: "Page {page} of {pages}",
		help: "Help",
		helpFor: "Help for {field}",
		learnMore: "Learn more",
		scrollLeft: "Scroll left",
		scrollRight: "Scroll right",
		toggle: "Toggle",
		seeAll: "See all",
		edit: "Edit",
		delete: "Delete",
		remove: "Remove",
		cancel: "Cancel",
		create: "Create",
		update: "Update",
		notSet: "Not set",
		notFound: "Not found"
	},
	help: { defaultTitle: "Help" },
	tabs: { defaultLabel: "Tabs" },
	confirm: {
		title: "Are you sure?",
		cancel: "Cancel",
		confirm: "Confirm"
	},
	notFound: {
		title: "Page not found",
		description: "The page you are looking for does not exist or has moved.",
		goHome: "Go home"
	},
	errors: {
		network: "Couldn’t reach the server. Check your connection and try again.",
		timeout: "The request timed out. Please try again.",
		requestFailed: "Request failed."
	},
	shell: {
		skipToContent: "Skip to content",
		primaryNav: "Primary navigation",
		openMenu: "Open navigation menu",
		menu: "Menu",
		openCommandPalette: "Open command palette ({chord})",
		browse: "Browse",
		explore: "Explore",
		recommendations: "For you",
		watchHistory: "Watch history",
		settings: "Settings",
		themeToggleLabel: "Theme: {current} (switch to {next})",
		account: "Account",
		accountNamed: "Account: {name}",
		signOut: "Sign out",
		signIn: "Sign in",
		switchProfile: "Switch profile",
		manageProfiles: "Manage profiles",
		playlists: "Playlists",
		parentalControls: "Parental controls",
		chunkLoadFailed: "Couldn’t load a page. The app may have been updated.",
		reload: "Reload",
		navAdminGroup: "Admin · {label}",
		custodyStarveBanner: "Watch parties and play-on-this-device commands are unavailable under cookie sign-in."
	},
	nav: {
		admin: "Admin",
		dashboard: "Dashboard",
		users: "Users",
		logs: "Logs",
		webhooks: "Webhooks",
		webhookLogs: "Webhook logs",
		services: "Services",
		integrations: "Integrations",
		backup: "Backup",
		castDevices: "Cast devices",
		dlnaServer: "DLNA server",
		remoteAccess: "Remote Access",
		liveTv: "Live TV / DVR",
		collections: "Collections",
		watchHistory: "Watch history",
		syncPlay: "SyncPlay",
		libraries: "Libraries",
		duplicates: "Duplicates",
		plugins: "Plugins",
		tasks: "Tasks",
		transcoding: "Transcoding",
		settings: "Settings",
		serverTraffic: "Server traffic",
		auditLogs: "Audit logs",
		requestQueue: "Request Queue",
		mcpTokens: "MCP tokens"
	},
	profiles: {
		whoIsWatching: "Who’s watching?",
		loading: "Loading profiles…",
		active: "Active",
		manageTitle: "Manage profiles",
		manageHint: "Pick a profile to switch to it, or rename and delete the ones you have.",
		use: "Switch to",
		add: "Add profile",
		rename: "Rename",
		renameTooShort: "Profile names need at least 3 characters.",
		delete: "Delete",
		deleteConfirm: "Delete “{name}”? This profile cannot be recovered.",
		save: "Save",
		cancel: "Cancel",
		deleteBlocked: "The last profile on an account cannot be deleted.",
		empty: "No profiles on this account yet.",
		avatarInvalidType: "Select a PNG, JPEG, or WEBP image.",
		avatarTooLarge: "That file is too large. The maximum size is 5 MB.",
		avatarUpdated: "Avatar updated.",
		avatarUploadFailed: "Couldn’t upload the avatar.",
		avatarRemoved: "Avatar removed.",
		avatarRemoveFailed: "Couldn’t remove the avatar.",
		pinTitle: "Enter PIN",
		pinHint: "Enter the PIN for “{name}” to continue.",
		pinLabel: "PIN",
		pinUnlock: "Unlock",
		loadError: "Could not load your profiles.",
		switchError: "Could not switch profiles.",
		unknownProfileError: "Cannot switch to an unknown profile.",
		createError: "Could not create the profile.",
		renameError: "Could not rename the profile.",
		deleteError: "Could not delete the profile."
	},
	palette: {
		title: "Command palette",
		placeholder: "Type a command or search…",
		commands: "Commands",
		recent: "Recent",
		noResults: "No matching commands",
		searchLibrary: "Search library for “{query}”",
		goToBrowse: "Go to Browse",
		goToSettings: "Go to Settings",
		goToSecuritySettings: "Go to Security settings",
		goToSessionSettings: "Go to Sessions",
		themeNocturne: "Theme: Nocturne",
		themeDaylight: "Theme: Daylight",
		themeMidnight: "Theme: Midnight",
		toggleDensity: "Toggle density",
		toggleReducedMotion: "Toggle reduced motion",
		toggleAtmosphere: "Toggle atmosphere",
		resetPreferences: "Reset preferences",
		groupNavigation: "Navigation",
		groupTheme: "Theme",
		groupPreferences: "Preferences"
	},
	auth: {
		loginEyebrow: "Member access",
		loginTitle: "Welcome back",
		loginSubtitle: "Sign in to continue to your cinema.",
		signupEyebrow: "Now showing",
		signupTitle: "Create your account",
		signupSubtitle: "Your private cinema, anywhere.",
		email: "Email",
		emailPlaceholder: "you@example.com",
		password: "Password",
		passwordPlaceholder: "Your password",
		passwordSignupPlaceholder: "At least 8 characters",
		username: "Username",
		usernamePlaceholder: "Your username",
		usernameOrEmail: "Username or email",
		usernameOrEmailPlaceholder: "you@example.com or your username",
		confirmPassword: "Confirm password",
		confirmPasswordPlaceholder: "Repeat your password",
		showPassword: "Show password",
		hidePassword: "Hide password",
		signIn: "Sign in",
		signingIn: "Signing in…",
		createAccount: "Create account",
		creatingAccount: "Creating account…",
		orContinueWith: "or continue with",
		loginFooterPrompt: "New to Phlix?",
		signupLink: "Create an account",
		passwordRecoveryHint: "Locked out? Ask your server admin to reset your password.",
		signupFooterPrompt: "Already have an account?",
		signInLink: "Sign in",
		emailRequired: "Enter your email.",
		emailInvalid: "Enter a valid email address.",
		passwordRequired: "Enter your password.",
		identifierRequired: "Enter your username or email.",
		usernameRequired: "Choose a username.",
		usernameMinLength: "Username must be at least 3 characters.",
		passwordChoose: "Choose a password.",
		passwordMinLength: "Password must be at least 8 characters.",
		passwordMismatch: "Passwords do not match.",
		confirmPasswordRequired: "Confirm your password.",
		signInFailed: "Couldn’t sign in.",
		serverUnreachable: "Couldn’t reach the server. Check your connection and try again.",
		signupFailed: "Couldn’t create your account. Please try again.",
		sessionExpired: "Session expired. Please sign in again."
	},
	connect: {
		eyebrow: "Get started",
		title: "Connect to your server",
		subtitle: "Enter the address of your Phlix media server or hub.",
		addressLabel: "Server address",
		addressPlaceholder: "https://your-server:8096",
		hint: "For a server on your network this is usually its local address, e.g. http://192.168.1.50:8096.",
		connect: "Connect",
		connecting: "Connecting…",
		addressRequired: "Enter your server address.",
		invalidAddress: "Enter a valid http:// or https:// server address.",
		unreachable: "Couldn’t reach a Phlix server at that address. Check it and try again.",
		connectAnyway: "Connect anyway",
		plaintextWarning: "This server is unencrypted (http). Your login could be intercepted in transit. Use https if you can.",
		plaintextConfirm: "Connect over http anyway",
		originConfirm: "You are connecting to {origin} for the first time. Your sign-in token will be sent there. Continue?",
		confirmContinue: "Yes, connect",
		confirmCancel: "Cancel",
		scan: "Scan your network",
		scanning: "Scanning…",
		scanFailed: "Couldn’t scan your network right now. Enter the address manually.",
		scanEmpty: "No Phlix servers found on your network.",
		scanListLabel: "Servers found on your network"
	},
	player: {
		play: "Play",
		pause: "Pause",
		back: "Back",
		nowPlaying: "Now playing",
		previousEpisode: "Previous episode",
		nextEpisode: "Next episode",
		skipIntro: "Skip intro",
		skipOutro: "Skip end credits",
		skipLabelIntro: "Intro",
		skipLabelCredits: "End credits",
		skipLabelSkipCredits: "Skip credits",
		seekBackward: "Back 10 seconds",
		seekForward: "Forward 10 seconds",
		keyboardShortcuts: "Keyboard shortcuts",
		sleepTimer: "Sleep timer",
		sleepTimerRemaining: "Sleep timer: {time} remaining",
		pip: "Picture-in-picture",
		exitPip: "Exit picture-in-picture",
		theater: "Theater mode",
		exitTheater: "Exit theater mode",
		fullscreen: "Fullscreen",
		exitFullscreen: "Exit fullscreen",
		miniPlayer: "Mini player",
		expand: "Expand to full player",
		closePlayer: "Close player",
		seek: "Seek",
		shuffle: "Shuffle",
		repeat: "Repeat",
		selectTrack: "Select a track to play",
		queue: "Queue",
		queueEmpty: "Queue is empty",
		removeFromQueue: "Remove from queue",
		moveUp: "Move {title} up",
		moveDown: "Move {title} down",
		openQueue: "Open queue",
		mute: "Mute",
		unmute: "Unmute",
		volume: "Volume",
		playbackSpeed: "Playback speed",
		quality: "Quality",
		qualityAuto: "Auto",
		qualityAutoActive: "Auto ({label})",
		qualityOriginal: "Original ({height}p)",
		directStream: "Direct",
		qualityDirectStream: "Direct stream — quality is determined by the source file",
		captionsOn: "Captions (on)",
		captionsOff: "Captions (off)",
		captionsAndSubtitles: "Captions and subtitles",
		subtitles: "Subtitles",
		subtitleTrack: "Subtitle track",
		off: "Off",
		audio: "Audio",
		audioTrack: "Audio track",
		audioOriginal: "Original",
		captionStyle: "Caption style",
		size: "Size",
		captionSize: "Caption size",
		color: "Color",
		captionColor: "Caption color",
		background: "Background",
		captionBackground: "Caption background",
		edge: "Edge",
		captionEdge: "Caption edge",
		subtitleDelay: "Subtitle delay",
		audioDelay: "Audio delay",
		delayDecrease: "Decrease delay",
		delayIncrease: "Increase delay",
		delayReset: "Reset delay",
		delayValue: "{offset}s",
		captionSizeSmall: "Small",
		captionSizeMedium: "Medium",
		captionSizeLarge: "Large",
		captionSizeExtraLarge: "Extra large",
		captionColorWhite: "White",
		captionColorYellow: "Yellow",
		captionColorCyan: "Cyan",
		captionColorGreen: "Green",
		captionBackgroundSemi: "Semi-transparent",
		captionBackgroundSolid: "Solid",
		captionEdgeNone: "None",
		captionEdgeDropShadow: "Drop shadow",
		captionEdgeOutline: "Outline",
		captionEdgeRaised: "Raised",
		trackNumbered: "Track {number}",
		audioTrackNumbered: "Audio {number}",
		addSubtitles: "Add subtitles…",
		subtitleSearchTitle: "Add subtitles",
		subtitleSearchLanguages: "Languages",
		subtitleSearchAction: "Search",
		subtitleSearching: "Searching for subtitles…",
		subtitleSearchEmpty: "No subtitles found",
		subtitleSearchEmptyHint: "Try a different language, or check back later.",
		subtitleSearchPrompt: "Pick a language and search to find subtitles.",
		subtitleSearchError: "Couldn’t search for subtitles. Please try again.",
		subtitleAdd: "Add",
		subtitleAdding: "Adding…",
		subtitleAdded: "{language} subtitle added.",
		subtitleAddedGeneric: "Subtitle added.",
		subtitleAddError: "Couldn’t add that subtitle. Please try again.",
		subtitleAddNotFound: "That subtitle is no longer available.",
		subtitleQuota: "Subtitle download limit reached.",
		subtitleQuotaRemaining: "Your subtitle quota has {count} download left this period. | Your subtitle quota has {count} downloads left this period.",
		subtitleQuotaReset: "Subtitle download limit reached. Resets at {time}.",
		subtitleHearingImpaired: "SDH",
		subtitleHearingImpairedFull: "Hearing impaired",
		subtitleRating: "Rating {rating}",
		subtitleDownloads: "{count} download | {count} downloads",
		subtitleFps: "{fps} fps",
		subtitleAddLabel: "Add {release} from {provider}",
		chapters: "Chapters",
		chapterList: "Chapter list",
		noChapters: "No chapters",
		keyboard: "Keyboard",
		arrowLeft: "Left arrow",
		arrowRight: "Right arrow",
		arrowUp: "Up arrow",
		arrowDown: "Down arrow",
		resumePlayback: "Resume playback",
		resumeFrom: "Resume from {time}?",
		resume: "Resume",
		startOver: "Start over",
		upNext: "Up next",
		startsIn: "Starts in {count} second | Starts in {count} seconds",
		startingNow: "Starting…",
		buffering: "Buffering…",
		playNow: "Play now",
		cancel: "Cancel",
		transcodePreparingHeading: "Preparing your stream…",
		transcodePreparingTitled: "“{title}” is being converted to a format your browser can play. This starts in a moment.",
		transcodePreparingUntitled: "This title is being converted to a format your browser can play. This starts in a moment.",
		transcodeHeading: "Can’t start playback right now",
		transcodeBodyTitled: "We couldn’t start playback for “{title}” right now. Please try again later.",
		transcodeBodyUntitled: "We couldn’t start playback for this title right now. Please try again later.",
		goBack: "Go back",
		themeMute: "Mute theme music",
		themeUnmute: "Unmute theme music",
		themeStop: "Stop theme music",
		skipControls: "Skip controls",
		backToAudiobook: "Back to audiobook",
		byAuthor: "by {author}",
		chapterNumber: "Chapter {number}",
		skipBack30: "Skip back 30 seconds",
		skipForward30: "Skip forward 30 seconds",
		playbackSpeedValue: "Playback speed: {speed}x",
		missingAudiobookId: "No audiobook was selected. Choose one from your library.",
		audiobookNotFound: "Audiobook not found",
		audiobookLoadFailed: "Couldn’t load the audiobook. Please try again.",
		findSimilar: "Find similar",
		similarMedia: "Similar media",
		similarIntro: "Similar intros",
		similarOutro: "Similar outros",
		similarCredits: "Similar end credits",
		similarAd: "Similar ads",
		similarSearching: "Finding similar media",
		similarEmpty: "No similar media found",
		similarEmptyHint: "Try a different marker or position.",
		similarFailed: "Couldn’t load similar titles. Please try again.",
		castButton: "Cast",
		castMenuTitle: "Cast to a device",
		castSearching: "Searching for devices…",
		castNoneFound: "No devices found on your network",
		castLoadFailed: "Could not list devices",
		castFamilyChromecast: "Chromecast",
		castFamilyAirplay: "AirPlay",
		castFamilyRoku: "Roku",
		castFamilyDlna: "DLNA",
		castTakeOver: "Take over",
		castSendBack: "Send back",
		castActiveSession: "Active session",
		castStarted: "Playing on {device}",
		castStartFailed: "Could not start playback on this device",
		castStopFailed: "Could not stop playback on this device"
	},
	invite: {
		title: "Accept invite",
		accepting: "Accepting…",
		granted: "You’ve been granted access to the library.",
		viewShared: "View shared libraries",
		lead: "You’ve been invited to access a library.",
		needAuth: "You’ve been invited to access a library. Sign in or create an account to accept.",
		notFound: "This invite link was not found.",
		expired: "This invite link has expired or been exhausted.",
		sessionExpired: "Session expired. Please sign in again.",
		invalidToken: "Invalid invite token.",
		failed: "Couldn’t accept the invite.",
		revokeConfirm: "This invite link stops working immediately. It cannot be restored.",
		revokeLabel: "Revoke link",
		revoked: "Invite link revoked.",
		revokeFailed: "Couldn’t revoke the invite link.",
		linkCopied: "Link copied to clipboard.",
		linkCopyFailed: "Couldn’t copy the link.",
		urlCopied: "Invite URL copied to clipboard.",
		urlCopyFailed: "Couldn’t copy the URL.",
		tokenCopied: "Invite token copied to clipboard.",
		tokenCopyFailed: "Couldn’t copy the token."
	},
	shares: {
		revokeConfirm: "This person loses access immediately. A new share is needed to give it back.",
		revokeLabel: "Revoke share",
		revoked: "Share revoked.",
		revokeFailed: "Couldn’t revoke the share.",
		permRead: "Read",
		permReadwrite: "Read and write",
		statusPending: "Pending",
		statusAccepted: "Accepted",
		statusRejected: "Rejected",
		statusActive: "Active",
		statusRevoked: "Revoked"
	},
	servers: {
		statusOnline: "Online",
		statusOffline: "Offline",
		statusClaiming: "Claiming",
		statusDisabled: "Disabled"
	},
	federation: { removeConfirm: "Remove “{name}” from your peers? The connection and every library shared with it end immediately — re-adding later requires pairing again from scratch (their URL and public key). This cannot be undone." },
	itemActions: {
		addFavorite: "Add to my list",
		removeFavorite: "Remove from my list",
		inFavorites: "In my list",
		watchlist: "My list",
		addedToList: "Added “{name}” to my list.",
		removedFromList: "Removed “{name}” from my list.",
		markWatched: "Mark watched",
		watched: "Watched",
		markWatchedAria: "Mark as watched",
		markUnwatchedAria: "Mark as unwatched",
		resumeProgress: "Resume {name}",
		moreInfo: "More info",
		moreActions: "More actions",
		matchMetadata: "Match metadata",
		addToPlaylist: "Add to playlist",
		markUnwatched: "Mark unwatched",
		download: "Download",
		missingEpisodes: "View missing episodes",
		editMetadata: "Edit metadata",
		editImages: "Edit images",
		exploreData: "Explore item data",
		remove: "Remove",
		dangerSuffix: "{label} (danger)",
		favoriteAddError: "Couldn’t add to my list.",
		favoriteRemoveError: "Couldn’t remove from my list.",
		markWatchedError: "Couldn’t mark as watched.",
		markUnwatchedError: "Couldn’t mark as unwatched.",
		ratingSaveError: "Couldn’t save rating.",
		downloadPreparing: "Preparing download…",
		downloadUnsafe: "Couldn’t start the download because the link is unsafe.",
		downloadStarted: "Download started.",
		downloadFailed: "Couldn’t start the download.",
		missingLoading: "Checking for missing episodes…",
		noMissingEpisodes: "No missing episodes.",
		missingEpisodesCount: "{count} episode missing. | {count} episodes missing.",
		missingEpisodesFailed: "Couldn’t load missing episodes.",
		shuffleNothing: "Nothing to shuffle yet.",
		shuffleQueued: "Shuffle queued.",
		shuffleFailed: "Couldn’t start shuffle play.",
		like: "Like",
		dislike: "Dislike"
	},
	media: {
		new: "New",
		loadingMedia: "Loading media",
		loadingMore: "Loading more…",
		backToTop: "Back to top",
		loadFailed: "Couldn’t load media.",
		loadMoreFailed: "Couldn’t load more.",
		titlesLoadFailed: "Some titles failed to load. Scroll to try again.",
		choosePoster: "Choose poster",
		posterSubject: "Select a poster for {name}",
		loadingPosters: "Loading posters",
		tmdbNotConfigured: "TMDB is not configured",
		tmdbMetadataHint: "Configure a TMDB API key in admin settings to search for metadata matches.",
		tmdbPosterHint: "Configure a TMDB API key in admin settings to search for poster alternatives.",
		postersAlt: "{provider} posters",
		posterAlt: "{provider} poster",
		posterAltCurrent: "{provider} poster (current)",
		noPosters: "No posters available",
		noPostersHint: "No poster alternatives were found for this item.",
		runtimeMinutes: "{minutes}m"
	},
	reader: {
		decreaseFont: "Decrease font size",
		increaseFont: "Increase font size",
		lightMode: "Light mode",
		sepiaMode: "Sepia mode",
		darkMode: "Dark mode"
	},
	mcpTokens: {
		title: "MCP tokens",
		revokeSuccess: "Revoked “{name}”.",
		revokeFailed: "Couldn’t revoke the token.",
		subtitle: "Personal access tokens an MCP client (Claude Desktop, an agent runner, an editor plugin) presents to this hub.",
		hintUse: "An MCP token lets an assistant reach the servers {you} own, and nothing else. The token is shown {once} when you create it and is never recoverable afterwards. {revoke} removes it immediately.",
		hintYou: "you",
		hintOnce: "once",
		newToken: "New token",
		loadErrorTitle: "Couldn’t load MCP tokens",
		loadFailedToast: "Couldn’t load MCP tokens.",
		emptyTitle: "No MCP tokens",
		emptyDescription: "Create a token to let an MCP client reach your servers on your behalf.",
		statusRevoked: "Revoked",
		statusExpired: "Expired",
		statusActive: "Active",
		noScopes: "No scopes",
		created: "Created {date}",
		expires: "Expires {date}",
		neverUsed: "Never used",
		revoke: "Revoke",
		newTitle: "New MCP token",
		nameLabel: "Name",
		namePlaceholder: "e.g. Claude Desktop",
		scopesLegend: "Scopes",
		scopesHint: "A token can only ever be narrower than your account. Scopes never grant access to a server you do not own.",
		scopesWarn: "Select at least one scope — a token with none would authenticate but authorize nothing, so the hub refuses it.",
		scopeRequiredToast: "Select at least one scope.",
		createFailedToast: "Couldn’t create the MCP token.",
		createButton: "Create token",
		copied: "Token copied to clipboard.",
		copyFailed: "Could not copy — select the token and copy it manually.",
		revealTitle: "Copy your token now",
		revealWarn: "This is the only time this token will ever be shown. Phlix stores only a SHA-256 hash of it, so it cannot be looked up, re-sent or recovered. If you lose it, you must revoke this token and create a new one.",
		copy: "Copy",
		revealUse: "Give it to your MCP client as an {header} header against {endpoint}. Every token starts {prefix}.",
		scopesOf: "Scopes: {list}",
		scopesNone: "none",
		ackSaved: "I have saved this token somewhere safe.",
		done: "Done",
		revokeConfirmTitle: "Revoke this token?",
		revokeConfirmBody: "“{name}” stops working immediately and every MCP client using it loses access. This cannot be undone.",
		revokeToken: "Revoke token",
		unnamed: "Unnamed token"
	},
	syncplay: {
		syncPlay: "SyncPlay",
		inRoom: "In SyncPlay room",
		createRoom: "Create room",
		joinRoom: "Join room",
		leaveRoom: "Leave room",
		leaveConfirm: "Leave “{name}”? Others lose sync if you host.",
		joinedRoom: "Joined {name}.",
		joiningRoom: "Joining “{name}”.",
		members: "{count} member | {count} members",
		moreMembers: "+{count} more",
		unknownMember: "Unknown member",
		synced: "Synced",
		outOfSync: "Out of sync",
		reSyncing: "Re-syncing…",
		roomName: "Room name",
		roomId: "Room ID",
		create: "Create",
		join: "Join",
		cancel: "Cancel",
		loading: "Loading…",
		noRooms: "No rooms available",
		errorCreate: "Couldn’t create the room.",
		errorJoin: "Couldn’t join the room.",
		errorLeave: "Couldn’t leave the room.",
		errorLoadRooms: "Couldn’t load the rooms.",
		errorRefreshState: "Couldn’t refresh the room state.",
		errorRefreshMembers: "Couldn’t refresh the member list.",
		commandNotDelivered: "Couldn’t deliver the SyncPlay command to the group.",
		yourRole: "You are {role}",
		roleOwner: "Owner",
		roleMember: "Member",
		roleEditor: "Editor",
		roleContributor: "Contributor",
		currentRoom: "Current room",
		notInRoom: "You’re not in a SyncPlay room.",
		notInRoomHint: "Create or join a room to watch together with others.",
		title: "SyncPlay",
		roomNamePlaceholder: "Enter room name",
		roomIdPlaceholder: "Enter room ID",
		waitingForMembers: "Waiting for members…",
		rewind: "Rewind",
		fastForward: "Fast forward",
		playAll: "Play for everyone",
		pauseAll: "Pause for everyone",
		modeSelect: "Create or join a room",
		commandFailed: "That control did not reach the group. Check your connection and try again.",
		commandRejected: "The watch group refused that action.",
		reconnectExhausted: "Couldn’t reconnect to the watch group.",
		cookieCustodyUnavailable: "Watch parties are unavailable under cookie sign-in.",
		roomPassword: "Password",
		passwordOptional: "Leave empty for a password-free room.",
		lockedRoomHint: "This room is password-protected — enter the password to join.",
		lockedRoom: "Password-protected",
		availableRooms: "Rooms"
	},
	library: {
		titlesCount: "{total} title | {total} titles",
		posterUpdated: "Updated poster for “{name}”.",
		nothingToPlay: "Nothing to play yet.",
		markedWatched: "Marked “{name}” as watched.",
		markedUnwatched: "Marked “{name}” as unwatched.",
		itemRemoved: "Removed “{name}”.",
		itemRemoveFailed: "Couldn’t remove “{name}”.",
		unknownError: "Something went wrong.",
		loadTitlesError: "Couldn’t load titles",
		loadTitlesErrorTitle: "Couldn’t load titles",
		noMediaTitle: "No media found",
		noMediaHint: "Try adjusting your filters.",
		metadataUpdated: "Updated metadata for “{name}”.",
		scanIdle: "Idle",
		scanQueued: "Queued",
		scanRunning: "Running",
		scanCompleted: "Completed",
		scanFailed: "Failed",
		scanStatusUnavailable: "Status unavailable",
		scanFailedHint: "Scan failed — check the server logs for details.",
		scanFailedDetails: "Technical details",
		typeMovie: "Movie",
		typeSeries: "Series",
		typeMusic: "Music",
		typePhoto: "Photo",
		typeVideo: "Video",
		typeBook: "Book",
		typeAudiobook: "Audiobook"
	},
	browse: {
		continueWatching: "Continue watching",
		nextUp: "Next up",
		recommended: "Recommended",
		mostWatched: "Most watched",
		noLibrariesTitle: "No libraries yet",
		noLibrariesDescription: "Once a library is added it shows up here as its own section.",
		loadNextUpError: "Couldn’t load next up.",
		loadFavoritesError: "Couldn’t load your list.",
		loadRecommendationsError: "Couldn’t load recommendations.",
		loadMostWatchedError: "Couldn’t load most watched.",
		loadingLibraries: "Loading libraries",
		loadLibrariesError: "Couldn’t load libraries.",
		removeConfirm: "Remove “{name}” from the library? This cannot be undone.",
		rowLoadError: "Couldn’t load “{name}”."
	},
	playlist: {
		loadError: "Couldn’t load this playlist.",
		loadErrorTitle: "Couldn’t load this playlist",
		itemsCount: "{count} item | {count} items",
		play: "Play",
		delete: "Delete playlist",
		deleteConfirm: "Delete playlist {name} ({items})? This cannot be undone.",
		readOnly: "Shared playlist. Only its owner (or an admin) can change it.",
		emptyTitle: "This playlist is empty",
		emptyHintManage: "Add titles from any card’s ⋯ menu with “Add to playlist”.",
		emptyHintReadOnly: "Only the playlist’s owner can add titles.",
		removeAria: "Remove {name} from playlist",
		loading: "Loading playlist…",
		removed: "Removed “{name}” from the playlist.",
		removeFailed: "Couldn’t remove from the playlist.",
		undo: "Undo",
		restoreFailed: "Couldn’t restore to the playlist.",
		deleted: "Deleted playlist “{name}”.",
		deleteFailed: "Couldn’t delete the playlist.",
		pickerChoice: "Playlist choice",
		existingTab: "Existing playlist",
		newTab: "New playlist",
		loadingPlaylists: "Loading playlists…",
		noPlaylistsTitle: "No playlists yet",
		noPlaylistsHint: "Switch to “New playlist” to create your first one.",
		selectLabel: "Playlist",
		selectPlaceholder: "Select a playlist…",
		noLibraryId: "A new playlist can’t be created for this item because the media item’s library is unknown to this app.",
		nameLabel: "Playlist name",
		namePlaceholder: "My playlist",
		manage: "Manage playlists →",
		sharedReadOnly: "{name} (shared, read-only)",
		add: "Add",
		loadListFailed: "Couldn’t load playlists.",
		addedTo: "Added to playlist “{name}”.",
		addFailed: "Couldn’t add to the playlist.",
		createFailed: "Couldn’t create the playlist.",
		createdAddFailed: "Created the playlist, but couldn’t add the item.",
		deleteEmpty: "Delete empty playlist",
		emptyDeleted: "Deleted the empty playlist.",
		emptyDeleteFailed: "Couldn’t delete the empty playlist.",
		confirmDelete: "Delete"
	},
	bulk: {
		selected: "{total} selected",
		selectAll: "Select all",
		clear: "Clear selection",
		selectMode: "Select",
		done: "Done",
		selectItem: "Select “{name}”",
		deselectItem: "Deselect “{name}”",
		removeFromPlaylist: "Remove from playlist",
		pickPlaylist: "Choose a playlist",
		addedCount: "Added {total} title to “{name}”. | Added {total} titles to “{name}”.",
		markWatchedCount: "Marked {total} title as watched. | Marked {total} titles as watched.",
		alreadyWatched: "All selected titles are already watched.",
		removedCount: "Removed {total} title from the playlist. | Removed {total} titles from the playlist.",
		failedCount: "{total} title couldn’t be saved. | {total} titles couldn’t be saved."
	},
	music: {
		title: "Music library",
		titleColumn: "Title",
		nav: "Music",
		artists: "Artists",
		albums: "Albums",
		tracks: "Tracks",
		play: "Play",
		pause: "Pause",
		previous: "Previous track",
		next: "Next track",
		seek: "Seek",
		noArtists: "No artists found",
		noAlbums: "No albums found",
		noTracks: "No tracks found",
		albumCount: "{count} album | {count} albums",
		trackCount: "{count} track | {count} tracks",
		year: "Year",
		duration: "Duration",
		nowPlaying: "Now playing",
		loading: "Loading…",
		streamError: "Playback unavailable — the stream link may have expired.",
		crossfade: "Crossfade",
		crossfadeDuration: "Crossfade duration",
		crossfadeSeconds: "{seconds}s",
		gapless: "Gapless playback",
		audioQuality: "Audio quality",
		qualityLow: "Low",
		qualityMedium: "Medium",
		qualityHigh: "High",
		qualityLossless: "Lossless",
		allTracks: "All tracks",
		searchTracks: "Search tracks…",
		playAll: "Play all",
		matching: "matching “{query}”",
		noTracksMatch: "No tracks match your search.",
		selectTrack: "Select a track to play",
		artist: "Artist",
		album: "Album",
		of: "of",
		artistsTotal: "{total} artist | {total} artists",
		albumsTotal: "{total} album | {total} albums",
		tracksTotal: "{total} track | {total} tracks",
		tracksOnPage: "{total} track on this page | {total} tracks on this page",
		showingRange: "Showing {from}–{to} of {total}",
		pageOf: "Page {page} of {pages}",
		firstPage: "First page",
		prevPage: "Previous page",
		nextPage: "Next page",
		lastPage: "Last page",
		jumpToPage: "Jump to page",
		pageLoadFailed: "Couldn’t load that page. Your place is unchanged — try again.",
		pagination: "Pagination",
		paginationOf: "{label} pagination",
		shuffle: "Shuffle",
		queue: "Queue",
		queueEmpty: "Queue is empty",
		removeFromQueue: "Remove from queue",
		albumNotFound: "Album not found",
		artistNotFound: "Artist not found",
		artistsNotFound: "No artists found",
		artistsDescription: "Browse all artists in your library",
		trackListing: "Track listing",
		searchTracksAria: "Search tracks",
		musicTracksAria: "Music tracks"
	},
	books: {
		loadFailed: "Couldn’t load your books. Please try again.",
		missingBookId: "No book was selected. Choose one from your library.",
		notFound: "Book not found",
		pagesCount: "{count} page | {count} pages"
	},
	audiobooks: { loadFailed: "Couldn’t load your audiobooks. Please try again." },
	photos: {
		undated: "Undated",
		slideshowNoLibrary: "Open the slideshow from an album."
	},
	search: {
		showingOf: "Showing {shown} of {total} results",
		inputLabel: "Search movies, shows, music, books",
		requestFailed: "Couldn’t complete your search. Check your connection and try again.",
		title: "Search",
		inputPlaceholder: "Search movies, shows, music, books...",
		submit: "Search",
		searching: "Searching…",
		failedTitle: "Search failed",
		emptyTitle: "Search your library",
		emptyDescription: "Enter a query above to find movies, shows, music, books, and more.",
		noResultsTitle: "No results for “{query}”",
		noResultsDescription: "Try a different spelling or fewer words.",
		kindMovie: "Movies",
		kindSeries: "Series",
		kindSeason: "Seasons",
		kindEpisode: "Episodes",
		kindTrack: "Tracks",
		kindMusic: "Music",
		kindAlbum: "Albums",
		kindArtist: "Artists",
		kindVideo: "Videos",
		kindAudio: "Audio",
		kindBook: "Books",
		kindPhoto: "Photos",
		kindAudiobook: "Audiobooks",
		kindOther: "Other"
	},
	settings: {
		theme: "Theme",
		themeCatalogueUnavailable: "Theme catalog unavailable — showing the built-in themes.",
		themeLoadFailed: "Couldn’t load themes.",
		themeSavedLocally: "Saved on this device only — the server could not store it.",
		accent: "Accent",
		accentColor: "Accent color",
		display: "Display",
		atmosphere: "Atmosphere",
		playback: "Playback",
		subtitles: "Subtitles",
		density: "Density",
		gridDensity: "Grid density",
		cardSize: "Card size",
		motion: "Motion",
		filmGrainGlow: "Film-grain + ambient glow",
		autoplayNext: "Autoplay next episode",
		defaultVolume: "Default volume",
		defaultQuality: "Default quality",
		crossfade: "Crossfade",
		crossfadeDuration: "Crossfade duration",
		gaplessEnabled: "Gapless playback",
		preferredAudioQuality: "Audio quality",
		loudnessNormalization: "Loudness normalization",
		loudnessNormalizationHelp: "Smooths volume jumps between items while playing in this browser. Server-side broadcast-standard normalization is a separate operator setting.",
		screensaver: "Idle screensaver",
		screensaverDelay: "Idle time",
		screensaverHelp: "After a period of inactivity the screen shows your photo slideshow. It never takes over during playback or while a dialog is open.",
		defaultLanguage: "Default language",
		defaultSubtitleLanguage: "Default subtitle language",
		captionSize: "Caption size",
		captionColor: "Caption color",
		captionBackground: "Caption background",
		captionEdge: "Caption edge",
		resetAll: "Reset all preferences",
		resetConfirm: "Press again to confirm the reset",
		resetDone: "Preferences reset to defaults.",
		preferences: "Preferences",
		title: "Settings",
		sectionsLabel: "Settings sections",
		tabAppearance: "Appearance",
		tabPlayback: "Playback",
		tabSecurity: "Security",
		tabSessions: "Sessions",
		tabServer: "Server",
		unsaved: "Unsaved",
		saveGroup: "Save {name}",
		groupSaved: "{name} settings saved.",
		groupSaveError: "Couldn’t save {name} settings.",
		loadFailed: "Couldn’t load settings.",
		loadErrorTitle: "Couldn’t load settings",
		passkeyNotCreated: "No passkey was created. Try again."
	},
	sessions: {
		eyebrow: "Your account",
		title: "Device sessions",
		desc: "Review the devices signed in to your account and sign out the ones you don’t recognize.",
		cardTitle: "Active sessions",
		count: "{count} active session | {count} active sessions",
		truncated: "{count}+ active sessions (showing the {count} most recently used)",
		thisDevice: "This device",
		unknownDevice: "Unknown device",
		created: "Signed in {date}",
		lastUsed: "Last used {date}",
		lastUsedAt: "Last used {date}, {time} (server time)",
		refresh: "Refresh",
		loading: "Loading sessions…",
		revoke: "Sign out",
		revokeDevice: "Sign out {device}",
		revokeAll: "Sign out others",
		revokeConfirm: "Sign out this session? The device will need to sign in again.",
		revokeConfirmDevice: "Sign out {device}? The device will need to sign in again.",
		revokeAllConfirm: "Sign out {count} other session? That device will need to sign in again. | Sign out all {count} other sessions? Every device except this one will need to sign in again.",
		revokeSuccess: "Signed out of that device.",
		revokeError: "Couldn’t sign out that session.",
		revokeOthersSuccess: "{count} other session signed out. | {count} other sessions signed out.",
		revokeOthersError: "Couldn’t finish signing out the other sessions.",
		loadErrorTitle: "Couldn’t load sessions",
		loadError: "Couldn’t load your sessions. Check your connection and try again.",
		emptyTitle: "No active sessions",
		emptyDescription: "No sessions were returned. Refresh to check again."
	},
	explore: { title: "Explore similar titles" },
	recommendations: { title: "For you" },
	history: {
		title: "Watch history",
		minutesWatched: "{minutes} min | {minutes} min"
	},
	season: {
		play: "Play",
		watchlist: "My list",
		inFavorites: "In my list",
		addFavorite: "Add to my list",
		removeFavorite: "Remove from my list",
		markWatched: "Mark watched",
		watched: "Watched",
		markWatchedAria: "Mark as watched",
		markUnwatchedAria: "Mark as unwatched",
		noEpisodes: "No episodes to play yet",
		loadingAria: "Loading season",
		loadError: "Couldn’t load this season.",
		loadErrorTitle: "Couldn’t load this season",
		backToSeries: "Back to series",
		episodes: "Episodes",
		notFound: "Season not found",
		notFoundDescription: "{series} has no such season."
	},
	parental: {
		title: "Parental controls",
		schedules: "Schedules",
		tags: "Tags",
		streamLimits: "Stream limits",
		createSchedule: "Create schedule",
		editSchedule: "Edit schedule",
		scheduleName: "Name",
		scheduleNamePlaceholder: "e.g. Weekday Evenings",
		startTime: "Start time",
		endTime: "End time",
		days: "Days",
		active: "Active",
		inactive: "Inactive",
		addTag: "Add tag",
		tagName: "Tag name",
		tagNamePlaceholder: "e.g. kids, restricted, work",
		tagType: "Tag type",
		tagBlocked: "Blocked",
		tagAllowed: "Allowed",
		updateLimits: "Update limits",
		maxConcurrentStreams: "Max concurrent streams",
		maxBandwidth: "Max total bandwidth (Kbps)",
		maxBandwidthPlaceholder: "Leave empty for no limit",
		noProfileSelected: "No profile selected",
		noProfileSelectedHint: "Parental controls apply to one profile at a time. Pick a profile to edit its controls.",
		noSchedules: "No access schedules",
		noSchedulesHint: "Create schedules to limit when this profile can access content.",
		noTags: "No tags",
		noTagsHint: "Add tags to block or allow specific content categories.",
		scheduleUpdated: "Schedule updated.",
		scheduleCreated: "Schedule created.",
		scheduleDeleted: "Schedule deleted.",
		tagAdded: "Tag added.",
		tagRemoved: "Tag removed.",
		streamLimitsUpdated: "Stream limits updated.",
		deleteScheduleConfirm: "Delete schedule {name}?",
		removeTagConfirm: "Remove tag {tag}?",
		loadErrorSchedules: "Couldn’t load schedules.",
		loadErrorSchedulesTitle: "Couldn’t load schedules",
		loadErrorTags: "Couldn’t load tags.",
		loadErrorTagsTitle: "Couldn’t load tags",
		loadErrorStreamLimits: "Couldn’t load stream limits.",
		loadErrorStreamLimitsTitle: "Couldn’t load stream limits",
		scheduleSaveError: "Couldn’t save schedule.",
		scheduleDeleteError: "Couldn’t delete schedule.",
		tagAddError: "Couldn’t add tag.",
		tagRemoveError: "Couldn’t remove tag.",
		streamLimitsSaveError: "Couldn’t update stream limits.",
		profileLoadError: "Couldn’t load this profile.",
		retry: "Retry",
		eyebrow: "Profile controls",
		unidentifiedProfile: "Unidentified profile #{id}",
		sectionsAriaLabel: "Parental control sections",
		deleteSchedule: "Delete schedule",
		removeTag: "Remove tag",
		updateStreamLimits: "Update stream limits",
		nameRequired: "Name is required.",
		nameTooLong: "Name must be 100 characters or less.",
		startTimeInvalid: "Invalid start time. Use HH:MM (24-hour).",
		endTimeInvalid: "Invalid end time. Use HH:MM (24-hour).",
		daysRequired: "At least one day is required.",
		tagNameRequired: "Tag name is required.",
		tagTooLong: "Tag must be 100 characters or less.",
		maxStreamsMin: "Max concurrent streams must be at least 1."
	},
	admin: {
		"transcoding.title": "Transcoding",
		"transcoding.preferredAccelerator": "Preferred accelerator",
		"transcoding.hdrOutput": "HDR output",
		"transcoding.toneMapMode": "Tone map mode",
		"transcoding.help": "Configure hardware-accelerated encoding and HDR tone-mapping for transcoding. The server detects available accelerators from FFmpeg on startup.",
		"transcoding.accelHelp": "Choose which accelerator to prefer when hardware encoding is available. Software (CPU) encoding is always available as a fallback.",
		"transcoding.readonlyHelp": "Detected accelerators are shown for reference only: server-side persistence for the preferred accelerator is not exposed yet (W18), so this selection is read-only.",
		"transcoding.hdrHelp": "Control HDR-to-SDR tone mapping for displays that cannot handle native HDR.",
		"transcoding.noAccelerators": "No accelerators detected.",
		"transcoding.software": "Software",
		"transcoding.hardware": "Hardware",
		"transcoding.ffmpegVersion": "FFmpeg {version}",
		"transcoding.unknownVersion": "unknown",
		"transcoding.toneNone": "None — passthrough, no tone mapping",
		"transcoding.toneZscale": "Zscale — lightweight filmic tone mapping",
		"transcoding.toneLibplacebo": "Libplacebo — high-quality HDR → SDR mapping",
		"transcoding.saveButton": "Save transcoding settings",
		"transcoding.saved": "Transcoding settings saved.",
		"transcoding.saveError": "Couldn’t save transcoding settings.",
		"transcoding.loadErrorTitle": "Couldn’t load transcoding settings",
		settingsRejected: "The server rejected these settings — nothing was saved.",
		settingsRejectAllMethods: "At least one sign-in method must stay enabled. Keep at least one turned on and save again.",
		settingsRejectAdminLockout: "This change would leave an active administrator with no usable way to sign in. Enable another sign-in method for them first, then save again.",
		settingsForbidden: "You no longer have permission to change server settings. Sign in again as an administrator and try again.",
		settingsConflict: "The server could not apply those settings in its current state. Reload the settings and try again.",
		fixBeforeSaving: "Fix {keys} before saving.",
		settingsSaved: "Settings saved.",
		settingsRejectedDetail: "The server rejected these settings — nothing was saved. ({detail})",
		settingsInvalidJsonAt: "Invalid JSON at position {position}.",
		settingsInvalidJson: "Invalid JSON — it could not be parsed.",
		signupRejected: "Signup request from {name} rejected.",
		rejectSignupConfirm: "Reject the signup request from {name}?",
		"metrics.inMbps": "In (Mbps)",
		"metrics.outMbps": "Out (Mbps)",
		"metrics.requests": "Requests",
		"metrics.errors": "Errors",
		"logs.filterLabel": "Filter (client-side)",
		"logs.filterPlaceholder": "Search the lines on screen",
		"logs.levelsLabel": "Levels",
		"logs.levelChip": "Show only {level} lines",
		"logs.clearFilters": "Clear filters",
		"logs.noMatchesTitle": "No log lines match this filter",
		"logs.noMatchesHint": "Nothing in the fetched tail matches the active text or level filter. Clear it to see every line again.",
		"logs.filteredCount": "Showing {shown} of {total} lines"
	},
	filter: {
		searchHint: "Search titles, people, genres…",
		searchAria: "Search media",
		clearSearchAria: "Clear search",
		sortBy: "Sort by",
		sortAscending: "Sort ascending",
		sortDescending: "Sort descending",
		sortArtist: "Artist",
		sortName: "Name",
		sortDateAdded: "Date added",
		sortRuntime: "Runtime",
		sortGenre: "Genre",
		filters: "Filters",
		viewModeGroup: "View mode",
		viewGrid: "Grid view",
		viewList: "List view",
		viewBackdrop: "Backdrop view",
		viewTable: "Table view",
		genres: "Genres",
		addGenre: "Add a genre…",
		rating: "Rating",
		type: "Type",
		metadata: "Metadata",
		matchStatusGroup: "Metadata match status",
		matched: "Matched",
		unmatched: "Unmatched",
		year: "Year",
		ratingRange: "Rating range",
		yearFrom: "Year from",
		yearTo: "Year to",
		yearFromHint: "From",
		yearToHint: "To",
		min: "Min",
		max: "Max",
		minRating: "Minimum rating",
		maxRating: "Maximum rating",
		presets: "Presets",
		presetName: "Preset name",
		save: "Save",
		saveCurrent: "Save current",
		noPresets: "No saved presets",
		clearAll: "Clear all",
		deletePreset: "Delete preset {name}",
		removePill: "Remove {label}",
		pillFrom: "From {year}",
		pillTo: "To {year}",
		pillMinRating: "Min {rating}★",
		pillMaxRating: "Max {rating}★"
	},
	match: {
		subjectNoYear: "Find the right TMDB entry for {name}.",
		subjectWithYear: "Find the right TMDB entry for {name} ({year}).",
		search: "Search",
		titlePlaceholder: "Title to search for",
		yearPlaceholder: "Any",
		sourceInfo: "Source info",
		fileLabel: "File:",
		pathLabel: "Path:",
		tryAgain: "Try again",
		searching: "Searching TMDB",
		noResults: "No results found",
		noResultsHint: "Try a different title or clear the year.",
		useThis: "Use this",
		noDetails: "No match details were found for that result. Try another."
	},
	network: {
		statusHealthy: "Network Healthy",
		statusDegraded: "Network Degraded",
		statusOffline: "Network Offline",
		statusLoading: "Loading health status…",
		statusUnavailable: "Unable to load health status"
	},
	detail: {
		director: "Director",
		studios: "Studios",
		showNameTitles: "Show {name} titles",
		showTitlesWith: "Show titles with {name}",
		noOverview: "No overview available.",
		playTrailer: "Play Trailer",
		links: "Links",
		openExternal: "Open on {provider} (opens in a new tab)",
		crew: "Crew",
		cast: "Cast",
		files: "Files",
		moreLikeThis: "More like this",
		trailerModalTitle: "Trailer — {name}",
		trailerFrameTitle: "{name} trailer",
		notYetAvailable: "{action} isn’t available yet."
	},
	series: {
		seasons: "Seasons",
		loadingSeasons: "Loading seasons",
		noSeasons: "This series has no seasons available to watch.",
		episodeCount: "{count} episode | {count} episodes",
		treeAria: "Seasons and episodes",
		playEpisode: "Play {title}",
		viewEpisode: "View {title}",
		filesInfo: "Files info for {title}",
		filesInfoExpanded: "Files info for {title} (expanded)",
		collapseFiles: "Collapse files",
		expandFiles: "Expand files",
		filesLoading: "Loading…",
		noFiles: "No files",
		filesLoadFailed: "Couldn’t load files."
	},
	rating: {
		none: "No rating",
		outOfTen: "{score} out of 10",
		signInToRate: "Sign in to rate",
		rateStar: "Rate {star} out of {max} stars",
		saved: "Rating saved."
	},
	source: {
		unknownMark: "unknown",
		notKnownSource: "Not a known source",
		moveUp: "Move {name} up",
		moveDown: "Move {name} down",
		empty: "No sources — add one below.",
		addPlaceholder: "Add a source…",
		add: "Add a source",
		addLabeled: "Add a source to {label}"
	},
	inspector: {
		title: "Item data",
		titled: "Item data — {name}",
		hint: "Read-only view of this item’s stored data (no changes are saved).",
		noItem: "No item selected.",
		copied: "Copied",
		copyJson: "Copy JSON"
	}
}, br = /\{(\w+)\}/g;
function xr(e) {
	let t = {};
	for (let n of Object.keys(yr)) {
		let r = yr[n], i = e?.[n];
		t[n] = i && typeof i == "object" ? {
			...r,
			...i
		} : { ...r };
	}
	return t;
}
function Sr(e) {
	let t = xr(e);
	return (e, n) => {
		let r = e.indexOf("."), i = r === -1 ? "" : e.slice(0, r), a = r === -1 ? "" : e.slice(r + 1), o = t[i], s = o ? o[a] : void 0;
		return typeof s == "string" ? function(e, t) {
			return t ? e.replace(br, (e, n) => {
				let r = t[n];
				return r == null ? e : String(r);
			}) : e;
		}(Cr(s, n), n) : e;
	};
}
function Cr(e, t) {
	if (!e.includes("|")) return e;
	let n = t?.count, r = typeof n == "number" ? n : Number(n);
	if (!Number.isFinite(r)) {
		let t = e.split("|");
		return t[t.length - 1].trim();
	}
	return vr(e, r);
}
// src/api/tokenStore.ts
var wr = "access_token", Tr = "refresh_token", Er = "user";
function ei(e) {
	return e.mode === "cookie" ? "cookie" : "bearer";
}
function ti() {
	if (typeof window > "u") return null;
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}
var ni = class {
	constructor(e = ti()) {
		ut(this, "storage", void 0), ut(this, "memory", {}), this.storage = e;
	}
	getAccessToken() {
		return this.read(wr);
	}
	setAccessToken(e) {
		this.write(wr, e);
	}
	getRefreshToken() {
		return this.read(Tr);
	}
	setRefreshToken(e) {
		this.write(Tr, e);
	}
	getUser() {
		let e = this.read(Er);
		if (e === null) return null;
		try {
			return JSON.parse(e);
		} catch {
			return null;
		}
	}
	setUser(e) {
		this.write(Er, JSON.stringify(e));
	}
	clear() {
		this.erase(wr), this.erase(Tr), this.erase(Er);
	}
	read(e) {
		let t = this.storage;
		if (t === null) return this.memory[e] ?? null;
		try {
			return t.getItem(e);
		} catch {
			return this.degradeToMemory(), this.memory[e] ?? null;
		}
	}
	write(e, t) {
		if (this.storage === null) this.memory[e] = t;
		else {
			try {
				this.storage.setItem(e, t);
			} catch {
				this.degradeToMemory();
			}
			this.memory[e] = t;
		}
	}
	erase(e) {
		if (this.storage === null) delete this.memory[e];
		else {
			try {
				this.storage.removeItem(e);
			} catch {
				this.degradeToMemory();
			}
			delete this.memory[e];
		}
	}
	degradeToMemory() {
		let e = this.storage;
		if (e !== null) {
			this.storage = null;
			for (let t of [
				wr,
				Tr,
				Er
			]) try {
				let n = e.getItem(t);
				n !== null && this.memory[t] === void 0 && (this.memory[t] = n);
			} catch {}
		}
	}
}, ri = null, ii = null;
function ai() {
	return ri === null ? (ii === null && (ii = typeof window > "u" ? {
		getAccessToken: () => null,
		setAccessToken: () => {},
		getRefreshToken: () => null,
		setRefreshToken: () => {},
		getUser: () => null,
		setUser: () => {},
		clear: () => {}
	} : new ni()), ii) : ri;
}
function oi(e) {
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function si(e, t) {
	return ei(e) === "cookie" && oi(t) ? "include" : "same-origin";
}
var ci = 15e3, li = {};
function ui(e) {
	let t = {};
	for (let [n, r] of Object.entries(e)) r && (t[n] = r);
	return t;
}
function di(e) {
	return e === !0 || e === 1 || e === "1" || e === "true";
}
function fi(e) {
	return typeof e == "string" ? e : typeof e == "number" && !Number.isNaN(e) ? String(e) : null;
}
function pi(e) {
	return typeof e == "number" && !Number.isNaN(e) ? e : typeof e == "string" && e.trim() !== "" && !Number.isNaN(Number(e)) ? Number(e) : null;
}
function mi(e) {
	let t = e && typeof e == "object" ? e : {}, n = fi(t.name) ?? "Unknown Artist", r = pi(t.album_count), i = pi(t.track_count);
	return {
		id: n,
		name: n,
		imageUrl: fi(t.image_url),
		albumCount: r ?? void 0,
		trackCount: i ?? void 0
	};
}
function hi(e) {
	let t = e && typeof e == "object" ? e : {}, n = t.metadata && typeof t.metadata == "object" ? t.metadata : {}, r = fi(n.title) ?? fi(t.name) ?? fi(t.title) ?? "Unknown Track";
	return {
		id: fi(t.id) ?? "",
		title: r,
		durationSecs: pi(n.duration_secs) ?? pi(t.duration_secs) ?? 0,
		trackNumber: pi(n.track_number) ?? pi(t.track_number),
		streamUrl: fi(t.stream_url)
	};
}
function gi(e) {
	let t = e && typeof e == "object" ? e : {}, n = fi(t.name) ?? fi(t.title) ?? "Unknown Album", r = Array.isArray(t.tracks) ? t.tracks : [], i = pi(t.track_count) ?? r.length;
	return {
		id: n,
		title: n,
		artist: fi(t.artist),
		albumArtUrl: fi(t.album_art_url),
		year: pi(t.year),
		totalTracks: i,
		tracks: r.map(hi),
		tracksTruncated: di(t.tracks_truncated)
	};
}
function _i(e, t, n) {
	return {
		total: pi(e.total) ?? t,
		limit: pi(e.limit) ?? n.limit ?? 100,
		offset: pi(e.offset) ?? n.offset ?? 0
	};
}
function vi(e) {
	let t = {};
	return e.limit !== void 0 && (t.limit = String(e.limit)), e.offset !== void 0 && (t.offset = String(e.offset)), t;
}
function yi(e) {
	if (typeof e != "object" || !e) return [];
	let t = e;
	return typeof t.id != "string" || t.id === "" ? [] : [{
		id: t.id,
		name: typeof t.name == "string" ? t.name : t.id,
		library_id: typeof t.library_id == "string" && t.library_id !== "" ? t.library_id : null,
		smart_playlist_id: typeof t.smart_playlist_id == "string" ? t.smart_playlist_id : null,
		created_at: typeof t.created_at == "string" ? t.created_at : null,
		updated_at: typeof t.updated_at == "string" ? t.updated_at : null,
		created_by: typeof t.created_by == "string" ? t.created_by : null
	}];
}
function bi(e) {
	if (typeof e != "object" || !e) return [];
	let t = e;
	return typeof t.id != "string" || t.id === "" ? [] : [{
		id: t.id,
		name: typeof t.name == "string" ? t.name : t.id,
		type: typeof t.type == "string" ? t.type : "movie"
	}];
}
function xi(e) {
	let t = e && typeof e == "object" ? e : {}, n = (e) => typeof e == "string" ? e : "", r = (e) => typeof e == "number" && Number.isFinite(e) ? Math.trunc(e) : 0;
	return {
		id: n(t.id),
		media_item_id: n(t.media_item_id),
		title: n(t.title),
		source: t.source === "tmdb" ? "tmdb" : "local",
		url: n(t.url),
		duration: r(t.duration),
		quality: r(t.quality),
		is_local: t.is_local === !0,
		file_path: n(t.file_path)
	};
}
function Si(e) {
	let t = e && typeof e == "object" ? e : {}, n = (e) => typeof e == "string" ? e : "", r = (e) => typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0, i = t.fps, a = typeof i == "number" && Number.isFinite(i) ? i : typeof i == "string" && i.trim() !== "" && Number.isFinite(Number(i)) ? Number(i) : null;
	return {
		provider: n(t.provider),
		language: n(t.language ?? t.lang),
		downloadId: n(t.downloadId ?? t.download_id),
		releaseName: n(t.releaseName ?? t.release_name),
		format: n(t.format),
		matchedBy: n(t.matchedBy ?? t.matched_by),
		rating: r(t.rating),
		downloadCount: r(t.downloadCount ?? t.download_count),
		hearingImpaired: di(t.hearingImpaired ?? t.hearing_impaired),
		fps: a
	};
}
var Ci = /^(?:[a-z][a-z0-9_]*_[a-z0-9_]*|[A-Z][A-Z0-9_]*_[A-Z0-9_]*|[a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)$/;
function wi(e) {
	return Ci.test(e);
}
function Ti(e) {
	if (e !== null && ur(e)) {
		let t = dr.en[e];
		if (typeof t == "string" && t !== "") return t;
	}
	return null;
}
var Ei = /* @__PURE__ */ new WeakMap(), ea = /* @__PURE__ */ new Map(), ta = 16;
function na(e, t) {
	if (ea.size >= ta) {
		let t = ea.keys().next();
		!t.done && t.value !== e && ea.delete(t.value);
	}
	ea.set(e, t);
}
var ra = /* @__PURE__ */ new Set();
function ia(e) {
	if (ra.size >= ta && !ra.has(e)) {
		let e = ra.values().next();
		e.done || ra.delete(e.value);
	}
	ra.add(e);
}
function aa() {
	ea.clear(), ra.clear();
}
function oa(e) {
	return e === 429 || e >= 500;
}
function sa(e) {
	return e instanceof TypeError && /fetch|network|Failed to fetch/i.test(e.message) || typeof navigator < "u" && navigator.onLine === !1;
}
function ca(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
function la(e, t, n) {
	return new Promise((r, i) => {
		let a = () => {
			i(n() ? new ft() : new DOMException("Aborted", "AbortError"));
		};
		t.aborted ? a() : (t.addEventListener("abort", a, { once: !0 }), e.then((e) => {
			t.removeEventListener("abort", a), r(e);
		}, (e) => {
			t.removeEventListener("abort", a), i(e);
		}));
	});
}
function ua(e, t, n, r, i = null) {
	let a = i ? i.timer : null, o = i ? i.timedOut : () => !1, s = i !== null, c = !1;
	return {
		response: e,
		readBody: (e) => {
			let r = !1;
			if (a === null) {
				let e = { fired: !1 };
				o = () => e.fired, s = !0, r = !0, a = setTimeout(() => {
					e.fired = !0, t.abort();
				}, n);
			}
			let i = () => {
				r && a !== null && (clearTimeout(a), a = null);
			};
			return la(e(), t.signal, o).then((e) => (i(), e), (e) => {
				throw i(), e;
			});
		},
		settle() {
			c || (c = !0, s && a !== null && (clearTimeout(a), a = null), r());
		}
	};
}
var da = class {
	constructor(e = {}) {
		ut(this, "baseUrl", void 0), ut(this, "explicitTokenStore", void 0), ut(this, "doFetch", void 0), ut(this, "timeoutMs", void 0), ut(this, "instanceHeaders", void 0), ut(this, "loginPath", void 0), this.baseUrl = e.baseUrl ?? (typeof window < "u" ? window.location.origin : ""), this.explicitTokenStore = e.tokenStore ?? null, this.doFetch = e.fetchImpl ?? globalThis.fetch.bind(globalThis), this.timeoutMs = e.timeoutMs ?? ci, this.instanceHeaders = ui(e.headers ?? {}), this.loginPath = e.loginPath ?? "/login";
	}
	get tokens() {
		return this.explicitTokenStore ?? ai();
	}
	setBaseUrl(e) {
		this.baseUrl = e;
	}
	resolveUrl(e) {
		return this.baseUrl !== "" && e.startsWith(this.baseUrl) ? e : `${this.baseUrl}${e}`;
	}
	async request(e, t, n = null, r) {
		let i = this.resolveUrl(t), a = (t) => {
			let r = {
				...li,
				...this.instanceHeaders,
				"Content-Type": "application/json"
			}, a = this.tokens.getAccessToken();
			a && (r.Authorization = `Bearer ${a}`);
			let o = {
				method: e,
				headers: r,
				credentials: si(this.tokens, i),
				signal: t
			};
			return n !== null && (e === "POST" || e === "PUT" || e === "PATCH") && (o.body = JSON.stringify(n)), o;
		}, o = !1, s = null, c = () => {
			o = !0, s?.abort();
		};
		r && (r.aborted ? o = !0 : r.addEventListener("abort", c, { once: !0 }));
		let l = async () => {
			let e = new AbortController(), t = !1, n = setTimeout(() => {
				t = !0, e.abort();
			}, this.timeoutMs), r;
			s = e, o && e.abort();
			try {
				r = await this.doFetch(i, a(e.signal));
			} catch (r) {
				throw clearTimeout(n), s === e && (s = null), t ? new ft() : r;
			}
			return clearTimeout(n), ua(r, e, this.timeoutMs, () => {
				s === e && (s = null);
			});
		}, u = null;
		try {
			return (u = await l()).response.ok && ei(this.tokens) === "cookie" && i === this.probeTarget() && ra.delete(i), u.response.status === 401 && this.hasSessionArtifact() && await this.refreshToken() && (u.settle(), u = await l()), await this.handleResponse(u);
		} catch (e) {
			throw e instanceof ft || r?.aborted || e instanceof K ? e : sa(e) ? new dt() : e;
		} finally {
			u?.settle(), r && r.removeEventListener("abort", c);
		}
	}
	probeTarget() {
		return `${this.baseUrl}/api/v1/auth/me`;
	}
	hasSessionArtifact() {
		return ei(this.tokens) === "cookie" ? !ra.has(this.probeTarget()) : this.tokens.getAccessToken() !== null || this.tokens.getRefreshToken() !== null;
	}
	async handleResponse(e) {
		let t = e.response;
		try {
			if (t.status === 204 || t.status === 205) return;
			let n = (t.headers.get("content-type") ?? "").includes("application/json"), r;
			if (n) try {
				r = await e.readBody(() => t.json());
			} catch (e) {
				throw e instanceof ft || ca(e) ? e : new K("Invalid JSON in response body", t.status, null);
			}
			else r = await e.readBody(() => t.text());
			if (!t.ok) throw new K(this.extractError(r), t.status, r);
			return r;
		} finally {
			e.settle();
		}
	}
	extractError(e) {
		if (e && typeof e == "object") {
			let t = e, n = typeof t.error == "string" && t.error !== "" ? t.error : null, r = typeof t.message == "string" && t.message !== "" ? t.message : null, i = typeof t.code == "string" ? t.code : null;
			if (n !== null && wi(n)) {
				let e = Ti(i) ?? Ti(n);
				return e === null ? r ?? n : e;
			}
			if (r !== null) return r;
			if (n !== null) return n;
			let a = Ti(i);
			if (a !== null) return a;
		}
		return yr.errors.requestFailed;
	}
	expireSession() {
		this.tokens.clear(), typeof window < "u" && typeof CustomEvent < "u" && window.dispatchEvent(new CustomEvent("phlix:auth-expired"));
	}
	expireSessionUnlessRotated(e) {
		let t = this.tokens.getRefreshToken();
		(t === null || t === e) && this.expireSession();
	}
	async refreshToken() {
		let e = this.tokens, t = Ei.get(e);
		if (t !== void 0) return t;
		let n = this.performRefresh(e).finally(() => {
			Ei.delete(e);
		});
		return Ei.set(e, n), n;
	}
	async performRefresh(e) {
		return ei(e) === "cookie" ? this.performCookieRefresh(e) : this.performBearerRefresh(e);
	}
	async performCookieRefresh(e) {
		let t = new AbortController(), n = setTimeout(() => t.abort(), this.timeoutMs), r = `${this.baseUrl}/api/v1/auth/refresh`;
		try {
			let n = await this.doFetch(r, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: si(e, r),
				body: "{}",
				signal: t.signal
			});
			return n.ok ? (ra.delete(this.probeTarget()), !0) : (oa(n.status) || this.expireSession(), !1);
		} catch {
			return !1;
		} finally {
			clearTimeout(n);
		}
	}
	async performBearerRefresh(e) {
		let t = e.getRefreshToken();
		if (!t) return this.expireSession(), !1;
		let n = new AbortController(), r = setTimeout(() => n.abort(), this.timeoutMs), i = `${this.baseUrl}/api/v1/auth/refresh`;
		try {
			let r = await this.doFetch(i, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				credentials: si(e, i),
				body: JSON.stringify({ refresh_token: t }),
				signal: n.signal
			});
			if (!r.ok) return oa(r.status) || this.expireSessionUnlessRotated(t), !1;
			let a = await r.json();
			return typeof a.access_token == "string" ? (e.setAccessToken(a.access_token), typeof a.refresh_token == "string" && e.setRefreshToken(a.refresh_token), !0) : (this.expireSessionUnlessRotated(t), !1);
		} catch {
			return !1;
		} finally {
			clearTimeout(r);
		}
	}
	async get(e, t, n) {
		let r = t ? "?" + new URLSearchParams(t).toString() : "";
		return this.request("GET", e + r, null, n);
	}
	async post(e, t, n) {
		return this.request("POST", e, t ?? null, n);
	}
	async put(e, t, n) {
		return this.request("PUT", e, t ?? null, n);
	}
	async patch(e, t, n) {
		return this.request("PATCH", e, t ?? null, n);
	}
	async delete(e, t) {
		return this.request("DELETE", e, null, t);
	}
	async matchSearch(e, t = {}, n) {
		let r = {};
		t.query !== void 0 && t.query !== "" && (r.query = t.query), t.year !== void 0 && t.year !== "" && (r.year = String(t.year)), t.type !== void 0 && (r.type = t.type);
		let i = await this.get(`/api/v1/media/${encodeURIComponent(e)}/match/search`, Object.keys(r).length ? r : void 0, n);
		return {
			results: Array.isArray(i.results) ? i.results : [],
			query: typeof i.query == "string" ? i.query : t.query ?? "",
			type: i.type === "tv" || i.type === "movie" ? i.type : t.type ?? "movie",
			context: i.context
		};
	}
	matchApply(e, t) {
		return this.post(`/api/v1/media/${encodeURIComponent(e)}/match/apply`, t);
	}
	addFavorite(e) {
		return this.post(`/api/v1/media/${encodeURIComponent(e)}/favorite`);
	}
	removeFavorite(e) {
		return this.delete(`/api/v1/media/${encodeURIComponent(e)}/favorite`);
	}
	markWatched(e) {
		return this.post(`/api/v1/media/${encodeURIComponent(e)}/watched`);
	}
	markUnwatched(e) {
		return this.post(`/api/v1/media/${encodeURIComponent(e)}/unwatched`);
	}
	deleteMediaItem(e) {
		return this.delete(`/api/v1/media/${encodeURIComponent(e)}`);
	}
	setRating(e, t) {
		return this.put(`/api/v1/media/${encodeURIComponent(e)}/rating`, { rating: t });
	}
	setLikeLevel(e, t) {
		return this.put(`/api/v1/media/${encodeURIComponent(e)}/like`, { level: t });
	}
	async listFavorites(e = {}, t) {
		let n = {};
		e.limit !== void 0 && (n.limit = String(e.limit)), e.offset !== void 0 && (n.offset = String(e.offset));
		let r = await this.get("/api/v1/users/me/favorites", Object.keys(n).length ? n : void 0, t);
		return {
			items: Array.isArray(r.items) ? r.items : [],
			limit: typeof r.limit == "number" ? r.limit : e.limit ?? 50,
			offset: typeof r.offset == "number" ? r.offset : e.offset ?? 0
		};
	}
	async listPosters(e, t) {
		let n = await this.get(`/api/v1/media/${encodeURIComponent(e)}/posters`, void 0, t);
		return {
			candidates: Array.isArray(n.candidates) ? n.candidates : [],
			current_poster_url: typeof n.current_poster_url == "string" ? n.current_poster_url : null
		};
	}
	setPoster(e, t) {
		return this.put(`/api/v1/media/${encodeURIComponent(e)}/poster`, { poster_url: t });
	}
	async fetchWithRefreshRetry(e, t) {
		let n = new AbortController(), r = !1, i = setTimeout(() => {
			r = !0, n.abort();
		}, this.timeoutMs);
		try {
			let a = await this.doFetch(e, t(n.signal));
			return a.status === 401 && await this.refreshToken() && (a = await this.doFetch(e, t(n.signal))), ua(a, n, this.timeoutMs, () => {}, {
				timer: i,
				timedOut: () => r
			});
		} catch (e) {
			throw clearTimeout(i), r ? new ft() : sa(e) ? new dt() : e;
		}
	}
	async postFormData(e, t) {
		let n = `${this.baseUrl}${e}`, r = await this.fetchWithRefreshRetry(n, (e) => {
			let r = {
				...li,
				...this.instanceHeaders
			}, i = this.tokens.getAccessToken();
			return i && (r.Authorization = `Bearer ${i}`), {
				method: "POST",
				headers: r,
				credentials: si(this.tokens, n),
				body: t,
				signal: e
			};
		});
		return this.handleResponse(r);
	}
	async uploadAvatar(e) {
		let t = new FormData();
		t.append("avatar", e);
		let n = await this.postFormData("/api/v1/users/me/avatar", t), r = n && typeof n == "object" ? n : {}, i = fi(r.avatar_url);
		if (i === null) throw new K("Malformed avatar upload response: missing avatar_url", 200, n);
		return {
			...r,
			avatar_url: i
		};
	}
	async deleteAvatar() {
		let e = `${this.baseUrl}/api/v1/users/me/avatar`, t = await this.fetchWithRefreshRetry(e, (t) => {
			let n = {
				...li,
				...this.instanceHeaders
			}, r = this.tokens.getAccessToken();
			return r && (n.Authorization = `Bearer ${r}`), {
				method: "DELETE",
				headers: n,
				credentials: si(this.tokens, e),
				signal: t
			};
		});
		await this.handleResponse(t);
	}
	async probeCookieSession() {
		if (ei(this.tokens) !== "cookie") return "none";
		let e = `${this.baseUrl}/api/v1/auth/me`, t = ea.get(e);
		if (t !== void 0) return t;
		let n = this.performCookieProbe(e).then((t) => (t === "unreachable" ? ea.delete(e) : t === "none" ? ia(e) : ra.delete(e), t));
		return na(e, n), n;
	}
	async performCookieProbe(e) {
		let t = new AbortController(), n = setTimeout(() => t.abort(), this.timeoutMs);
		try {
			let n = await this.doFetch(e, {
				method: "GET",
				headers: {
					...li,
					...this.instanceHeaders
				},
				credentials: si(this.tokens, e),
				signal: t.signal
			});
			return n.ok ? "session" : n.status === 401 || n.status === 403 ? "none" : "unreachable";
		} catch {
			return "unreachable";
		} finally {
			clearTimeout(n);
		}
	}
	isLoggedIn() {
		return this.tokens.getAccessToken() !== null;
	}
	async getCurrentUser() {
		let e = await this.get("/api/v1/auth/me"), t = e?.user;
		if (!t || typeof t != "object") throw new K("Malformed /auth/me response: missing user object", 200, e);
		let n = t, r = fi(n.id);
		if (r === null) throw new K("Malformed /auth/me response: user.id is not a string", 200, e);
		return {
			...n,
			id: r,
			email: fi(n.email) ?? void 0,
			username: fi(n.username) ?? void 0,
			name: fi(n.name) ?? void 0,
			avatar_url: fi(n.avatar_url),
			is_admin: di(n.is_admin)
		};
	}
	async searchByMarker(e, t, n = 30, r = 20, i) {
		let a = {
			type: e,
			position: String(t),
			around: String(n),
			limit: String(r)
		}, o = await this.get("/api/v1/media/search/by-marker", a, i), s = o && typeof o == "object" ? o : {}, c = fi(s.marker_type), l = pi(s.around), u = pi(s.position);
		if (!Array.isArray(s.items) || c === null || l === null || u === null) throw new K("Malformed /media/search/by-marker response: expected { items, marker_type, around, position }", 200, o);
		return {
			items: s.items,
			marker_type: c,
			around: l,
			position: u
		};
	}
	async getTrickplay(e, t) {
		return this.get(`/api/v1/media/${encodeURIComponent(e)}/trickplay`, void 0, t);
	}
	async getTrailers(e, t) {
		let n = await this.get(`/api/v1/media/${encodeURIComponent(e)}/trailers`, void 0, t), r = Array.isArray(n?.trailers) ? n.trailers : [];
		return {
			trailers: r.map((e) => xi(e)),
			count: typeof n?.count == "number" ? n.count : r.length
		};
	}
	async createPlaylist(e, t) {
		let n = await this.post("/api/v1/playlists", {
			name: e,
			library_id: t
		}), r = n?.collection;
		if (!r || typeof r != "object") throw new K("Malformed /api/v1/playlists response: missing collection object", 200, n);
		let i = r;
		if (typeof i.id != "string" || i.id === "") throw new K("Malformed /api/v1/playlists response: collection has no usable id", 200, n);
		return {
			id: i.id,
			name: typeof i.name == "string" ? i.name : e
		};
	}
	addToPlaylist(e, t) {
		return this.post(`/api/v1/collections/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}`);
	}
	getPlaylists(e) {
		return this.get("/api/v1/collections", void 0, e).then((e) => (Array.isArray(e?.collections) ? e.collections : []).flatMap(yi));
	}
	getPlaylist(e, t) {
		return this.get(`/api/v1/collections/${encodeURIComponent(e)}`, void 0, t).then((e) => {
			let t = yi(e?.collection)[0];
			if (!t) throw new K("Malformed /api/v1/collections/{id} response: missing collection object", 200, e);
			let n = Array.isArray(e?.items) ? e.items.flatMap(bi) : [];
			return {
				collection: t,
				items: n,
				total: typeof e?.total == "number" ? e.total : n.length
			};
		});
	}
	removeFromPlaylist(e, t) {
		return this.delete(`/api/v1/collections/${encodeURIComponent(e)}/items/${encodeURIComponent(t)}`);
	}
	deletePlaylist(e) {
		return this.delete(`/api/v1/collections/${encodeURIComponent(e)}`);
	}
	getDownloadUrl(e) {
		return this.get(`/api/v1/media/${encodeURIComponent(e)}/download`);
	}
	getMissingEpisodes(e) {
		return this.get(`/api/v1/media/${encodeURIComponent(e)}/missing-episodes`);
	}
	shufflePlay(e) {
		return this.post("/api/v1/shuffle", { media_id: e });
	}
	updateMetadata(e, t) {
		return this.patch(`/api/v1/media/${encodeURIComponent(e)}/metadata`, t);
	}
	async searchSubtitles(e, t, n) {
		let r = t.filter((e) => e && e.trim() !== "").join(","), i = r === "" ? void 0 : { lang: r }, a = await this.get(`/api/v1/media/${encodeURIComponent(e)}/subtitles/search`, i, n);
		return Array.isArray(a.candidates) ? a.candidates.map(Si) : [];
	}
	downloadSubtitle(e, t) {
		return this.post(`/api/v1/media/${encodeURIComponent(e)}/subtitles/download`, t);
	}
	async listArtists(e = {}, t) {
		let n = vi(e), r = await this.get("/api/v1/music/artists", Object.keys(n).length ? n : void 0, t), i = Array.isArray(r.artists) ? r.artists : [];
		return {
			artists: i.map(mi),
			..._i(r, i.length, e)
		};
	}
	async getArtist(e, t) {
		return mi((await this.get(`/api/v1/music/artist?name=${encodeURIComponent(e)}`, void 0, t)).artist);
	}
	async listAlbums(e = {}, t) {
		let n = vi(e);
		e.artist !== void 0 && e.artist !== "" && (n.artist = e.artist);
		let r = await this.get("/api/v1/music/albums", Object.keys(n).length ? n : void 0, t), i = Array.isArray(r.albums) ? r.albums : [];
		return {
			albums: i.map(gi),
			..._i(r, i.length, e),
			artist: fi(r.artist)
		};
	}
	async getAlbum(e, t, n) {
		let r = t !== void 0 && t !== "" ? `&artist=${encodeURIComponent(t)}` : "";
		return gi((await this.get(`/api/v1/music/album?name=${encodeURIComponent(e)}${r}`, void 0, n)).album);
	}
	async listTracks(e = {}, t) {
		let n = vi(e), r = await this.get("/api/v1/music/tracks", Object.keys(n).length ? n : void 0, t), i = Array.isArray(r.tracks) ? r.tracks : [];
		return {
			tracks: i.map(hi),
			..._i(r, i.length, e)
		};
	}
	async getTrack(e, t) {
		return hi((await this.get(`/api/v1/music/tracks/${encodeURIComponent(e)}`, void 0, t)).track);
	}
	logout(e = !0) {
		return aa(), this.tokens.clear(), ei(this.tokens) === "cookie" ? this.postLogoutClear().then(() => {
			e && typeof window < "u" && (window.location.href = this.loginPath);
		}) : (e && typeof window < "u" && (window.location.href = this.loginPath), Promise.resolve());
	}
	async postLogoutClear() {
		let e = new AbortController(), t = setTimeout(() => e.abort(), this.timeoutMs), n = `${this.baseUrl}/api/v1/auth/logout`;
		try {
			await this.doFetch(n, {
				method: "POST",
				headers: {
					...li,
					...this.instanceHeaders
				},
				credentials: si(this.tokens, n),
				redirect: "manual",
				signal: e.signal
			});
		} catch (e) {
			console.error("[phlix-ui] logout: the server-side session-clear POST did not land — the local teardown is complete and the redirect still fires, but the HttpOnly cookie session may still be active on a too-old or unreachable server until its own TTL expires.", e);
		} finally {
			clearTimeout(t);
		}
	}
};
new da();
// src/composables/useApiBase.ts
function fa(e) {
	return typeof e == "string" ? e : e?.value ?? "";
}
function pa() {
	let e = f("apiBase", "");
	return r(() => fa(e));
}
function ma() {
	let e = f("mediaApiBase", void 0), t = f("apiBase", "");
	return r(() => fa(e) || fa(t));
}
// src/composables/useMessages.ts
var ha = [
	"en",
	"es",
	"fr",
	"de",
	"it",
	"pt_BR",
	"ja"
], ga = [
	"ar",
	"he",
	"fa",
	"ur"
];
function _a(e) {
	let t = (typeof e == "string" && ha.includes(e) ? e : "en").replace(/_/g, "-");
	return {
		lang: t,
		dir: function(e) {
			let t = e.split(/[-_]/)[0].toLowerCase();
			return ga.includes(t) ? "rtl" : "ltr";
		}(t)
	};
}
function va(e) {
	if (typeof document > "u" || typeof document.documentElement?.setAttribute != "function") return;
	let t = document.documentElement, { lang: n, dir: r } = _a(e);
	t.getAttribute("lang") !== n && t.setAttribute("lang", n), t.getAttribute("dir") !== r && t.setAttribute("dir", r);
}
function J() {
	let e = f("phlixConfig", null);
	return va(e?.locale), { t: Sr(e?.messages) };
}
function ya(e) {
	return !(e instanceof K) || !e.body || typeof e.body != "object" || !("code" in e.body) ? null : String(e.body.code ?? "") || null;
}
function ba(e) {
	return e === 429 || e >= 500;
}
var xa = null, Sa = H("auth", () => {
	let e = ai(), t = pa(), { t: n } = J(), i = f("loginPath", "/login"), a = r(() => {
		var e = i;
		return typeof e == "string" ? e : e?.value ?? "/login";
	}), o = new da({
		tokenStore: e,
		baseUrl: t.value,
		loginPath: a.value
	});
	L(t, (e) => o.setBaseUrl(e));
	let s = C(null), c = C(!1), l = C(null), u = C(null), d = C(e.getAccessToken()), p = C(!1), m = null, h = C(0);
	function g() {
		h.value += 1;
	}
	let _ = r(() => d.value !== null), v = r(() => s.value?.is_admin === !0);
	if (typeof window < "u") {
		xa && window.removeEventListener("phlix:auth-expired", xa);
		let e = () => {
			d.value = null, s.value = null, g();
		};
		window.addEventListener("phlix:auth-expired", e), xa = e, x(() => {
			window.removeEventListener("phlix:auth-expired", e), xa === e && (xa = null);
		});
	}
	function y(t, n) {
		e.setAccessToken(t), e.setRefreshToken(n), d.value = ei(e) === "cookie" || t, aa();
	}
	async function b() {
		if (!_.value) return "skipped";
		u.value = null;
		try {
			return s.value = await o.getCurrentUser(), "valid";
		} catch (t) {
			return u.value = ya(t), s.value = null, t instanceof K && !ba(t.status) ? (e.clear(), d.value !== null && (typeof window < "u" && typeof CustomEvent < "u" ? window.dispatchEvent(new CustomEvent("phlix:auth-expired")) : (d.value = null, g())), "invalid") : t instanceof K ? (l.value = t.message || n("auth.serverUnreachable"), "unreachable") : (l.value = t instanceof Error ? t.message : n("auth.serverUnreachable"), "unreachable");
		}
	}
	async function S() {
		if (d.value === null && ei(e) === "cookie") {
			let e = await o.probeCookieSession();
			if (e === "session") d.value = !0;
			else if (e === "unreachable") return "unreachable";
		}
		return b();
	}
	return {
		user: s,
		loading: c,
		error: l,
		errorCode: u,
		accessToken: d,
		accountEpoch: h,
		isLoggedIn: _,
		isAdmin: v,
		client: o,
		login: async function(e, t) {
			if (c.value) return !1;
			c.value = !0, l.value = null, u.value = null;
			try {
				let n = {
					username: e,
					password: t
				};
				e.includes("@") && (n.email = e);
				let r = await o.post("/api/v1/auth/login", n);
				return y(r.access_token, r.refresh_token), await b(), _.value && g(), _.value;
			} catch (e) {
				return l.value = e instanceof Error ? e.message : n("auth.signInFailed"), u.value = ya(e), !1;
			} finally {
				c.value = !1;
			}
		},
		signup: async function(e, t, r) {
			if (c.value) return !1;
			c.value = !0, l.value = null, u.value = null;
			try {
				let n = await o.post("/api/v1/auth/register", {
					email: e,
					username: t,
					password: r
				});
				return y(n.access_token, n.refresh_token), await b(), _.value && g(), _.value;
			} catch (e) {
				return l.value = e instanceof Error ? e.message : n("auth.signupFailed"), u.value = ya(e), !1;
			} finally {
				c.value = !1;
			}
		},
		setTokens: y,
		fetchUser: b,
		init: async function() {
			if (!p.value) return m === null && (m = S().then((e) => {
				e === "unreachable" ? m = null : p.value = !0;
			}, (e) => {
				throw m = null, e;
			})), m;
		},
		logout: async function() {
			d.value = null, s.value = null, g(), await o.logout(!1), typeof window < "u" && (window.location.href = a.value);
		},
		resetAllForAccount: g,
		uploadAvatar: async function(e) {
			c.value = !0, l.value = null, u.value = null;
			try {
				let t = await o.uploadAvatar(e);
				s.value && (s.value.avatar_url = t.avatar_url);
			} catch (e) {
				throw l.value = e instanceof Error ? e.message : "Avatar upload failed", u.value = ya(e), e;
			} finally {
				c.value = !1;
			}
		},
		deleteAvatar: async function() {
			c.value = !0, l.value = null, u.value = null;
			try {
				await o.deleteAvatar(), s.value && (s.value.avatar_url = null);
			} catch (e) {
				throw l.value = e instanceof Error ? e.message : "Avatar deletion failed", u.value = ya(e), e;
			} finally {
				c.value = !1;
			}
		}
	};
}), Ca = 30, wa = .95, Ta = 5e3, Ea = "phlix.resume", eo = "phlix.resume.touched", to = "#", no = "?";
function ro(e) {
	if (!e || typeof localStorage > "u") return {};
	try {
		let t = localStorage.getItem(e), n = t ? JSON.parse(t) : null;
		return n && typeof n == "object" && !Array.isArray(n) ? n : {};
	} catch {
		return {};
	}
}
function io(e) {
	if (!e || typeof localStorage > "u") return {};
	try {
		let t = localStorage.getItem(e), n = t ? JSON.parse(t) : null;
		return n && typeof n == "object" && !Array.isArray(n) ? n : {};
	} catch {
		return {};
	}
}
function ao(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619) >>> 0;
	return t;
}
function oo(e) {
	let t = 5381;
	for (let n = 0; n < e.length; n++) t = Math.imul(t, 33) + e.charCodeAt(n) >>> 0;
	return t;
}
function so(e) {
	let t = e.split(/[?#]/)[0], n = t;
	try {
		n = decodeURIComponent(t);
	} catch {}
	return `local-${ao(n).toString(36)}-${oo(n).toString(36)}`;
}
function co(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.min(1, Math.max(0, e));
}
var lo = .1;
function uo(e) {
	return typeof e != "number" || !Number.isFinite(e) ? null : Math.round(Math.min(10, Math.max(-10, e)) * 10) / 10;
}
var fo = H("phlix-player", () => {
	let e = st(), t = Sa(), n = C(null), i = C(""), a = C([]), o = C(!1), s = C(0), c = C(0), l = C(0), u = C(e.defaultVolume), d = C(!1), f = C(!1), p = C(1), m = C(e.defaultQuality), h = C(e.defaultSubtitleLang), g = C(uo(e.subtitleOffsetSeconds) ?? 0), _ = C(uo(e.audioOffsetSeconds) ?? 0), v = C(""), y = C(!1), b = C(!1), x = r(() => function(e, t) {
		return e ? typeof t == "string" ? t : no : "";
	}(t.isLoggedIn, t.user?.id)), S = r(() => {
		let e = x.value;
		if (e === no) return null;
		let t = e === "" ? "" : `${to}${e}`;
		return {
			map: Ea + t,
			touched: eo + t
		};
	}), w = C(ro(S.value?.map ?? null)), T = C(io(S.value?.touched ?? null)), E = C(null), D = 0, O = r(() => c.value > 0 ? s.value / c.value : 0), k = r(() => a.value[0] ?? null);
	function A(e) {
		T.value[e] = Date.now();
	}
	function j(e) {
		let t = Object.keys(w.value), n = !1;
		for (let e of Object.keys(T.value)) e in w.value || (delete T.value[e], n = !0);
		if (t.length <= e) return n;
		t.sort((e, t) => (T.value[e] ?? 0) - (T.value[t] ?? 0));
		let r = t.length - e;
		for (let e = 0; e < r; e++) {
			let n = t[e];
			delete w.value[n], delete T.value[n];
		}
		return !0;
	}
	let M, N = 0;
	function P(e = !1) {
		if (typeof localStorage > "u") return;
		let t = () => {
			N = Date.now();
			let e = () => {
				let e = S.value;
				e && (localStorage.setItem(e.map, JSON.stringify(w.value)), localStorage.setItem(e.touched, JSON.stringify(T.value)));
			};
			try {
				e();
			} catch {
				try {
					j(Math.floor(Object.keys(w.value).length * .75)), e();
				} catch {}
			}
		}, n = Date.now() - N;
		e || n >= Ta ? (clearTimeout(M), M = void 0, t()) : M === void 0 && (M = setTimeout(() => {
			M = void 0, t();
		}, Ta - n));
	}
	L(x, (e) => {
		clearTimeout(M), M = void 0;
		let t = S.value;
		e === "" && t ? (w.value = {}, T.value = {}, P(!0)) : (w.value = ro(t?.map ?? null), T.value = io(t?.touched ?? null));
	}, { flush: "sync" });
	function F(e, t) {
		return t > 0 && e > 30 && e < t * .95;
	}
	function I(e, t, n) {
		if (F(t, n)) {
			let n = !(e in w.value);
			w.value[e] = Math.floor(t), A(e), n && j(200);
		} else delete w.value[e], delete T.value[e];
		P();
	}
	function R(e, t = {}) {
		f.value && (f.value = !1, d.value = !1), n.value && n.value.id !== e.id && (i.value = "", v.value = ""), n.value = e, t.streamUrl !== void 0 && (i.value = t.streamUrl), t.resetPosition !== !1 && (s.value = 0, c.value = typeof e.duration == "number" && isFinite(e.duration) && e.duration > 0 ? e.duration : 0, l.value = 0), z(e);
	}
	function z(e) {
		if (typeof navigator > "u" || !("mediaSession" in navigator)) return;
		let t = globalThis.MediaMetadata;
		t && (navigator.mediaSession.metadata = new t({
			title: e.name,
			artist: e.director ?? e.genres?.join(", ") ?? "",
			album: e.year ? String(e.year) : "",
			artwork: e.poster_url ? [{ src: e.poster_url }] : []
		}));
	}
	return {
		current: n,
		streamUrl: i,
		queue: a,
		playing: o,
		position: s,
		duration: c,
		buffered: l,
		volume: u,
		muted: d,
		autoplayMuted: f,
		rate: p,
		quality: m,
		subtitleLang: h,
		subtitleOffset: g,
		audioOffset: _,
		hlsMasterUrl: v,
		miniPlayer: y,
		fullPlayerMounted: b,
		resumeMap: w,
		resumeScope: x,
		lastCommand: E,
		progress: O,
		upNext: k,
		inResumeBand: F,
		saveResume: I,
		persistResume: P,
		resumePositionFor: function(e) {
			return e ? w.value[e] ?? null : null;
		},
		clearResume: function(e) {
			delete w.value[e], delete T.value[e], P(!0);
		},
		mergeServerResume: function(e, t) {
			let n = Date.now(), r = !1;
			for (let [i, a] of Object.entries(e)) if (i && a > 0) {
				if (i in w.value) {
					let e = T.value[i];
					if (typeof e == "number" && n - e < 6e5) continue;
					let r = t?.[i], a = typeof r == "number" && Number.isFinite(r) ? r : null;
					if (a === null || typeof e == "number" && a <= e) continue;
				}
				w.value[i] = Math.floor(a), A(i), r = !0;
			}
			r && (j(200), P(!0));
		},
		setCurrent: R,
		updateProgress: function(e, t, r, i = !1) {
			s.value = e, t !== void 0 && (i && isFinite(t) && t > 0 ? c.value = t : c.value > 0 ? isFinite(t) && t > c.value && (c.value = t) : c.value = t), r !== void 0 && (l.value = r);
			let a = n.value;
			if (!a) return;
			let o = Math.floor(e), u = a.id in w.value;
			(F(e, c.value) ? u && w.value[a.id] === o : !u) || I(a.id, e, c.value);
		},
		seekTo: function(e) {
			E.value = {
				type: "seekTo",
				value: e,
				seq: ++D
			};
		},
		seekBy: function(e) {
			E.value = {
				type: "seekBy",
				value: e,
				seq: ++D
			};
		},
		playLocalFile: function(e, t = {}) {
			let n = e.split(/[?#]/)[0].split("/").pop() ?? "", r = n;
			try {
				r = decodeURIComponent(n);
			} catch {}
			R({
				id: so(e),
				name: r || e,
				type: "movie",
				poster_url: null,
				genres: [],
				year: null,
				rating: null,
				runtime: null,
				overview: null,
				actors: [],
				director: null,
				created_at: null,
				updated_at: null,
				...t
			}, {
				streamUrl: e,
				resetPosition: !0
			}), a.value = [];
		},
		play: function() {
			o.value = !0, typeof navigator < "u" && navigator.mediaSession && (navigator.mediaSession.playbackState = "playing");
		},
		pause: function() {
			o.value = !1, n.value && I(n.value.id, s.value, c.value), P(!0), typeof navigator < "u" && navigator.mediaSession && (navigator.mediaSession.playbackState = "paused");
		},
		setVolume: function(e) {
			let t = co(e);
			t !== null && (u.value = t, t > 0 && (d.value = !1, f.value = !1));
		},
		toggleMute: function() {
			d.value = !d.value, f.value = !1;
		},
		muteForAutoplay: function() {
			d.value || (d.value = !0, f.value = !0);
		},
		setRate: function(e) {
			let t = typeof e != "number" || !Number.isFinite(e) ? null : Math.min(4, Math.max(.25, e));
			t !== null && (p.value = t);
		},
		setQuality: function(e) {
			m.value = e;
		},
		setSubtitle: function(e) {
			h.value = e;
		},
		setSubtitleOffset: function(t) {
			let n = uo(t);
			n !== null && (g.value = n, e.subtitleOffsetSeconds = n);
		},
		setAudioOffset: function(t) {
			let n = uo(t);
			n !== null && (_.value = n, e.audioOffsetSeconds = n);
		},
		setQueue: function(e) {
			a.value = [...e];
		},
		enqueue: function(e) {
			a.value.push(e);
		},
		next: function(e) {
			let t = a.value.shift() ?? null;
			return t && R(t, { streamUrl: e?.(t) ?? "" }), t;
		},
		showMiniPlayer: function() {
			y.value = !0;
		},
		hideMiniPlayer: function() {
			y.value = !1;
		},
		closePlayer: function() {
			n.value && I(n.value.id, s.value, c.value), P(!0), o.value = !1, y.value = !1, n.value = null, i.value = "", v.value = "", E.value = null, typeof navigator < "u" && "mediaSession" in navigator && (navigator.mediaSession.metadata = null);
		},
		setMediaSessionMetadata: z,
		setMediaPositionState: function() {
			if (typeof navigator > "u" || !("mediaSession" in navigator)) return;
			let e = navigator.mediaSession;
			if (typeof e.setPositionState == "function" && c.value > 0 && Number.isFinite(c.value)) try {
				e.setPositionState({
					duration: c.value,
					position: Math.min(Math.max(0, s.value), c.value),
					playbackRate: p.value || 1
				});
			} catch {}
		},
		bindMediaSession: function(e) {
			if (typeof navigator > "u" || !("mediaSession" in navigator)) return () => {};
			let t = navigator.mediaSession, n = (e, n) => {
				try {
					t.setActionHandler(e, n);
				} catch {}
			};
			if (e.onPlay && n("play", e.onPlay), e.onPause && n("pause", e.onPause), e.onNext && n("nexttrack", e.onNext), e.onPrevious && n("previoustrack", e.onPrevious), e.onSeek) {
				let t = (e) => {
					let t = Math.max(0, e);
					return c.value > 0 && Number.isFinite(c.value) ? Math.min(t, c.value) : t;
				};
				n("seekto", (n) => {
					typeof n.seekTime == "number" ? e.onSeek?.(n.seekTime) : typeof n.seekDelta == "number" && e.onSeek?.(t(s.value + n.seekDelta));
				});
				let r = (n) => (r) => e.onSeek?.(t(s.value + (typeof r.seekOffset == "number" ? r.seekOffset : n)));
				n("seekbackward", r(-10)), n("seekforward", r(10));
			}
			return () => {
				for (let e of [
					"play",
					"pause",
					"nexttrack",
					"previoustrack",
					"seekto",
					"seekbackward",
					"seekforward"
				]) n(e, null);
			};
		},
		seedFromPreferences: function() {
			let t = co(e.defaultVolume);
			t !== null && (u.value = t), m.value = e.defaultQuality, h.value = e.defaultSubtitleLang;
			let n = uo(e.subtitleOffsetSeconds);
			n !== null && (g.value = n);
			let r = uo(e.audioOffsetSeconds);
			r !== null && (_.value = r);
		}
	};
}), po = {
	thresholdDb: -18,
	kneeDb: 8,
	ratio: 3,
	attackSeconds: .01,
	releaseSeconds: .25,
	makeupGain: 1.35
};
function mo(e) {
	if (e === "") return !1;
	if (e.startsWith("blob:")) return !0;
	if (typeof window > "u") return !1;
	try {
		return new URL(e, window.location.href).origin === window.location.origin;
	} catch {
		return !1;
	}
}
function ho() {
	if (typeof window > "u") return null;
	let e = window, t = e.AudioContext ?? e.webkitAudioContext;
	if (typeof t != "function") return null;
	try {
		return new t();
	} catch {
		return null;
	}
}
function go(e, t, n) {
	let r = n ?? ho();
	if (r === null) return null;
	let i, a, o;
	try {
		i = r.createMediaElementSource(e), a = r.createDynamicsCompressor(), a.threshold.value = t.thresholdDb, a.knee.value = t.kneeDb, a.ratio.value = t.ratio, a.attack.value = t.attackSeconds, a.release.value = t.releaseSeconds, o = r.createGain(), o.gain.value = t.makeupGain;
	} catch {
		try {
			r.close();
		} catch {}
		return null;
	}
	let s = (e) => {
		try {
			i.disconnect(), a.disconnect(), o.disconnect();
		} catch {}
		e ? (i.connect(a), a.connect(o), o.connect(r.destination)) : i.connect(r.destination), Promise.resolve(r.resume()).catch(() => {});
	}, c = () => {
		Promise.resolve(r.resume()).catch(() => {});
	};
	e.addEventListener("play", c), s(!0);
	let l = !1;
	return {
		setEnabled(e) {
			l || s(e);
		},
		dispose() {
			if (!l) {
				l = !0, e.removeEventListener("play", c);
				try {
					i.disconnect(), a.disconnect(), o.disconnect(), r.close();
				} catch {}
			}
		}
	};
}
function _o(e) {
	let t = st(), n = O("off"), r = null, i = null, a = (e, t) => {
		if (r !== null && e !== i && (r.dispose(), r = null, i = null), !t) r?.setEnabled(!1), r === null ? n.value = "off" : n.value = "bypassed";
		else if (e === null) n.value = "off";
		else {
			if (r === null) {
				if (!mo(e.src)) {
					n.value = "refused-cross-origin";
					return;
				}
				let t = {
					mode: "client-compressor",
					source: "preferences",
					...po
				};
				if (t === null) return;
				if ((r = go(e, t)) === null) {
					n.value = "unsupported";
					return;
				}
				i = e;
			} else r.setEnabled(!0);
			n.value = "attached";
		}
	};
	return L([e, () => t.loudnessNormalization], ([e, t]) => a(e, t === !0), { immediate: !0 }), x(() => {
		r?.dispose(), r = null, i = null;
	}), { status: n };
}
var vo = H("phlix-toast", () => {
	let e = C([]), t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = 0;
	function i(r) {
		let i = t.get(r);
		i && i.handle !== null && clearTimeout(i.handle), t.delete(r), n.delete(r), e.value = e.value.filter((e) => e.id !== r);
	}
	function a(e, n) {
		t.set(e, {
			remaining: n,
			startedAt: Date.now(),
			handle: setTimeout(() => i(e), n)
		});
	}
	function o(t) {
		let n = ++r, o = {
			tone: "neutral",
			duration: 5e3,
			...t,
			id: n
		};
		for (o.duration = t.duration ?? 5e3, e.value.push(o), o.duration > 0 && o.action === void 0 && a(n, o.duration); e.value.length > 5;) i(e.value[0].id);
		return n;
	}
	function s(e, t, n) {
		if (t === void 0) return {
			...n,
			message: e
		};
		let { message: r, ...i } = t;
		return r === void 0 ? {
			...n,
			...i,
			message: e
		} : {
			...n,
			title: i.title ?? e,
			...i,
			message: r
		};
	}
	return {
		toasts: e,
		show: o,
		dismiss: i,
		clear: function() {
			t.forEach((e) => {
				e.handle !== null && clearTimeout(e.handle);
			}), t.clear(), n.clear(), e.value = [];
		},
		hold: function(e, r) {
			let i = n.get(e) ?? /* @__PURE__ */ new Set();
			if (n.set(e, i), i.has(r) || (i.add(r), i.size > 1)) return;
			let a = t.get(e);
			if (!a || a.handle === null) return;
			clearTimeout(a.handle);
			let o = Math.max(0, Date.now() - (a.startedAt ?? Date.now()));
			a.handle = null, a.startedAt = null, a.remaining = Math.max(0, a.remaining - o);
		},
		release: function(e, r) {
			let i = n.get(e);
			if (!i || !i.has(r) || (i.delete(r), i.size > 0)) return;
			let o = t.get(e);
			o && o.handle === null && a(e, o.remaining);
		},
		success: (e, t) => o(s(e, t, { tone: "success" })),
		error: (e, t) => o(s(e, t, {
			tone: "error",
			duration: 8e3
		})),
		warning: (e, t) => o(s(e, t, { tone: "warning" })),
		info: (e, t) => o(s(e, t, { tone: "info" }))
	};
});
// src/api/admin/internal/boundaries.ts
function yo(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
function bo(e) {
	return Array.isArray(e) ? e.filter(yo) : [];
}
function xo(e) {
	return Array.isArray(e) ? e.filter((e) => typeof e == "string") : [];
}
// src/api/admin/users.ts
function So(e) {
	return yo(e) ? {
		...e,
		is_admin: di(e.is_admin)
	} : null;
}
[
	{
		value: 0,
		label: "Unlimited"
	},
	{
		value: 1e6,
		label: "1 Mbps"
	},
	{
		value: 3e6,
		label: "3 Mbps"
	},
	{
		value: 5e6,
		label: "5 Mbps"
	},
	{
		value: 1e7,
		label: "10 Mbps"
	},
	{
		value: 2e7,
		label: "20 Mbps"
	},
	{
		value: 5e7,
		label: "50 Mbps"
	}
].map((e) => e.value);
function Co(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function wo(e) {
	return {
		user_id: typeof e.user_id == "string" ? e.user_id : String(e.user_id ?? ""),
		bytes_in: Co(e.bytes_in),
		bytes_out: Co(e.bytes_out),
		quota_bytes_in: Co(e.quota_bytes_in),
		quota_bytes_out: Co(e.quota_bytes_out),
		max_concurrent_streams: Co(e.max_concurrent_streams),
		throttle_bps: Co(e.throttle_bps)
	};
}
function To(e) {
	var t;
	if (!yo(e)) return null;
	let n = { ...e };
	if (!Object.hasOwn(e, "settings")) return n;
	let r = (t = e.settings, yo(t) ? t : {}), i = r.content_rating;
	if (typeof i != "string" || i === "") return delete n.settings, n;
	let a = {
		...r,
		content_rating: i,
		pin_required_for_admin: r.pin_required_for_admin === !0,
		max_daily_watch_time: Eo(r.max_daily_watch_time),
		allow_unrated: r.allow_unrated === !0
	};
	for (let e of ["allowed_genres", "blocked_genres"]) Object.hasOwn(r, e) && (a[e] = xo(r[e]));
	return n.settings = a, n;
}
function Eo(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
var es = [
	"G",
	"PG",
	"PG-13",
	"R",
	"NC-17",
	"X",
	"UNRATED",
	"TV-Y",
	"TV-G",
	"TV-Y7",
	"TV-PG",
	"TV-14",
	"TV-MA"
], ts = {
	G: "G — General Audiences (Movies)",
	PG: "PG — Parental Guidance (Movies)",
	"PG-13": "PG-13 — Parents Strongly Cautioned (Movies)",
	R: "R — Restricted (Movies)",
	"NC-17": "NC-17 — No One 17 & Under (Movies)",
	X: "X — Adult (Movies)",
	UNRATED: "UNRATED — Unrated Content",
	"TV-Y": "TV-Y — All Children (TV)",
	"TV-G": "TV-G — General Audience (TV)",
	"TV-Y7": "TV-Y7 — Older Children (TV)",
	"TV-PG": "TV-PG — Parental Guidance (TV)",
	"TV-14": "TV-14 — Parents Strongly Cautioned (TV)",
	"TV-MA": "TV-MA — Mature Audience (TV)"
};
es.length - 1, es.map((e) => ({
	value: e,
	label: ts[e]
}));
function ns(e) {
	let t = es.indexOf(e);
	if (t === -1) throw Error(`Unknown content rating "${String(e)}" — expected one of: ${es.join(", ")}`);
	return t;
}
function rs(e) {
	return yo(e) ? {
		...e,
		is_active: di(e.is_active),
		is_admin: di(e.is_admin)
	} : null;
}
var is = {
	blocked: !0,
	allowed: !0
};
function as(e) {
	if (!yo(e)) return null;
	let t = Eo(e.id);
	if (t === 0 && !Object.hasOwn(e, "id")) return null;
	let n = { ...e };
	n.id = t, n.days_of_week = xo(e.days_of_week), n.is_active = di(e.is_active), Object.hasOwn(e, "profile_id") && (n.profile_id = typeof e.profile_id == "string" ? e.profile_id : String(e.profile_id));
	for (let t of [
		"name",
		"start_time",
		"end_time"
	]) typeof e[t] != "string" && (n[t] = "");
	return n;
}
function os(e) {
	if (!yo(e)) return null;
	let t = e.tag_type;
	if (typeof t != "string" || !Object.prototype.hasOwnProperty.call(is, t)) return null;
	let n = Eo(e.id);
	if (n === 0 && !Object.hasOwn(e, "id")) return null;
	let r = { ...e };
	return r.id = n, r.tag = typeof e.tag == "string" ? e.tag : "", r.tag_type = t, Object.hasOwn(e, "profile_id") && (r.profile_id = typeof e.profile_id == "string" ? e.profile_id : String(e.profile_id)), r;
}
function ss(e) {
	if (typeof e != "object" || !e || Array.isArray(e)) return null;
	let t = e.stream_limits;
	return typeof t != "object" || !t || Array.isArray(t) ? null : t;
}
function cs(e, t) {
	if (typeof e == "number") return Number.isFinite(e) && e >= 0 ? Math.floor(e) : t;
	if (typeof e == "string" && e.trim() !== "") {
		let n = Number(e);
		return Number.isFinite(n) && n >= 0 ? Math.floor(n) : t;
	}
	return t;
}
var ls = class {
	constructor(e) {
		ut(this, "client", void 0), this.client = e;
	}
	async list(e) {
		let t = e?.status ? `?status=${encodeURIComponent(e.status)}` : "", { users: n } = await this.client.get(`/api/v1/admin/users${t}`);
		return bo(n).map(So).filter((e) => e !== null);
	}
	async listPage(e) {
		let t = [];
		e.status && t.push(`status=${encodeURIComponent(e.status)}`), t.push(`limit=${e.limit}`, `offset=${e.offset}`);
		let n = await this.client.get(`/api/v1/admin/users?${t.join("&")}`), r = bo(n.users).map(So).filter((e) => e !== null);
		return {
			users: r,
			pagination: {
				limit: cs(n.pagination?.limit, e.limit),
				offset: cs(n.pagination?.offset, e.offset),
				total: cs(n.pagination?.total, e.offset + r.length),
				count: cs(n.pagination?.count, r.length)
			}
		};
	}
	approve(e) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/approve`);
	}
	disable(e) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/disable`);
	}
	reject(e) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/reject`);
	}
	async get(e) {
		let { user: t } = await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}`);
		return So(t) ?? {
			id: String(e),
			username: "",
			email: "",
			is_admin: !1,
			created_at: "",
			updated_at: ""
		};
	}
	create(e) {
		return this.client.post("/api/v1/admin/users", e);
	}
	update(e, t) {
		return this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}`, t);
	}
	remove(e) {
		return this.client.delete(`/api/v1/admin/users/${encodeURIComponent(e)}`);
	}
	setAdmin(e, t) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/set-admin`, { is_admin: t });
	}
	resetPassword(e) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/reset-password`);
	}
	async getBandwidth(e) {
		return wo(await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}/bandwidth`) ?? {});
	}
	async setThrottle(e, t) {
		return wo(await this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}/throttle`, { throttle_bps: t }) ?? {});
	}
	async setQuota(e, t) {
		return wo(await this.client.put(`/api/v1/admin/users/${encodeURIComponent(e)}/quota`, t) ?? {});
	}
	async listProfiles(e) {
		let { profiles: t } = await this.client.get(`/api/v1/admin/users/${encodeURIComponent(e)}/profiles`);
		return bo(t).map(To).filter((e) => e !== null);
	}
	createProfile(e, t) {
		return this.client.post(`/api/v1/admin/users/${encodeURIComponent(e)}/profiles`, {
			name: t.name,
			rating: ns(t.rating)
		});
	}
	async getProfile(e) {
		let { profile: t } = await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}`);
		return To(t) ?? {
			id: "",
			user_id: "",
			name: "",
			pin_hash: null,
			created_at: ""
		};
	}
	updateProfile(e, t) {
		let n = {};
		return t.name !== void 0 && (n.name = t.name), t.rating !== void 0 && (n.rating = ns(t.rating)), this.client.put(`/api/v1/admin/profiles/${encodeURIComponent(e)}`, n);
	}
	removeProfile(e) {
		return this.client.delete(`/api/v1/admin/profiles/${encodeURIComponent(e)}`);
	}
	setPin(e, t) {
		return this.client.post(`/api/v1/admin/profiles/${encodeURIComponent(e)}/pin`, { pin: t });
	}
	clearPin(e) {
		return this.client.delete(`/api/v1/admin/profiles/${encodeURIComponent(e)}/pin`);
	}
	async listOwnProfiles() {
		let { profiles: e } = await this.client.get("/api/v1/profiles");
		return bo(e).map(rs).filter((e) => e !== null);
	}
	switchProfile(e) {
		return this.client.post(`/api/v1/profiles/${encodeURIComponent(e)}/switch`);
	}
	createOwnProfile(e) {
		return this.client.post("/api/v1/profiles", e);
	}
	updateOwnProfile(e, t) {
		return this.client.put(`/api/v1/profiles/${encodeURIComponent(e)}`, t);
	}
	removeOwnProfile(e) {
		return this.client.delete(`/api/v1/profiles/${encodeURIComponent(e)}`);
	}
	async profileSchedules(e) {
		let { schedules: t } = await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}/schedules`);
		return bo(t).map(as).filter((e) => e !== null);
	}
	createProfileSchedule(e, t, n, r, i, a) {
		return this.client.post(`/api/v1/admin/profiles/${encodeURIComponent(e)}/schedules`, {
			name: t,
			start_time: n,
			end_time: r,
			days_of_week: i,
			is_active: a
		});
	}
	updateProfileSchedule(e, t, n, r, i, a, o) {
		return this.client.put(`/api/v1/admin/profiles/${encodeURIComponent(e)}/schedules/${encodeURIComponent(t)}`, {
			name: n,
			start_time: r,
			end_time: i,
			days_of_week: a,
			is_active: o
		});
	}
	deleteProfileSchedule(e, t) {
		return this.client.delete(`/api/v1/admin/profiles/${encodeURIComponent(e)}/schedules/${encodeURIComponent(t)}`);
	}
	async profileTags(e) {
		let { tags: t } = await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}/tags`);
		return bo(t).map(os).filter((e) => e !== null);
	}
	addProfileTag(e, t, n) {
		return this.client.post(`/api/v1/admin/profiles/${encodeURIComponent(e)}/tags`, {
			tag: t,
			tag_type: n
		});
	}
	deleteProfileTag(e, t) {
		return this.client.delete(`/api/v1/admin/profiles/${encodeURIComponent(e)}/tags/${encodeURIComponent(t)}`);
	}
	async profileStreamLimits(e) {
		return ss(await this.client.get(`/api/v1/admin/profiles/${encodeURIComponent(e)}/stream-limits`));
	}
	async updateProfileStreamLimits(e, t, n) {
		let r = await this.client.put(`/api/v1/admin/profiles/${encodeURIComponent(e)}/stream-limits`, {
			max_concurrent_streams: t,
			max_total_bandwidth_kbps: n
		}), i = typeof r == "object" && r && typeof r.message == "string" ? r.message : "";
		return {
			stream_limits: ss(r),
			message: i
		};
	}
}, us = class {
	constructor(e) {
		ut(this, "client", void 0), this.client = e;
	}
	verifyPin(e, t) {
		return this.client.post(`/api/v1/profiles/${encodeURIComponent(e)}/pin/verify`, { pin: t });
	}
};
// src/utils/wireErrors.ts
function ds(e) {
	if (e instanceof K) {
		let t = e.body;
		if (typeof t == "object" && t && typeof t.code == "string") return t.code;
	}
	return null;
}
function fs(e, t, n) {
	return e instanceof K ? pr(ds(e), n, t) : pt(e, t);
}
// src/stores/useProfileStore.ts
var ps = "phlix.active_profile", ms = ps;
function hs(e) {
	return `${ps}.${e}`;
}
function gs(e) {
	if (typeof localStorage > "u" || e === null) return null;
	let t = localStorage.getItem(hs(e));
	return typeof t == "string" && t !== "" ? t : null;
}
function _s(e, t) {
	if (typeof localStorage > "u" || e === null) return;
	let n = hs(e);
	t === null ? localStorage.removeItem(n) : localStorage.setItem(n, t);
}
var vs = H("profile", () => {
	let e = Sa(), t = pa();
	function n() {
		let t = e.user?.id;
		return typeof t == "string" && t !== "" ? t : null;
	}
	let i = n();
	typeof localStorage < "u" && localStorage.removeItem(ms);
	let a = C([]), o = C(!1), s = C(!1), c = C(null), l = C(null), u = C(gs(i)), d = C(null), f = C(!1), p = C(!1), m = C(0), h = null;
	function g(e) {
		return h ? h.setBaseUrl(e) : h = new da({ baseUrl: e }), h;
	}
	function _(e) {
		return new ls(g(e));
	}
	let { t: v } = J();
	function y(e, t) {
		let n = ds(e);
		if (n !== null && ur(n)) return n;
		let r = e instanceof K ? e.body : null, i = r && typeof r == "object" ? r.error : void 0;
		return typeof i == "string" && ur(i) ? i : t;
	}
	function b(e, t) {
		c.value = pt(t, v(e)), l.value = y(t, e);
	}
	let x = r(() => a.value.length > 1), S = r(() => a.value.find((e) => e.id === u.value) ?? null), w = r(() => s.value && a.value.length > 1 && !f.value), T = r(() => u.value ?? "account"), E = null;
	async function D(e = !1) {
		if (E) return E;
		if (!s.value || e) return o.value = !0, c.value = null, l.value = null, E = (async () => {
			try {
				let e = await _(t.value).listOwnProfiles();
				a.value = e, s.value = !0;
				let n = e.find((e) => e.is_active)?.id ?? null;
				n !== null && n !== u.value && (u.value = n, _s(i, n));
			} catch (e) {
				b("profiles.loadError", e);
			} finally {
				o.value = !1, E = null;
			}
		})();
	}
	function O() {
		return s.value = !1, D();
	}
	function k() {
		a.value = [], o.value = !1, E = null, s.value = !1, c.value = null, l.value = null, d.value = null, f.value = !1, p.value = !1, u.value = null, _s(i, null);
	}
	return L(u, (e, t) => {
		t !== null && e !== t && (m.value += 1);
	}), L(() => e.isLoggedIn, (e) => {
		e || k();
	}), L(n, (e, t) => {
		e !== null && e !== t && (i = e, u.value === null && (u.value = gs(e)));
	}), {
		profiles: a,
		loading: o,
		loaded: s,
		error: c,
		errorCode: l,
		activeProfileId: u,
		switchingId: d,
		choiceMade: f,
		arming: p,
		epoch: m,
		hasMultipleProfiles: x,
		activeProfile: S,
		gateOpen: w,
		scopeKey: T,
		load: D,
		retry: O,
		switchTo: async function(n) {
			if (n === "") return b("profiles.unknownProfileError"), !1;
			if (n === u.value) return f.value = !0, p.value = !1, !0;
			d.value = n, c.value = null, l.value = null;
			try {
				let r = await _(t.value).switchProfile(n);
				return e.setTokens(r.access_token, r.refresh_token), r.user && typeof r.user == "object" && (e.user = r.user), u.value = r.profile_id ?? n, _s(i, u.value), f.value = !0, p.value = !1, a.value = a.value.map((e) => ({
					...e,
					is_active: e.id === u.value
				})), !0;
			} catch (e) {
				return b("profiles.switchError", e), !1;
			} finally {
				d.value = null;
			}
		},
		verifyPin: async function(e, n) {
			try {
				return await new us(g(t.value)).verifyPin(e, n), { kind: "ok" };
			} catch (e) {
				if (e instanceof K) {
					if (e.status === 403) return {
						kind: "mismatch",
						message: pt(e, "That PIN is not correct.")
					};
					if (e.status === 409) return { kind: "no-pin" };
					if (e.status === 429) return {
						kind: "throttled",
						message: pt(e, "Too many PIN attempts.")
					};
				}
				return {
					kind: "error",
					message: pt(e, "Could not verify the PIN.")
				};
			}
		},
		createProfile: async function(e) {
			c.value = null, l.value = null;
			try {
				return await _(t.value).createOwnProfile({ name: e }), await D(!0), !0;
			} catch (e) {
				return b("profiles.createError", e), !1;
			}
		},
		rename: async function(e, n) {
			c.value = null, l.value = null;
			try {
				return await _(t.value).updateOwnProfile(e, { name: n }), await D(!0), !0;
			} catch (e) {
				return b("profiles.renameError", e), !1;
			}
		},
		removeProfile: async function(e) {
			c.value = null, l.value = null;
			try {
				await _(t.value).removeOwnProfile(e);
				let n = e === u.value;
				return n && (u.value = null, _s(i, null)), await D(!0), n && u.value !== null && (m.value += 1), !0;
			} catch (e) {
				return b("profiles.deleteError", e), !1;
			}
		},
		acknowledgeChoice: function() {
			f.value = !0, p.value = !1;
		},
		openGate: function() {
			f.value = !1, p.value = !0, !s.value && !o.value && O();
		},
		reset: k
	};
}), ys = /* @__PURE__ */ new Map(), bs = null, xs = null;
function Ss() {
	if (U() == null) return;
	let e = vs();
	e !== bs && (xs?.(), bs = e, xs = L(() => e.epoch, () => {
		ys.clear();
	}));
}
// src/stores/useUserItemDataStore.ts
var Cs = Object.freeze({
	favorite: !1,
	rating: null,
	like_level: 0,
	watched: !1
});
function ws() {
	return D(/* @__PURE__ */ new Map());
}
var Ts = H("user-item-data", () => {
	let e = O(ws()), t = vs();
	L(() => t.epoch, () => {
		e.value = ws(), u.clear();
	});
	let n = Sa();
	L(() => n.accountEpoch, () => {
		e.value = ws(), u.clear(), a = null, Ss(), ys.clear();
	});
	let { t: r } = J();
	function i(e) {
		return e instanceof dt ? r("errors.network") : e instanceof ft ? r("errors.timeout") : e instanceof K && e.message === yr.errors.requestFailed ? r("errors.requestFailed") : pt(e, r("errors.requestFailed"));
	}
	let a = null;
	function o(e) {
		return a ? a.setBaseUrl(e) : a = new da({ baseUrl: e }), a;
	}
	function s(t) {
		return e.value.get(t)?.favorite ?? !1;
	}
	function c(t) {
		return e.value.get(t)?.like_level ?? 0;
	}
	function l(t) {
		return e.value.get(t)?.watched ?? !1;
	}
	let u = /* @__PURE__ */ new Map();
	function d(e, t) {
		let n = u.get(e) ?? { ...Cs };
		u.set(e, {
			...n,
			...t
		});
	}
	function f(t, n) {
		e.value.set(t, n);
		let r = e.value;
		for (; r.size > 500;) {
			let e = r.keys().next().value;
			if (e === void 0) break;
			r.delete(e);
		}
	}
	function p(t, n) {
		f(t, {
			...e.value.get(t) ?? { ...Cs },
			...n
		});
	}
	return {
		entries: e,
		isFavorite: s,
		likeLevel: c,
		isWatched: l,
		get: function(t) {
			return e.value.get(t) ?? Cs;
		},
		hydrate: function(e) {
			if (!e || typeof e.id != "string") return;
			let t = e.user_data, n = {
				favorite: t?.favorite ?? !1,
				rating: t?.rating ?? null,
				like_level: t?.like_level ?? 0,
				watched: t?.watched ?? !1
			};
			f(e.id, n), u.set(e.id, { ...n });
		},
		toggleFavorite: async function(e, a) {
			let c = s(e), l = !c;
			p(e, { favorite: l });
			let f = n.accountEpoch, m = t.epoch;
			try {
				let r = o(a);
				l ? await r.addFavorite(e) : await r.removeFavorite(e), n.accountEpoch === f && t.epoch === m && d(e, { favorite: l });
			} catch (a) {
				if (n.accountEpoch === f && t.epoch === m) {
					let t = u.get(e);
					p(e, { favorite: t ? t.favorite : c });
				}
				let o = r(l ? "itemActions.favoriteAddError" : "itemActions.favoriteRemoveError");
				vo().error(`${o}: ${i(a)}`);
			}
		},
		toggleWatched: async function(e, t) {
			let n = l(e), a = !n;
			p(e, { watched: a });
			try {
				let n = o(t);
				a ? await n.markWatched(e) : await n.markUnwatched(e), d(e, { watched: a });
			} catch (t) {
				let o = u.get(e);
				p(e, { watched: o ? o.watched : n });
				let s = r(a ? "itemActions.markWatchedError" : "itemActions.markUnwatchedError");
				vo().error(`${s}: ${i(t)}`);
			}
		},
		setLike: async function(e, t, n) {
			let a = Math.trunc(Number(t));
			Number.isFinite(a) || (a = 0), a < -2 && (a = -2), a > 2 && (a = 2);
			let s = c(e);
			p(e, { like_level: a });
			try {
				await o(n).setLikeLevel(e, a), d(e, { like_level: a });
			} catch (t) {
				let n = u.get(e);
				p(e, { like_level: n ? n.like_level : s }), vo().error(`${r("itemActions.ratingSaveError")}: ${i(t)}`);
			}
		},
		reset: function() {
			e.value = ws(), u.clear(), a = null;
		}
	};
}), Es = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ec = p({
	name: "lucide-play",
	render: function(e, t) {
		return S(), o("svg", Es, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"
		}, null, -1)]]);
	}
}), tc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, nc = p({
	name: "lucide-pause",
	render: function(e, t) {
		return S(), o("svg", tc, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("rect", {
			width: "5",
			height: "18",
			x: "14",
			y: "3",
			rx: "1"
		}), s("rect", {
			width: "5",
			height: "18",
			x: "5",
			y: "3",
			rx: "1"
		})], -1)]]);
	}
}), rc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ic = p({
	name: "lucide-skip-back",
	render: function(e, t) {
		return S(), o("svg", rc, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432zM3 20V4"
		}, null, -1)]]);
	}
}), ac = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, oc = p({
	name: "lucide-skip-forward",
	render: function(e, t) {
		return S(), o("svg", ac, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M21 4v16M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"
		}, null, -1)]]);
	}
}), sc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, cc = p({
	name: "lucide-rotate-ccw",
	render: function(e, t) {
		return S(), o("svg", sc, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "M3 12a9 9 0 1 0 9-9a9.75 9.75 0 0 0-6.74 2.74L3 8" }), s("path", { d: "M3 3v5h5" })], -1)]]);
	}
}), lc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, uc = p({
	name: "lucide-rotate-cw",
	render: function(e, t) {
		return S(), o("svg", lc, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }), s("path", { d: "M21 3v5h-5" })], -1)]]);
	}
}), dc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, fc = p({
	name: "lucide-volume-2",
	render: function(e, t) {
		return S(), o("svg", dc, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6m3.364 3.364a9 9 0 0 0 0-12.728"
		}, null, -1)]]);
	}
}), pc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, mc = p({
	name: "lucide-volume-1",
	render: function(e, t) {
		return S(), o("svg", pc, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298zM16 9a5 5 0 0 1 0 6"
		}, null, -1)]]);
	}
}), hc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, gc = p({
	name: "lucide-volume-x",
	render: function(e, t) {
		return S(), o("svg", hc, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11 4.702a.7.7 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.7.7 0 0 0 11 19.298zm5.5 9.798l5-5m-5 0l5 5"
		}, null, -1)]]);
	}
}), _c = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, vc = p({
	name: "lucide-shuffle",
	render: function(e, t) {
		return S(), o("svg", _c, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "m18 14l4 4l-4 4m0-20l4 4l-4 4" }), s("path", { d: "M2 18h1.973a4 4 0 0 0 3.3-1.7l5.454-8.6a4 4 0 0 1 3.3-1.7H22M2 6h1.972a4 4 0 0 1 3.6 2.2M22 18h-6.041a4 4 0 0 1-3.3-1.8l-.359-.45" })], -1)]]);
	}
}), yc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, bc = p({
	name: "lucide-repeat",
	render: function(e, t) {
		return S(), o("svg", yc, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			s("path", { d: "m17 2l4 4l-4 4" }),
			s("path", { d: "M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4l4-4" }),
			s("path", { d: "M21 13v1a4 4 0 0 1-4 4H3" })
		], -1)]]);
	}
}), xc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Sc = p({
	name: "lucide-repeat-1",
	render: function(e, t) {
		return S(), o("svg", xc, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			s("path", { d: "m17 2l4 4l-4 4" }),
			s("path", { d: "M3 11v-1a4 4 0 0 1 4-4h14M7 22l-4-4l4-4" }),
			s("path", { d: "M21 13v1a4 4 0 0 1-4 4H3m8-8h1v4" })
		], -1)]]);
	}
}), Cc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, wc = p({
	name: "lucide-list-music",
	render: function(e, t) {
		return S(), o("svg", Cc, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "M16 5H3m8 7H3m8 7H3m18-3V5" }), s("circle", {
			cx: "18",
			cy: "16",
			r: "3"
		})], -1)]]);
	}
}), Tc = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Ec = p({
	name: "lucide-captions",
	render: function(e, t) {
		return S(), o("svg", Tc, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("rect", {
			width: "18",
			height: "14",
			x: "3",
			y: "5",
			rx: "2",
			ry: "2"
		}), s("path", { d: "M7 15h4m4 0h2M7 11h2m4 0h4" })], -1)]]);
	}
}), el = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, tl = p({
	name: "lucide-captions-off",
	render: function(e, t) {
		return S(), o("svg", el, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10.5 5H19a2 2 0 0 1 2 2v8.5M17 11h-.5m2.5 8H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M2 2l20 20M7 11h4m-4 4h2.5"
		}, null, -1)]]);
	}
}), nl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, rl = p({
	name: "lucide-picture-in-picture-2",
	render: function(e, t) {
		return S(), o("svg", nl, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "M21 9V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h4" }), s("rect", {
			width: "10",
			height: "7",
			x: "12",
			y: "13",
			rx: "2"
		})], -1)]]);
	}
}), il = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, al = p({
	name: "lucide-rectangle-horizontal",
	render: function(e, t) {
		return S(), o("svg", il, [...t[0] ||= [s("rect", {
			width: "20",
			height: "14",
			x: "2",
			y: "5",
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			rx: "2"
		}, null, -1)]]);
	}
}), ol = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, sl = p({
	name: "lucide-maximize",
	render: function(e, t) {
		return S(), o("svg", ol, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3m8 0h3a2 2 0 0 0 2-2v-3"
		}, null, -1)]]);
	}
}), cl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ll = p({
	name: "lucide-minimize",
	render: function(e, t) {
		return S(), o("svg", cl, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3M3 16h3a2 2 0 0 1 2 2v3m8 0v-3a2 2 0 0 1 2-2h3"
		}, null, -1)]]);
	}
}), ul = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, dl = p({
	name: "lucide-maximize-2",
	render: function(e, t) {
		return S(), o("svg", ul, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M15 3h6v6m0-6l-7 7M3 21l7-7m-1 7H3v-6"
		}, null, -1)]]);
	}
}), fl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, pl = p({
	name: "lucide-cast",
	render: function(e, t) {
		return S(), o("svg", fl, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M2 8V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6M2 12a9 9 0 0 1 8 8m-8-4a5 5 0 0 1 4 4m-4 0h.01"
		}, null, -1)]]);
	}
}), ml = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, hl = p({
	name: "lucide-settings",
	render: function(e, t) {
		return S(), o("svg", ml, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0a2.34 2.34 0 0 0 3.319 1.915a2.34 2.34 0 0 1 2.33 4.033a2.34 2.34 0 0 0 0 3.831a2.34 2.34 0 0 1-2.33 4.033a2.34 2.34 0 0 0-3.319 1.915a2.34 2.34 0 0 1-4.659 0a2.34 2.34 0 0 0-3.32-1.915a2.34 2.34 0 0 1-2.33-4.033a2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" }), s("circle", {
			cx: "12",
			cy: "12",
			r: "3"
		})], -1)]]);
	}
}), gl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, _l = p({
	name: "lucide-gauge",
	render: function(e, t) {
		return S(), o("svg", gl, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m12 14l4-4M3.34 19a10 10 0 1 1 17.32 0"
		}, null, -1)]]);
	}
}), vl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, yl = p({
	name: "lucide-film",
	render: function(e, t) {
		return S(), o("svg", vl, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("rect", {
			width: "18",
			height: "18",
			x: "3",
			y: "3",
			rx: "2"
		}), s("path", { d: "M7 3v18M3 7.5h4M3 12h18M3 16.5h4M17 3v18m0-13.5h4m-4 9h4" })], -1)]]);
	}
}), bl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, xl = p({
	name: "lucide-image",
	render: function(e, t) {
		return S(), o("svg", bl, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			s("rect", {
				width: "18",
				height: "18",
				x: "3",
				y: "3",
				rx: "2",
				ry: "2"
			}),
			s("circle", {
				cx: "9",
				cy: "9",
				r: "2"
			}),
			s("path", { d: "m21 15l-3.086-3.086a2 2 0 0 0-2.828 0L6 21" })
		], -1)]]);
	}
}), Sl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Cl = p({
	name: "lucide-music",
	render: function(e, t) {
		return S(), o("svg", Sl, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			s("path", { d: "M9 18V5l12-2v13" }),
			s("circle", {
				cx: "6",
				cy: "18",
				r: "3"
			}),
			s("circle", {
				cx: "18",
				cy: "16",
				r: "3"
			})
		], -1)]]);
	}
}), wl = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Tl = p({
	name: "lucide-tv",
	render: function(e, t) {
		return S(), o("svg", wl, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "m17 2l-5 5l-5-5" }), s("rect", {
			width: "20",
			height: "15",
			x: "2",
			y: "7",
			rx: "2"
		})], -1)]]);
	}
}), El = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, eu = p({
	name: "lucide-book",
	render: function(e, t) {
		return S(), o("svg", El, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"
		}, null, -1)]]);
	}
}), tu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, nu = p({
	name: "lucide-headphones",
	render: function(e, t) {
		return S(), o("svg", tu, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M3 14h3a2 2 0 0 1 2 2v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-7a9 9 0 0 1 18 0v7a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3"
		}, null, -1)]]);
	}
}), ru = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, iu = p({
	name: "lucide-disc-3",
	render: function(e, t) {
		return S(), o("svg", ru, [...t[0] ||= [c("<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><circle cx=\"12\" cy=\"12\" r=\"10\"></circle><path d=\"M6 12c0-1.7.7-3.2 1.8-4.2\"></path><circle cx=\"12\" cy=\"12\" r=\"2\"></circle><path d=\"M18 12c0 1.7-.7 3.2-1.8 4.2\"></path></g>", 1)]]);
	}
}), au = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ou = p({
	name: "lucide-mic-2",
	render: function(e, t) {
		return S(), o("svg", au, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			s("path", { d: "m11 7.601l-5.994 8.19a1 1 0 0 0 .1 1.298l.817.818a1 1 0 0 0 1.314.087L15.09 12" }),
			s("path", { d: "M16.5 21.174C15.5 20.5 14.372 20 13 20c-2.058 0-3.928 2.356-6 2s-2.775-3.369-1.5-4.5" }),
			s("circle", {
				cx: "16",
				cy: "7",
				r: "5"
			})
		], -1)]]);
	}
}), su = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, cu = p({
	name: "lucide-video",
	render: function(e, t) {
		return S(), o("svg", su, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "m16 13l5.223 3.482a.5.5 0 0 0 .777-.416V7.87a.5.5 0 0 0-.752-.432L16 10.5" }), s("rect", {
			width: "14",
			height: "12",
			x: "2",
			y: "6",
			rx: "2"
		})], -1)]]);
	}
}), lu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, uu = p({
	name: "lucide-search",
	render: function(e, t) {
		return S(), o("svg", lu, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "m21 21l-4.34-4.34" }), s("circle", {
			cx: "11",
			cy: "11",
			r: "8"
		})], -1)]]);
	}
}), du = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, fu = p({
	name: "lucide-sliders-horizontal",
	render: function(e, t) {
		return S(), o("svg", du, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10 5H3m9 14H3M14 3v4m2 10v4m5-9h-9m9 7h-5m5-14h-7m-6 5v4m0-2H3"
		}, null, -1)]]);
	}
}), pu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, mu = p({
	name: "lucide-calendar",
	render: function(e, t) {
		return S(), o("svg", pu, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			s("path", { d: "M8 2v3m8-3v3" }),
			s("rect", {
				width: "18",
				height: "18",
				x: "3",
				y: "3",
				rx: "2"
			}),
			s("path", { d: "M3 9h18" })
		], -1)]]);
	}
}), hu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, gu = p({
	name: "lucide-arrow-up-down",
	render: function(e, t) {
		return S(), o("svg", hu, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m21 16l-4 4l-4-4m4 4V4M3 8l4-4l4 4M7 4v16"
		}, null, -1)]]);
	}
}), _u = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, vu = p({
	name: "lucide-star",
	render: function(e, t) {
		return S(), o("svg", _u, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.12 2.12 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.12 2.12 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.12 2.12 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.12 2.12 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.12 2.12 0 0 0 1.597-1.16z"
		}, null, -1)]]);
	}
}), yu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, bu = p({
	name: "lucide-list",
	render: function(e, t) {
		return S(), o("svg", yu, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M3 5h.01M3 12h.01M3 19h.01M8 5h13M8 12h13M8 19h13"
		}, null, -1)]]);
	}
}), xu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Su = p({
	name: "lucide-layout-grid",
	render: function(e, t) {
		return S(), o("svg", xu, [...t[0] ||= [c("<g fill=\"none\" stroke=\"currentColor\" stroke-linecap=\"round\" stroke-linejoin=\"round\" stroke-width=\"2\"><rect width=\"7\" height=\"7\" x=\"3\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"3\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"14\" y=\"14\" rx=\"1\"></rect><rect width=\"7\" height=\"7\" x=\"3\" y=\"14\" rx=\"1\"></rect></g>", 1)]]);
	}
}), Cu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, wu = p({
	name: "lucide-gallery-horizontal",
	render: function(e, t) {
		return S(), o("svg", Cu, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			s("path", { d: "M2 3v18" }),
			s("rect", {
				width: "12",
				height: "18",
				x: "6",
				y: "3",
				rx: "2"
			}),
			s("path", { d: "M22 3v18" })
		], -1)]]);
	}
}), Tu = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Eu = p({
	name: "lucide-table",
	render: function(e, t) {
		return S(), o("svg", Tu, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			s("path", { d: "M12 3v18" }),
			s("rect", {
				width: "18",
				height: "18",
				x: "3",
				y: "3",
				rx: "2"
			}),
			s("path", { d: "M3 9h18M3 15h18" })
		], -1)]]);
	}
}), ed = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, td = p({
	name: "lucide-plus",
	render: function(e, t) {
		return S(), o("svg", ed, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M5 12h14m-7-7v14"
		}, null, -1)]]);
	}
}), nd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, rd = p({
	name: "lucide-info",
	render: function(e, t) {
		return S(), o("svg", nd, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("circle", {
			cx: "12",
			cy: "12",
			r: "10"
		}), s("path", { d: "M12 16v-4m0-4h.01" })], -1)]]);
	}
}), id = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ad = p({
	name: "lucide-x",
	render: function(e, t) {
		return S(), o("svg", id, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M18 6L6 18M6 6l12 12"
		}, null, -1)]]);
	}
}), od = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, sd = p({
	name: "lucide-check",
	render: function(e, t) {
		return S(), o("svg", od, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M20 6L9 17l-5-5"
		}, null, -1)]]);
	}
}), cd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ld = p({
	name: "lucide-lock",
	render: function(e, t) {
		return S(), o("svg", cd, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("rect", {
			width: "18",
			height: "11",
			x: "3",
			y: "11",
			rx: "2",
			ry: "2"
		}), s("path", { d: "M7 11V7a5 5 0 0 1 10 0v4" })], -1)]]);
	}
}), ud = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, dd = p({
	name: "lucide-bookmark",
	render: function(e, t) {
		return S(), o("svg", ud, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M17 3a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
		}, null, -1)]]);
	}
}), fd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, pd = p({
	name: "lucide-bookmark-plus",
	render: function(e, t) {
		return S(), o("svg", fd, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M12 7v6m3-3H9m8-7a2 2 0 0 1 2 2v15a1 1 0 0 1-1.496.868l-4.512-2.578a2 2 0 0 0-1.984 0l-4.512 2.578A1 1 0 0 1 5 20V5a2 2 0 0 1 2-2z"
		}, null, -1)]]);
	}
}), md = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, hd = p({
	name: "lucide-heart",
	render: function(e, t) {
		return S(), o("svg", md, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M2 9.5a5.5 5.5 0 0 1 9.591-3.676a.56.56 0 0 0 .818 0A5.49 5.49 0 0 1 22 9.5c0 2.29-1.5 4-3 5.5l-5.492 5.313a2 2 0 0 1-3 .019L5 15c-1.5-1.5-3-3.2-3-5.5"
		}, null, -1)]]);
	}
}), gd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, _d = p({
	name: "lucide-thumbs-up",
	render: function(e, t) {
		return S(), o("svg", gd, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M15 5.88L14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88M7 10v12"
		}, null, -1)]]);
	}
}), vd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, yd = p({
	name: "lucide-thumbs-down",
	render: function(e, t) {
		return S(), o("svg", vd, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M9 18.12L10 14H4.17a2 2 0 0 1-1.92-2.56l2.33-8A2 2 0 0 1 6.5 2H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-2.76a2 2 0 0 0-1.79 1.11L12 22a3.13 3.13 0 0 1-3-3.88M17 14V2"
		}, null, -1)]]);
	}
}), bd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, xd = p({
	name: "lucide-user",
	render: function(e, t) {
		return S(), o("svg", bd, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }), s("circle", {
			cx: "12",
			cy: "7",
			r: "4"
		})], -1)]]);
	}
}), Sd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Cd = p({
	name: "lucide-users",
	render: function(e, t) {
		return S(), o("svg", Sd, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3.128a4 4 0 0 1 0 7.744M22 21v-2a4 4 0 0 0-3-3.87" }), s("circle", {
			cx: "9",
			cy: "7",
			r: "4"
		})], -1)]]);
	}
}), wd = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Td = p({
	name: "lucide-log-out",
	render: function(e, t) {
		return S(), o("svg", wd, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m16 17l5-5l-5-5m5 5H9m0 9H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"
		}, null, -1)]]);
	}
}), Ed = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ef = p({
	name: "lucide-menu",
	render: function(e, t) {
		return S(), o("svg", Ed, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M4 5h16M4 12h16M4 19h16"
		}, null, -1)]]);
	}
}), tf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, nf = p({
	name: "lucide-more-horizontal",
	render: function(e, t) {
		return S(), o("svg", tf, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [
			s("circle", {
				cx: "12",
				cy: "12",
				r: "1"
			}),
			s("circle", {
				cx: "19",
				cy: "12",
				r: "1"
			}),
			s("circle", {
				cx: "5",
				cy: "12",
				r: "1"
			})
		], -1)]]);
	}
}), rf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, af = p({
	name: "lucide-eye",
	render: function(e, t) {
		return S(), o("svg", rf, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "M2.062 12.348a1 1 0 0 1 0-.696a10.75 10.75 0 0 1 19.876 0a1 1 0 0 1 0 .696a10.75 10.75 0 0 1-19.876 0" }), s("circle", {
			cx: "12",
			cy: "12",
			r: "3"
		})], -1)]]);
	}
}), of = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, sf = p({
	name: "lucide-eye-off",
	render: function(e, t) {
		return S(), o("svg", of, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575a1 1 0 0 1 0 .696a10.8 10.8 0 0 1-1.444 2.49m-6.41-.679a3 3 0 0 1-4.242-4.242" }), s("path", { d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151a1 1 0 0 1 0-.696a10.75 10.75 0 0 1 4.446-5.143M2 2l20 20" })], -1)]]);
	}
}), cf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, lf = p({
	name: "lucide-key",
	render: function(e, t) {
		return S(), o("svg", cf, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("path", { d: "m2 21l9.6-9.6m-4.1 4.1l2.3 2.3a1 1 0 0 1 0 1.4l-2.1 2.1a1 1 0 0 1-1.4 0L4 19" }), s("circle", {
			cx: "15.5",
			cy: "7.5",
			r: "5.5"
		})], -1)]]);
	}
}), uf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, df = p({
	name: "lucide-trash",
	render: function(e, t) {
		return S(), o("svg", uf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M10 11v6m4-6v6m5-11v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
		}, null, -1)]]);
	}
}), ff = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, pf = p({
	name: "lucide-arrow-left",
	render: function(e, t) {
		return S(), o("svg", ff, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m12 19l-7-7l7-7m7 7H5"
		}, null, -1)]]);
	}
}), mf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, hf = p({
	name: "lucide-arrow-right",
	render: function(e, t) {
		return S(), o("svg", mf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M5 12h14m-7-7l7 7l-7 7"
		}, null, -1)]]);
	}
}), gf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, _f = p({
	name: "lucide-arrow-up",
	render: function(e, t) {
		return S(), o("svg", gf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m5 12l7-7l7 7m-7 7V5"
		}, null, -1)]]);
	}
}), vf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, yf = p({
	name: "lucide-arrow-down",
	render: function(e, t) {
		return S(), o("svg", vf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M12 5v14m7-7l-7 7l-7-7"
		}, null, -1)]]);
	}
}), bf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, xf = p({
	name: "lucide-chevron-down",
	render: function(e, t) {
		return S(), o("svg", bf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m6 9l6 6l6-6"
		}, null, -1)]]);
	}
}), Sf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Cf = p({
	name: "lucide-chevron-up",
	render: function(e, t) {
		return S(), o("svg", Sf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m18 15l-6-6l-6 6"
		}, null, -1)]]);
	}
}), wf = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, Tf = p({
	name: "lucide-chevron-left",
	render: function(e, t) {
		return S(), o("svg", wf, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m15 18l-6-6l6-6"
		}, null, -1)]]);
	}
}), Ef = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ep = p({
	name: "lucide-chevron-right",
	render: function(e, t) {
		return S(), o("svg", Ef, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m9 18l6-6l-6-6"
		}, null, -1)]]);
	}
}), tp = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, np = p({
	name: "lucide-chevrons-left",
	render: function(e, t) {
		return S(), o("svg", tp, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m11 17l-5-5l5-5m7 10l-5-5l5-5"
		}, null, -1)]]);
	}
}), rp = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, ip = p({
	name: "lucide-chevrons-right",
	render: function(e, t) {
		return S(), o("svg", rp, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "m6 17l5-5l-5-5m7 10l5-5l-5-5"
		}, null, -1)]]);
	}
}), ap = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, op = p({
	name: "lucide-loader-circle",
	render: function(e, t) {
		return S(), o("svg", ap, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M21 12a9 9 0 1 1-6.219-8.56"
		}, null, -1)]]);
	}
}), sp = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, cp = p({
	name: "lucide-circle-alert",
	render: function(e, t) {
		return S(), o("svg", sp, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("circle", {
			cx: "12",
			cy: "12",
			r: "10"
		}), s("path", { d: "M12 8v4m0 4h.01" })], -1)]]);
	}
}), lp = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, up = p({
	name: "lucide-circle-check",
	render: function(e, t) {
		return S(), o("svg", lp, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("circle", {
			cx: "12",
			cy: "12",
			r: "10"
		}), s("path", { d: "m16 9l-5.5 5.5L8 12" })], -1)]]);
	}
}), dp = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, fp = p({
	name: "lucide-circle-x",
	render: function(e, t) {
		return S(), o("svg", dp, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("circle", {
			cx: "12",
			cy: "12",
			r: "10"
		}), s("path", { d: "m15 9l-6 6m0-6l6 6" })], -1)]]);
	}
}), pp = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, mp = p({
	name: "lucide-sun",
	render: function(e, t) {
		return S(), o("svg", pp, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("circle", {
			cx: "12",
			cy: "12",
			r: "4"
		}), s("path", { d: "M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" })], -1)]]);
	}
}), hp = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, gp = p({
	name: "lucide-moon",
	render: function(e, t) {
		return S(), o("svg", hp, [...t[0] ||= [s("path", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2",
			d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"
		}, null, -1)]]);
	}
}), _p = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, vp = p({
	name: "lucide-monitor",
	render: function(e, t) {
		return S(), o("svg", _p, [...t[0] ||= [s("g", {
			fill: "none",
			stroke: "currentColor",
			"stroke-linecap": "round",
			"stroke-linejoin": "round",
			"stroke-width": "2"
		}, [s("rect", {
			width: "20",
			height: "14",
			x: "2",
			y: "3",
			rx: "2"
		}), s("path", { d: "M8 21h8m-4-4v4" })], -1)]]);
	}
}), yp = {
	viewBox: "0 0 24 24",
	width: "1em",
	height: "1em"
}, bp = {
	play: ec,
	pause: nc,
	"skip-back": ic,
	"skip-forward": oc,
	rewind: cc,
	forward: uc,
	volume: fc,
	"volume-low": mc,
	mute: gc,
	shuffle: vc,
	repeat: bc,
	"repeat-1": Sc,
	"list-music": wc,
	captions: Ec,
	"captions-off": tl,
	pip: rl,
	theater: al,
	fullscreen: sl,
	"fullscreen-exit": ll,
	expand: dl,
	cast: pl,
	settings: hl,
	speed: _l,
	film: yl,
	image: xl,
	music: Cl,
	tv: Tl,
	book: eu,
	headphones: nu,
	disc: iu,
	mic: ou,
	video: cu,
	search: uu,
	filter: fu,
	calendar: mu,
	sort: gu,
	star: vu,
	list: bu,
	grid: Su,
	backdrop: wu,
	table: Eu,
	plus: td,
	info: rd,
	x: ad,
	check: sd,
	lock: ld,
	bookmark: dd,
	"bookmark-plus": pd,
	heart: hd,
	"thumbs-up": _d,
	"thumbs-down": yd,
	user: xd,
	users: Cd,
	"log-out": Td,
	menu: ef,
	more: nf,
	eye: af,
	"eye-off": sf,
	refresh: uc,
	key: lf,
	trash: df,
	"arrow-left": pf,
	"arrow-right": hf,
	"arrow-up": _f,
	"arrow-down": yf,
	"chevron-down": xf,
	"chevron-up": Cf,
	"chevron-left": Tf,
	"chevron-right": ep,
	"chevrons-left": np,
	"chevrons-right": ip,
	spinner: op,
	alert: cp,
	"alert-circle": cp,
	success: up,
	error: fp,
	sun: mp,
	moon: gp,
	monitor: vp,
	"external-link": p({
		name: "lucide-external-link",
		render: function(e, t) {
			return S(), o("svg", yp, [...t[0] ||= [s("path", {
				fill: "none",
				stroke: "currentColor",
				"stroke-linecap": "round",
				"stroke-linejoin": "round",
				"stroke-width": "2",
				d: "M15 3h6v6m-11 5L21 3m-3 10v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"
			}, null, -1)]]);
		}
	})
};
Object.keys(bp);
// src/components/Icon.vue
var Y = /* @__PURE__ */ d({
	__name: "Icon",
	props: {
		name: {},
		size: { default: void 0 },
		label: { default: void 0 },
		strokeWidth: { default: void 0 }
	},
	setup(e) {
		let t = e, n = r(() => bp[t.name]), a = r(() => t.size === void 0 ? void 0 : typeof t.size == "number" ? `${t.size}px` : t.size);
		return (t, r) => (S(), i(E(n.value), {
			class: "phlix-icon",
			style: v(a.value ? { fontSize: a.value } : void 0),
			"stroke-width": e.strokeWidth,
			role: e.label ? "img" : void 0,
			"aria-label": e.label,
			"aria-hidden": e.label ? void 0 : "true",
			focusable: "false"
		}, null, 8, [
			"style",
			"stroke-width",
			"role",
			"aria-label",
			"aria-hidden"
		]));
	}
}), xp = ["id"], Sp = 8, Cp = /*@__PURE__*/ d({
	__name: "Tooltip",
	props: {
		text: {},
		placement: { default: "top" },
		delay: { default: 300 },
		disabled: {
			type: Boolean,
			default: !1
		},
		variant: { default: "inline" }
	},
	setup(e) {
		let t = e, r = N(), i = C(!1), s = C(null), c = C(null), d;
		function f() {
			return s.value?.firstElementChild ?? null;
		}
		function p(e) {
			let t = e.parentElement;
			for (; t && t !== document.body && t !== document.documentElement;) {
				let e = getComputedStyle(t);
				if (e.overflowX !== "visible" || e.overflow !== "" && e.overflow !== "visible") return t;
				t = t.parentElement;
			}
			return null;
		}
		function m(e) {
			e && (e.style.maxWidth = "", e.style.whiteSpace = "", e.style.removeProperty("--phlix-tooltip-shift"));
		}
		function h() {
			let e = s.value, n = c.value;
			if (!e || !n || (m(n), t.placement === "left" || t.placement === "right")) return;
			let r = p(e);
			if (!r) return;
			let i = r.getBoundingClientRect();
			if (i.width <= 0) return;
			n.style.maxWidth = `${Math.max(0, i.width - 16)}px`, n.style.whiteSpace = "normal";
			let a = n.getBoundingClientRect(), o = a.right - (i.right - Sp), l = i.left + Sp - a.left, u = 0;
			o > 0 ? u = -o : l > 0 && (u = l), u !== 0 && n.style.setProperty("--phlix-tooltip-shift", `${u}px`);
		}
		function v() {
			t.disabled || (clearTimeout(d), d = setTimeout(() => {
				i.value = !0, f()?.setAttribute("aria-describedby", r), g(h);
			}, t.delay));
		}
		function b() {
			clearTimeout(d), m(c.value), i.value = !1, f()?.removeAttribute("aria-describedby");
		}
		return y(() => clearTimeout(d)), (t, d) => (S(), o("span", {
			ref_key: "wrapEl",
			ref: s,
			class: "phlix-tooltip-wrap",
			onMouseenter: v,
			onMouseleave: b,
			onFocusin: v,
			onFocusout: b,
			onKeydown: B(b, ["esc"])
		}, [T(t.$slots, "default", {}, void 0, !0), u(n, { name: "phlix-tooltip" }, {
			default: R(() => [i.value && (e.text || t.$slots.content) ? (S(), o("span", {
				key: 0,
				id: M(r),
				ref_key: "tipEl",
				ref: c,
				role: "tooltip",
				class: _(["phlix-tooltip", [`phlix-tooltip--${e.placement}`, `phlix-tooltip--${e.variant}`]])
			}, [T(t.$slots, "content", {}, () => [l(k(e.text), 1)], !0)], 10, xp)) : a("", !0)]),
			_: 3
		})], 544));
	}
}), X = (e, t) => {
	let n = e.__vccOpts || e;
	for (let [e, r] of t) n[e] = r;
	return n;
}, wp = /*#__PURE__*/ X(Cp, [["__scopeId", "data-v-3be664c7"]]), Tp = ["data-level"], Ep = [
	"disabled",
	"aria-label",
	"aria-pressed"
], em = [
	"disabled",
	"aria-label",
	"aria-pressed"
], tm = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "ThumbRating",
	props: {
		level: { default: 0 },
		disabled: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["cycle", "update:level"],
	setup(e, { emit: t }) {
		let { t: n } = J(), c = e, l = t, d = r(() => {
			let e = Math.trunc(Number(c.level));
			return Number.isFinite(e) ? e < -2 ? -2 : e > 2 ? 2 : e : 0;
		}), f = r(() => d.value >= 0), p = r(() => d.value <= 0), m = r(() => d.value >= 1), h = r(() => d.value === 2), g = r(() => d.value <= -1), v = r(() => d.value === -2);
		function y() {
			if (c.disabled) return;
			let e = d.value <= 0 ? 1 : d.value === 1 ? 2 : 0;
			l("cycle", e), l("update:level", e);
		}
		function b() {
			if (c.disabled) return;
			let e = d.value >= 0 ? -1 : d.value === -1 ? -2 : 0;
			l("cycle", e), l("update:level", e);
		}
		return (t, r) => (S(), o("div", {
			class: "thumb-rating",
			"data-level": d.value
		}, [f.value ? (S(), i(wp, {
			key: 0,
			text: M(n)("itemActions.like")
		}, {
			default: R(() => [s("button", {
				type: "button",
				class: _(["thumb-rating__btn thumb-rating__btn--up", {
					"is-filled": m.value,
					"is-blue": h.value
				}]),
				disabled: e.disabled,
				"aria-label": M(n)("itemActions.like"),
				"aria-pressed": m.value ? "true" : "false",
				onClick: y
			}, [u(Y, {
				name: "thumbs-up",
				class: "thumb-rating__icon"
			})], 10, Ep)]),
			_: 1
		}, 8, ["text"])) : a("", !0), p.value ? (S(), i(wp, {
			key: 1,
			text: M(n)("itemActions.dislike")
		}, {
			default: R(() => [s("button", {
				type: "button",
				class: _(["thumb-rating__btn thumb-rating__btn--down", {
					"is-filled": g.value,
					"is-blue": v.value
				}]),
				disabled: e.disabled,
				"aria-label": M(n)("itemActions.dislike"),
				"aria-pressed": g.value ? "true" : "false",
				onClick: b
			}, [u(Y, {
				name: "thumbs-down",
				class: "thumb-rating__icon"
			})], 10, em)]),
			_: 1
		}, 8, ["text"])) : a("", !0)], 8, Tp));
	}
}), [["__scopeId", "data-v-4de56ed3"]]);
// src/components/player/format-time.ts
function nm(e) {
	if (!isFinite(e) || e < 0) return "0:00";
	let t = Math.floor(e), n = Math.floor(t / 3600), r = Math.floor(t % 3600 / 60), i = t % 60, a = n > 0 ? String(r).padStart(2, "0") : String(r);
	return `${n > 0 ? `${n}:` : ""}${a}:${String(i).padStart(2, "0")}`;
}
function rm(e) {
	if (typeof e != "object" || !e) return {
		spriteUrl: null,
		timelineUrl: null
	};
	let t = e;
	return {
		spriteUrl: typeof t.sprite_url == "string" && t.sprite_url !== "" ? t.sprite_url : null,
		timelineUrl: typeof t.timeline_url == "string" && t.timeline_url !== "" ? t.timeline_url : null
	};
}
function im(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let { time: e, x: r, y: i } = n;
		typeof e == "number" && Number.isFinite(e) && typeof r == "number" && Number.isFinite(r) && typeof i == "number" && Number.isFinite(i) && t.push({
			time: e,
			x: r,
			y: i
		});
	}
	return t.sort((e, t) => e.time - t.time), t;
}
function am(e, t) {
	let n = 0, r = e.length - 1;
	for (; n <= r;) {
		let i = n + r >>> 1;
		if (e[i].time < t) n = i + 1;
		else if (e[i].time > t) r = i - 1;
		else return i;
	}
	return n >= e.length ? e.length - 1 : n === 0 ? 0 : t - e[n - 1].time <= e[n].time - t ? n - 1 : n;
}
function om(e) {
	return typeof e == "object" && !!e && e.name === "AbortError";
}
var sm = /* @__PURE__ */ new Map(), cm = /* @__PURE__ */ new Map();
function lm(e) {
	let t = cm.get(e);
	return t === void 0 && (t = new da({ baseUrl: e }), cm.set(e, t)), t;
}
function um(e) {
	return e instanceof K && e.status === 404;
}
function dm(e) {
	let t = C(null), n = C(!1), r = C(null);
	return {
		data: t,
		loading: n,
		error: r,
		thumbnailAt: function(e) {
			let n = t.value;
			return !n || n.sprite_url === null || n.timeline.length === 0 ? null : function(e, t, n) {
				let r = t % 6, i = Math.floor(t / 6), a = Math.ceil(n / 6);
				return {
					url: e,
					x: r / 5 * 100,
					y: a > 1 ? i / (a - 1) * 100 : 0
				};
			}(n.sprite_url, am(n.timeline, e), n.timeline.length);
		},
		fetch: async function(i, a) {
			if (sm.has(i)) {
				t.value = sm.get(i) ?? null;
				return;
			}
			let o = function(e, t) {
				return e !== void 0 && t !== void 0 ? AbortSignal.any([e, t]) : e ?? t;
			}(a, e.signal);
			if (!o?.aborted) {
				n.value = !0, r.value = null;
				try {
					let n = lm(e.apiBase()), r = rm(await n.getTrickplay(i, o));
					if (r.spriteUrl === null || r.timelineUrl === null) {
						let e = {
							sprite_url: null,
							timeline: []
						};
						sm.set(i, e), t.value = e;
						return;
					}
					let a = im(await n.get(r.timelineUrl, void 0, o)), s = {
						sprite_url: r.spriteUrl,
						timeline: a
					};
					sm.set(i, s), t.value = s;
				} catch (e) {
					if (om(e)) return;
					um(e) && sm.set(i, null), r.value = e instanceof Error ? e.message : "Failed to load trickplay data", t.value = null;
				} finally {
					n.value = !1;
				}
			}
		},
		reset: function() {
			t.value = null, n.value = !1, r.value = null, sm.clear();
		}
	};
}
// src/components/player/Scrubber.vue?vue&type=script&setup=true&lang.ts
var fm = [
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-label"
], pm = { class: "scrubber__track" }, mm = ["title"], hm = { class: "scrubber__time numeric" }, gm = 1600, _m = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Scrubber",
	props: {
		position: {},
		duration: {},
		buffered: { default: 0 },
		chapters: { default: () => [] },
		thumbnailAt: {},
		step: { default: 5 }
	},
	emits: [
		"seek",
		"scrub-start",
		"scrub-end"
	],
	setup(t, { expose: n, emit: i }) {
		let { t: c } = J(), l = t, u = i, d = C(null), f = C(!1), p = C(!1), m = C(0), h = C(0), g = C(null), b = null, x = (e) => Math.min(1, Math.max(0, e));
		function T() {
			b !== null && (clearTimeout(b), b = null), g.value = null;
		}
		y(T);
		let E = r(() => f.value ? m.value : l.duration > 0 ? x(l.position / l.duration) : 0), D = r(() => l.duration > 0 ? x(l.buffered / l.duration) : 0), O = r(() => (f.value || p.value || g.value !== null) && l.duration > 0), A = r(() => f.value ? m.value : p.value ? h.value : g.value ?? 0), j = r(() => A.value * l.duration), N = r(() => O.value ? l.thumbnailAt?.(j.value) ?? null : null), P = (e) => `url("${e.replace(/[\\"]/g, "\\$&").replace(/[\r\n]/g, "")}")`, F = r(() => {
			let e = N.value;
			return e === null ? {} : typeof e == "string" ? { backgroundImage: P(e) } : {
				backgroundImage: P(e.url),
				backgroundPosition: `${e.x}% ${e.y}%`,
				backgroundSize: "600% auto"
			};
		}), I = r(() => `${Math.min(96, Math.max(4, A.value * 100))}%`), L = r(() => l.duration > 0 ? l.chapters.filter((e) => e.start > 0 && e.start < l.duration).map((e) => ({
			...e,
			ratio: e.start / l.duration
		})) : []);
		function R(e) {
			let t = d.value;
			if (!t) return 0;
			let n = t.getBoundingClientRect();
			return n.width <= 0 ? 0 : x((e.clientX - n.left) / n.width);
		}
		function z(e) {
			if (l.duration <= 0) return;
			T(), f.value = !0;
			try {
				d.value?.setPointerCapture?.(e.pointerId);
			} catch {}
			let t = R(e);
			m.value = t, u("scrub-start"), e.preventDefault();
		}
		function B(e) {
			let t = R(e);
			h.value = t, f.value && (m.value = t);
		}
		function V(e) {
			if (f.value) {
				f.value = !1;
				try {
					d.value?.releasePointerCapture?.(e.pointerId);
				} catch {}
				u("seek", m.value * l.duration), u("scrub-end");
			}
		}
		function ee() {
			T(), p.value = !0;
		}
		function H() {
			p.value = !1;
		}
		function U(e) {
			let t = l.duration, n;
			if (!(t <= 0)) {
				switch (e.key) {
					case "ArrowLeft":
						n = Math.max(0, l.position - l.step);
						break;
					case "ArrowRight":
						n = Math.min(t, l.position + l.step);
						break;
					case "Home":
						n = 0;
						break;
					case "End":
						n = t;
						break;
					default: return;
				}
				u("seek", n), function(e) {
					g.value = x(e), b !== null && clearTimeout(b), b = setTimeout(() => {
						b = null, g.value = null;
					}, gm);
				}(n / t), e.preventDefault();
			}
		}
		return n({
			playedRatio: E,
			previewActive: O
		}), (n, r) => (S(), o("div", {
			ref_key: "trackEl",
			ref: d,
			class: "scrubber",
			role: "slider",
			tabindex: "0",
			"aria-orientation": "horizontal",
			"aria-valuemin": 0,
			"aria-valuemax": Math.round(t.duration),
			"aria-valuenow": Math.round(t.position),
			"aria-valuetext": M(nm)(t.position),
			"aria-label": M(c)("player.seek"),
			onPointerdown: z,
			onPointermove: B,
			onPointerup: V,
			onPointercancel: V,
			onPointerenter: ee,
			onPointerleave: H,
			onKeydown: U
		}, [s("div", pm, [
			s("div", {
				class: "scrubber__buffered",
				style: v({ transform: `scaleX(${D.value})` })
			}, null, 4),
			s("div", {
				class: "scrubber__played",
				style: v({ transform: `scaleX(${E.value})` })
			}, null, 4),
			(S(!0), o(e, null, w(L.value, (e, t) => (S(), o("span", {
				key: t,
				class: "scrubber__tick",
				style: v({ insetInlineStart: `${e.ratio * 100}%` }),
				title: e.title
			}, null, 12, mm))), 128)),
			s("div", {
				class: _(["scrubber__head", { "is-dragging": f.value }]),
				style: v({ insetInlineStart: `${E.value * 100}%` })
			}, null, 6)
		]), O.value ? (S(), o("div", {
			key: 0,
			class: "scrubber__preview",
			style: v({ insetInlineStart: I.value }),
			"aria-hidden": "true"
		}, [N.value ? (S(), o("div", {
			key: 0,
			class: "scrubber__thumb",
			style: v(F.value)
		}, null, 4)) : a("", !0), s("span", hm, k(M(nm)(j.value)), 1)], 4)) : a("", !0)], 40, fm));
	}
}), [["__scopeId", "data-v-00db7ed7"]]), vm = "phlix-bandwidth-estimate";
function ym(e) {
	return Math.min(1e8, Math.max(1e5, e));
}
function bm() {
	try {
		let e = localStorage.getItem(vm);
		if (!e) return 0;
		let t = Number(e);
		return Number.isFinite(t) ? ym(t) : 0;
	} catch {
		return 0;
	}
}
function xm(e) {
	if (!(!Number.isFinite(e) || e <= 0)) try {
		localStorage.setItem(vm, String(e));
	} catch {}
}
function Sm(e) {
	let t = e.canPlayType("application/vnd.apple.mpegurl");
	return t === "probably" || t === "maybe";
}
function Cm(e) {
	return e ? e.split(",").map((e) => e.trim().toLowerCase()).some((e) => e.startsWith("mp4a") || e.startsWith("ac-3") || e.startsWith("ec-3") || e.startsWith("opus")) : !1;
}
var wm = /* @__PURE__ */ new Set();
async function Tm(e, t, n = {}) {
	if (typeof MediaSource > "u" && Sm(e)) {
		let r = n.startPosition && n.startPosition > 0 ? n.startPosition : 0, i = () => {
			if (r <= 0) return;
			let t = r;
			r = 0;
			try {
				e.currentTime = t;
			} catch {}
		}, a = () => {
			i(), n.onReady?.();
		}, o = () => n.onError?.("native hls error");
		e.addEventListener("loadedmetadata", a), e.addEventListener("error", o), e.src = t, e.readyState >= 1 && i();
		let s = !1;
		return {
			destroy() {
				s = !0, r = 0, e.removeEventListener("loadedmetadata", a), e.removeEventListener("error", o), e.removeAttribute("src"), e.load();
			},
			levels: [],
			getCurrentLevel: () => -1,
			setCurrentLevel: () => !1,
			setNextLevel: () => !1,
			autoLevelEnabled: !0,
			bandwidthEstimate: 0,
			onLevelSwitched: () => () => void 0,
			audioTracks: [],
			getCurrentAudioTrack: () => -1,
			setAudioTrack: () => !1,
			onAudioTrackSwitched: () => () => void 0,
			loadSource(t) {
				return !s && (e.src = t, !0);
			},
			onLevelLoaded: () => () => void 0,
			hasAudio: () => !1
		};
	}
	let { default: r } = await import("./hls-Df8fQsM9.js");
	if (r.isSupported()) {
		let i = bm(), a = new r({
			enableWorker: !0,
			lowLatencyMode: !1,
			startPosition: n.startPosition ?? 0,
			backBufferLength: 90,
			maxBufferLength: 60,
			abrEwmaDefaultEstimate: i,
			minAutoBitrate: function() {
				try {
					return st().audioQualityMinAutoBitrate();
				} catch {
					return ye(void 0);
				}
			}(),
			renderTextTracksNatively: !1,
			fragLoadPolicy: { default: {
				maxTimeToFirstByteMs: 3e4,
				maxLoadTimeMs: 12e4,
				timeoutRetry: {
					maxNumRetry: 4,
					retryDelayMs: 0,
					maxRetryDelayMs: 0
				},
				errorRetry: {
					maxNumRetry: 6,
					retryDelayMs: 1e3,
					maxRetryDelayMs: 8e3
				}
			} },
			...n.hlsConfig,
			xhrSetup: (e) => {
				let t = n.getToken?.();
				t && e.setRequestHeader("Authorization", `Bearer ${t}`);
			}
		}), o = {
			hls: a,
			interval: null
		};
		wm.add(o), o.interval = setInterval(() => function(e) {
			wm.has(e) && xm(e.hls.bandwidthEstimate);
		}(o), 3e4);
		let s = !1;
		function c() {
			s = !0, wm.has(o) && (d(), xm(a.bandwidthEstimate), wm.delete(o), o.interval !== null && clearInterval(o.interval));
		}
		let l = null, u = null;
		function d() {
			l = null, u = null;
		}
		a.on(r.Events.MANIFEST_PARSED, () => {
			d(), n.onReady?.();
		}), a.on(r.Events.ERROR, (e, t) => {
			t?.fatal && (n.onError?.(t.details ?? "fatal hls error"), c(), a.destroy());
		});
		let f = [];
		return a.on(r.Events.LEVEL_LOADED, () => {
			d();
			for (let e of [...f]) e();
		}), a.loadSource(t), a.attachMedia(e), {
			destroy() {
				c();
				try {
					a.destroy();
				} catch {}
			},
			get levels() {
				return l ||= a.levels.map((e, t) => ({
					index: t,
					height: e.height,
					width: e.width,
					bitrate: e.bitrate,
					name: e.name
				}));
			},
			getCurrentLevel() {
				return a.currentLevel;
			},
			setCurrentLevel(e) {
				return !s && (a.currentLevel = e, !0);
			},
			setNextLevel(e) {
				return !s && (a.nextLevel = e, !0);
			},
			get autoLevelEnabled() {
				return a.autoLevelEnabled;
			},
			get bandwidthEstimate() {
				return a.bandwidthEstimate;
			},
			onLevelSwitched(e) {
				let t = (t, n) => e(n.level);
				return a.on(r.Events.LEVEL_SWITCHED, t), () => a.off(r.Events.LEVEL_SWITCHED, t);
			},
			get audioTracks() {
				return u ||= (a.audioTracks ?? []).map((e, t) => ({
					index: t,
					name: e.name ?? "",
					lang: e.lang ?? "",
					default: e.default ?? !1,
					autoselect: e.autoselect ?? !1
				}));
			},
			getCurrentAudioTrack() {
				return a.audioTrack ?? -1;
			},
			setAudioTrack(e) {
				return !s && (a.audioTrack = e, !0);
			},
			onAudioTrackSwitched(e) {
				let t = (t, n) => e(n.id);
				return a.on(r.Events.AUDIO_TRACK_SWITCHED, t), () => a.off(r.Events.AUDIO_TRACK_SWITCHED, t);
			},
			onLevelLoaded(e) {
				return f.push(e), () => {
					let t = f.indexOf(e);
					t >= 0 && f.splice(t, 1);
				};
			},
			hasAudio() {
				return (a.audioTracks?.length ?? 0) > 0 || a.levels.some((e) => Cm(e.audioCodec));
			},
			loadSource(e) {
				return !s && (a.loadSource(e), !0);
			}
		};
	}
	throw Error("HLS is not supported in this browser");
}
// src/components/player/transcode.ts
var Em = /* @__PURE__ */ new Set([
	"pending",
	"queued",
	"running",
	"completed",
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function eh(e, t) {
	return typeof e == "string" && Em.has(e) ? e : t;
}
var th = /* @__PURE__ */ new Set([
	"failed",
	"cancelled",
	"not_found",
	"error"
]);
function nh(e, t = "") {
	return typeof e == "string" ? e : t;
}
function rh(e) {
	return e === !0 || e === "true" || e === 1;
}
function ih(e) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : 0;
}
function ah(e) {
	if (!Array.isArray(e)) return [];
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = nh(e.url ?? e.src);
		r !== "" && t.push({
			index: ih(e.index),
			language: nh(e.language ?? e.lang ?? e.srclang),
			label: nh(e.label),
			default: rh(e.default ?? e.isDefault),
			url: r
		});
	}
	return t;
}
function oh(e) {
	if (e == null) return null;
	if (!Array.isArray(e) && typeof e == "object") {
		let t = e;
		Array.isArray(t.renditions) && (e = t.renditions);
	}
	if (!Array.isArray(e)) return null;
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || !n) continue;
		let e = n, r = ih(e.height);
		if (r <= 0) continue;
		let i = e.playlist_url ?? e.playlistUrl;
		t.push({
			id: nh(e.id),
			label: nh(e.label),
			height: r,
			width: ih(e.width),
			bitrate: ih(e.bitrate),
			...typeof e.url == "string" && e.url !== "" ? { url: e.url } : {},
			...typeof i == "string" && i !== "" ? { playlistUrl: i } : {}
		});
	}
	return t.length > 0 ? t : null;
}
function sh(e, t) {
	let n = `/api/v1/media/${encodeURIComponent(e)}/transcode`;
	return t ? `${n}?profile=${encodeURIComponent(t)}` : n;
}
var ch = .7, lh = [
	["mobile-low", 15e5],
	["mobile-high", 4e6],
	["web", 1e7]
], uh = 1e7, dh = "mobile-low";
function fh(e) {
	let t = function(e) {
		if (typeof e == "number" && Number.isFinite(e) && !(e <= 0)) return e * 1e6 * ch;
	}(e);
	if (t === void 0 || t >= uh) return;
	let n = dh;
	for (let [e, r] of lh) r <= t && (n = e);
	return n;
}
function ph(e) {
	return `/api/v1/transcode/${encodeURIComponent(e)}/status`;
}
function mh(e) {
	let t = e ?? {};
	return {
		jobId: nh(t.job_id ?? t.jobId),
		masterUrl: nh(t.master_url ?? t.masterUrl ?? t.hls_url ?? t.hlsUrl),
		status: eh(t.status, "running"),
		reused: rh(t.reused),
		subtitles: ah(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: oh(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function hh(e) {
	let t = e ?? {};
	return {
		jobId: nh(t.job_id ?? t.jobId),
		status: eh(t.status, "running"),
		playlistReady: rh(t.playlist_ready ?? t.playlistReady),
		progress: ih(t.progress),
		masterUrl: nh(t.master_url ?? t.masterUrl),
		subtitles: ah(t.subtitles ?? t.subtitle_tracks ?? t.subtitleTracks),
		variants: oh(t.variants ?? t.variants_list ?? t.Variants)
	};
}
function gh(e) {
	return e.playlistReady || e.status === "completed";
}
function _h(e) {
	return th.has(e);
}
function vh(e, t) {
	return /^https?:\/\//i.test(t) ? t : `${e.replace(/\/+$/, "")}${t.startsWith("/") ? t : `/${t}`}`;
}
// src/composables/useHlsTranscode.ts
var yh = "_master.m3u8", bh = 5e3;
function xh(e) {
	let t = C("idle"), n = C(0), r = C([]), i = C([]), a = C(-1), o = C(!0), s = C(null), c = C(null), l = C([]), u = C(-1), d = C(!1), f = C(null), p = C(null);
	function m(e) {
		if (!j) return;
		i.value = j.levels, a.value = j.getCurrentLevel(), o.value = j.autoLevelEnabled;
		let t = e ?? j.getCurrentLevel(), n = t >= 0 ? i.value.find((e) => e.index === t) : void 0;
		s.value = n ? n.height : null;
	}
	function h() {
		i.value = [], a.value = -1, o.value = !0, s.value = null, c.value = null;
	}
	function g(e) {
		j && (l.value = j.audioTracks, u.value = e ?? j.getCurrentAudioTrack());
	}
	function _() {
		j && (d.value = j.hasAudio());
	}
	function v() {
		l.value = [], u.value = -1, d.value = !1;
	}
	function y(t) {
		if (!t || t.length === 0) return;
		let n = e.apiBase(), r = t.map((e) => ({
			...e,
			...e.url ? { url: vh(n, e.url) } : {},
			...e.playlistUrl ? { playlistUrl: vh(n, e.playlistUrl) } : {}
		}));
		I = r, c.value = r;
	}
	function b(t) {
		if (t.length === 0) return;
		let n = e.apiBase();
		r.value = t.map((e) => ({
			...e,
			url: vh(n, e.url)
		}));
	}
	let x = e.attach ?? Tm, S = e.pollIntervalMs ?? 1e3, w = e.maxWaitMs ?? 12e4, T = e.sleep ?? ((e) => new Promise((t) => setTimeout(t, e))), E = Math.max(1, Math.ceil(w / Math.max(1, S))), D = Math.max(1, e.maxConsecutivePollFailures ?? 3), O = Math.max(1, e.pollRetryBackoffMs ?? 500), k = e.getToken ?? Sh, A = e.probeRungPlaylist ?? ((e, t) => wh(e, k, t)), j = null, M = null, N = null, P = null, F = !1, I = [], L = 0, R = null, z = null, B = 0, V = null, ee = null;
	function H() {
		return typeof document > "u" || !document.hidden ? Promise.resolve() : new Promise((e) => {
			let t = () => {
				V &&= (document.removeEventListener("visibilitychange", V), null), ee = null, e();
			};
			V = () => {
				document.hidden || t();
			}, ee = t, document.addEventListener("visibilitychange", V);
		});
	}
	function U() {
		if (ee) {
			let e = ee;
			ee = null, e();
		} else V &&= (document.removeEventListener("visibilitychange", V), null);
	}
	function te() {
		return e.client ?? new da({
			baseUrl: e.apiBase(),
			timeoutMs: 6e4
		});
	}
	function ne() {
		if (F = !0, U(), L++, R) {
			try {
				R.abort();
			} catch {}
			R = null;
		}
		if (z &&= (z.abort(), null), M) {
			try {
				M();
			} catch {}
			M = null;
		}
		if (N) {
			try {
				N();
			} catch {}
			N = null;
		}
		if (P) {
			try {
				P();
			} catch {}
			P = null;
		}
		if (j) {
			try {
				j.destroy();
			} catch {}
			j = null;
		}
		I = [], f.value = null, p.value = null;
	}
	return {
		state: t,
		progress: n,
		subtitleTracks: r,
		levels: i,
		currentLevel: a,
		autoEnabled: o,
		activeLevelHeight: s,
		variants: c,
		audioTracks: l,
		currentAudioTrack: u,
		hasAudio: d,
		setLevel: function(e) {
			j && (j.setCurrentLevel(e === "auto" ? -1 : e), m());
		},
		setNextLevel: function(e) {
			j && (j.setNextLevel(e === "auto" ? -1 : e), m());
		},
		setAudioTrack: function(e) {
			j && (j.setAudioTrack(e), g());
		},
		jobId: f,
		masterUrl: p,
		loadVariantPlaylist: function(e) {
			if (!j || !p.value) return;
			let t = I.find((t) => t.id === e), n = t?.playlistUrl ?? function(e, t) {
				let [n, r] = Ch(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}${yh}${r}`;
			}(p.value, e), r = t?.url ?? function(e, t) {
				let [n, r] = Ch(e);
				return `${n.replace("master.m3u8", `media_v${t}`)}.m3u8${r}`;
			}(p.value, e), l = ++L;
			if (R) try {
				R.abort();
			} catch {}
			let u = new AbortController();
			R = u;
			let d = !1, f, m = new Promise((e) => {
				f = setTimeout(() => {
					d = !0;
					try {
						u.abort();
					} catch {}
					e(null);
				}, bh);
			});
			(async () => {
				let t;
				try {
					let e = await Promise.race([A(n, u.signal), m]);
					t = e === null ? "unknown" : e;
				} catch {
					t = "unknown";
				} finally {
					f !== void 0 && clearTimeout(f);
				}
				if (F || l !== L || !j) return;
				d && console.debug(`[phlix-ui] rung mini-master probe timed out after ${bh} ms (${n}) — loading the rung without a verdict; hls.js's own failure path stays the loud signal.`);
				let p = i.value, g = a.value, _ = o.value, v = s.value, y = c.value;
				try {
					t === "absent" ? (console.warn(`[phlix-ui] rung mini-master unavailable (${n}) — this server has no per-rung index files; falling back to the legacy bare rung playlist (${r}). Multi-audio titles play silent on the video-only bare rung and the audio menu stays hidden (never a stale rendition list); muxed-audio titles play correctly. The menu returns once the server ships the index.`), j.loadSource(r)) : j.loadSource(n), h();
				} catch (l) {
					console.error(`[phlix-ui] pinned-quality switch to rung "${e}" failed to load (${t === "absent" ? r : n}): ${String(l)} — the previous stream keeps playing and its quality state is restored.`), i.value = p, a.value = g, o.value = _, s.value = v, c.value = y;
				}
			})();
		},
		start: async function(i, a, o, s) {
			ne(), F = !1;
			let c = ++B, l = () => F || c !== B;
			z = new AbortController(), t.value = "preparing", n.value = 0, r.value = [], h(), v();
			try {
				let r = te(), c = mh(await r.post(sh(a, o), void 0, z.signal));
				if (l()) return;
				if (!c.jobId || !c.masterUrl) throw Error("transcode start returned no job");
				b(c.subtitles), y(c.variants), f.value = c.jobId, p.value = vh(e.apiBase(), c.masterUrl);
				let u = c.status === "completed", d = 0;
				for (let e = 0; !u && e < E; e++) {
					if (await H(), l()) return;
					let e;
					try {
						e = await r.get(ph(c.jobId), void 0, z.signal);
					} catch {
						if (l()) return;
						if ((d += 1) >= D) throw Error(`transcode status poll failed ${d} times in a row`);
						if (await T(O * 2 ** (d - 1)), l()) return;
						continue;
					}
					if (l()) return;
					let t = hh(e);
					if (d = 0, n.value = t.progress, b(t.subtitles), y(t.variants), _h(t.status)) throw Error(`transcode ${t.status}`);
					if (gh(t)) {
						u = !0;
						break;
					}
					if (await T(S), l()) return;
				}
				if (!u) throw Error("transcode timed out");
				let h = await x(i, p.value, {
					getToken: k,
					hlsConfig: e.hlsConfig,
					startPosition: s,
					onReady: () => {
						m(), g(), _();
					},
					onError: () => {
						l() || (t.value = "error");
					}
				});
				if (l()) {
					try {
						h.destroy();
					} catch {}
					return;
				}
				j = h, M = j.onLevelSwitched((e) => m(e)), N = j.onAudioTrackSwitched((e) => g(e)), P = j.onLevelLoaded(() => {
					g(), _();
				}), m(), g(), _();
				try {
					let e = fo();
					e.hlsMasterUrl = p.value;
				} catch {}
				t.value = "ready";
			} catch {
				l() || (t.value = "error");
			}
		},
		cleanup: ne,
		reset: function() {
			ne(), t.value = "idle", n.value = 0, r.value = [], h(), v();
			try {
				fo().hlsMasterUrl = "";
			} catch {}
		}
	};
}
function Sh() {
	try {
		return ai().getAccessToken();
	} catch {
		return null;
	}
}
function Ch(e) {
	let t = e.indexOf("?");
	return t === -1 ? [e, ""] : [e.slice(0, t), e.slice(t)];
}
async function wh(e, t, n) {
	try {
		let r = t(), i = await fetch(e, {
			method: "HEAD",
			headers: r ? { Authorization: `Bearer ${r}` } : void 0,
			signal: n
		});
		return i.status === 404 ? "absent" : i.ok ? "available" : "unknown";
	} catch {
		return "unknown";
	}
}
// src/components/ui/IconButton.vue?vue&type=script&setup=true&lang.ts
var Th = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-label",
	"title",
	"aria-pressed",
	"aria-busy"
], Eh = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "IconButton",
	props: {
		name: {},
		label: {},
		variant: { default: "ghost" },
		size: { default: "md" },
		type: { default: "button" },
		loading: {
			type: Boolean,
			default: !1
		},
		disabled: {
			type: Boolean,
			default: !1
		},
		pressed: {
			type: Boolean,
			default: void 0
		}
	},
	setup(e) {
		let t = e, n = C(null);
		function r(e) {
			t.loading && (e.preventDefault(), e.stopImmediatePropagation());
		}
		function i(e) {
			t.loading && "submitter" in e && e.submitter === n.value && (e.preventDefault(), e.stopImmediatePropagation());
		}
		let a = null;
		return b(() => {
			let e = n.value?.closest("form");
			e && (e.addEventListener("submit", i, !0), a = e);
		}), y(() => {
			a?.removeEventListener("submit", i, !0), a = null;
		}), (t, i) => (S(), o("button", {
			ref_key: "rootEl",
			ref: n,
			type: e.type,
			class: _(["phlix-iconbtn", [
				`phlix-iconbtn--${e.variant}`,
				`phlix-iconbtn--${e.size}`,
				{
					"is-pressed": e.pressed,
					"is-loading": e.loading
				}
			]]),
			disabled: e.disabled || void 0,
			"aria-disabled": e.loading || void 0,
			"aria-label": e.label,
			title: e.label,
			"aria-pressed": e.pressed === void 0 ? void 0 : e.pressed,
			"aria-busy": e.loading || void 0,
			onClick: r
		}, [u(Y, {
			name: e.loading ? "spinner" : e.name,
			class: _({ "phlix-iconbtn__spin": e.loading })
		}, null, 8, ["name", "class"])], 10, Th));
	}
}), [["__scopeId", "data-v-ff7a9a38"]]), eg = function() {
	let e = [];
	return {
		push: (t) => {
			e.push(t);
		},
		pop: () => e.length > 0 ? e.pop() : null,
		isTop: (t) => e.length > 0 && e[e.length - 1] === t,
		depth: () => e.length,
		clear: () => {
			e.length = 0;
		}
	};
}(), tg = /* @__PURE__ */ new Set(), ng = /* @__PURE__ */ new Map(), rg = {
	mounted(e, t) {
		ng.set(e, t.value), t.value;
	},
	updated(e, t) {
		ng.set(e, t.value), t.value;
	},
	unmounted(e) {
		ng.delete(e), tg.delete(e);
	}
}, ig = "data-focus-trap", ag = "data-phlix-overlay-close", og = "a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex=\"-1\"])", sg = 0, cg = "";
function lg() {
	sg !== 0 && --sg === 0 && (document.body.style.overflow = cg);
}
var ug = eg;
function dg() {
	let e = document.querySelector("[data-focus-anchor]");
	if (e && document.contains(e)) return e;
	let t = fg();
	return t && document.contains(t) ? t : null;
}
function fg() {
	let e = (e) => {
		let t = e.getAttribute("data-focus-order");
		if (t === null || t === "") return 1e400;
		let n = Number(t);
		return Number.isFinite(n) ? n : 1e400;
	}, t = Array.from(tg).map((t, n) => ({
		el: t,
		i: n,
		order: e(t)
	})).sort((e, t) => e.order - t.order || e.i - t.i);
	return t.length > 0 ? t[0].el : null;
}
function pg(e, t) {
	let n = getComputedStyle(e);
	if (n.visibility === "hidden" || n.visibility === "collapse") return !0;
	let r = t.get(e);
	if (r !== void 0) return r;
	if (n.display === "none") return t.set(e, !0), !0;
	let i = !1, a = [];
	for (let n = e.parentElement; n !== null; n = n.parentElement) {
		let e = t.get(n);
		if (e !== void 0) {
			i = e;
			break;
		}
		if (a.push(n), getComputedStyle(n).display === "none") {
			i = !0;
			break;
		}
	}
	for (let e of a) t.set(e, i);
	return t.set(e, i), i;
}
function mg(e) {
	let t = /* @__PURE__ */ new Map();
	return Array.from(e.querySelectorAll(og)).filter((e) => !e.hasAttribute("hidden") && e.getAttribute("aria-hidden") !== "true" && !pg(e, t));
}
function hg(e, t) {
	let n = typeof t == "function" ? t() : t;
	if (n == null) return null;
	if (typeof n == "string") {
		let t = n.trim(), r;
		if (t === "") return null;
		try {
			r = e.querySelector(t);
		} catch {
			return null;
		}
		return r && e.contains(r) ? r : null;
	}
	return e.contains(n) ? n : null;
}
var gg = /* @__PURE__ */ new Set();
function _g() {
	let e = null;
	for (let t of gg) e = t;
	return e;
}
function vg(e) {
	let t = [];
	for (; ug.depth() > 0;) {
		let n = ug.pop();
		if (n === e) break;
		t.push(n);
	}
	for (let e = t.length - 1; e >= 0; e--) ug.push(t[e]);
}
function yg(e, t, n = {}) {
	let r = n.lockScroll ?? !0, i = null, a = null, o = !1, s = !1;
	function c() {
		s && (s = !1, a !== null && gg.delete(a), vg(a));
	}
	function l(r) {
		if (!t.value || !e.value || ug.depth() > 0 && !(a !== null && ug.isTop(a))) return;
		if (r.key === "Escape") {
			n.onEscape?.() && r.preventDefault();
			return;
		}
		if (r.key !== "Tab") return;
		let i = function() {
			let t = e.value;
			return t ? mg(t) : [];
		}();
		if (i.length === 0) {
			r.preventDefault(), e.value.focus();
			return;
		}
		let o = i[0], s = i[i.length - 1], c = document.activeElement;
		e.value.contains(c) ? r.shiftKey && c === o ? (r.preventDefault(), s.focus()) : !r.shiftKey && c === s && (r.preventDefault(), o.focus()) : (r.preventDefault(), o.focus());
	}
	function u() {
		s ||= (i = document.activeElement, a = {
			opener: i,
			container: e
		}, ug.push(a), gg.add(a), !0), e.value?.setAttribute(ig, ""), r && (sg === 0 && (cg = document.body.style.overflow, document.body.style.overflow = "hidden"), sg++, o = !0), document.addEventListener("keydown", l, !0), g(() => {
			e.value?.setAttribute(ig, "");
			let t = e.value;
			t && (function(e, t) {
				var n;
				let r = hg(e, t), i = r ?? (n = mg(e)).find((e) => !e.hasAttribute("data-phlix-overlay-close")) ?? n[0] ?? null;
				return r && !r.matches(og) && r.setAttribute("tabindex", "-1"), i;
			}(t, n.initialFocus?.()) ?? t).focus();
		});
	}
	function d() {
		e.value?.removeAttribute(ig), document.removeEventListener("keydown", l, !0), o &&= (lg(), !1);
		let t = s, n = t && a !== null && ug.isTop(a);
		if (c(), a = null, !t) {
			i = null;
			return;
		}
		let r = document.activeElement;
		if (!n && ug.depth() > 0) {
			let e = _g()?.container.value ?? null;
			e && !e.contains(r) && (mg(e)[0] ?? e).focus?.();
		} else if (i && i !== document.body && document.contains(i)) i.focus?.();
		else if (ug.depth() === 0) {
			let e = i !== null && !document.contains(i), t = !r || r === document.body || r === document.documentElement;
			(e || t) && dg()?.focus?.();
		}
		i = null;
	}
	L(t, (e) => e ? u() : d(), { immediate: !0 }), y(() => {
		e.value?.removeAttribute(ig), document.removeEventListener("keydown", l, !0), o &&= (lg(), !1), c();
	});
}
function bg(e, t) {
	let n = null, r = null;
	function i(t) {
		if (t.key !== "Escape" || n !== null && ug.depth() > 0 && !ug.isTop(n)) return;
		let i = e.value ?? r;
		if (!i || i.contains(t.target)) return;
		let a = new KeyboardEvent("keydown", {
			key: "Escape",
			bubbles: !1,
			cancelable: !0
		});
		i.dispatchEvent(a), a.defaultPrevented && t.preventDefault();
	}
	function a() {
		if (n !== null) return;
		n = {
			opener: document.activeElement,
			container: e
		}, ug.push(n), gg.add(n), document.addEventListener("keydown", i, !0);
		let t = e.value;
		t && (r = t, t.setAttribute(ig, "")), g(() => {
			if (n === null) return;
			let t = e.value ?? r;
			t && (r = t, t.setAttribute(ig, ""));
		});
	}
	function o() {
		document.removeEventListener("keydown", i, !0), (r ?? e.value)?.removeAttribute(ig), r = null, n !== null && gg.delete(n), vg(n), n = null;
	}
	L(t, (e) => e ? a() : o(), { immediate: !0 }), y(o);
}
// src/components/player/shortcuts.ts
var xg = [
	{
		id: "playpause",
		keys: [
			"Space",
			"K",
			"Enter"
		],
		label: "Play / pause"
	},
	{
		id: "seek5",
		keys: ["ArrowLeft", "ArrowRight"],
		label: "Seek ±5s"
	},
	{
		id: "seek10",
		keys: ["J", "L"],
		label: "Seek ±10s"
	},
	{
		id: "frame",
		keys: [",", "."],
		label: "Frame step (paused)"
	},
	{
		id: "volume",
		keys: ["ArrowUp", "ArrowDown"],
		label: "Volume"
	},
	{
		id: "mute",
		keys: ["M"],
		label: "Mute"
	},
	{
		id: "fullscreen",
		keys: ["F"],
		label: "Fullscreen"
	},
	{
		id: "captions",
		keys: ["C"],
		label: "Captions"
	},
	{
		id: "theater",
		keys: ["T"],
		label: "Theater"
	},
	{
		id: "skipIntro",
		keys: ["I"],
		label: "Skip intro"
	},
	{
		id: "skipOutro",
		keys: ["O"],
		label: "Skip outro"
	},
	{
		id: "pip",
		keys: ["P"],
		label: "Picture-in-picture"
	},
	{
		id: "sleepTimer",
		keys: ["N"],
		label: "Sleep timer"
	},
	{
		id: "seekpct",
		keys: [
			"0",
			"–",
			"9"
		],
		label: "Seek to %"
	},
	{
		id: "speed",
		keys: ["<", ">"],
		label: "Speed"
	},
	{
		id: "quality",
		keys: ["Q"],
		label: "Quality"
	},
	{
		id: "help",
		keys: ["?"],
		label: "This help"
	}
], Sg = [
	"ArrowLeft",
	"ArrowRight",
	"ArrowUp",
	"ArrowDown",
	"Enter"
];
function Cg() {
	return typeof window > "u" || typeof window.matchMedia != "function" || window.matchMedia("(pointer: fine)").matches || window.matchMedia("(any-pointer: fine)").matches;
}
function wg(e = xg, t = Cg()) {
	if (t) return e;
	let n = [];
	for (let t of e) {
		let e = t.keys.filter((e) => Sg.includes(e));
		e.length > 0 && n.push({
			...t,
			keys: e
		});
	}
	return n.push({
		id: "tvKeyboardNote",
		keys: [],
		label: "Letter shortcuts need a keyboard"
	}), n;
}
var Tg = {
	ArrowLeft: "arrow-left",
	ArrowRight: "arrow-right",
	ArrowUp: "arrow-up",
	ArrowDown: "arrow-down"
}, Eg = {
	ArrowLeft: "player.arrowLeft",
	ArrowRight: "player.arrowRight",
	ArrowUp: "player.arrowUp",
	ArrowDown: "player.arrowDown"
}, e_ = Sr();
function t_(e, t) {
	let n = Eg[e];
	return n ? (t ?? e_)(n) : e;
}
var n_ = {
	get ArrowLeft() {
		return t_("ArrowLeft");
	},
	get ArrowRight() {
		return t_("ArrowRight");
	},
	get ArrowUp() {
		return t_("ArrowUp");
	},
	get ArrowDown() {
		return t_("ArrowDown");
	}
};
function r_(e) {
	let t = e;
	if (!t || !t.tagName) return !1;
	let n = t.tagName.toLowerCase();
	return n === "button" || n === "a" || t.getAttribute?.("role") === "button";
}
function i_(e) {
	let t = e;
	if (!t || !t.tagName) return !1;
	let n = t.tagName.toLowerCase();
	if (n === "input" || n === "textarea" || n === "select" || t.isContentEditable) return !0;
	let r = t.getAttribute?.("role");
	return r === "textbox" || r === "searchbox";
}
function a_(e) {
	return e.ctrlKey || e.metaKey || e.altKey || i_(e.target) ? !1 : e.key === "ArrowLeft" || e.key === "ArrowRight" || e.key === "ArrowUp" || e.key === "ArrowDown" || e.key === "Enter";
}
function o_(e, t) {
	switch (e.key) {
		case " ":
		case "Enter": return !r_(e.target) && (t.playPause(), !0);
		case "k":
		case "K": return t.playPause(), !0;
		case "ArrowLeft": return t.seekBy(-5), !0;
		case "ArrowRight": return t.seekBy(5), !0;
		case "j":
		case "J": return t.seekBy(-10), !0;
		case "l":
		case "L": return t.seekBy(10), !0;
		case ",": return t.frameStep(-1), !0;
		case ".": return t.frameStep(1), !0;
		case "ArrowUp": return t.volumeBy(.05), !0;
		case "ArrowDown": return t.volumeBy(-.05), !0;
		case "m":
		case "M": return t.toggleMute(), !0;
		case "f":
		case "F": return t.toggleFullscreen(), !0;
		case "c":
		case "C": return t.toggleCaptions(), !0;
		case "t":
		case "T": return t.toggleTheater(), !0;
		case "i":
		case "I": return t.skipIntro(), !0;
		case "o":
		case "O": return t.skipOutro(), !0;
		case "p":
		case "P": return t.togglePip(), !0;
		case "n":
		case "N": return t.sleepTimer(), !0;
		case "<": return t.speedStep(-1), !0;
		case ">": return t.speedStep(1), !0;
		case "?": return t.toggleHelp(), !0;
		case "q":
		case "Q": return t.toggleQuality(), !0;
		default: return e.key >= "0" && e.key <= "9" && (t.seekToPercent(Number(e.key) / 10), !0);
	}
}
function s_(e, t = {}) {
	function n(n) {
		n.defaultPrevented || t.enabled && !t.enabled() || n.ctrlKey || n.metaKey || n.altKey || i_(n.target) || o_(n, e) && n.preventDefault();
	}
	b(() => {
		typeof document < "u" && document.addEventListener("keydown", n);
	}), y(() => {
		typeof document < "u" && document.removeEventListener("keydown", n);
	});
}
// src/components/player/ShortcutsHelp.vue?vue&type=script&setup=true&lang.ts
var c_ = ["aria-label"], l_ = { class: "shortcuts__head" }, u_ = { class: "shortcuts__title" }, d_ = { class: "shortcuts__grid" }, f_ = { class: "shortcuts__keys" }, p_ = {
	key: 0,
	class: "shortcuts__sep",
	"aria-hidden": "true"
}, m_ = {
	key: 1,
	class: "shortcuts__key"
}, h_ = { class: "shortcuts__label" }, g_ = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "ShortcutsHelp",
	props: {
		open: { type: Boolean },
		shortcuts: { default: () => xg }
	},
	emits: ["close"],
	setup(t, { emit: n }) {
		let r = t, c = n, { t: d } = J(), f = C(null);
		return yg(f, A(r, "open"), {
			lockScroll: !1,
			onEscape: () => (c("close"), !0)
		}), (n, r) => t.open ? (S(), o("div", {
			key: 0,
			class: "shortcuts",
			onClick: r[1] ||= V((e) => c("close"), ["self"])
		}, [s("div", {
			ref_key: "panelEl",
			ref: f,
			class: "shortcuts__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": M(d)("player.keyboardShortcuts"),
			tabindex: "-1"
		}, [s("div", l_, [s("h3", u_, k(M(d)("player.keyboard")), 1), u(Eh, {
			name: "x",
			label: M(d)("common.close"),
			size: "sm",
			onClick: r[0] ||= (e) => c("close")
		}, null, 8, ["label"])]), s("ul", d_, [(S(!0), o(e, null, w(t.shortcuts, (t) => (S(), o("li", {
			key: t.id,
			class: "shortcuts__row"
		}, [s("span", f_, [(S(!0), o(e, null, w(t.keys, (t, n) => (S(), o(e, { key: n }, [t === "–" ? (S(), o("span", p_, "–")) : (S(), o("kbd", m_, [M(Tg)[t] ? (S(), i(Y, {
			key: 0,
			name: M(Tg)[t],
			label: M(n_)[t] ?? t
		}, null, 8, ["name", "label"])) : (S(), o(e, { key: 1 }, [l(k(t), 1)], 64))]))], 64))), 128))]), s("span", h_, k(t.label), 1)]))), 128))])], 8, c_)])) : a("", !0);
	}
}), [["__scopeId", "data-v-e41dfaaa"]]);
// src/components/ui/formField.ts
function __(e) {
	let t = r(() => typeof e == "string" ? e : e.value);
	return {
		fieldId: t,
		labelId: r(() => `${t.value}-label`),
		msgId: r(() => `${t.value}-msg`)
	};
}
function v_(e) {
	return !!e;
}
function y_(e, t) {
	return {
		"aria-invalid": e ? "true" : void 0,
		"aria-describedby": e ? t : void 0
	};
}
function b_(e, t, n) {
	return e && n ? {
		"aria-labelledby": t,
		"aria-label": void 0
	} : {
		"aria-labelledby": void 0,
		"aria-label": e || void 0
	};
}
// src/components/ui/Slider.vue?vue&type=script&setup=true&lang.ts
var x_ = ["id"], S_ = [
	"tabindex",
	"aria-label",
	"aria-labelledby",
	"aria-valuemin",
	"aria-valuemax",
	"aria-valuenow",
	"aria-valuetext",
	"aria-disabled"
], C_ = ["id"], w_ = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Slider",
	props: {
		label: {},
		error: { default: null },
		labelVisible: {
			type: Boolean,
			default: !1
		},
		modelValue: {},
		min: { default: 0 },
		max: { default: 100 },
		step: { default: 1 },
		disabled: {
			type: Boolean,
			default: !1
		},
		formatValue: {}
	},
	emits: ["update:modelValue", "change"],
	setup(e, { emit: t }) {
		let n = e, i = t, c = C(null), l = C(!1), { labelId: u, msgId: d } = __(N()), f = r(() => b_(n.label, u.value, n.labelVisible)), p = r(() => {
			let e = n.max - n.min || 1;
			return Math.min(100, Math.max(0, (n.modelValue - n.min) / e * 100));
		}), m = r(() => n.formatValue ? n.formatValue(n.modelValue) : String(n.modelValue));
		function g(e, t = !1) {
			let r = function(e) {
				let t = Math.min(n.max, Math.max(n.min, e)), r = Math.round((t - n.min) / n.step), i = n.min + r * n.step;
				return Math.round(i * 1e6) / 1e6;
			}(e);
			return r !== n.modelValue && (i("update:modelValue", r), t && i("change", r), !0);
		}
		function y(e) {
			let t = c.value;
			if (!t) return n.modelValue;
			let r = t.getBoundingClientRect(), i = r.width ? (e - r.left) / r.width : 0;
			return n.min + i * (n.max - n.min);
		}
		function b(e) {
			if (n.disabled) return;
			let t = e.currentTarget;
			t instanceof HTMLElement && t.setPointerCapture?.(e.pointerId), l.value = !0, g(y(e.clientX));
		}
		function x(e) {
			l.value && g(y(e.clientX));
		}
		function w(e) {
			if (!l.value) return;
			l.value = !1;
			let t = e.currentTarget;
			if (t instanceof HTMLElement) try {
				t.releasePointerCapture?.(e.pointerId);
			} catch {}
			i("change", n.modelValue);
		}
		function T(e) {
			if (n.disabled) return;
			let t = (n.max - n.min) / 10, r;
			switch (e.key) {
				case "ArrowRight":
				case "ArrowUp":
					r = g(n.modelValue + n.step, !0);
					break;
				case "ArrowLeft":
				case "ArrowDown":
					r = g(n.modelValue - n.step, !0);
					break;
				case "PageUp":
					r = g(n.modelValue + t, !0);
					break;
				case "PageDown":
					r = g(n.modelValue - t, !0);
					break;
				case "Home":
					r = g(n.min, !0);
					break;
				case "End":
					r = g(n.max, !0);
					break;
				default: r = !1;
			}
			r && e.preventDefault();
		}
		return (t, n) => (S(), o("div", { class: _(["phlix-slider", { "is-invalid": M(v_)(e.error) }]) }, [
			e.label && e.labelVisible ? (S(), o("span", {
				key: 0,
				id: M(u),
				class: "phlix-slider__label"
			}, k(e.label), 9, x_)) : a("", !0),
			s("div", h({
				class: ["phlix-slider__control", { "is-disabled": e.disabled }],
				role: "slider",
				tabindex: e.disabled ? -1 : 0,
				"aria-label": f.value["aria-label"],
				"aria-labelledby": f.value["aria-labelledby"]
			}, M(y_)(e.error, M(d)), {
				"aria-valuemin": e.min,
				"aria-valuemax": e.max,
				"aria-valuenow": e.modelValue,
				"aria-valuetext": m.value,
				"aria-disabled": e.disabled || void 0,
				"aria-orientation": "horizontal",
				onKeydown: T
			}), [s("div", {
				ref_key: "trackEl",
				ref: c,
				class: "phlix-slider__track",
				onPointerdown: b,
				onPointermove: x,
				onPointerup: w,
				onPointercancel: w
			}, [s("div", {
				class: "phlix-slider__fill",
				style: v({ width: p.value + "%" })
			}, null, 4), s("div", {
				class: "phlix-slider__thumb",
				style: v({ left: p.value + "%" })
			}, null, 4)], 544)], 16, S_),
			s("p", {
				id: M(d),
				class: "phlix-slider__error",
				"aria-live": "polite"
			}, k(e.error || ""), 9, C_)
		], 2));
	}
}), [["__scopeId", "data-v-bbeedaf9"]]), T_ = { class: "volume" }, E_ = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "VolumeControl",
	setup(e) {
		let t = fo(), n = st(), { t: i } = J(), a = r(() => t.muted ? 0 : t.volume), s = r(() => t.muted || t.volume <= 0 ? "mute" : t.volume < .5 ? "volume-low" : "volume");
		function c(e) {
			t.setVolume(e), e <= 0 && !t.muted && t.toggleMute();
		}
		return L(() => t.volume, (e) => {
			n.defaultVolume = e;
		}), (e, n) => (S(), o("div", T_, [u(Eh, {
			name: s.value,
			label: M(t).muted ? M(i)("player.unmute") : M(i)("player.mute"),
			size: "sm",
			class: "volume__btn",
			onClick: n[0] ||= (e) => M(t).toggleMute()
		}, null, 8, ["name", "label"]), u(w_, {
			class: "volume__slider",
			"model-value": a.value,
			min: 0,
			max: 1,
			step: .05,
			label: M(i)("player.volume"),
			"format-value": (e) => `${Math.round(e * 100)}%`,
			"onUpdate:modelValue": c
		}, null, 8, [
			"model-value",
			"label",
			"format-value"
		])]));
	}
}), [["__scopeId", "data-v-e76a3b82"]]);
function e1(e, t, n) {
	let r = e.length;
	if (r === 0) return -1;
	let i = t;
	for (let t = 0; t < r; t++) if (i = (i + n + r) % r, !e[i]?.disabled) return i;
	return t;
}
function t1(e, t) {
	if (t === "first") return e1(e, -1, 1);
	for (let t = e.length - 1; t >= 0; t--) if (!e[t]?.disabled) return t;
	return -1;
}
// src/components/ui/useAnchoredPlacement.ts
var n1 = 8;
function r1(e, t, n, r, i, a) {
	let o = i - e.bottom, s = o < n + a && e.top > o, c = e.left;
	c + t > r - n1 && (c = r - t - n1), c < n1 && (c = n1);
	let l = s ? Math.max(n1, e.top - n - a) : e.bottom + a;
	return {
		left: Math.round(c),
		top: Math.round(l),
		flipped: s
	};
}
function i1(e, t, n, r) {
	let i = C(!1), a = C({});
	function o() {
		if (!e.value) return;
		let r = r1(e.value.getBoundingClientRect(), t.value?.offsetWidth ?? n.fallbackWidth, t.value?.offsetHeight ?? n.fallbackHeight, window.innerWidth, window.innerHeight, n.gap);
		i.value = r.flipped, a.value = {
			left: `${r.left}px`,
			top: `${r.top}px`
		};
	}
	let s = !1;
	function c() {
		s && (s = !1, window.removeEventListener("scroll", o, !0), window.removeEventListener("resize", o));
	}
	return L(r, (e) => e ? (s || (s = !0, window.addEventListener("scroll", o, !0), window.addEventListener("resize", o)), void 0) : c(), { immediate: !0 }), y(c), {
		flipped: i,
		style: a,
		updatePosition: o
	};
}
// src/components/ui/Select.vue?vue&type=script&setup=true&lang.ts
var a1 = ["id"], o1 = [
	"aria-expanded",
	"aria-controls",
	"aria-activedescendant",
	"aria-label",
	"aria-labelledby",
	"disabled"
], s1 = ["id", "aria-label"], c1 = {
	key: 0,
	class: "phlix-select__empty",
	role: "presentation"
}, l1 = [
	"id",
	"aria-selected",
	"aria-disabled",
	"onClick",
	"onPointermove"
], u1 = { class: "phlix-select__check" }, d1 = ["id"], f1 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Select",
	props: /*@__PURE__*/ m({
		label: {},
		error: { default: null },
		labelVisible: {
			type: Boolean,
			default: !1
		},
		modelValue: {},
		options: {},
		placeholder: {},
		disabled: {
			type: Boolean,
			default: !1
		},
		tone: { default: "default" }
	}, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: /*@__PURE__*/ m(["update:modelValue", "change"], ["update:open"]),
	setup(n, { expose: c, emit: d }) {
		let f = n, { t: p } = J(), m = d, b = r(() => f.options.map((e) => typeof e == "object" ? e : {
			value: e,
			label: String(e)
		})), x = N(), { labelId: T, msgId: E } = __(x), D = r(() => b_(f.label, T.value, f.labelVisible)), O = C(!1), A = C(-1), j = C(null), F = C(null), I = C(null), R = "", z, B = P(n, "open"), V = r(() => b.value.findIndex((e) => e.value === f.modelValue));
		L(B, (e) => {
			e && !O.value ? ae() : !e && O.value && oe();
		}, { immediate: !0 });
		let ee = r(() => b.value[V.value]?.label ?? ""), H = r(() => A.value >= 0 ? `${x}-opt-${A.value}` : void 0), { flipped: U, style: te, updatePosition: ne } = i1(F, I, {
			gap: 4,
			fallbackWidth: 200,
			fallbackHeight: 280
		}, O);
		c({
			toggleMenu: function() {
				O.value ? oe() : ae();
			},
			flipped: U
		});
		let re = C(""), ie = r(() => re.value ? {
			...te.value,
			minWidth: re.value
		} : te.value);
		bg(I, O);
		function ae() {
			f.disabled || O.value || (O.value = !0, B.value = !0, A.value = V.value >= 0 ? V.value : t1(b.value, "first"), g(() => {
				let e = F.value?.getBoundingClientRect();
				e && (re.value = `${e.width}px`), ne(), le();
			}));
		}
		function oe() {
			O.value = !1, B.value = !1;
		}
		function se(e) {
			let t = b.value[e];
			t && !t.disabled && (t.value !== f.modelValue && (m("update:modelValue", t.value), m("change", t.value)), oe(), F.value?.focus());
		}
		function ce(e) {
			A.value = e1(b.value, A.value, e), g(le);
		}
		function le() {
			(I.value?.querySelector(".is-active"))?.scrollIntoView?.({ block: "nearest" });
		}
		function ue(e) {
			if (!f.disabled) switch (e.key) {
				case "ArrowDown":
				case "ArrowUp": {
					if (!O.value) {
						e.preventDefault(), ae();
						break;
					}
					let t = e.key === "ArrowDown";
					if (b.value.length === 0 || A.value < 0 || A.value === t1(b.value, t ? "last" : "first")) {
						oe();
						break;
					}
					e.preventDefault(), ce(t ? 1 : -1);
					break;
				}
				case "Home":
					O.value && (e.preventDefault(), A.value = t1(b.value, "first"), g(le));
					break;
				case "End":
					O.value && (e.preventDefault(), A.value = t1(b.value, "last"), g(le));
					break;
				case "Enter":
				case " ":
					e.preventDefault(), O.value && A.value >= 0 ? se(A.value) : ae();
					break;
				case "Escape":
					O.value ? (e.preventDefault(), oe()) : (e.preventDefault(), F.value?.focus());
					break;
				case "Tab":
					oe();
					break;
				default: e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey || de(e.key);
			}
		}
		function de(e) {
			O.value || ae(), R += e.toLowerCase(), clearTimeout(z), z = setTimeout(() => R = "", 600);
			let t = b.value.findIndex((e) => !e.disabled && e.label.toLowerCase().startsWith(R));
			t < 0 ? R = "" : (A.value = t, g(le));
		}
		function fe(e) {
			if (!O.value) return;
			let t = e.target instanceof Node ? e.target : null;
			j.value?.contains(t) || I.value?.contains(t) || oe();
		}
		return L(O, (e) => {
			e ? document.addEventListener("pointerdown", fe, !0) : document.removeEventListener("pointerdown", fe, !0);
		}), y(() => {
			document.removeEventListener("pointerdown", fe, !0), clearTimeout(z);
		}), (r, c) => (S(), o("div", {
			ref_key: "rootEl",
			ref: j,
			class: _(["phlix-select", {
				"is-open": O.value,
				"is-disabled": n.disabled,
				"is-invalid": M(v_)(n.error),
				"is-glass": n.tone === "glass"
			}])
		}, [
			n.label && n.labelVisible ? (S(), o("span", {
				key: 0,
				id: M(T),
				class: "phlix-select__label"
			}, k(n.label), 9, a1)) : a("", !0),
			s("button", h({
				ref_key: "triggerEl",
				ref: F,
				type: "button",
				class: "phlix-select__trigger",
				role: "combobox",
				"aria-haspopup": "listbox",
				"aria-expanded": O.value,
				"aria-controls": O.value ? `${M(x)}-list` : void 0,
				"aria-activedescendant": O.value ? H.value : void 0,
				"aria-label": D.value["aria-label"],
				"aria-labelledby": D.value["aria-labelledby"]
			}, M(y_)(n.error, M(E)), {
				disabled: n.disabled,
				onClick: c[0] ||= (e) => O.value ? oe() : ae(),
				onKeydown: ue
			}), [s("span", { class: _(["phlix-select__value", { "is-placeholder": V.value < 0 }]) }, k(V.value >= 0 ? ee.value : n.placeholder ?? M(p)("common.selectPlaceholder")), 3), u(Y, {
				name: "chevron-down",
				class: "phlix-select__caret"
			})], 16, o1),
			(S(), i(t, { to: "body" }, [O.value ? (S(), o("ul", {
				key: 0,
				id: `${M(x)}-list`,
				ref_key: "listEl",
				ref: I,
				class: _(["phlix-select__list", {
					"is-flipped": M(U),
					"is-glass": n.tone === "glass"
				}]),
				style: v(ie.value),
				role: "listbox",
				"aria-label": n.label
			}, [b.value.length === 0 ? (S(), o("li", c1, k(M(p)("common.noOptions")), 1)) : a("", !0), (S(!0), o(e, null, w(b.value, (e, t) => (S(), o("li", {
				id: `${M(x)}-opt-${t}`,
				key: e.value,
				class: _(["phlix-select__option", {
					"is-active": t === A.value,
					"is-disabled": e.disabled
				}]),
				role: "option",
				"aria-selected": e.value === n.modelValue,
				"aria-disabled": e.disabled || void 0,
				onClick: (e) => se(t),
				onPointermove: (n) => !e.disabled && (A.value = t)
			}, [s("span", u1, [e.value === n.modelValue ? (S(), i(Y, {
				key: 0,
				name: "check"
			})) : a("", !0)]), l(" " + k(e.label), 1)], 42, l1))), 128))], 14, s1)) : a("", !0)])),
			s("p", {
				id: M(E),
				class: "phlix-select__error",
				"aria-live": "polite"
			}, k(n.error || ""), 9, d1)
		], 2));
	}
}), [["__scopeId", "data-v-0fadc804"]]), p1 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SpeedMenu",
	setup(e) {
		let t = [
			.25,
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], n = fo(), { t: a } = J(), o = r(() => t.map((e) => ({
			value: e,
			label: `${e}×`
		})));
		function s(e) {
			n.setRate(Number(e));
		}
		return (e, t) => (S(), i(f1, {
			class: "speed-menu",
			tone: "glass",
			"model-value": M(n).rate,
			options: o.value,
			label: M(a)("player.playbackSpeed"),
			"onUpdate:modelValue": s
		}, null, 8, [
			"model-value",
			"options",
			"label"
		]));
	}
}), [["__scopeId", "data-v-4530b308"]]), m1 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "QualityMenu",
	props: /*@__PURE__*/ m({
		levels: { default: () => [] },
		variants: { default: null },
		currentLevel: { default: -1 },
		autoEnabled: {
			type: Boolean,
			default: !0
		},
		activeHeight: { default: null }
	}, {
		open: {
			type: Boolean,
			default: !1
		},
		openModifiers: {}
	}),
	emits: /*@__PURE__*/ m(["select"], ["update:open"]),
	setup(e, { expose: t, emit: n }) {
		let o = e, s = P(e, "open"), c = C(null), l = n, u = fo(), d = st(), { t: f } = J(), p = r(() => pe(o.levels)), m = r(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			if (!o.variants) return [];
			let n = p.value.length >= 2;
			for (let r of [...o.variants].sort((e, t) => t.height - e.height)) {
				let i = de(r.height);
				e.has(i) || n && me(o.levels, i) < 0 || (e.add(i), t.push({
					value: i,
					label: fe(r.height)
				}));
			}
			return t;
		}), h = r(() => p.value.length >= 2 ? p.value : m.value), g = r(() => o.variants?.find((e) => e.id === "original" && e.height > 0) ?? null), _ = r(() => he(o.levels, g.value)), v = r(() => g.value && _.value >= 0 ? {
			value: ue,
			label: f("player.qualityOriginal", { height: g.value.height })
		} : null), y = r(() => h.value.length >= 2), b = r(() => o.activeHeight == null ? f("player.qualityAuto") : f("player.qualityAutoActive", { label: fe(o.activeHeight) })), x = r(() => [
			{
				value: le,
				label: b.value
			},
			...v.value ? [v.value] : [],
			...h.value
		]), w = r(() => o.autoEnabled ? le : v.value && o.currentLevel === _.value && (u.quality === "original" || d.defaultQuality === "original") ? ue : _e(o.levels, o.currentLevel));
		function T(e) {
			let t = String(e);
			if (t === "auto") {
				u.setQuality(t), d.defaultQuality = t, l("select", "auto");
				return;
			}
			let n = t === "original" ? _.value : me(o.levels, t);
			u.setQuality(t), d.defaultQuality = t, n >= 0 ? l("select", n) : l("select", t);
		}
		return t({ toggleMenu: function() {
			c.value?.toggleMenu();
		} }), (e, t) => y.value || s.value ? (S(), i(f1, {
			key: 0,
			ref_key: "selectRef",
			ref: c,
			class: "quality-menu",
			tone: "glass",
			"model-value": w.value,
			options: x.value,
			label: M(f)("player.quality"),
			open: s.value,
			"onUpdate:open": t[0] ||= (e) => s.value = e,
			"onUpdate:modelValue": T
		}, null, 8, [
			"model-value",
			"options",
			"label",
			"open"
		])) : a("", !0);
	}
}), [["__scopeId", "data-v-9e09f6bb"]]);
// src/components/player/captions.ts
function h1(e) {
	if (!e) return [];
	let t = typeof e.length == "number" ? e.length : 0, n = [];
	for (let r = 0; r < t; r++) {
		let t = e[r];
		t != null && n.push(t);
	}
	return n;
}
function g1(e) {
	return e.kind === "subtitles" || e.kind === "captions";
}
function _1(e) {
	return e.uid ?? e.language;
}
function v1(e, t, n) {
	let r = n(e[t], t), i = 0;
	for (let a = 0; a <= t; a++) n(e[a], a) === r && (i += 1);
	return i > 1 ? `${r}#${i}` : r;
}
function y1(e, t) {
	return v1(e, t, (e, t) => e.language || e.id || e.label || `track-${t}`);
}
function b1(e, t) {
	if (!e) return "";
	let n = Intl.DisplayNames;
	if (!n) return e;
	let r = t ? [t.replace(/_/g, "-"), "en"] : ["en"];
	try {
		return new n(r, { type: "language" }).of(e) ?? e;
	} catch {}
	try {
		return new n(["en"], { type: "language" }).of(e) ?? e;
	} catch {
		return e;
	}
}
function x1(e) {
	if (!e) return [];
	let t = h1(e.textTracks).filter(g1);
	return t.map((e, n) => {
		let r = y1(t, n);
		return {
			index: n,
			language: r,
			uid: r,
			trackLanguage: e.language || "",
			label: e.label || b1(e.language) || `Track ${n + 1}`,
			kind: e.kind,
			labelKind: e.label ? "title" : e.language ? "language" : "generated"
		};
	});
}
function S1(e) {
	let t = e?.audioTracks;
	if (!t) return [];
	let n = h1(t);
	return n.map((e, t) => {
		let r = function(e, t) {
			return v1(e, t, (e, t) => e.language || e.id || `audio-${t}`);
		}(n, t);
		return {
			index: t,
			language: r,
			uid: r,
			trackLanguage: e.language || "",
			label: e.label || b1(e.language) || `Audio ${t + 1}`,
			kind: "audio",
			labelKind: e.label ? "title" : e.language ? "language" : "generated"
		};
	});
}
function C1(e, t) {
	if (!e || t == null) return null;
	let n = h1(e.textTracks).filter(g1);
	return n.find((e, r) => y1(n, r) === t) ?? null;
}
function w1(e, t) {
	return C1(e, t) != null;
}
function T1(e, t) {
	if (!e) return;
	let n = h1(e.textTracks).filter(g1);
	n.forEach((e, r) => {
		try {
			e.mode = y1(n, r) === t ? "hidden" : "disabled";
		} catch {}
	});
}
function E1(e, t) {
	h1(e?.audioTracks).forEach((e, n) => {
		try {
			e.enabled = n === t;
		} catch {}
	});
}
function e0(e) {
	return h1(e?.audioTracks).findIndex((e) => e.enabled);
}
var t0 = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'",
	nbsp: "\xA0",
	lrm: "‎",
	rlm: "‏"
};
function n0(e) {
	return e.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (e, t) => {
		if (t[0] === "#") {
			let n = t[1]?.toLowerCase() === "x" ? parseInt(t.slice(2), 16) : parseInt(t.slice(1), 10);
			return Number.isFinite(n) && function(e) {
				try {
					return e > 0 && e <= 1114111 ? String.fromCodePoint(e) : "";
				} catch {
					return "";
				}
			}(n) || e;
		}
		let n = t.toLowerCase();
		return Object.prototype.hasOwnProperty.call(t0, n) ? t0[n] : e;
	});
}
function r0(e) {
	return e ? e.replace(/<[^>]*>/g, "").split(/\r?\n/).map((e) => n0(e).trim()).filter((e) => e.length > 0) : [];
}
function i0(e) {
	if (!e) return [];
	let t = h1(e.activeCues), n = [];
	for (let e of t) n.push(...r0(e.text));
	return n;
}
var a0 = /* @__PURE__ */ new WeakMap();
function o0(e) {
	let t = typeof e.length == "number" ? e.length : 0, n = [];
	for (let r = 0; r < t; r++) {
		let t = e[r];
		if (!t) continue;
		let { start: i, end: a } = t;
		typeof i == "number" && typeof a == "number" && (Number.isNaN(i) || Number.isNaN(a) || n.push({
			start: i,
			end: a,
			at: r,
			cue: t
		}));
	}
	n.sort((e, t) => e.start - t.start || e.at - t.at);
	let r = Array(n.length), i = -1e400;
	for (let e = 0; e < n.length; e++) n[e].end > i && (i = n[e].end), r[e] = i;
	return {
		ordered: n,
		maxEnd: r
	};
}
function s0(e, t) {
	let n = typeof t.length == "number" ? t.length : 0, r = n > 0 ? t[n - 1] ?? void 0 : void 0, i = a0.get(e);
	if (i && i.cues === t && i.length === n && i.last === r) return i;
	let a = {
		cues: t,
		length: n,
		last: r,
		...o0(t)
	};
	return a0.set(e, a), a;
}
function c0(e, t) {
	if (!e || !Number.isFinite(t)) return [];
	let n = e.cues;
	if (!n || typeof n.length != "number") return [];
	let { ordered: r, maxEnd: i } = s0(e, n);
	if (!r.length) return [];
	let a = 0, o = r.length - 1, s = -1;
	for (; a <= o;) {
		let e = a + o >> 1;
		r[e].start <= t ? (s = e, a = e + 1) : o = e - 1;
	}
	if (s < 0) return [];
	let c = [];
	for (let e = s; e >= 0 && !(i[e] <= t); e--) t < r[e].end && c.push(r[e]);
	if (!c.length) return [];
	c.sort((e, t) => e.at - t.at);
	let l = [];
	for (let e of c) l.push(...r0(e.cue.text));
	return l;
}
var l0 = {
	sm: .75,
	md: 1,
	lg: 1.35,
	xl: 1.75
};
function u0(e, t) {
	return {
		value: e,
		label: yr.player[t],
		key: `player.${t}`
	};
}
var d0 = [
	u0("sm", "captionSizeSmall"),
	u0("md", "captionSizeMedium"),
	u0("lg", "captionSizeLarge"),
	u0("xl", "captionSizeExtraLarge")
], f0 = [
	u0("#ffffff", "captionColorWhite"),
	u0("#ffd400", "captionColorYellow"),
	u0("#66e0ff", "captionColorCyan"),
	u0("#7cff7c", "captionColorGreen")
], p0 = [
	{
		value: "none",
		label: yr.player.off,
		key: "player.off"
	},
	u0("semi", "captionBackgroundSemi"),
	u0("solid", "captionBackgroundSolid")
], m0 = [
	u0("none", "captionEdgeNone"),
	u0("drop-shadow", "captionEdgeDropShadow"),
	u0("outline", "captionEdgeOutline"),
	u0("raised", "captionEdgeRaised")
];
function h0(e, t) {
	return e.map((e) => ({
		value: e.value,
		label: t(e.key)
	}));
}
function g0(e, t, n) {
	if (e.labelKind === "generated") return t(e.kind === "audio" ? "player.audioTrackNumbered" : "player.trackNumbered", { number: e.index + 1 });
	if (e.labelKind === "language") {
		let r = e.trackLanguage ?? e.language;
		return e.language === r ? b1(r, n) || e.label : t(e.kind === "audio" ? "player.audioTrackNumbered" : "player.trackNumbered", { number: e.index + 1 });
	}
	return e.label;
}
function _0(e) {
	switch (e) {
		case "semi": return "rgba(0, 0, 0, 0.6)";
		case "solid": return "#000000";
		default: return "transparent";
	}
}
function v0(e) {
	switch (e) {
		case "drop-shadow": return "0 2px 6px rgba(0, 0, 0, 0.85)";
		case "outline": return "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 0 3px rgba(0, 0, 0, 0.9)";
		case "raised": return "1px 1px 0 rgba(0, 0, 0, 0.9), 2px 2px 3px rgba(0, 0, 0, 0.6)";
		default: return "none";
	}
}
function y0(e) {
	return {
		"--cap-scale": String(l0[e.size] ?? 1),
		"--cap-color": typeof e.textColor == "string" && ce(e.textColor) ? e.textColor : be.textColor,
		"--cap-bg": _0(e.background),
		"--cap-pad": e.background === "none" ? "0" : "0.12em 0.42em",
		"--cap-shadow": v0(e.edge)
	};
}
// src/components/player/CaptionOverlay.vue
var b0 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "CaptionOverlay",
	props: {
		video: {},
		language: {},
		styleConfig: {},
		lifted: { type: Boolean },
		controlsRoot: {}
	},
	setup(t, { expose: n }) {
		let i = t, s = fo(), c = r(() => s.subtitleOffset + s.audioOffset), l = C([]);
		function u(e) {
			return `${e.length} ${e.join("\0")}`;
		}
		let d = u(l.value);
		function f(e) {
			let t = u(e);
			t !== d && (d = t, l.value = e);
		}
		let p = C(0), m = r(() => i.lifted ? p.value : 0), h = r(() => ({
			...y0(i.styleConfig),
			"--phlix-sub-offset": `${m.value}px`
		})), g = null;
		function b() {
			let e = i.controlsRoot;
			p.value = e && typeof e.offsetHeight == "number" ? e.offsetHeight : 0;
		}
		function x() {
			g?.disconnect(), g = null;
		}
		L(() => i.controlsRoot, function() {
			x(), b();
			let e = i.controlsRoot;
			e && typeof ResizeObserver < "u" && (g = new ResizeObserver(() => b()), g.observe(e));
		}, { immediate: !0 }), y(x);
		let T = null, E = null, D = null;
		function O() {
			if (!T) return [];
			if (c.value === 0) return i0(T);
			let e = T.cues;
			if (!e || typeof e.length != "number") return i0(T);
			let t = i.video && typeof i.video.currentTime == "number" ? i.video.currentTime : 0;
			return c0(T, function(e, t) {
				return e - (Number.isFinite(t) ? t : 0);
			}(t, c.value));
		}
		let A = null;
		function j() {
			f(O());
		}
		function M() {
			A?.removeEventListener?.("timeupdate", j), A = null;
		}
		function N() {
			let e = i.video, t = c.value !== 0 && !!T && !!e && typeof e.addEventListener == "function";
			t && e && A !== e ? (M(), e.addEventListener("timeupdate", j), A = e) : !t && A && M(), f(O());
		}
		function P() {
			f(O());
		}
		function F() {
			D != null && (clearTimeout(D), D = null);
		}
		function I() {
			F(), D = setTimeout(() => {
				if (D = null, !T) return;
				T1(i.video, i.language);
				let e = O();
				e.length && f(e);
			}, 0);
		}
		function R() {
			F(), M(), T?.removeEventListener("cuechange", P), E?.removeEventListener("load", P), T = null, E = null;
		}
		function z(e, t) {
			let n = e?.querySelectorAll?.("track");
			if (!n) return null;
			for (let e = 0; e < n.length; e++) {
				let r = n[e];
				if (r.track === t) return r;
			}
			return null;
		}
		return L(() => [i.video, i.language], function() {
			R(), T1(i.video, i.language);
			let e = C1(i.video, i.language);
			if (e) {
				if (T = e, e.addEventListener("cuechange", P), f(O()), !l.value.length) {
					let t = z(i.video, e);
					t && t.readyState !== 2 && (E = t, t.addEventListener("load", P));
				}
				I(), N();
			} else f([]);
		}, { immediate: !0 }), L(c, N), y(R), n({ lines: l }), (n, r) => l.value.length ? (S(), o("div", {
			key: 0,
			class: _(["player__captions", { "is-lifted": t.lifted }]),
			style: v(h.value)
		}, [(S(!0), o(e, null, w(l.value, (e, t) => (S(), o("p", {
			key: t,
			class: "player__caption-line"
		}, k(e), 1))), 128))], 6)) : a("", !0);
	}
}), [["__scopeId", "data-v-a87f67c3"]]), x0 = ["aria-label", "aria-expanded"], S0 = ["aria-label"], C0 = { class: "capmenu__head" }, w0 = { class: "capmenu__title" }, T0 = ["aria-label"], E0 = ["aria-checked", "tabindex"], ev = { class: "capmenu__check" }, tv = { class: "capmenu__optlabel" }, nv = [
	"aria-checked",
	"tabindex",
	"onClick"
], rv = { class: "capmenu__check" }, iv = { class: "capmenu__optlabel" }, av = { class: "capmenu__check" }, ov = { class: "capmenu__optlabel" }, sv = { class: "capmenu__title capmenu__title--sub" }, cv = ["aria-label"], lv = [
	"aria-checked",
	"tabindex",
	"onClick"
], uv = { class: "capmenu__check" }, dv = { class: "capmenu__optlabel" }, fv = { class: "capmenu__field" }, pv = { class: "capmenu__fieldlabel" }, mv = ["aria-label"], hv = ["aria-label"], gv = { class: "capmenu__stepvalue" }, _v = ["aria-label"], vv = ["aria-label", "disabled"], yv = { class: "capmenu__field" }, bv = { class: "capmenu__fieldlabel" }, xv = ["aria-label"], Sv = ["aria-label"], Cv = { class: "capmenu__stepvalue" }, wv = ["aria-label"], Tv = ["aria-label", "disabled"], Ev = { class: "capmenu__title capmenu__title--sub" }, ey = { class: "capmenu__style" }, ty = { class: "capmenu__field" }, ny = { class: "capmenu__fieldlabel" }, ry = { class: "capmenu__field" }, iy = { class: "capmenu__fieldlabel" }, ay = { class: "capmenu__field" }, oy = { class: "capmenu__fieldlabel" }, sy = { class: "capmenu__field" }, cy = { class: "capmenu__fieldlabel" }, ly = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "CaptionsMenu",
	props: {
		tracks: { default: () => [] },
		audioTracks: { default: () => [] },
		activeAudio: { default: -1 },
		open: {
			type: Boolean,
			default: !1
		}
	},
	emits: [
		"update:open",
		"select-audio",
		"add-subtitles"
	],
	setup(t, { emit: n }) {
		let c = t, l = n, d = fo(), p = st(), { t: m } = J(), h = f("phlixConfig", null), g = r(() => h?.locale ?? null), v = r(() => h0(d0, m)), b = r(() => h0(f0, m)), x = r(() => h0(p0, m)), T = r(() => h0(m0, m)), E = C(null), D = C(null), O = r(() => d.subtitleLang), j = r(() => c.tracks.some((e) => _1(e) === O.value)), N = r(() => j.value ? "captions" : "captions-off"), P = r(() => j.value ? c.tracks.findIndex((e) => _1(e) === O.value) + 1 : 0), F = r(() => c.activeAudio >= 0 ? c.activeAudio : 0);
		function I(e) {
			l("update:open", e);
		}
		function R() {
			I(!1);
		}
		function z(e) {
			d.setSubtitle(e), p.defaultSubtitleLang = e, p.subtitlePreferenceSet = !0;
		}
		function B(e) {
			l("select-audio", e);
		}
		function V() {
			l("add-subtitles"), R();
		}
		function ee(e, t, n) {
			if (t === 0) return null;
			let r;
			switch (e.key) {
				case "ArrowDown":
				case "ArrowRight":
					r = (n + 1) % t;
					break;
				case "ArrowUp":
				case "ArrowLeft":
					r = (n - 1 + t) % t;
					break;
				case "Home":
					r = 0;
					break;
				case "End":
					r = t - 1;
					break;
				default: return null;
			}
			return e.preventDefault(), e.currentTarget.querySelectorAll("[role=\"radio\"]")[r]?.focus(), r;
		}
		function H(e) {
			let t = ee(e, c.tracks.length + 1, P.value);
			t !== null && z(t === 0 ? null : _1(c.tracks[t - 1]));
		}
		function U(e) {
			let t = ee(e, c.audioTracks.length, F.value);
			t !== null && B(c.audioTracks[t].index);
		}
		function te(e) {
			p.captionStyle = {
				...p.captionStyle,
				size: e
			};
		}
		function ne(e) {
			p.captionStyle = {
				...p.captionStyle,
				textColor: String(e)
			};
		}
		function re(e) {
			p.captionStyle = {
				...p.captionStyle,
				background: e
			};
		}
		function ie(e) {
			p.captionStyle = {
				...p.captionStyle,
				edge: e
			};
		}
		function ae(e) {
			d.setSubtitleOffset(d.subtitleOffset + e * lo);
		}
		function oe(e) {
			d.setAudioOffset(d.audioOffset + e * lo);
		}
		function se(e) {
			let t = e === 0 ? 0 : e;
			return t > 0 ? `+${t.toFixed(1)}` : t.toFixed(1);
		}
		yg(D, A(c, "open"), {
			lockScroll: !1,
			onEscape: () => (R(), !0)
		});
		function ce(e) {
			E.value && !E.value.contains(e.target) && R();
		}
		return L(() => c.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", ce, !0) : document.removeEventListener("pointerdown", ce, !0));
		}, { immediate: !0 }), y(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", ce, !0);
		}), (n, r) => (S(), o("div", {
			ref_key: "rootEl",
			ref: E,
			class: "capmenu"
		}, [s("button", {
			type: "button",
			class: _(["capmenu__btn", { "is-active": j.value }]),
			"aria-label": j.value ? M(m)("player.captionsOn") : M(m)("player.captionsOff"),
			"aria-haspopup": "dialog",
			"aria-expanded": t.open,
			onClick: r[0] ||= (e) => I(!t.open)
		}, [u(Y, { name: N.value }, null, 8, ["name"])], 10, x0), t.open ? (S(), o("div", {
			key: 0,
			ref_key: "panelEl",
			ref: D,
			class: "capmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": M(m)("player.captionsAndSubtitles"),
			tabindex: "-1"
		}, [
			s("div", C0, [s("h3", w0, k(M(m)("player.subtitles")), 1), u(Eh, {
				name: "x",
				label: M(m)("common.close"),
				size: "sm",
				onClick: R
			}, null, 8, ["label"])]),
			s("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": M(m)("player.subtitleTrack"),
				onKeydown: H
			}, [s("button", {
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": !j.value,
				tabindex: P.value === 0 ? 0 : -1,
				onClick: r[1] ||= (e) => z(null)
			}, [s("span", ev, [j.value ? a("", !0) : (S(), i(Y, {
				key: 0,
				name: "check"
			}))]), s("span", tv, k(M(m)("player.off")), 1)], 8, E0), (S(!0), o(e, null, w(t.tracks, (e, t) => (S(), o("button", {
				key: M(_1)(e),
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": O.value === M(_1)(e),
				tabindex: P.value === t + 1 ? 0 : -1,
				onClick: (t) => z(M(_1)(e))
			}, [s("span", rv, [O.value === M(_1)(e) ? (S(), i(Y, {
				key: 0,
				name: "check"
			})) : a("", !0)]), s("span", iv, k(M(g0)(e, M(m), g.value)), 1)], 8, nv))), 128))], 40, T0),
			s("button", {
				type: "button",
				class: "capmenu__add",
				onClick: V
			}, [s("span", av, [u(Y, { name: "plus" })]), s("span", ov, k(M(m)("player.addSubtitles")), 1)]),
			t.audioTracks.length > 0 ? (S(), o(e, { key: 0 }, [s("h3", sv, k(M(m)("player.audio")), 1), s("div", {
				class: "capmenu__group",
				role: "radiogroup",
				"aria-label": M(m)("player.audioTrack"),
				onKeydown: U
			}, [(S(!0), o(e, null, w(t.audioTracks, (e) => (S(), o("button", {
				key: e.index,
				type: "button",
				class: "capmenu__opt",
				role: "radio",
				"aria-checked": t.activeAudio === e.index,
				tabindex: F.value === e.index ? 0 : -1,
				onClick: (t) => B(e.index)
			}, [s("span", uv, [t.activeAudio === e.index ? (S(), i(Y, {
				key: 0,
				name: "check"
			})) : a("", !0)]), s("span", dv, k(M(g0)(e, M(m), g.value)), 1)], 8, lv))), 128))], 40, cv)], 64)) : a("", !0),
			s("div", fv, [s("span", pv, k(M(m)("player.subtitleDelay")), 1), s("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": M(m)("player.subtitleDelay")
			}, [
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": M(m)("player.delayDecrease"),
					onClick: r[2] ||= (e) => ae(-1)
				}, "−", 8, hv),
				s("span", gv, k(M(m)("player.delayValue", { offset: se(M(d).subtitleOffset) })), 1),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": M(m)("player.delayIncrease"),
					onClick: r[3] ||= (e) => ae(1)
				}, "+", 8, _v),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": M(m)("player.delayReset"),
					disabled: M(d).subtitleOffset === 0,
					onClick: r[4] ||= (e) => (d.setSubtitleOffset(0), void 0)
				}, "↺", 8, vv)
			], 8, mv)]),
			s("div", yv, [s("span", bv, k(M(m)("player.audioDelay")), 1), s("div", {
				class: "capmenu__stepper",
				role: "group",
				"aria-label": M(m)("player.audioDelay")
			}, [
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": M(m)("player.delayDecrease"),
					onClick: r[5] ||= (e) => oe(-1)
				}, "−", 8, Sv),
				s("span", Cv, k(M(m)("player.delayValue", { offset: se(M(d).audioOffset) })), 1),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn",
					"aria-label": M(m)("player.delayIncrease"),
					onClick: r[6] ||= (e) => oe(1)
				}, "+", 8, wv),
				s("button", {
					type: "button",
					class: "capmenu__stepbtn capmenu__stepreset",
					"aria-label": M(m)("player.delayReset"),
					disabled: M(d).audioOffset === 0,
					onClick: r[7] ||= (e) => (d.setAudioOffset(0), void 0)
				}, "↺", 8, Tv)
			], 8, xv)]),
			s("h3", Ev, k(M(m)("player.captionStyle")), 1),
			s("div", ey, [
				s("div", ty, [s("span", ny, k(M(m)("player.size")), 1), u(f1, {
					"model-value": M(p).captionStyle.size,
					options: v.value,
					label: M(m)("player.captionSize"),
					"onUpdate:modelValue": te
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				s("div", ry, [s("span", iy, k(M(m)("player.color")), 1), u(f1, {
					"model-value": M(p).captionStyle.textColor,
					options: b.value,
					label: M(m)("player.captionColor"),
					"onUpdate:modelValue": ne
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				s("div", ay, [s("span", oy, k(M(m)("player.background")), 1), u(f1, {
					"model-value": M(p).captionStyle.background,
					options: x.value,
					label: M(m)("player.captionBackground"),
					"onUpdate:modelValue": re
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])]),
				s("div", sy, [s("span", cy, k(M(m)("player.edge")), 1), u(f1, {
					"model-value": M(p).captionStyle.edge,
					options: T.value,
					label: M(m)("player.captionEdge"),
					"onUpdate:modelValue": ie
				}, null, 8, [
					"model-value",
					"options",
					"label"
				])])
			])
		], 8, S0)) : a("", !0)], 512));
	}
}), [["__scopeId", "data-v-78cae753"]]), uy = ["aria-labelledby"], dy = {
	key: 0,
	class: "phlix-modal__header"
}, fy = ["id"], py = { class: "phlix-modal__body" }, my = {
	key: 1,
	class: "phlix-modal__footer"
}, hy = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Modal",
	props: {
		modelValue: { type: Boolean },
		title: {},
		dismissible: {
			type: Boolean,
			default: !0
		},
		hideClose: {
			type: Boolean,
			default: !1
		},
		size: { default: "md" },
		initialFocus: {
			type: [String, Function],
			default: void 0
		}
	},
	emits: ["update:modelValue", "close"],
	setup(e, { emit: c }) {
		let { t: l } = J(), d = e, f = c, p = r(() => d.modelValue), m = C(null), g = N();
		function v() {
			f("update:modelValue", !1), f("close");
		}
		function y() {
			d.dismissible && v();
		}
		return yg(m, p, {
			onEscape: () => d.dismissible ? (v(), !0) : !1,
			initialFocus: () => d.initialFocus
		}), (r, c) => (S(), i(t, { to: "body" }, [u(n, { name: "phlix-modal" }, {
			default: R(() => [e.modelValue ? (S(), o("div", {
				key: 0,
				class: "phlix-modal",
				onPointerdown: V(y, ["self"])
			}, [s("div", {
				ref_key: "panelEl",
				ref: m,
				class: _(["phlix-modal__panel", `phlix-modal__panel--${e.size}`]),
				role: "dialog",
				"aria-modal": "true",
				"aria-labelledby": e.title ? M(g) : void 0,
				tabindex: "-1"
			}, [
				e.title || !e.hideClose ? (S(), o("header", dy, [e.title ? (S(), o("h2", {
					key: 0,
					id: M(g),
					class: "phlix-modal__title"
				}, k(e.title), 9, fy)) : a("", !0), e.hideClose ? a("", !0) : (S(), i(Eh, h({
					key: 1,
					name: "x",
					label: M(l)("common.close"),
					size: "sm",
					class: "phlix-modal__close"
				}, { [M(ag)]: "" }, { onClick: v }), null, 16, ["label"]))])) : a("", !0),
				s("div", py, [T(r.$slots, "default", {}, void 0, !0)]),
				r.$slots.footer ? (S(), o("footer", my, [T(r.$slots, "footer", {}, void 0, !0)])) : a("", !0)
			], 10, uy)], 32)) : a("", !0)]),
			_: 3
		})]));
	}
}), [["__scopeId", "data-v-6038742f"]]), gy = [
	"type",
	"disabled",
	"aria-disabled",
	"aria-busy"
], _y = {
	key: 0,
	class: "phlix-btn__spinner"
}, vy = { class: "phlix-btn__label" }, yy = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Button",
	props: {
		variant: { default: "solid" },
		size: { default: "md" },
		type: { default: "button" },
		loading: {
			type: Boolean,
			default: !1
		},
		disabled: {
			type: Boolean,
			default: !1
		},
		block: {
			type: Boolean,
			default: !1
		},
		leftIcon: {},
		rightIcon: {}
	},
	setup(e) {
		let t = e, n = C(null);
		function r(e) {
			t.loading && (e.preventDefault(), e.stopImmediatePropagation());
		}
		function c(e) {
			t.loading && "submitter" in e && e.submitter === n.value && (e.preventDefault(), e.stopImmediatePropagation());
		}
		let l = null;
		return b(() => {
			let e = n.value?.closest("form");
			e && (e.addEventListener("submit", c, !0), l = e);
		}), y(() => {
			l?.removeEventListener("submit", c, !0), l = null;
		}), (t, c) => (S(), o("button", {
			ref_key: "rootEl",
			ref: n,
			type: e.type,
			class: _(["phlix-btn", [
				`phlix-btn--${e.variant}`,
				`phlix-btn--${e.size}`,
				{
					"phlix-btn--block": e.block,
					"is-loading": e.loading
				}
			]]),
			disabled: e.disabled || void 0,
			"aria-disabled": e.loading || void 0,
			"aria-busy": e.loading || void 0,
			onClick: r
		}, [
			e.loading ? (S(), o("span", _y, [u(Y, { name: "spinner" })])) : a("", !0),
			e.leftIcon && !e.loading ? (S(), i(Y, {
				key: 1,
				name: e.leftIcon,
				class: "phlix-btn__icon"
			}, null, 8, ["name"])) : a("", !0),
			s("span", vy, [T(t.$slots, "default", {}, void 0, !0)]),
			e.rightIcon ? (S(), i(Y, {
				key: 2,
				name: e.rightIcon,
				class: "phlix-btn__icon"
			}, null, 8, ["name"])) : a("", !0)
		], 10, gy));
	}
}), [["__scopeId", "data-v-9ec53fd1"]]), by = [
	"disabled",
	"aria-label",
	"aria-pressed"
], xy = { class: "phlix-chip__label" }, Sy = ["disabled", "aria-label"], Cy = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Chip",
	props: {
		selected: {
			type: Boolean,
			default: void 0
		},
		removable: {
			type: Boolean,
			default: !1
		},
		icon: {},
		size: { default: "sm" },
		disabled: {
			type: Boolean,
			default: !1
		},
		removeLabel: {},
		ariaLabel: {}
	},
	emits: [
		"update:selected",
		"click",
		"remove"
	],
	setup(e, { emit: t }) {
		let { t: n } = J(), r = e, c = t;
		function l() {
			r.disabled || (r.selected !== void 0 && c("update:selected", !r.selected), c("click"));
		}
		return (t, r) => (S(), o("span", { class: _(["phlix-chip", [`phlix-chip--${e.size}`, {
			"is-selected": e.selected,
			"is-disabled": e.disabled
		}]]) }, [s("button", {
			type: "button",
			class: "phlix-chip__main",
			disabled: e.disabled,
			"aria-label": e.ariaLabel,
			"aria-pressed": e.selected === void 0 ? void 0 : e.selected,
			onClick: l
		}, [e.icon ? (S(), i(Y, {
			key: 0,
			name: e.icon,
			class: "phlix-chip__icon"
		}, null, 8, ["name"])) : a("", !0), s("span", xy, [T(t.$slots, "default", {}, void 0, !0)])], 8, by), e.removable ? (S(), o("button", {
			key: 0,
			type: "button",
			class: "phlix-chip__remove",
			disabled: e.disabled,
			"aria-label": e.removeLabel ?? M(n)("itemActions.remove"),
			onClick: r[0] ||= (e) => c("remove")
		}, [u(Y, { name: "x" })], 8, Sy)) : a("", !0)], 2));
	}
}), [["__scopeId", "data-v-23521325"]]), wy = ["aria-label"], Ty = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Spinner",
	props: {
		size: {},
		label: {}
	},
	setup(e) {
		let t = {
			xs: "0.75rem",
			sm: "1rem",
			md: "1.5rem"
		}, n = e, { t: i } = J(), a = r(() => n.size === void 0 ? void 0 : typeof n.size == "number" ? `${n.size}px` : function(e) {
			return Object.prototype.hasOwnProperty.call(t, e);
		}(n.size) ? t[n.size] : n.size);
		return (t, n) => (S(), o("span", {
			class: "phlix-spinner",
			role: "status",
			"aria-label": e.label ?? M(i)("common.loading"),
			style: v(a.value ? { fontSize: a.value } : void 0)
		}, [u(Y, {
			name: "spinner",
			class: "phlix-spinner__icon"
		})], 12, wy));
	}
}), [["__scopeId", "data-v-cff964ac"]]), Ey = ["role", "aria-label"], e2 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Badge",
	props: {
		tone: { default: "neutral" },
		size: { default: "sm" },
		mono: {
			type: Boolean,
			default: !1
		},
		icon: {},
		label: {}
	},
	setup(e) {
		return (t, n) => (S(), o("span", {
			class: _(["phlix-badge", [
				`phlix-badge--${e.tone}`,
				`phlix-badge--${e.size}`,
				{ "phlix-badge--mono": e.mono }
			]]),
			role: e.label ? "img" : void 0,
			"aria-label": e.label
		}, [e.icon ? (S(), i(Y, {
			key: 0,
			name: e.icon,
			class: "phlix-badge__icon"
		}, null, 8, ["name"])) : a("", !0), T(t.$slots, "default", {}, void 0, !0)], 10, Ey));
	}
}), [["__scopeId", "data-v-1e0d86a2"]]), t2 = ["role"], n2 = { class: "phlix-empty__icon" }, r2 = { class: "phlix-empty__title" }, i2 = {
	key: 0,
	class: "phlix-empty__desc"
}, a2 = {
	key: 1,
	class: "phlix-empty__actions"
}, o2 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "EmptyState",
	props: {
		icon: { default: "film" },
		title: {},
		description: {},
		role: { default: "status" }
	},
	setup(e) {
		return (t, n) => (S(), o("div", {
			class: "phlix-empty",
			role: e.role
		}, [
			s("span", n2, [u(Y, { name: e.icon }, null, 8, ["name"])]),
			s("h3", r2, k(e.title), 1),
			e.description || t.$slots.default ? (S(), o("p", i2, [T(t.$slots, "default", {}, () => [l(k(e.description), 1)], !0)])) : a("", !0),
			t.$slots.actions ? (S(), o("div", a2, [T(t.$slots, "actions", {}, void 0, !0)])) : a("", !0)
		], 8, t2));
	}
}), [["__scopeId", "data-v-2f67f260"]]), s2 = { class: "subsearch" }, c2 = { class: "subsearch__langs" }, l2 = { class: "subsearch__legend" }, u2 = { class: "subsearch__chips" }, d2 = { class: "subsearch__actions" }, f2 = {
	key: 0,
	class: "subsearch__status",
	role: "status"
}, p2 = {
	key: 1,
	class: "subsearch__error",
	role: "alert"
}, m2 = { class: "subsearch__error-text" }, h2 = {
	key: 3,
	class: "subsearch__prompt"
}, g2 = {
	key: 4,
	class: "subsearch__list"
}, _2 = { class: "subsearch__meta" }, v2 = { class: "subsearch__release" }, y2 = { class: "subsearch__signals" }, b2 = { class: "subsearch__provider" }, x2 = ["aria-label"], S2 = {
	key: 2,
	class: "subsearch__stat"
}, C2 = {
	key: 3,
	class: "subsearch__stat"
}, w2 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SubtitleSearch",
	props: {
		open: {
			type: Boolean,
			default: !1
		},
		mediaId: {},
		apiBase: { default: "" },
		preferredLangs: { default: () => [] },
		client: { default: void 0 }
	},
	emits: ["update:open", "added"],
	setup(t, { emit: n }) {
		let c = t, d = n, { t: p } = J(), m = vo(), h = f("phlixConfig", null), g = r(() => h?.locale ?? null), _ = [
			"en",
			"es",
			"fr",
			"de",
			"it",
			"pt",
			"nl",
			"ru",
			"ja",
			"ko",
			"zh",
			"ar"
		], v = r(() => {
			let e = /* @__PURE__ */ new Set(), t = [];
			for (let n of [...c.preferredLangs, ..._]) {
				let r = (n || "").toLowerCase();
				r && !e.has(r) && (e.add(r), t.push(r));
			}
			return t;
		}), y = C(/* @__PURE__ */ new Set());
		function b() {
			let e = /* @__PURE__ */ new Set();
			for (let t of c.preferredLangs) {
				let n = (t || "").toLowerCase();
				n && e.add(n);
			}
			e.size === 0 && e.add("en"), y.value = e;
		}
		let x = C(!1), T = C(!1), E = C(!1), D = C([]), O = 0, A = C(/* @__PURE__ */ new Set()), j = C(/* @__PURE__ */ new Set());
		function N(e) {
			return `${e.provider}:${e.downloadId}`;
		}
		let P = r(() => [...D.value].sort((e, t) => t.rating - e.rating || t.downloadCount - e.downloadCount)), F = r(() => y.value.size > 0 && !x.value);
		function I() {
			return c.client ?? new da({ baseUrl: c.apiBase ?? "" });
		}
		async function z() {
			if (!F.value) return;
			let e = ++O, t = c.mediaId, n = () => e === O && t === c.mediaId;
			x.value = !0, T.value = !0, E.value = !1;
			try {
				let e = await I().searchSubtitles(t, [...y.value]);
				if (!n()) return;
				D.value = e;
			} catch {
				if (!n()) return;
				D.value = [], E.value = !0, m.error(p("player.subtitleSearchError"));
			} finally {
				n() && (x.value = !1);
			}
		}
		function B() {
			d("update:open", !1);
		}
		function V(e) {
			if (e instanceof K) {
				if (e.status === 429) {
					let t = e.body && typeof e.body == "object" ? e.body : {}, n = typeof t.downloadsRemaining == "number" ? t.downloadsRemaining : null, r = typeof t.resetTimeUtc == "string" ? t.resetTimeUtc : null;
					r ? m.warning(p("player.subtitleQuotaReset", { time: ee(r) })) : n === null ? m.warning(p("player.subtitleQuota")) : m.warning(p("player.subtitleQuotaRemaining", { count: n }));
					return;
				}
				if (e.status === 404) {
					m.error(p("player.subtitleAddNotFound"));
					return;
				}
			}
			m.error(p("player.subtitleAddError"));
		}
		function ee(e) {
			let t = new Date(e);
			if (Number.isNaN(t.getTime())) return e;
			try {
				return t.toLocaleString();
			} catch {
				return e;
			}
		}
		async function H(e) {
			let t = N(e);
			if (A.value.has(t) || j.value.has(t)) return;
			let n = new Set(A.value);
			n.add(t), A.value = n;
			try {
				let n = ah([(await I().downloadSubtitle(c.mediaId, {
					provider: e.provider,
					downloadId: e.downloadId,
					language: e.language,
					format: e.format || void 0,
					releaseName: e.releaseName || void 0,
					hearingImpaired: e.hearingImpaired
				})).track])[0], r = new Set(j.value);
				r.add(t), j.value = r;
				let i = b1(e.language, g.value);
				m.success(i ? p("player.subtitleAdded", { language: i }) : p("player.subtitleAddedGeneric")), n && d("added", n);
			} catch (e) {
				V(e);
			} finally {
				let e = new Set(A.value);
				e.delete(t), A.value = e;
			}
		}
		function U() {
			O++, b(), D.value = [], T.value = !1, E.value = !1, x.value = !1, A.value = /* @__PURE__ */ new Set(), j.value = /* @__PURE__ */ new Set();
		}
		return L(() => c.open, (e) => {
			e && U();
		}, { immediate: !0 }), L(() => c.mediaId, U), (n, r) => (S(), i(hy, {
			"model-value": t.open,
			title: M(p)("player.subtitleSearchTitle"),
			size: "md",
			"onUpdate:modelValue": r[0] ||= (e) => d("update:open", e)
		}, {
			footer: R(() => [u(yy, {
				variant: "ghost",
				onClick: B
			}, {
				default: R(() => [l(k(M(p)("common.close")), 1)]),
				_: 1
			})]),
			default: R(() => [s("div", s2, [
				s("fieldset", c2, [s("legend", l2, k(M(p)("player.subtitleSearchLanguages")), 1), s("div", u2, [(S(!0), o(e, null, w(v.value, (e) => (S(), i(Cy, {
					key: e,
					selected: y.value.has(e),
					size: "md",
					"aria-label": M(b1)(e, g.value),
					"onUpdate:selected": (t) => function(e) {
						let t = new Set(y.value);
						t.has(e) ? t.delete(e) : t.add(e), y.value = t;
					}(e)
				}, {
					default: R(() => [l(k(M(b1)(e, g.value)), 1)]),
					_: 2
				}, 1032, [
					"selected",
					"aria-label",
					"onUpdate:selected"
				]))), 128))])]),
				s("div", d2, [u(yy, {
					variant: "solid",
					"left-icon": "search",
					loading: x.value,
					disabled: !F.value,
					onClick: z
				}, {
					default: R(() => [l(k(M(p)("player.subtitleSearchAction")), 1)]),
					_: 1
				}, 8, ["loading", "disabled"])]),
				x.value ? (S(), o("div", f2, [u(Ty, { label: M(p)("player.subtitleSearching") }, null, 8, ["label"]), s("span", null, k(M(p)("player.subtitleSearching")), 1)])) : E.value ? (S(), o("div", p2, [
					u(Y, {
						name: "alert",
						class: "subsearch__error-icon"
					}),
					s("span", m2, k(M(p)("player.subtitleSearchError")), 1),
					u(yy, {
						variant: "outline",
						size: "sm",
						"left-icon": "refresh",
						onClick: z
					}, {
						default: R(() => [l(k(M(p)("common.retry")), 1)]),
						_: 1
					})
				])) : T.value && P.value.length === 0 ? (S(), i(o2, {
					key: 2,
					icon: "captions",
					title: M(p)("player.subtitleSearchEmpty"),
					description: M(p)("player.subtitleSearchEmptyHint")
				}, null, 8, ["title", "description"])) : T.value ? (S(), o("ul", g2, [(S(!0), o(e, null, w(P.value, (e) => (S(), o("li", {
					key: N(e),
					class: "subsearch__item"
				}, [s("div", _2, [s("p", v2, k(e.releaseName || e.provider), 1), s("div", y2, [
					u(e2, {
						tone: "neutral",
						size: "sm"
					}, {
						default: R(() => [l(k(M(b1)(e.language, g.value)), 1)]),
						_: 2
					}, 1024),
					e.hearingImpaired ? (S(), i(e2, {
						key: 0,
						tone: "info",
						size: "sm",
						label: M(p)("player.subtitleHearingImpairedFull")
					}, {
						default: R(() => [l(k(M(p)("player.subtitleHearingImpaired")), 1)]),
						_: 1
					}, 8, ["label"])) : a("", !0),
					s("span", b2, k(e.provider), 1),
					e.rating > 0 ? (S(), o("span", {
						key: 1,
						class: "subsearch__stat",
						"aria-label": M(p)("player.subtitleRating", { rating: e.rating })
					}, [u(Y, { name: "star" }), l(" " + k(e.rating), 1)], 8, x2)) : a("", !0),
					e.downloadCount > 0 ? (S(), o("span", S2, k(M(p)("player.subtitleDownloads", { count: e.downloadCount })), 1)) : a("", !0),
					e.fps ? (S(), o("span", C2, k(M(p)("player.subtitleFps", { fps: e.fps })), 1)) : a("", !0)
				])]), u(yy, {
					variant: "outline",
					size: "sm",
					"left-icon": j.value.has(N(e)) ? "check" : "plus",
					loading: A.value.has(N(e)),
					disabled: A.value.has(N(e)) || j.value.has(N(e)),
					"aria-label": M(p)("player.subtitleAddLabel", {
						release: e.releaseName || e.format || e.language,
						provider: e.provider
					}),
					onClick: (t) => H(e)
				}, {
					default: R(() => [l(k(A.value.has(N(e)) ? M(p)("player.subtitleAdding") : M(p)("player.subtitleAdd")), 1)]),
					_: 2
				}, 1032, [
					"left-icon",
					"loading",
					"disabled",
					"aria-label",
					"onClick"
				])]))), 128))])) : (S(), o("p", h2, k(M(p)("player.subtitleSearchPrompt")), 1))
			])]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-61eb26f4"]]), T2 = 32, E2 = 18, e4 = 250, t4 = (e) => e < 0 ? 0 : e > 255 ? 255 : Math.round(e);
function n4(e, t, n, r, i, a, o) {
	let s = Math.max(0, Math.min(t, Math.floor(r))), c = Math.max(0, Math.min(n, Math.floor(i))), l = Math.max(s, Math.min(t, Math.ceil(a))), u = Math.max(c, Math.min(n, Math.ceil(o))), d = 0, f = 0, p = 0, m = 0;
	for (let n = c; n < u; n++) for (let r = s; r < l; r++) {
		let i = (n * t + r) * 4;
		d += e[i], f += e[i + 1], p += e[i + 2], m++;
	}
	return m === 0 ? {
		r: 0,
		g: 0,
		b: 0
	} : {
		r: t4(d / m),
		g: t4(f / m),
		b: t4(p / m)
	};
}
function r4(e, t, n) {
	let r = Math.max(1, Math.round(t * .25));
	return {
		left: n4(e, t, n, 0, 0, r, n),
		right: n4(e, t, n, t - r, 0, t, n),
		center: n4(e, t, n, 0, 0, t, n)
	};
}
function i4({ r: e, g: t, b: n }) {
	return `rgb(${e}, ${t}, ${n})`;
}
function a4({ r: e, g: t, b: n }, r) {
	return `rgba(${e}, ${t}, ${n}, ${r < 0 ? 0 : r > 1 ? 1 : r})`;
}
var o4 = (e) => `${Math.round(e * 1e3) / 10}%`;
function s4(e, t = 1) {
	return c4(e, t).map((e) => `radial-gradient(${o4(e.rx)} ${o4(e.ry)} at ${o4(e.cx)} ${o4(e.cy)}, ${a4(e.color, e.alpha)}, transparent ${o4(e.stop)})`).join(", ");
}
function c4(e, t = 1) {
	let n = (e) => {
		let n = e * t;
		return n < 0 ? 0 : n > 1 ? 1 : n;
	};
	return [
		{
			cx: .12,
			cy: .3,
			rx: .4,
			ry: .6,
			color: e.left,
			alpha: n(.55),
			stop: .7
		},
		{
			cx: .88,
			cy: .7,
			rx: .45,
			ry: .55,
			color: e.right,
			alpha: n(.5),
			stop: .7
		},
		{
			cx: .5,
			cy: .5,
			rx: .5,
			ry: .5,
			color: e.center,
			alpha: n(.3),
			stop: .75
		}
	];
}
function l4(e, t) {
	e.clearRect(0, 0, 112, 72), e.filter = "blur(3px)";
	for (let n of t) {
		let t = 8 + n.cx * 96, r = 9 + n.cy * 54, i = n.rx * 96, a = n.ry * 54;
		e.save(), e.translate(t, r), e.scale(i, a);
		let o = e.createRadialGradient(0, 0, 0, 0, 0, 1), { r: s, g: c, b: l } = n.color;
		o.addColorStop(0, a4(n.color, n.alpha)), o.addColorStop(n.stop, `rgba(${s}, ${c}, ${l}, 0)`), e.fillStyle = o, e.fillRect((8 - t) / i, (9 - r) / a, 96 / i, 54 / a), e.restore();
	}
}
function u4(e, t) {
	t.clearRect(0, 0, 112, 72), t.drawImage(e, 0, 0, 112, 72);
}
function d4(e) {
	return !!e && !e.charging && e.level <= .2;
}
// src/components/player/AmbientCanvas.vue?vue&type=script&setup=true&lang.ts
var f4 = ["width", "height"], p4 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "AmbientCanvas",
	props: {
		video: { default: null },
		enabled: {
			type: Boolean,
			default: !0
		},
		playing: {
			type: Boolean,
			default: !1
		},
		reducedMotion: {
			type: Boolean,
			default: !1
		},
		intensity: { default: 1 },
		tvOptIn: {
			type: Boolean,
			default: !1
		}
	},
	setup(e, { expose: t }) {
		let n = e, i = typeof document < "u" && document.documentElement.getAttribute("data-tv") === "true", a = C(!1), c = null;
		function l() {
			a.value = d4(c);
		}
		let u = r(() => n.enabled && !n.reducedMotion && !a.value && (!i || n.tvOptIn)), d = r(() => Math.min(1, .85 * Math.max(0, n.intensity))), f = C(null), p = C(!1), m = C(null), h = null, g = null, x = !1;
		function w(e) {
			if (x || typeof document > "u") return !1;
			try {
				if (!g && (h = document.createElement("canvas"), h.width = 112, h.height = 72, !(g = h.getContext("2d")))) throw Error("no 2d context");
				l4(g, c4(e));
				let t = h;
				if (!t) throw Error("glow canvas missing");
				let n = m.value;
				if (!n) throw Error("overlay not mounted");
				let r = n.getContext("2d");
				if (!r) throw Error("no overlay context");
				return u4(t, r), !0;
			} catch {
				return x = !0, g = null, h = null, !1;
			}
		}
		let T = null, E = null, D = !1, O = !1;
		function k() {
			if (D) return E;
			if (O || typeof document > "u") return O = !0, null;
			T = document.createElement("canvas"), T.width = 32, T.height = 18;
			try {
				E = T.getContext("2d", { willReadFrequently: !0 });
			} catch {
				E = null;
			}
			return E ? (D = !0, E) : (O = !0, null);
		}
		function A() {
			let e = n.video;
			if (!u.value || !e || !e.videoWidth || !e.videoHeight) return;
			let t = k();
			if (t) try {
				t.drawImage(e, 0, 0, 32, 18);
				let { data: n } = t.getImageData(0, 0, 32, 18), r = r4(n, 32, 18);
				w(r) ? (p.value = !0, f.value = null) : (p.value = !1, f.value = s4(r));
			} catch {
				O = !0, f.value = null, p.value = !1;
			}
		}
		function j(e) {
			return !!e && typeof e.requestVideoFrameCallback == "function";
		}
		let N = null, P = null, F = null, I = !1, R = 0, z = !1;
		function B(e) {
			P = e, N = e.requestVideoFrameCallback(V);
		}
		function V(e) {
			if (!z) return;
			e - R >= 250 && (R = e, A());
			let t = n.video;
			j(t) && B(t);
		}
		function ee() {
			F ??= setInterval(A, 250);
		}
		function H() {
			F != null && (clearInterval(F), F = null);
		}
		function U() {
			document.hidden ? H() : z && I && F == null && u.value && n.playing && n.video && (A(), O || ee());
		}
		function te() {
			if (z || !u.value || !n.video) return;
			let e = n.video;
			j(e) ? (z = !0, R = 0, B(e)) : document.hidden ? (z = !0, I = !0) : (A(), O || (z = !0, I = !0, ee()));
		}
		function ne() {
			z = !1, I = !1, N != null && P && P.cancelVideoFrameCallback(N), N = null, P = null, H();
		}
		L(() => [
			u.value,
			n.playing,
			n.video
		], ([e, t]) => {
			ne(), e && t && te();
		}, { immediate: !0 });
		let re = !1;
		b(() => {
			typeof document < "u" && document.addEventListener("visibilitychange", U);
			let e = typeof navigator < "u" ? navigator : null;
			e && typeof e.getBattery == "function" && e.getBattery().then((e) => {
				re || (c = e, l(), c.addEventListener?.("chargingchange", l), c.addEventListener?.("levelchange", l));
			}).catch(() => {});
		}), y(() => {
			re = !0, ne(), typeof document < "u" && document.removeEventListener("visibilitychange", U), c?.removeEventListener?.("chargingchange", l), c?.removeEventListener?.("levelchange", l);
		});
		let ie = r(() => {
			let e = { opacity: String(d.value) };
			return !p.value && f.value && (e.background = f.value), e;
		});
		return t({ sampleNow: A }), (e, t) => (S(), o("div", {
			class: _(["player__ambient", {
				"is-active": u.value,
				"is-bitmap": u.value && p.value
			}]),
			style: v(u.value ? ie.value : void 0),
			"aria-hidden": "true"
		}, [s("canvas", {
			ref_key: "overlayRef",
			ref: m,
			class: "player__ambient-overlay",
			width: M(112),
			height: M(72),
			"aria-hidden": "true"
		}, null, 8, f4)], 6));
	}
}), [["__scopeId", "data-v-283ac2a5"]]), m4 = ["aria-label"], h4 = { class: "resume__label" }, g4 = { class: "resume__time numeric" }, _4 = { class: "resume__actions" }, v4 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "ResumePrompt",
	props: { seconds: {} },
	emits: ["resume", "restart"],
	setup(e, { emit: t }) {
		let n = t, { t: i } = J(), a = r(() => i("player.resumeFrom").split("{time}"));
		return (t, r) => (S(), o("div", {
			class: "resume",
			role: "region",
			"aria-label": M(i)("player.resumePlayback")
		}, [s("p", h4, [
			l(k(a.value[0]), 1),
			s("span", g4, k(M(nm)(e.seconds)), 1),
			l(k(a.value[1]), 1)
		]), s("div", _4, [s("button", {
			type: "button",
			class: "resume__btn resume__btn--amber",
			onClick: r[0] ||= (e) => n("resume")
		}, [u(Y, { name: "play" }), s("span", null, k(M(i)("player.resume")), 1)]), s("button", {
			type: "button",
			class: "resume__btn resume__btn--ghost",
			onClick: r[1] ||= (e) => n("restart")
		}, [u(Y, { name: "rewind" }), s("span", null, k(M(i)("player.startOver")), 1)])])], 8, m4));
	}
}), [["__scopeId", "data-v-0b3eaa35"]]), y4 = [
	"mp4",
	"m4v",
	"webm",
	"ogg",
	"ogv",
	"mov"
], b4 = [
	"mkv",
	"avi",
	"wmv",
	"flv",
	"ts",
	"m2ts",
	"mts",
	"mpg",
	"mpeg",
	"vob",
	"divx",
	"3gp",
	"rmvb"
], x4 = new Set(b4);
function S4(e) {
	if (!e) return "";
	let t = e.split(/[?#]/)[0], n = t.slice(t.lastIndexOf("/") + 1), r = n.lastIndexOf(".");
	return r <= 0 || r === n.length - 1 ? "" : n.slice(r + 1).toLowerCase();
}
function C4(...e) {
	return e.some((e) => x4.has(S4(e)));
}
function w4(e) {
	let t = e?.error?.code;
	return t === 3 || t === 4;
}
var T4 = 3e4;
function E4(e) {
	let t = { forceTranscode: "1" };
	return function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return t !== "" && a3.get(t) === "hevc";
	}(e.videoCodec) && (t.excludeHevc = "1"), t;
}
var e3 = 8, t3 = 15, n3 = 2 * Math.PI * 15;
function r3(e, t, n = n3) {
	return t > 0 ? n * (1 - Math.max(0, Math.min(1, e / t))) : n;
}
var i3 = /* @__PURE__ */ new Map([
	["aac", "mp4a.40.2"],
	["aac-latm", "mp4a.40.2"],
	["ac3", "ac-3"],
	["eac3", "ec-3"],
	["ec3", "ec-3"],
	["dts", "dtsc"],
	["dtshd", "dtshd"],
	["mp3", "mp4a.40.34"],
	["opus", "opus"],
	["vorbis", "vorbis"],
	["flac", "flac"],
	["truehd", "mlp"]
]), a3 = /* @__PURE__ */ new Map([
	["h264", "h264"],
	["avc", "h264"],
	["avc1", "h264"],
	["x264", "h264"],
	["hevc", "hevc"],
	["h265", "hevc"],
	["hvc1", "hevc"],
	["hev1", "hevc"],
	["x265", "hevc"],
	["av1", "av1"],
	["av01", "av1"],
	["vp9", "vp9"],
	["vp09", "vp9"],
	["vp8", "vp8"],
	["vp08", "vp8"],
	["theora", "theora"]
]), o3 = /* @__PURE__ */ new Set(["h264"]), s3 = /* @__PURE__ */ new Map([
	["hevc", [
		"hvc1.1.6.L93.B0",
		"hvc1.1.4.L120.90",
		"hev1.1.4.L120.90",
		"hvc1.1.4.L120"
	]],
	["av1", ["av01.0.08M.08", "av01.0.05M.08"]],
	["vp9", ["vp09.00.10.08", "vp9"]],
	["vp8", ["vp8"]],
	["theora", ["theora"]]
]);
function c3(e) {
	let t = typeof e == "string" ? e.trim().toLowerCase() : "";
	if (t === "") return "direct";
	let n = a3.get(t);
	return n === void 0 ? "transcode" : o3.has(n) ? "direct" : "probe";
}
function l3(e) {
	if (!Array.isArray(e)) return "";
	for (let t of e) {
		if (typeof t != "object" || !t) continue;
		let e = t, n = e.stream_type ?? e.streamType;
		if (typeof n != "string" || n.trim().toLowerCase() !== "video") continue;
		let r = typeof e.codec == "string" ? e.codec.trim() : "";
		if (r !== "") return r;
	}
	return "";
}
var u3 = /* @__PURE__ */ new Map([
	["mp4", "video/mp4"],
	["m4v", "video/mp4"],
	["mov", "video/quicktime"],
	["webm", "video/webm"],
	["ogg", "video/ogg"],
	["ogv", "video/ogg"]
]);
function d3(e, t = "video/mp4") {
	let n = i3.get(e.toLowerCase());
	return n ? `${t}; codecs="${n}"` : null;
}
async function f3(e, t = "video/mp4") {
	if (!e) return !0;
	let n = d3(e, t);
	if (!n) return !1;
	if (typeof navigator < "u" && typeof navigator.mediaCapabilities?.decodingInfo == "function") try {
		return (await navigator.mediaCapabilities.decodingInfo({
			type: "media-source",
			video: {
				contentType: t,
				width: 1920,
				height: 1080,
				bitrate: 1e7,
				framerate: 30
			},
			audio: {
				contentType: n,
				channels: 6,
				bitrate: 384e3,
				samplerate: 48e3
			}
		})).supported;
	} catch {}
	if (typeof document < "u") {
		let e = document.createElement("video").canPlayType(n);
		return e === "probably" || e === "maybe";
	}
	return !1;
}
async function p3(e, t = "video/mp4") {
	let n = typeof e == "string" ? e.trim().toLowerCase() : "", r = a3.get(n), i = r === void 0 ? void 0 : s3.get(r);
	if (!i || i.length === 0 || typeof navigator > "u") return !1;
	let a = navigator.mediaCapabilities;
	if (a && typeof a.decodingInfo == "function") try {
		if ((await a.decodingInfo({
			type: "media-source",
			video: {
				contentType: `${t}; codecs="${i[0]}"`,
				width: 3840,
				height: 2160,
				bitrate: 5e7,
				framerate: 60
			}
		})).supported) return !0;
	} catch {}
	if (typeof document < "u") {
		let e = document.createElement("video");
		for (let n of i) {
			let r = e.canPlayType(`${t}; codecs="${n}"`);
			if (r === "probably" || r === "maybe") return !0;
		}
	}
	return !1;
}
async function m3(e, t, n = "") {
	if (C4(...e)) return !0;
	let r = e.map((e) => S4(e)).find((e) => y4.includes(e)) ?? "";
	if (!y4.includes(r)) return !1;
	let i = function(e) {
		let t = typeof e == "string" ? e.trim().toLowerCase() : "";
		return u3.get(t) ?? "video/mp4";
	}(r), a = c3(n);
	if (a === "transcode" || a === "probe" && !await p3(n, i)) return !0;
	if (t.length > 0) {
		let e = t.find((e) => e.default) ?? t[0];
		if (e?.codec && !await f3(e.codec, i)) return !0;
	}
	return !1;
}
function h3(e, t) {
	if (typeof t != "string" || t === "" || !(t.length > 1 && t[0] === "/" && t[1] !== "/" && t[1] !== "\\")) return t;
	let n = e.replace(/\/+$/, "");
	return n === "" ? t : n + t;
}
function g3(e, t) {
	if (typeof t != "string" || t.trim() === "") return t;
	let n = [];
	for (let r of t.split(",")) {
		let t = r.trim();
		if (t === "") continue;
		let i = t.search(/\s/), a = i === -1 ? t : t.slice(0, i), o = i === -1 ? "" : t.slice(i);
		n.push(String(h3(e, a)) + o);
	}
	return n.length > 0 ? n.join(", ") : t;
}
// src/composables/useImageSrc.ts
function _3() {
	let e = ma();
	return {
		imgSrc: (t) => h3(e.value, t),
		imgSrcset: (t) => g3(e.value, t)
	};
}
// src/components/player/UpNext.vue?vue&type=script&setup=true&lang.ts
var v3 = ["aria-label"], y3 = ["src"], b3 = { class: "upnext__body" }, x3 = { class: "upnext__eyebrow" }, S3 = { class: "upnext__title" }, C3 = {
	key: 0,
	class: "upnext__cd numeric"
}, w3 = { class: "upnext__actions" }, T3 = {
	key: 1,
	class: "upnext__ring",
	viewBox: "0 0 36 36",
	"aria-hidden": "true"
}, E3 = ["r"], e6 = [
	"r",
	"stroke-dasharray",
	"stroke-dashoffset"
], t6 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "UpNext",
	props: {
		media: {},
		remaining: { default: 0 },
		total: { default: 0 },
		counting: {
			type: Boolean,
			default: !1
		},
		posterUrl: { default: void 0 }
	},
	emits: ["play-now", "cancel"],
	setup(e, { emit: t }) {
		let { t: n } = J(), { imgSrc: i } = _3(), c = e, l = t, d = r(() => c.posterUrl ?? c.media.poster_url ?? null), f = r(() => r3(c.remaining, c.total));
		return (t, r) => (S(), o("aside", {
			class: "upnext",
			role: "region",
			"aria-label": M(n)("player.upNext")
		}, [
			d.value ? (S(), o("img", {
				key: 0,
				class: "upnext__thumb",
				src: M(i)(d.value),
				alt: "",
				loading: "lazy"
			}, null, 8, y3)) : a("", !0),
			s("div", b3, [
				s("p", x3, k(M(n)("player.upNext")), 1),
				s("h4", S3, k(e.media.name), 1),
				e.counting ? (S(), o("p", C3, k(e.remaining > 0 ? M(n)("player.startsIn", { count: e.remaining }) : M(n)("player.startingNow")), 1)) : a("", !0),
				s("div", w3, [s("button", {
					type: "button",
					class: "upnext__btn upnext__btn--amber",
					onClick: r[0] ||= (e) => l("play-now")
				}, [u(Y, { name: "play" }), s("span", null, k(M(n)("player.playNow")), 1)]), s("button", {
					type: "button",
					class: "upnext__btn upnext__btn--ghost",
					onClick: r[1] ||= (e) => l("cancel")
				}, k(M(n)("player.cancel")), 1)])
			]),
			e.counting ? (S(), o("svg", T3, [s("circle", {
				cx: "18",
				cy: "18",
				r: M(15),
				fill: "none",
				stroke: "rgba(255, 255, 255, 0.2)",
				"stroke-width": "3"
			}, null, 8, E3), s("circle", {
				cx: "18",
				cy: "18",
				r: M(15),
				fill: "none",
				stroke: "var(--accent)",
				"stroke-width": "3",
				"stroke-linecap": "round",
				"stroke-dasharray": M(n3),
				"stroke-dashoffset": f.value,
				transform: "rotate(-90 18 18)"
			}, null, 8, e6)])) : a("", !0)
		], 8, v3));
	}
}), [["__scopeId", "data-v-356d9735"]]), n6 = {
	class: "transcode",
	role: "alert"
}, r6 = { class: "transcode__card" }, i6 = { class: "transcode__heading" }, a6 = { class: "transcode__body" }, o6 = { class: "transcode__actions" }, s6 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "TranscodeNotice",
	props: { title: {} },
	emits: ["back", "retry"],
	setup(e, { emit: t }) {
		let n = t, { t: r } = J();
		return (t, i) => (S(), o("div", n6, [s("div", r6, [
			u(Y, {
				name: "alert",
				class: "transcode__icon"
			}),
			s("h3", i6, k(M(r)("player.transcodeHeading")), 1),
			s("p", a6, k(e.title ? M(r)("player.transcodeBodyTitled", { title: e.title }) : M(r)("player.transcodeBodyUntitled")), 1),
			s("div", o6, [s("button", {
				type: "button",
				class: "transcode__retry",
				onClick: i[0] ||= (e) => n("retry")
			}, [u(Y, { name: "refresh" }), s("span", null, k(M(r)("common.retry")), 1)]), s("button", {
				type: "button",
				class: "transcode__back",
				onClick: i[1] ||= (e) => n("back")
			}, [u(Y, { name: "arrow-left" }), s("span", null, k(M(r)("player.goBack")), 1)])])
		])]));
	}
}), [["__scopeId", "data-v-e7de5c54"]]), c6 = {
	class: "prep",
	role: "status",
	"aria-live": "polite"
}, l6 = { class: "prep__card" }, u6 = { class: "prep__heading" }, d6 = { class: "prep__body" }, f6 = ["aria-label", "aria-valuenow"], p6 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "TranscodePreparing",
	props: {
		title: {},
		progress: {}
	},
	emits: ["back"],
	setup(e) {
		let t = e, { t: n } = J(), r = () => Math.max(0, Math.min(100, Math.round(t.progress ?? 0)));
		return (t, i) => (S(), o("div", c6, [s("div", l6, [
			u(Y, {
				name: "spinner",
				class: "prep__spinner"
			}),
			s("h3", u6, k(M(n)("player.transcodePreparingHeading")), 1),
			s("p", d6, k(e.title ? M(n)("player.transcodePreparingTitled", { title: e.title }) : M(n)("player.transcodePreparingUntitled")), 1),
			s("div", {
				class: "prep__bar",
				role: "progressbar",
				"aria-label": M(n)("player.transcodePreparingHeading"),
				"aria-valuenow": r(),
				"aria-valuemin": "0",
				"aria-valuemax": "100"
			}, [s("div", {
				class: "prep__bar-fill",
				style: v({ width: r() + "%" })
			}, null, 4)], 8, f6),
			s("button", {
				type: "button",
				class: "prep__back",
				onClick: i[0] ||= (e) => t.$emit("back")
			}, [u(Y, { name: "arrow-left" }), s("span", null, k(M(n)("player.goBack")), 1)])
		])]));
	}
}), [["__scopeId", "data-v-11136fef"]]), m6 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SkipButton",
	props: {
		position: {},
		introMarker: {},
		outroMarker: {}
	},
	emits: ["skip"],
	setup(e, { emit: t }) {
		let c = e, l = t, { t: d } = J();
		function f(e, t) {
			return !!t && t.end > t.start && e >= t.start && e < t.end;
		}
		let p = r(() => f(c.position, c.introMarker) ? {
			label: d("player.skipIntro"),
			target: c.introMarker.end
		} : f(c.position, c.outroMarker) ? {
			label: d("player.skipOutro"),
			target: c.outroMarker.end
		} : null);
		function m() {
			p.value && l("skip", p.value.target);
		}
		return (e, t) => (S(), i(n, { name: "skip" }, {
			default: R(() => [p.value ? (S(), o("button", {
				key: 0,
				type: "button",
				class: "skip",
				onClick: V(m, ["stop"])
			}, [s("span", null, k(p.value.label), 1), u(Y, { name: "skip-forward" })])) : a("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-6363ccc6"]]), h6 = ["aria-label"], g6 = ["onClick"], _6 = { class: "skip-controls__label" }, v6 = 5, y6 = 30, b6 = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SkipControls",
	props: {
		position: {},
		markers: {}
	},
	emits: ["skip"],
	setup(t, { emit: n }) {
		let i = t, c = n, { t: l } = J();
		function d(e) {
			return e / 1e3;
		}
		function f(e, t) {
			if (function(e, t) {
				return t >= d(e.endMs);
			}(e, t)) return !1;
			let n = d(e.startMs), r = n - v6, i = n + y6;
			return t >= r && t < i;
		}
		let p = [
			"intro",
			"outro",
			"credits"
		];
		function m(e) {
			return function(e) {
				return p.includes(e);
			}(e.type);
		}
		function h(e) {
			switch (e) {
				case "intro": return l("player.skipIntro");
				case "outro": return l("player.skipOutro");
				case "credits": return l("player.skipLabelSkipCredits");
			}
		}
		let g = r(() => Math.floor(i.position)), _ = r(() => !i.markers || i.markers.length === 0 ? [] : i.markers.filter(m).sort((e, t) => e.startMs - t.startMs)), v = r(() => _.value.filter((e) => f(e, g.value)));
		return (t, n) => v.value.length > 0 ? (S(), o("div", {
			key: 0,
			class: "skip-controls",
			"aria-label": M(l)("player.skipControls")
		}, [(S(!0), o(e, null, w(v.value, (e) => (S(), o("button", {
			key: e.id,
			type: "button",
			class: "skip-controls__btn",
			onClick: V((t) => function(e) {
				c("skip", d(e.startMs));
			}(e), ["stop"])
		}, [s("span", _6, k(h(e.type)), 1), u(Y, { name: "skip-forward" })], 8, g6))), 128))], 8, h6)) : a("", !0);
	}
}), [["__scopeId", "data-v-af53b8f3"]]), x6 = ["aria-label", "aria-expanded"], S6 = ["aria-label"], C6 = { class: "chapterlist__head" }, w6 = { class: "chapterlist__title" }, T6 = ["aria-label"], E6 = ["onClick"], eb = { class: "chapterlist__index" }, tb = { class: "chapterlist__name" }, nb = { class: "chapterlist__meta" }, rb = { class: "chapterlist__time" }, ib = {
	key: 0,
	class: "chapterlist__duration"
}, ab = {
	key: 1,
	class: "chapterlist__empty"
}, ob = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "ChapterList",
	props: {
		chapters: { default: () => [] },
		open: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:open", "seek"],
	setup(t, { emit: n }) {
		let i = t, c = n, { t: l } = J();
		function d() {
			c("update:open", !1);
		}
		function f() {
			c("update:open", !i.open);
		}
		let p = r(() => i.chapters.map((e, t) => {
			let n = t + 1, r = e.title?.trim() || `Chapter ${n}`, i = nm(e.start), a;
			return e.end != null && e.end > e.start && (a = nm(e.end - e.start)), {
				chapter: e,
				label: r,
				startLabel: i,
				durationLabel: a,
				index: n
			};
		})), m = C(null), h = C(null);
		yg(h, A(i, "open"), {
			lockScroll: !1,
			onEscape: () => (d(), !0)
		});
		function g(e) {
			m.value && !m.value.contains(e.target) && d();
		}
		return L(() => i.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", g, !0) : document.removeEventListener("pointerdown", g, !0));
		}), y(() => {
			document.removeEventListener("pointerdown", g, !0);
		}), (n, r) => (S(), o("div", {
			ref_key: "rootEl",
			ref: m,
			class: "chapterlist"
		}, [s("button", {
			type: "button",
			class: _(["chapterlist__btn player__iconbtn", { "is-active": t.open }]),
			"aria-label": M(l)("player.chapters"),
			"aria-haspopup": "dialog",
			"aria-expanded": t.open,
			onClick: f
		}, [u(Y, { name: "list" })], 10, x6), t.open ? (S(), o("div", {
			key: 0,
			ref_key: "panelEl",
			ref: h,
			class: "chapterlist__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": M(l)("player.chapterList"),
			tabindex: "-1"
		}, [s("div", C6, [s("h3", w6, k(M(l)("player.chapters")), 1), u(Eh, {
			name: "x",
			label: M(l)("common.close"),
			size: "sm",
			onClick: d
		}, null, 8, ["label"])]), p.value.length > 0 ? (S(), o("ul", {
			key: 0,
			class: "chapterlist__list",
			role: "listbox",
			"aria-label": M(l)("player.chapterList")
		}, [(S(!0), o(e, null, w(p.value, (e) => (S(), o("li", {
			key: e.index,
			class: "chapterlist__item",
			role: "option",
			"aria-selected": !1
		}, [s("button", {
			type: "button",
			class: "chapterlist__row",
			onClick: (t) => function(e) {
				c("seek", e.start), d();
			}(e.chapter)
		}, [
			s("span", eb, k(e.index), 1),
			s("span", tb, k(e.label), 1),
			s("span", nb, [s("span", rb, k(e.startLabel), 1), e.durationLabel ? (S(), o("span", ib, "· " + k(e.durationLabel), 1)) : a("", !0)])
		], 8, E6)]))), 128))], 8, T6)) : (S(), o("p", ab, k(M(l)("player.noChapters")), 1))], 8, S6)) : a("", !0)], 512));
	}
}), [["__scopeId", "data-v-7c82401b"]]), sb = {
	key: 0,
	class: "marker-timeline__ad-badge",
	"aria-live": "polite"
}, cb = { class: "marker-timeline__ticks" }, lb = [
	"title",
	"aria-label",
	"onClick"
], ub = { class: "marker-timeline__tooltip" }, db = { class: "marker-timeline__tooltip-label" }, fb = { class: "marker-timeline__tooltip-time numeric" }, pb = ["onClick"], mb = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "MarkerTimeline",
	props: {
		position: {},
		duration: {},
		markers: {}
	},
	emits: ["seek", "similar"],
	setup(t, { emit: n }) {
		let i = t, c = n, { t: u } = J();
		function d(e) {
			return e / 1e3;
		}
		let f = {
			intro: "var(--marker-intro, #3b82f6)",
			outro: "var(--marker-outro, #f97316)",
			credits: "var(--marker-credits, #a855f7)",
			ad: "var(--marker-ad, #ef4444)"
		}, p = r(() => i.duration <= 0 || !i.markers || i.markers.length === 0 ? [] : i.markers.filter((e) => {
			let t = d(e.startMs);
			return t > 0 && t < i.duration;
		}).map((e) => ({
			...e,
			startSec: d(e.startMs),
			endSec: d(e.endMs),
			ratio: d(e.startMs) / i.duration,
			color: function(e) {
				return f[e];
			}(e.type),
			isAd: e.type === "ad"
		}))), m = r(() => i.markers ? i.markers.find((e) => e.type === "ad" && i.position >= d(e.startMs) && i.position <= d(e.endMs)) ?? null : null), h = r(() => m.value !== null), g = r(() => m.value?.label ?? "Ad");
		return (t, n) => p.value.length > 0 ? (S(), o("div", {
			key: 0,
			class: _(["marker-timeline", { "is-ad-active": h.value }]),
			"aria-label": "Marker timeline"
		}, [h.value ? (S(), o("div", sb, [n[0] ||= s("svg", {
			width: "12",
			height: "12",
			viewBox: "0 0 24 24",
			fill: "none",
			stroke: "currentColor",
			"stroke-width": "2.5",
			"aria-hidden": "true"
		}, [s("polygon", { points: "5,3 19,12 5,21" })], -1), l(" " + k(g.value), 1)])) : a("", !0), s("div", cb, [(S(!0), o(e, null, w(p.value, (e) => (S(), o("span", {
			key: e.id,
			class: "marker-timeline__cell",
			style: v({ insetInlineStart: `${e.ratio * 100}%` })
		}, [s("button", {
			type: "button",
			class: _(["marker-timeline__tick", { "is-ad": e.isAd }]),
			style: v({ "--tick-color": e.color }),
			title: `${e.label} — ${M(nm)(e.startSec)}`,
			"aria-label": `${e.label} at ${M(nm)(e.startSec)}`,
			onClick: V((t) => function(e) {
				c("seek", e.startSec);
			}(e), ["stop"])
		}, null, 14, lb), s("span", ub, [
			s("span", db, k(e.label), 1),
			s("span", fb, k(M(nm)(e.startSec)), 1),
			s("button", {
				type: "button",
				class: "marker-timeline__similar-btn",
				onClick: V((t) => function(e) {
					c("similar", e.type, e.startMs);
				}(e), ["stop"])
			}, k(M(u)("player.findSimilar")), 9, pb)
		])], 4))), 128))])], 2)) : a("", !0);
	}
}), [["__scopeId", "data-v-d241dee0"]]), hb = [
	"aria-label",
	"aria-expanded",
	"aria-controls",
	"onKeydown"
], gb = {
	key: 0,
	class: "sleep-timer__remaining numeric"
}, _b = ["aria-label"], vb = [
	"aria-selected",
	"tabindex",
	"onFocus",
	"onClick"
], yb = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SleepTimer",
	props: { onExpire: { type: Function } },
	setup(t, { expose: i }) {
		let c = t, { t: l } = J(), d = [
			5,
			15,
			30,
			45,
			60,
			90
		], f = r(() => [{
			value: 0,
			label: l("player.off")
		}, ...d.map((e) => ({
			value: e * 60,
			label: l("media.runtimeMinutes", { minutes: e })
		}))]), p = C(0), m = C(0), h = r(() => m.value > 0), v;
		function b() {
			v &&= (clearInterval(v), void 0);
		}
		function x(e) {
			p.value = e, e === 0 ? (b(), m.value = 0) : function(e) {
				b(), m.value = e, e <= 0 || (v = setInterval(() => {
					--m.value, m.value <= 0 && (b(), m.value = 0, c.onExpire());
				}, 1e3));
			}(e);
		}
		function T(e) {
			let t = Math.floor(e / 60), n = e % 60;
			return `${t}:${String(n).padStart(2, "0")}`;
		}
		let E = C(!1), D = C(null), O = C(null), A = C(null), j = C(0);
		function N() {
			h.value ? (x(0), E.value = !1) : E.value = !E.value;
		}
		function P() {
			return Array.from(A.value?.querySelectorAll("[role=\"option\"]") ?? []);
		}
		function F(e, t) {
			e.length !== 0 && e[(t % e.length + e.length) % e.length]?.focus();
		}
		function I() {
			let e = f.value.findIndex((e) => e.value === p.value);
			j.value = e >= 0 ? e : 0, E.value = !0;
		}
		function z(e) {
			E.value = !1, e && g(() => O.value?.focus());
		}
		function ee(e, t = !0) {
			x(e), E.value = !1, t && g(() => O.value?.focus());
		}
		function H(e) {
			let t = P();
			if (t.length !== 0) switch (e.key) {
				case "ArrowDown":
					e.preventDefault(), F(t, j.value + 1);
					break;
				case "ArrowUp":
					e.preventDefault(), F(t, j.value - 1);
					break;
				case "Home":
					e.preventDefault(), F(t, 0);
					break;
				case "End":
					e.preventDefault(), F(t, t.length - 1);
					break;
				case "Enter":
				case " ":
					e.preventDefault(), ee(f.value[j.value]?.value ?? 0);
					break;
				case "Escape":
					e.preventDefault(), e.stopPropagation(), z(!0);
					break;
				case "Tab": z(!1);
			}
		}
		function U(e) {
			D.value && e.target instanceof Node && !D.value.contains(e.target) && z(!1);
		}
		return L(E, (e) => {
			typeof document < "u" && (e ? (document.addEventListener("pointerdown", U, !0), g(() => F(P(), j.value))) : document.removeEventListener("pointerdown", U, !0));
		}), y(() => {
			b(), typeof document < "u" && document.removeEventListener("pointerdown", U, !0);
		}), i({ toggleOpen: N }), (t, r) => (S(), o("div", {
			ref_key: "rootEl",
			ref: D,
			class: _(["sleep-timer", { "is-active": h.value }])
		}, [s("button", {
			ref_key: "triggerEl",
			ref: O,
			type: "button",
			class: _(["sleep-timer__trigger", { "is-active": h.value }]),
			"aria-label": h.value ? M(l)("player.sleepTimerRemaining", { time: T(m.value) }) : M(l)("player.sleepTimer"),
			"aria-expanded": E.value,
			"aria-haspopup": "listbox",
			"aria-controls": E.value ? "sleep-timer-menu" : void 0,
			onClick: N,
			onKeydown: [B(V(I, ["prevent"]), ["down"]), B(V(I, ["prevent"]), ["up"])]
		}, [u(Y, { name: "moon" }), h.value ? (S(), o("span", gb, k(T(m.value)), 1)) : a("", !0)], 42, hb), u(n, { name: "dropdown" }, {
			default: R(() => [E.value ? (S(), o("ul", {
				key: 0,
				ref_key: "menuEl",
				ref: A,
				id: "sleep-timer-menu",
				class: "sleep-timer__menu",
				role: "listbox",
				"aria-label": M(l)("player.sleepTimer"),
				onKeydown: H
			}, [(S(!0), o(e, null, w(f.value, (e, t) => (S(), o("li", {
				key: e.value,
				class: _(["sleep-timer__option", { "is-selected": p.value === e.value }]),
				role: "option",
				"aria-selected": p.value === e.value,
				tabindex: j.value === t ? 0 : -1,
				onFocus: (e) => function(e) {
					j.value = e;
				}(t),
				onClick: (t) => ee(e.value)
			}, k(e.label), 43, vb))), 128))], 40, _b)) : a("", !0)]),
			_: 1
		})], 2));
	}
}), [["__scopeId", "data-v-8fd9146b"]]), bb = "/api/v1/cast/devices", xb = "/api/v1/roku/devices", Sb = "/api/v1/airplay/devices", Cb = "/api/v1/dlna/renderers", wb = class extends Error {
	constructor(e) {
		super(`Cast envelope missing its device array: ${e}`), this.name = "MalformedCastEnvelopeError";
	}
};
function Tb(e) {
	return new da({ baseUrl: e });
}
function Eb(e) {
	return "/" + encodeURIComponent(e);
}
function e8(e, t, n) {
	if (Array.isArray(e)) return e;
	let r = e?.[t];
	if (!Array.isArray(r)) throw new wb(n);
	return r;
}
function t8(e) {
	return typeof e == "string" && e !== "";
}
function n8(e, t) {
	return e8(e, "devices", t).filter((e) => {
		let t = e;
		return !!t && t8(t.device_id) && t8(t.name);
	}).map((e) => {
		let t = {
			device_id: e.device_id,
			name: e.name
		};
		return typeof e.host == "string" && (t.host = e.host), typeof e.port == "number" && (t.port = e.port), typeof e.model == "string" && (t.model = e.model), typeof e.address == "string" && (t.address = e.address), t;
	});
}
async function r8(e, t) {
	return n8(await Tb(e).get(bb, void 0, t), bb);
}
async function i8(e, t) {
	return n8(await Tb(e).get(xb, void 0, t), xb);
}
async function a8(e, t) {
	return e8(await Tb(e).get(Sb, void 0, t), "devices", Sb).filter((e) => {
		let t = e;
		return !!t && t8(t.device_id) && t8(t.name);
	}).map((e) => {
		let t = {
			device_id: e.device_id,
			name: e.name
		};
		return typeof e.host == "string" && (t.host = e.host), typeof e.port == "number" && (t.port = e.port), typeof e.model == "string" && (t.model = e.model), t;
	});
}
async function o8(e, t) {
	return e8(await Tb(e).get(Cb, void 0, t), "renderers", Cb).filter((e) => {
		let t = e;
		return !!t && t8(t.udn) && t8(t.friendly_name);
	}).map((e) => {
		let t = {
			id: e.udn,
			name: e.friendly_name,
			has_active_session: e.has_active_session === !0
		};
		return typeof e.session_state == "string" && (t.session_state = e.session_state), typeof e.session_position == "number" && (t.session_position = e.session_position), t;
	});
}
async function s8(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), m8(await Tb(e).post(`${bb}${Eb(t)}/cast`, i, r));
}
async function c8(e, t) {
	await Tb(e).post(`${bb}${Eb(t)}/stop`, {}, void 0);
}
async function l8(e, t, n, r) {
	let i = {
		media_url: n.mediaUrl,
		title: n.title ?? ""
	};
	return n.mimeType !== void 0 && (i.mime_type = n.mimeType), n.thumbnail !== void 0 && (i.thumbnail = n.thumbnail), m8(await Tb(e).post(`${xb}${Eb(t)}/send`, i, r));
}
async function u8(e, t, n, r) {
	let i = { audio_url: n.audioUrl };
	return n.contentType !== void 0 && (i.content_type = n.contentType), n.durationSeconds !== void 0 && (i.duration = Math.max(0, Math.floor(n.durationSeconds))), m8(await Tb(e).post(`${Sb}${Eb(t)}/stream`, i, r));
}
async function d8(e, t) {
	await Tb(e).post(`${Sb}${Eb(t)}/stop`, {}, void 0);
}
async function f8(e, t, n, r) {
	let i = {
		media_item_id: n.mediaItemId,
		uri: n.uri
	};
	return n.metadata !== void 0 && (i.metadata = n.metadata), m8(await Tb(e).post(`${Cb}${Eb(t)}/play`, i, r));
}
async function p8(e, t) {
	await Tb(e).post(`${Cb}${Eb(t)}/stop`, {}, void 0);
}
function m8(e) {
	let t = e ?? {};
	return {
		session_id: typeof t.session_id == "string" ? t.session_id : null,
		device_id: typeof t.device_id == "string" ? t.device_id : null,
		state: typeof t.state == "string" ? t.state : null
	};
}
// src/components/player/CastMenu.vue?vue&type=script&setup=true&lang.ts
var h8 = ["aria-label", "aria-expanded"], g8 = ["aria-label"], _8 = { class: "castmenu__head" }, v8 = { class: "castmenu__title" }, y8 = {
	key: 0,
	class: "castmenu__state"
}, b8 = {
	key: 1,
	class: "castmenu__state castmenu__state--failed"
}, x8 = {
	key: 2,
	class: "castmenu__state"
}, S8 = {
	key: 0,
	class: "castmenu__section"
}, C8 = { class: "castmenu__title castmenu__title--sub" }, w8 = { class: "castmenu__group" }, T8 = { class: "castmenu__name" }, E8 = [
	"disabled",
	"aria-label",
	"onClick"
], ex = {
	key: 1,
	class: "castmenu__section"
}, tx = { class: "castmenu__title castmenu__title--sub" }, nx = { class: "castmenu__group" }, rx = { class: "castmenu__name" }, ix = [
	"disabled",
	"aria-label",
	"onClick"
], ax = {
	key: 2,
	class: "castmenu__section"
}, ox = { class: "castmenu__title castmenu__title--sub" }, sx = { class: "castmenu__group" }, cx = { class: "castmenu__name" }, lx = [
	"disabled",
	"aria-label",
	"onClick"
], ux = {
	key: 3,
	class: "castmenu__section"
}, dx = { class: "castmenu__title castmenu__title--sub" }, fx = { class: "castmenu__group" }, px = { class: "castmenu__name" }, mx = {
	key: 0,
	class: "castmenu__badge"
}, hx = [
	"disabled",
	"aria-label",
	"onClick"
], gx = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "CastMenu",
	props: {
		apiBase: { default: "" },
		mediaUrl: {},
		mediaItemId: {},
		title: { default: "" },
		durationSeconds: { default: 0 },
		open: {
			type: Boolean,
			default: !1
		}
	},
	emits: ["update:open"],
	setup(t, { emit: n }) {
		let i = t, c = n, { t: l } = J(), d = vo(), p = f("phlixConfig", null), m = C(null), h = C(null), g = C(!1), v = C(!1), b = C(!1), x = C([]), T = C([]), E = C([]), D = C([]), O = C([]), j = C(null), N = r(() => x.value.length + T.value.length + E.value.length + D.value.length), P = (e, t) => `${e}:${t}`;
		function F(e, t) {
			return O.value.includes(P(e, t)) ? !0 : e === "dlna" && D.value.some((e) => e.id === t && e.has_active_session);
		}
		async function I() {
			g.value = !0, b.value = !1;
			let [e, t, n, r] = await Promise.allSettled([
				r8(i.apiBase),
				i8(i.apiBase),
				a8(i.apiBase),
				o8(i.apiBase)
			]);
			x.value = e.status === "fulfilled" ? e.value : [], T.value = t.status === "fulfilled" ? t.value : [], E.value = n.status === "fulfilled" ? n.value : [], D.value = r.status === "fulfilled" ? r.value : [], b.value = [
				e,
				t,
				n,
				r
			].every((e) => e.status === "rejected"), g.value = !1, v.value = !0;
		}
		L(() => i.open, (e) => {
			e && !g.value && (b.value || !v.value) && I();
		}, { immediate: !0 });
		function R(e) {
			c("update:open", e);
		}
		function z() {
			R(!1);
		}
		async function B(e, t, n) {
			if (j.value !== null) return;
			let r = P(e, t), a = F(e, t);
			j.value = r;
			try {
				if (a) {
					if (e === "cast") await c8(i.apiBase, t);
					else if (e === "airplay") await d8(i.apiBase, t);
					else {
						await p8(i.apiBase, t);
						let e = D.value.find((e) => e.id === t);
						e && (e.has_active_session = !1);
					}
					O.value = O.value.filter((e) => e !== r);
				} else {
					if (e === "cast") await s8(i.apiBase, t, {
						mediaUrl: i.mediaUrl,
						title: i.title,
						durationSeconds: i.durationSeconds > 0 ? i.durationSeconds : void 0
					});
					else if (e === "roku") await l8(i.apiBase, t, {
						mediaUrl: i.mediaUrl,
						title: i.title
					});
					else if (e === "airplay") await u8(i.apiBase, t, {
						audioUrl: i.mediaUrl,
						durationSeconds: i.durationSeconds > 0 ? i.durationSeconds : void 0
					});
					else {
						await f8(i.apiBase, t, {
							mediaItemId: i.mediaItemId,
							uri: i.mediaUrl
						});
						let e = D.value.find((e) => e.id === t);
						e && (e.has_active_session = !0);
					}
					e !== "roku" && !O.value.includes(r) && (O.value = [...O.value, r]), d.show({
						message: l("player.castStarted", { device: n }),
						tone: "info",
						duration: 3e3
					});
				}
			} catch (e) {
				d.error(fs(e, l(a ? "player.castStopFailed" : "player.castStartFailed"), p?.locale ?? null));
			} finally {
				j.value = null;
			}
		}
		yg(h, A(i, "open"), {
			lockScroll: !1,
			onEscape: () => (z(), !0)
		});
		function V(e) {
			m.value && !m.value.contains(e.target) && z();
		}
		return L(() => i.open, (e) => {
			typeof document < "u" && (e ? document.addEventListener("pointerdown", V, !0) : document.removeEventListener("pointerdown", V, !0));
		}, { immediate: !0 }), y(() => {
			typeof document < "u" && document.removeEventListener("pointerdown", V, !0);
		}), (n, r) => (S(), o("div", {
			ref_key: "rootEl",
			ref: m,
			class: "castmenu"
		}, [s("button", {
			type: "button",
			class: _(["castmenu__btn", { "is-active": O.value.length > 0 }]),
			"aria-label": M(l)("player.castButton"),
			"aria-haspopup": "dialog",
			"aria-expanded": t.open,
			onClick: r[0] ||= (e) => R(!t.open)
		}, [u(Y, { name: "cast" })], 10, h8), t.open ? (S(), o("div", {
			key: 0,
			ref_key: "panelEl",
			ref: h,
			class: "castmenu__panel",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": M(l)("player.castMenuTitle"),
			tabindex: "-1"
		}, [s("div", _8, [s("h3", v8, k(M(l)("player.castMenuTitle")), 1), u(Eh, {
			name: "x",
			label: M(l)("common.close"),
			size: "sm",
			onClick: z
		}, null, 8, ["label"])]), g.value ? (S(), o("p", y8, k(M(l)("player.castSearching")), 1)) : b.value ? (S(), o("p", b8, k(M(l)("player.castLoadFailed")), 1)) : v.value && N.value === 0 ? (S(), o("p", x8, k(M(l)("player.castNoneFound")), 1)) : v.value ? (S(), o(e, { key: 3 }, [
			x.value.length ? (S(), o("section", S8, [s("h4", C8, k(M(l)("player.castFamilyChromecast")), 1), s("div", w8, [(S(!0), o(e, null, w(x.value, (e) => (S(), o("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [s("span", T8, k(e.name), 1), s("button", {
				type: "button",
				class: "castmenu__action",
				disabled: j.value !== null,
				"aria-label": `${F("cast", e.device_id) ? M(l)("player.castSendBack") : M(l)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => B("cast", e.device_id, e.name)
			}, k(F("cast", e.device_id) ? M(l)("player.castSendBack") : M(l)("player.castTakeOver")), 9, E8)]))), 128))])])) : a("", !0),
			E.value.length ? (S(), o("section", ex, [s("h4", tx, k(M(l)("player.castFamilyAirplay")), 1), s("div", nx, [(S(!0), o(e, null, w(E.value, (e) => (S(), o("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [s("span", rx, k(e.name), 1), s("button", {
				type: "button",
				class: "castmenu__action",
				disabled: j.value !== null,
				"aria-label": `${F("airplay", e.device_id) ? M(l)("player.castSendBack") : M(l)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => B("airplay", e.device_id, e.name)
			}, k(F("airplay", e.device_id) ? M(l)("player.castSendBack") : M(l)("player.castTakeOver")), 9, ix)]))), 128))])])) : a("", !0),
			T.value.length ? (S(), o("section", ax, [s("h4", ox, k(M(l)("player.castFamilyRoku")), 1), s("div", sx, [(S(!0), o(e, null, w(T.value, (e) => (S(), o("div", {
				key: e.device_id,
				class: "castmenu__row"
			}, [s("span", cx, k(e.name), 1), s("button", {
				type: "button",
				class: "castmenu__action",
				disabled: j.value !== null,
				"aria-label": `${M(l)("player.castTakeOver")}: ${e.name}`,
				onClick: (t) => B("roku", e.device_id, e.name)
			}, k(M(l)("player.castTakeOver")), 9, lx)]))), 128))])])) : a("", !0),
			D.value.length ? (S(), o("section", ux, [s("h4", dx, k(M(l)("player.castFamilyDlna")), 1), s("div", fx, [(S(!0), o(e, null, w(D.value, (e) => (S(), o("div", {
				key: e.id,
				class: "castmenu__row"
			}, [
				s("span", px, k(e.name), 1),
				F("dlna", e.id) ? (S(), o("span", mx, k(M(l)("player.castActiveSession")), 1)) : a("", !0),
				s("button", {
					type: "button",
					class: "castmenu__action",
					disabled: j.value !== null,
					"aria-label": `${F("dlna", e.id) ? M(l)("player.castSendBack") : M(l)("player.castTakeOver")}: ${e.name}`,
					onClick: (t) => B("dlna", e.id, e.name)
				}, k(F("dlna", e.id) ? M(l)("player.castSendBack") : M(l)("player.castTakeOver")), 9, hx)
			]))), 128))])])) : a("", !0)
		], 64)) : a("", !0)], 8, g8)) : a("", !0)], 512));
	}
}), [["__scopeId", "data-v-316376ae"]]), _x = {
	wsUrl: null,
	wsPath: null
}, vx = /^wss?:\/\/[^/?#@]+$/i, yx = /^\/[^?#]*$/;
function bx(e) {
	if (typeof e != "object" || !e) return _x;
	let t = e;
	if (typeof t.wsUrl != "string" || !vx.test(t.wsUrl)) return _x;
	let n = typeof t.wsPath == "string" && yx.test(t.wsPath) ? t.wsPath.replace(/\/+$/, "") : null;
	return {
		wsUrl: t.wsUrl,
		wsPath: n
	};
}
// node_modules/@phlix/syncplay/dist/phlix-syncplay.js
var Z = {
	GROUP_CREATE: "syncplay_group_create",
	GROUP_JOIN: "syncplay_group_join",
	GROUP_LEAVE: "syncplay_group_leave",
	GROUP_STATE: "syncplay_group_state",
	GROUP_LIST: "syncplay_group_list",
	PLAYBACK_PLAY: "syncplay_playback_play",
	PLAYBACK_PAUSE: "syncplay_playback_pause",
	PLAYBACK_SEEK: "syncplay_playback_seek",
	PLAYBACK_QUEUE: "syncplay_playback_queue",
	PLAYBACK_SYNC: "syncplay_playback_sync",
	CHAT: "syncplay_chat",
	TYPING: "syncplay_typing",
	HOST_TRANSFER: "syncplay_host_transfer",
	HOST_ELECT: "syncplay_host_elect",
	TIME_PING: "syncplay_time_ping",
	TIME_PONG: "syncplay_time_pong",
	TIME_SYNC: "syncplay_time_sync",
	ERROR: "syncplay_error",
	INFO: "syncplay_info"
}, xx = Object.freeze([
	Z.GROUP_CREATE,
	Z.GROUP_JOIN,
	Z.GROUP_LEAVE,
	Z.GROUP_STATE,
	Z.GROUP_LIST,
	Z.PLAYBACK_PLAY,
	Z.PLAYBACK_PAUSE,
	Z.PLAYBACK_SEEK,
	Z.PLAYBACK_QUEUE,
	Z.PLAYBACK_SYNC,
	Z.CHAT,
	Z.TYPING,
	Z.HOST_TRANSFER,
	Z.HOST_ELECT,
	Z.TIME_PING,
	Z.TIME_PONG,
	Z.TIME_SYNC,
	Z.ERROR,
	Z.INFO
]);
function Sx(e) {
	"@babel/helpers - typeof";
	return Sx = typeof Symbol == "function" && typeof Symbol.iterator == "symbol" ? function(e) {
		return typeof e;
	} : function(e) {
		return e && typeof Symbol == "function" && e.constructor === Symbol && e !== Symbol.prototype ? "symbol" : typeof e;
	}, Sx(e);
}
function Cx(e, t) {
	if (Sx(e) != "object" || !e) return e;
	var n;
	if (typeof Symbol < "u" && (n = e[Symbol.toPrimitive]) !== void 0) {
		var r = n.call(e, t || "default");
		if (Sx(r) != "object") return r;
		throw TypeError("@@toPrimitive must return a primitive value.");
	}
	return (t === "string" ? String : Number)(e);
}
function Q(e, t, n) {
	return (t = function(e) {
		var t = Cx(e, "string");
		return Sx(t) == "symbol" ? t : t + "";
	}(t)) in e ? Object.defineProperty(e, t, {
		value: n,
		enumerable: !0,
		configurable: !0,
		writable: !0
	}) : e[t] = n, e;
}
function wx(e, t) {
	var n = Object.keys(e);
	if (Object.getOwnPropertySymbols) {
		var r = Object.getOwnPropertySymbols(e);
		t && (r = r.filter(function(t) {
			return Object.getOwnPropertyDescriptor(e, t).enumerable;
		})), n.push.apply(n, r);
	}
	return n;
}
function Tx(e) {
	for (var t = 1; t < arguments.length; t++) {
		var n = arguments[t] == null ? {} : arguments[t];
		t % 2 ? wx(Object(n), !0).forEach(function(t) {
			Q(e, t, n[t]);
		}) : Object.getOwnPropertyDescriptors ? Object.defineProperties(e, Object.getOwnPropertyDescriptors(n)) : wx(Object(n)).forEach(function(t) {
			Object.defineProperty(e, t, Object.getOwnPropertyDescriptor(n, t));
		});
	}
	return e;
}
function Ex(e, t, n) {
	return Tx(Tx({}, t), {}, {
		type: e,
		protocol_version: 1,
		timestamp: n()
	});
}
function e5(e) {
	let t = e;
	if (typeof e == "string") try {
		t = JSON.parse(e);
	} catch {
		return null;
	}
	if (typeof t != "object" || !t || Array.isArray(t)) return null;
	let n = t;
	if (typeof n.type != "string") return null;
	let r = n.data, i = !("protocol_version" in n) && typeof r == "object" && r && !Array.isArray(r) ? (() => {
		let e = {};
		for (let t of Object.keys(n)) t !== "data" && Object.defineProperty(e, t, {
			value: n[t],
			enumerable: !0,
			writable: !0,
			configurable: !0
		});
		return Tx(Tx({}, r), e);
	})() : n;
	return t5(i), i;
}
function t5(e) {
	return typeof e.type == "string" && function(e) {
		return xx.includes(e);
	}(e.type);
}
var n5 = .1, r5 = .99, i5 = 1.01, a5 = class {
	constructor(e) {
		Q(this, "samples", []), Q(this, "driftRate", 1), Q(this, "now", void 0), Q(this, "samplesVersion", 0), Q(this, "cacheVersion", -1), Q(this, "cachedOffset", 0), Q(this, "cachedLatency", 0), Q(this, "cachedIsStable", !1), this.now = e;
	}
	addSample(e, t, n, r) {
		let i = r - e - (n - t);
		if (i < 0 || i > 1e3) return !1;
		let a = i / 2, o = t - e - Math.trunc(a);
		return this.samples.push({
			offset: o,
			rtt: i,
			timestamp: this.now() / 1e3
		}), this.samples.length > 10 && this.samples.shift(), this.samplesVersion++, this.updateDriftRate(), !0;
	}
	ensureWindowCache() {
		this.cacheVersion !== this.samplesVersion && (this.cachedOffset = this.computeOffset(), this.cachedLatency = this.computeLatency(), this.cachedIsStable = this.computeIsStable(), this.cacheVersion = this.samplesVersion);
	}
	getOffset() {
		return this.ensureWindowCache(), this.cachedOffset;
	}
	computeOffset() {
		if (this.samples.length === 0) return 0;
		let e = this.samples.slice(-5), t = 0, n = 0;
		for (let r of e) {
			let e = 1 / Math.max(1, r.rtt);
			t += r.offset * e, n += e;
		}
		return n === 0 ? 0 : Math.round(t / n);
	}
	getLatency() {
		return this.ensureWindowCache(), this.cachedLatency;
	}
	computeLatency() {
		if (this.samples.length === 0) return 0;
		let e = this.samples.slice(-5), t = 0;
		for (let n of e) t += n.rtt / 2;
		return Math.trunc(t / Math.max(1, e.length));
	}
	isStable() {
		return this.ensureWindowCache(), this.cachedIsStable;
	}
	computeIsStable() {
		if (this.samples.length < 5) return !1;
		let e = this.samples.slice(-5).map((e) => e.offset), t = e.reduce((e, t) => e + t, 0) / e.length, n = 0;
		for (let r of e) {
			let e = r - t;
			n += e * e;
		}
		return n / e.length < 50;
	}
	updateDriftRate() {
		if (this.samples.length < 2) return;
		let e = this.samples.slice(-5);
		if (e.length < 2) return;
		let t = e[0], n = e[e.length - 1], r = n.timestamp - t.timestamp;
		if (r <= 0) return;
		let i = (n.offset - t.offset) / r;
		this.driftRate = 1 + n5 * i / 1e3, this.driftRate = Math.min(i5, Math.max(r5, this.driftRate));
	}
	getDriftRate() {
		return this.driftRate;
	}
	getSampleCount() {
		return this.samples.length;
	}
	getSynchronizedTime(e) {
		return e + this.getOffset();
	}
	getAdjustedPosition(e, t, n) {
		let r = this.getSynchronizedTime(n);
		return e + Math.max(0, r - t) * this.driftRate;
	}
	reset() {
		this.samples = [], this.driftRate = 1, this.samplesVersion++;
	}
	getSampleAgeMs() {
		let e = this.samples[this.samples.length - 1];
		return e === void 0 ? null : Math.max(0, this.now() - e.timestamp * 1e3);
	}
	getStatus() {
		return {
			offset: this.getOffset(),
			latency: this.getLatency(),
			driftRate: this.driftRate,
			isStable: this.isStable(),
			sampleCount: this.samples.length
		};
	}
}, o5 = 3e4;
function s5(e, t) {
	if (e === null) return !0;
	let n = t - e;
	return !(n >= 0 && n <= 1e3);
}
function c5(e) {
	let { schedule: t, cancel: n, ping: r, now: i } = e;
	if (typeof t != "function" || typeof n != "function" || typeof r != "function" || typeof i != "function") throw TypeError("startPinger requires schedule, cancel, ping and now functions");
	let a = e.intervalMs ?? o5;
	if (!Number.isInteger(a) || a < 1) throw RangeError(`startPinger intervalMs must be an integer >= 1, got ${String(a)}`);
	let o = !1, s = null, c = null, l = () => {
		if (o) return;
		let e = Math.trunc(i());
		s5(c, e) && (c = e, r()), o || (s = t(l, a));
	};
	return l(), { stop() {
		if (o) return;
		o = !0;
		let e = s;
		s = null, e !== null && n(e);
	} };
}
var l5 = 250, u5 = 2e3, d5 = class e {
	constructor(t) {
		Q(this, "send", void 0), Q(this, "now", void 0), Q(this, "memberId", void 0), Q(this, "memberName", void 0), Q(this, "options", void 0), Q(this, "timeSync", void 0), Q(this, "seekThrottleMs", void 0), Q(this, "seekWindowOpen", !1), Q(this, "pendingSeek", null), Q(this, "seekFlushTimer", null), Q(this, "group", null), Q(this, "stateFoldStamp", null), Q(this, "intendsMembership", !0), Q(this, "destroyed", !1), Q(this, "lastPingSendTime", null), Q(this, "connectionEpoch", 0), Q(this, "pingEpoch", 0), Q(this, "consecutiveSyncRejections", 0), this.options = t, this.send = t.send, this.now = t.now, this.memberId = t.memberId, this.memberName = t.memberName ?? "Host", this.timeSync = new a5(t.now), this.seekThrottleMs = e.parseSeekThrottleMs(t.seekThrottleMs);
	}
	static parseSeekThrottleMs(e) {
		if (e === void 0) return l5;
		if (typeof e != "number" || !Number.isFinite(e) || e < 0 || e > 0x7fffffff) throw TypeError(`SyncPlayClient: seekThrottleMs must be a finite number in [0, 2147483647] (0 disables the seek coalescing throttle), got ${String(e)}`);
		return e;
	}
	static parsePasswordHash(e) {
		if (e !== void 0) {
			if (typeof e != "string" || !/^([0-9a-f]{64})$/.test(e)) throw TypeError(`SyncPlayClient: passwordHash must be undefined or 64 lowercase hex characters (unsalted SHA-256 hex; SPEC §4/§8.2, canonical form of the server gate SyncPlayManager::groupPasswordGate) — this library ships canonical form only: a present-but-malformed value is refused as a local fail-fast (stricter than the server, whose gate case-folds before matching) and is never shipped or coerced. Got a ${typeof e}.`);
			return e;
		}
	}
	static assertPosition(e, t) {
		if (typeof t != "number" || !Number.isFinite(t) || t < 0) throw TypeError(`SyncPlayClient: ${e} must be a finite number >= 0, got ${typeof t == "number" ? String(t) : typeof t}`);
	}
	getTimeSync() {
		return this.timeSync;
	}
	getGroup() {
		return this.group;
	}
	getMemberId() {
		return this.memberId;
	}
	isHost() {
		return this.group !== null && this.group.host_id === this.memberId;
	}
	adoptServerIdentity(e) {
		if (typeof e != "string" || e === "") throw TypeError("SyncPlayClient: adoptServerIdentity requires the server-stamped `your_id` as a non-empty string (SPEC §9.2 — it arrives via onState/onIdentityMismatch), got " + (typeof e == "string" ? "an empty string" : `a ${typeof e}`) + ".");
		return this.destroyed || e === this.memberId ? !1 : (this.memberId = e, !0);
	}
	getSynchronizedTime() {
		return this.timeSync.getSynchronizedTime(this.now());
	}
	isSyncReady() {
		return this.timeSync.getSampleCount() > 0;
	}
	createGroup(t, n) {
		let r = e.parsePasswordHash(n);
		if (this.destroyed) return;
		let i = {
			group_name: t,
			member_id: this.memberId,
			member_name: this.memberName
		};
		r !== void 0 && (i.password_hash = r), this.intendsMembership = !0, this.dispatch(Z.GROUP_CREATE, i);
	}
	joinGroup(t, n) {
		let r = e.parsePasswordHash(n);
		if (this.destroyed) return;
		let i = {
			group_id: t,
			member_id: this.memberId,
			member_name: this.memberName
		};
		r !== void 0 && (i.password_hash = r), this.intendsMembership = !0, this.dispatch(Z.GROUP_JOIN, i);
	}
	leaveGroup() {
		if (this.group === null) return !1;
		this.cancelSeekCoalescing();
		let e = this.group.group_id;
		return this.group = null, this.intendsMembership = !1, this.dispatch(Z.GROUP_LEAVE, {
			group_id: e,
			member_id: this.memberId
		}), !0;
	}
	sendPlay(t) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(Z.PLAYBACK_PLAY, Tx({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	sendPause(t) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(Z.PLAYBACK_PAUSE, Tx({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	sendSeek(t, n) {
		return e.assertPosition("fromPosition", t), e.assertPosition("toPosition", n), this.group === null ? !1 : this.seekWindowOpen ? (this.pendingSeek = {
			from: t,
			to: n
		}, !0) : (this.dispatchSeek(t, n), this.seekThrottleMs > 0 && !this.seekWindowOpen && this.openSeekWindow(), !0);
	}
	seekTo(t) {
		if (e.assertPosition("toPosition", t), this.group === null) return !1;
		let n = this.group.playback_position;
		return !Number.isFinite(n) || n < 0 ? !1 : this.sendSeek(n, t);
	}
	dispatchSeek(e, t) {
		this.group !== null && this.dispatch(Z.PLAYBACK_SEEK, Tx({
			group_id: this.group.group_id,
			member_id: this.memberId,
			from_position: e,
			to_position: t
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {}));
	}
	openSeekWindow() {
		this.seekWindowOpen = !0, this.seekFlushTimer = setTimeout(() => {
			try {
				this.closeSeekWindow();
			} catch {
				try {
					var e, t;
					(e = (t = this.options).onFrameDropped) == null || e.call(t, "send-failed", null);
				} catch {}
			}
		}, this.seekThrottleMs);
	}
	closeSeekWindow() {
		this.seekWindowOpen = !1, this.seekFlushTimer = null;
		let e = this.pendingSeek;
		e !== null && (this.pendingSeek = null, this.group !== null && (this.dispatchSeek(e.from, e.to), !this.destroyed && this.group !== null && this.seekThrottleMs > 0 && !this.seekWindowOpen && this.openSeekWindow()));
	}
	cancelSeekCoalescing() {
		this.pendingSeek = null, this.seekFlushTimer !== null && (clearTimeout(this.seekFlushTimer), this.seekFlushTimer = null), this.seekWindowOpen = !1;
	}
	reportPosition(t, n) {
		return e.assertPosition("position", t), this.group !== null && (this.dispatch(Z.PLAYBACK_SYNC, Tx({
			group_id: this.group.group_id,
			member_id: this.memberId,
			position: t,
			is_playing: n
		}, this.isSyncReady() ? { server_time: this.getSynchronizedTime() } : {})), !0);
	}
	listGroups() {
		return !this.destroyed && (this.dispatch(Z.GROUP_LIST, {}), !0);
	}
	sendQueue(e) {
		if (!Array.isArray(e)) throw TypeError("SyncPlayClient: queue must be an array");
		let t = [];
		for (let n of e) {
			if (typeof n != "object" || !n || typeof n.media_id != "string") throw TypeError("SyncPlayClient: every queue item needs a string media_id");
			let e = { media_id: n.media_id };
			n.media_info !== void 0 && (e.media_info = n.media_info), t.push(e);
		}
		return this.group !== null && (this.dispatch(Z.PLAYBACK_QUEUE, {
			group_id: this.group.group_id,
			queue: t
		}), !0);
	}
	transferHost(e) {
		if (typeof e != "string" || e === "") throw TypeError("SyncPlayClient: newHostId must be a non-empty string");
		return this.group !== null && (this.dispatch(Z.HOST_TRANSFER, {
			group_id: this.group.group_id,
			current_host_id: this.memberId,
			new_host_id: e
		}), !0);
	}
	sendChat(e) {
		return this.group !== null && (this.dispatch(Z.CHAT, {
			group_id: this.group.group_id,
			member_id: this.memberId,
			message: e
		}), !0);
	}
	sendTyping(e) {
		return this.group !== null && (this.dispatch(Z.TYPING, {
			group_id: this.group.group_id,
			member_id: this.memberId,
			is_typing: e
		}), !0);
	}
	pingTime() {
		if (this.destroyed) return;
		let e = Math.trunc(this.now());
		s5(this.lastPingSendTime, e) && (this.lastPingSendTime = e, this.pingEpoch = this.connectionEpoch, this.dispatch(Z.TIME_PING, { client_time: e }));
	}
	onDisconnect() {
		var e, t;
		this.destroyed || (this.cancelSeekCoalescing(), this.connectionEpoch += 1, this.timeSync.reset(), this.consecutiveSyncRejections = 0, this.group = null, this.lastPingSendTime = null, (e = (t = this.options).onDisconnect) == null || e.call(t));
	}
	destroy() {
		this.destroyed = !0, this.cancelSeekCoalescing(), this.timeSync.reset(), this.group = null, this.lastPingSendTime = null;
	}
	handleIncoming(e) {
		if (this.destroyed) return;
		let t = e5(e);
		if (t === null) {
			var n, r;
			(n = (r = this.options).onFrameDropped) == null || n.call(r, "undecodable", e);
			return;
		}
		if (!t5(t)) {
			var i, a;
			(i = (a = this.options).onUnknownFrame) == null || i.call(a, t);
			return;
		}
		let o = t;
		if ("protocol_version" in o) {
			let e = o.protocol_version;
			if (typeof e != "number" || !Number.isInteger(e) || e < 1 || e > 1) {
				var s, c;
				(s = (c = this.options).onFrameDropped) == null || s.call(c, "malformed", o);
				return;
			}
		}
		switch (o.type) {
			case Z.TIME_PONG:
				this.handleTimePong(o);
				break;
			case Z.GROUP_STATE:
				this.handleGroupState(o);
				break;
			case Z.PLAYBACK_PLAY:
				this.handlePlayback("play", o);
				break;
			case Z.PLAYBACK_PAUSE:
				this.handlePlayback("pause", o);
				break;
			case Z.PLAYBACK_SEEK:
				this.handleSeek(o);
				break;
			case Z.HOST_ELECT:
				this.handleHostElect(o);
				break;
			case Z.INFO:
				this.handleInfo(o);
				break;
			case Z.ERROR:
				this.handleError(o);
				break;
			case Z.TYPING:
				this.handleTyping(o);
				break;
			case Z.HOST_TRANSFER:
				this.handleHostTransfer(o);
				break;
			case Z.PLAYBACK_SYNC:
				this.handlePlaybackSync(o);
				break;
			case Z.TIME_SYNC:
				this.handleTimeSync(o);
				break;
			case Z.GROUP_LIST:
				this.handleGroupList(o);
				break;
			case Z.CHAT:
				this.handleChat(o);
				break;
			case Z.PLAYBACK_QUEUE:
				this.handlePlaybackQueueBroadcast(o);
				break;
			default:
				var l, u;
				(l = (u = this.options).onUnknownFrame) == null || l.call(u, o);
		}
	}
	handleTimePong(t) {
		let n = this.lastPingSendTime;
		if (n === null) return;
		let r = t, i = typeof r.client_time == "number" && Number.isFinite(r.client_time) ? r.client_time : null;
		if (i !== null && i !== n || this.pingEpoch !== this.connectionEpoch) return;
		let a = Math.trunc(this.now()), o = i ?? n;
		this.lastPingSendTime = null;
		let s = typeof r.server_time == "number" && Number.isFinite(r.server_time) ? e.pongServerTimeOrReject(o, r.server_time) : null;
		if (s === null) {
			var c, l;
			this.consecutiveSyncRejections += 1, (c = (l = this.options).onSyncDegraded) == null || c.call(l, this.consecutiveSyncRejections);
		} else if (this.timeSync.addSample(o, s, s, a)) {
			var u, d;
			this.consecutiveSyncRejections = 0, (u = (d = this.options).onSync) == null || u.call(d, {
				offset: this.timeSync.getOffset(),
				latency: this.timeSync.getLatency(),
				isStable: this.timeSync.isStable()
			});
		} else {
			var f, p;
			this.consecutiveSyncRejections += 1, (f = (p = this.options).onSyncDegraded) == null || f.call(p, this.consecutiveSyncRejections);
		}
	}
	static normalizeMembers(e, t) {
		return (Array.isArray(e) ? e.filter((e) => typeof e == "object" && !!e) : e && typeof e == "object" ? Object.entries(e).filter(([, e]) => typeof e == "object" && !!e).map(([e, t]) => Tx(Tx({}, t), {}, { id: e })) : []).map((e) => ({
			id: typeof e.id == "string" ? e.id : "",
			name: typeof e.name == "string" ? e.name : "",
			is_host: e.id === t,
			joined_at: typeof e.joined_at == "number" && Number.isFinite(e.joined_at) ? e.joined_at : 0
		}));
	}
	static freezeGroup(e) {
		for (let t of e.members) Object.freeze(t);
		if (Object.freeze(e.members), e.queue !== void 0) {
			for (let t of e.queue) Object.freeze(t);
			Object.freeze(e.queue);
		}
		return Object.freeze(e);
	}
	static foldHostId(t, n) {
		return e.freezeGroup(Tx(Tx({}, t), {}, {
			host_id: n,
			members: t.members.map((e) => Tx(Tx({}, e), {}, { is_host: e.id === n }))
		}));
	}
	static serverTimeToMs(e) {
		return e < 1e12 ? e * 1e3 : e;
	}
	static saneServerStamp(t) {
		if (!(typeof t != "number" || !Number.isFinite(t) || t < 1e3)) return t >= 1e12 || t >= 1e9 && t < 4e9 ? e.serverTimeToMs(t) : void 0;
	}
	static serverTimeOrNow(t, n) {
		return e.saneServerStamp(t) ?? n();
	}
	static pongServerTimeOrReject(t, n) {
		if (t >= 1e12 || t >= 1e9 && t < 4e9) {
			let t = e.serverTimeOrNow(n, () => NaN);
			return Number.isNaN(t) ? null : t;
		}
		return n;
	}
	static normalizeQueue(e) {
		if (Array.isArray(e)) return e.filter((e) => typeof e == "object" && !!e).map((e) => ({
			media_id: typeof e.media_id == "string" ? e.media_id : "",
			media_info: typeof e.media_info == "object" && e.media_info !== null ? e.media_info : void 0,
			added_at: typeof e.added_at == "number" && Number.isFinite(e.added_at) ? e.added_at : void 0,
			added_by: typeof e.added_by == "string" || e.added_by === null ? e.added_by : void 0
		}));
	}
	static normalizeNudge(t) {
		if (typeof t != "object" || !t) return;
		let n = t;
		return {
			drift_ms: e.finiteOrUndefined(n.drift_ms),
			direction: n.direction === "behind" || n.direction === "ahead" ? n.direction : void 0,
			suggested_rate: e.nudgeRateOrUndefined(n.suggested_rate),
			tolerance_ms: e.nonnegOrUndefined(n.tolerance_ms),
			cooldown_ms: e.nonnegOrUndefined(n.cooldown_ms)
		};
	}
	static strOr(e, t) {
		return typeof e == "string" ? e : t;
	}
	static strOrNull(e) {
		return typeof e == "string" ? e : null;
	}
	static finiteOr(e, t) {
		return typeof e == "number" && Number.isFinite(e) ? e : t;
	}
	static finiteOrUndefined(e) {
		return typeof e == "number" && Number.isFinite(e) ? e : void 0;
	}
	static nudgeRateOrUndefined(e) {
		if (!(typeof e != "number" || !Number.isFinite(e) || e < .9 || e > 1.1)) return e;
	}
	static nonnegOrUndefined(e) {
		if (!(typeof e != "number" || !Number.isFinite(e) || e < 0)) return e;
	}
	static nonnegOrNull(e) {
		return typeof e != "number" || !Number.isFinite(e) || e < 0 ? null : e;
	}
	positionOrDrop(e) {
		if (typeof e != "number" || !Number.isFinite(e) || e < 0) return null;
		let t = this.group?.current_media_duration;
		return typeof t == "number" && Number.isFinite(t) && t > 0 && e > t ? t : e;
	}
	static clampedPosition(t, n) {
		let r = e.finiteOr(t, 0);
		return r < 0 ? 0 : n !== null && n > 0 && r > n ? n : r;
	}
	static playbackState(e) {
		return e === "playing" || e === "paused" || e === "buffering" || e === "stopped" ? e : "stopped";
	}
	handleGroupState(t) {
		var n, r;
		if (!this.intendsMembership) {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", t);
			return;
		}
		let o = t, s = o.group;
		if (typeof s != "object" || !s) {
			var c, l;
			(c = (l = this.options).onFrameDropped) == null || c.call(l, "malformed", t);
			return;
		}
		if (typeof s.group_id != "string") {
			var u, d;
			(u = (d = this.options).onFrameDropped) == null || u.call(d, "malformed", t);
			return;
		}
		if (s.members === void 0) {
			var f, p;
			(f = (p = this.options).onFrameDropped) == null || f.call(p, "malformed", t);
			return;
		}
		let m = s.group_id, h = e.strOrNull(s.host_id), g = e.saneServerStamp(t.timestamp);
		if (g !== void 0 && this.stateFoldStamp !== null && this.stateFoldStamp.groupId === m && this.stateFoldStamp.stampMs - g > u5) {
			var _, v;
			(_ = (v = this.options).onFrameDropped) == null || _.call(v, "malformed", t);
			return;
		}
		this.group !== null && this.group.group_id !== m && this.cancelSeekCoalescing();
		let y = this.group, b = e.normalizeMembers(s.members, h), x = e.nonnegOrNull(s.current_media_duration);
		if (this.group = e.freezeGroup({
			group_id: m,
			group_name: e.strOr(s.group_name, ""),
			members: b,
			member_count: e.finiteOrUndefined(s.member_count),
			host_id: h,
			current_media_id: e.strOrNull(s.current_media_id),
			current_media_duration: x,
			playback_position: e.clampedPosition(s.playback_position, x),
			playback_state: e.playbackState(s.playback_state),
			queue: e.normalizeQueue(s.queue),
			created_at: e.finiteOrUndefined(s.created_at),
			last_activity_at: e.finiteOrUndefined(s.last_activity_at)
		}), g === void 0 ? this.stateFoldStamp !== null && this.stateFoldStamp.groupId !== m && (this.stateFoldStamp = null) : this.stateFoldStamp = {
			groupId: m,
			stampMs: g
		}, y !== null && y.group_id === m) {
			let e = new Set(b.map((e) => e.id));
			for (let t of y.members) if (!e.has(t.id)) {
				var S, C;
				(S = (C = this.options).onMemberLeft) == null || S.call(C, {
					id: t.id,
					name: t.name
				});
			}
		}
		(n = (r = this.options).onState) == null || n.call(r, this.group, typeof o.your_id == "string" ? o.your_id : void 0);
		let w = o.your_id;
		if (typeof w == "string" && w !== this.memberId) {
			var T, E;
			(T = (E = this.options).onIdentityMismatch) == null || T.call(E, w, this.memberId);
		}
	}
	handlePlayback(t, n) {
		var r, i;
		if (this.group === null) {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", n);
			return;
		}
		if ((typeof n.member_id == "string" ? n.member_id : void 0) === this.memberId) return;
		let s = this.positionOrDrop(n.position);
		if (s === null) {
			var c, l;
			(c = (l = this.options).onFrameDropped) == null || c.call(l, "malformed", n);
			return;
		}
		let u = e.serverTimeOrNow(n.server_time, () => this.getSynchronizedTime());
		(r = (i = this.options).onPlaybackCommand) == null || r.call(i, {
			type: t,
			position: s,
			serverTime: u
		});
	}
	handleSeek(t) {
		var n, r;
		if (this.group === null) {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", t);
			return;
		}
		if ((typeof t.member_id == "string" ? t.member_id : void 0) === this.memberId) return;
		let o = this.positionOrDrop(t.to_position);
		if (o === null) {
			var s, c;
			(s = (c = this.options).onFrameDropped) == null || s.call(c, "malformed", t);
			return;
		}
		let l = e.serverTimeOrNow(t.server_time, () => this.getSynchronizedTime());
		(n = (r = this.options).onPlaybackCommand) == null || n.call(r, {
			type: "seek",
			position: o,
			serverTime: l
		});
	}
	handleHostElect(t) {
		var n, r;
		let i = t, a = e.strOrNull(i.elected_id);
		if (this.group !== null) {
			let t = typeof i.elected_by == "string" && i.elected_by !== "" ? i.elected_by : null, n = this.group, r = t !== null && t !== this.memberId ? n.members.filter((e) => e.id !== t) : n.members;
			if (r.length !== n.members.length) {
				var o, s;
				let i = n.members.find((e) => e.id === t);
				if (n = Tx(Tx({}, n), {}, { members: r }), this.group = e.foldHostId(n, a), i !== void 0) {
					var c, l;
					(c = (l = this.options).onMemberLeft) == null || c.call(l, {
						id: i.id,
						name: i.name
					});
				}
				(o = (s = this.options).onHostChanged) == null || o.call(s, a);
				return;
			}
			if (a === n.host_id) return;
			this.group = e.foldHostId(n, a);
		}
		(n = (r = this.options).onHostChanged) == null || n.call(r, a);
	}
	handleInfo(e) {
		let t = e;
		if (this.group !== null && typeof t.member_id == "string" && typeof t.member_name == "string") {
			var n, r;
			(n = (r = this.options).onMemberJoined) == null || n.call(r, {
				id: t.member_id,
				name: t.member_name
			});
		}
		if (typeof t.message == "string") {
			var i, a;
			(i = (a = this.options).onInfo) == null || i.call(a, t.message);
		}
	}
	handleError(e) {
		var t, n;
		let r = e, i = typeof r.error_code == "string" ? r.error_code : typeof r.code == "string" ? r.code : "UNKNOWN", a = typeof r.message == "string" ? r.message : "Unknown error", o = typeof r.details == "object" && r.details !== null && !Array.isArray(r.details) ? r.details : void 0;
		(t = (n = this.options).onError) == null || t.call(n, i, a, o);
	}
	handleTyping(e) {
		var t, n;
		let r = e;
		if (typeof r.member_id != "string") {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", e);
			return;
		}
		let o = typeof r.is_typing == "boolean" && r.is_typing;
		(t = (n = this.options).onMemberTyping) == null || t.call(n, r.member_id, o);
	}
	handleChat(t) {
		var n, r;
		let i = t;
		if (typeof i.member_id != "string" || typeof i.message != "string") {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", t);
			return;
		}
		let s = typeof i.member_name == "string" ? i.member_name : "", c = e.saneServerStamp(t.timestamp);
		(n = (r = this.options).onChat) == null || n.call(r, i.member_id, s, i.message, c);
	}
	handlePlaybackQueueBroadcast(t) {
		var n, r;
		let i = this.group;
		if (i === null) {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", t);
			return;
		}
		let s = t, c = e.normalizeQueue(s.queue);
		if (c === void 0) {
			var l, u;
			(l = (u = this.options).onFrameDropped) == null || l.call(u, "malformed", t);
		} else this.group = e.freezeGroup(Tx(Tx({}, i), {}, { queue: c })), (n = (r = this.options).onQueueChanged) == null || n.call(r, c);
	}
	handleHostTransfer(t) {
		var n, r;
		let i = t;
		if (typeof i.current_host_id != "string" || typeof i.new_host_id != "string") {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", t);
		} else this.group !== null && (this.group = e.foldHostId(this.group, i.new_host_id)), (n = (r = this.options).onHostTransfer) == null || n.call(r, i.current_host_id, i.new_host_id);
	}
	handlePlaybackSync(t) {
		var n, r;
		if (this.group === null) {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", t);
			return;
		}
		if (typeof t.member_id != "string") {
			var o, s;
			(o = (s = this.options).onFrameDropped) == null || o.call(s, "malformed", t);
			return;
		}
		let c = t.member_id, l = this.positionOrDrop(t.position);
		if (l === null) {
			var u, d;
			(u = (d = this.options).onFrameDropped) == null || u.call(d, "malformed", t);
			return;
		}
		let f = typeof t.is_playing == "boolean" && t.is_playing, p = e.serverTimeOrNow(t.server_time, () => this.getSynchronizedTime()), m = e.normalizeNudge(t.nudge);
		if ((n = (r = this.options).onPlaybackSync) == null || n.call(r, c, l, f, p, m), m !== void 0) {
			var h, g;
			(h = (g = this.options).onNudge) == null || h.call(g, c, m);
		}
	}
	handleTimeSync(e) {
		var t, n;
		let r = e;
		if (typeof r.member_id != "string" || typeof r.group_id != "string" || !(typeof r.server_time == "number" && Number.isFinite(r.server_time)) || !(typeof r.offset_ms == "number" && Number.isFinite(r.offset_ms)) || !(typeof r.latency_ms == "number" && Number.isFinite(r.latency_ms)) || !(typeof r.drift_rate == "number" && Number.isFinite(r.drift_rate)) || typeof r.is_stable != "boolean") {
			var i, a;
			(i = (a = this.options).onFrameDropped) == null || i.call(a, "malformed", e);
		} else (t = (n = this.options).onTimeSync) == null || t.call(n, {
			memberId: r.member_id,
			groupId: r.group_id,
			serverTimeSec: r.server_time,
			offsetMs: r.offset_ms,
			latencyMs: r.latency_ms,
			driftRate: r.drift_rate,
			isStable: r.is_stable
		});
	}
	handleGroupList(t) {
		var n, r;
		let i = t.groups;
		if (!Array.isArray(i)) {
			var a, o;
			(a = (o = this.options).onFrameDropped) == null || a.call(o, "malformed", t);
			return;
		}
		let s = i.filter((e) => typeof e == "object" && !!e && typeof e.id == "string").map((t) => ({
			id: t.id,
			name: typeof t.name == "string" ? t.name : "",
			member_count: e.finiteOr(t.member_count, 0),
			has_password: typeof t.has_password == "boolean" && t.has_password,
			current_media: typeof t.current_media == "string" ? t.current_media : null,
			is_playing: typeof t.is_playing == "boolean" && t.is_playing
		}));
		(n = (r = this.options).onGroupList) == null || n.call(r, s);
	}
	dispatch(e, t) {
		this.send(Ex(e, t, this.now));
	}
};
// src/api/syncplay.ts
function f5(e, t = 0) {
	return typeof e == "number" && Number.isFinite(e) ? e : typeof e == "string" && e.trim() !== "" && Number.isFinite(Number(e)) ? Number(e) : t;
}
function p5(e) {
	return e / 1e3;
}
function m5(e) {
	let t = f5(e, 0);
	return (/* @__PURE__ */ new Date((t > 0 ? t : Date.now() / 1e3) * 1e3)).toISOString();
}
function h5(e) {
	return e.group_id ?? e.id ?? "";
}
function g5(e) {
	let t = e?.members;
	return t ? (Array.isArray(t) ? t : Object.entries(t).map(([e, t]) => ({
		id: e,
		...t
	}))).map((e) => ({
		id: e.id ?? "",
		name: typeof e.name == "string" && e.name !== "" ? e.name : null,
		role: e.is_host === !0 ? "owner" : "contributor",
		isOnline: !0,
		lastSeen: m5(e.joined_at)
	})) : [];
}
function _5(e) {
	switch (e.playback_state) {
		case "playing": return "playing";
		case "paused": return "paused";
		default: return e.is_playing === !0 ? "playing" : "waiting";
	}
}
function v5(e) {
	let t = e ?? {}, n = h5(t);
	return {
		id: n,
		name: t.group_name ?? t.name ?? "",
		isPublic: t.has_password !== !0,
		memberCount: f5(t.member_count, g5(t).length),
		roomId: n,
		hostUserId: t.host_id ?? void 0,
		createdAt: m5(t.created_at)
	};
}
function y5(e) {
	let t = e ?? {}, n = h5(t), r = _5(t);
	return {
		id: n,
		roomId: n,
		createdBy: t.host_id ?? "",
		createdAt: m5(t.created_at),
		state: r,
		currentMediaId: t.current_media_id ?? null,
		playbackPosition: p5(f5(t.playback_position)),
		playbackRate: +(r === "playing"),
		serverTime: f5(t.last_activity_at, Math.floor(Date.now() / 1e3)),
		lastSync: m5(t.last_activity_at),
		activeUsers: g5(t),
		roles: Object.fromEntries(g5(t).map((e) => [e.id, e.role]))
	};
}
var b5 = class {
	constructor(e) {
		ut(this, "client", void 0), this.client = new da({ baseUrl: e });
	}
	async createRoom(e) {
		return v5((await this.client.post("/api/v1/syncplay/groups", e)).group);
	}
	async joinRoom(e, t, n) {
		let r = {};
		t !== void 0 && t !== "" && (r.memberName = t), n !== void 0 && n !== "" && (r.password = n);
		let i = await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(e)}/join`, Object.keys(r).length > 0 ? r : void 0);
		return {
			room: v5(i.group),
			session: y5(i.group)
		};
	}
	async leaveRoom(e) {
		await this.client.post(`/api/v1/syncplay/groups/${encodeURIComponent(e)}/leave`);
	}
	async getState(e) {
		return y5((await this.client.get(`/api/v1/syncplay/groups/${encodeURIComponent(e)}`)).group);
	}
	async getMembers(e) {
		return g5((await this.client.get(`/api/v1/syncplay/groups/${encodeURIComponent(e)}`)).group);
	}
	async listGroups() {
		let e = await this.client.get("/api/v1/syncplay/groups");
		return Array.isArray(e.groups) ? e.groups.map(v5) : [];
	}
	async listPublicRooms() {
		return (await this.listGroups()).filter((e) => e.isPublic);
	}
};
function x5(e) {
	if (!(e instanceof K) || e.status !== 400) return !1;
	let t = e.body;
	if (typeof t != "object" || !t) return !1;
	let n = t;
	return n.error_code === "syncplay.invalid_password" || n.error === "Invalid password";
}
var S5 = null, C5 = null;
function w5(e) {
	return S5 && C5 === e || (S5 = new b5(e), C5 = e), S5;
}
var T5 = {
	log: () => {},
	warn: () => {},
	error: () => {}
}, E5 = null;
function e7(e) {
	E5 = e;
}
var t7 = null;
function n7(e) {
	t7 = e;
}
var r7 = null, i7 = null, a7 = 0, o7 = 5, s7 = 1e3, c7 = null;
function l7() {
	c7 !== null && (clearTimeout(c7), c7 = null);
}
var u7 = 0, d7 = !1, f7 = !1, p7 = null, m7 = null, h7 = !1;
function g7(e) {
	e !== h7 && (h7 = e, e && console.error("[phlix-ui] SyncPlay: watch group unavailable under cookie custody — the bearer subprotocol carrier can never exist while the session lives only in an HttpOnly cookie, so the :8097 dial goes out credential-free and a secret-configured server refuses it pre-101. Follow-on (needs server + contracts work): a short-lived WS ticket mint."), m7?.(e));
}
var _7 = () => {
	f7 && (T5.log("[SyncPlay] online wake — retrying the remembered room with a fresh budget"), S7());
}, v7 = () => {
	typeof document < "u" && document.visibilityState === "visible" && _7();
}, y7 = !1;
function b7(e) {
	y7 !== e && (typeof window < "u" && (e ? (window.addEventListener("online", _7), document.addEventListener("visibilitychange", v7)) : (window.removeEventListener("online", _7), document.removeEventListener("visibilitychange", v7))), y7 = e);
}
function x7(e) {
	f7 !== e && (f7 = e, b7(e), p7?.(e));
}
function S7() {
	if (!f7 || !i7) return !1;
	x7(!1), a7 = 0;
	try {
		s9(i7);
	} catch (e) {
		return T5.error("[SyncPlay] Wake retry refused by enforceSecureSockets — staying parked", e), x7(!0), !1;
	}
	return !0;
}
var $ = null, C7 = null, w7 = null, T7 = null, E7 = null;
function e9() {
	E7?.stop(), E7 = null;
}
var t9 = null;
function n9(e) {
	let t = typeof window > "u" ? _x : bx(window.__PHLIX__);
	if (t.wsUrl !== null) return `${t.wsUrl}${t.wsPath ?? ""}?room=${encodeURIComponent(e)}`;
	let n = typeof window < "u" ? window.location : null, r = n?.hostname ?? "localhost";
	return `${n?.protocol === "https:" ? "wss:" : "ws:"}//${r}:8097?room=${encodeURIComponent(e)}`;
}
function r9() {
	let e = function() {
		try {
			return ai().getAccessToken();
		} catch {
			return null;
		}
	}();
	return e ? ["bearer", e] : void 0;
}
var i9 = class extends Error {
	constructor(e, t) {
		super(e, t), this.name = "InsecureSocketError";
	}
};
function a9(e) {
	if ($) try {
		let t = JSON.parse(e.data);
		$.handleIncoming(t);
	} catch {
		u7++, d7 || (d7 = !0, T5.warn("[SyncPlay] Dropping malformed WebSocket frame (JSON parse failed); further parse failures this session are counted silently"));
	}
}
function o9(e) {
	if (!(e && e.target !== r7) && !f7) {
		if (r7 = null, e9(), $ && $.onDisconnect(), i7 && c7 === null && a7 < o7) {
			let e = s7 * 2 ** a7;
			a7++;
			let t = i7;
			T5.log(`[SyncPlay] WebSocket closed, reconnecting in ${e}ms (attempt ${a7})`), c7 = setTimeout(() => {
				if (c7 = null, !f7 && i7 === t) try {
					s9(t);
				} catch (e) {
					T5.error("[SyncPlay] Reconnect dial refused by enforceSecureSockets — parking the ladder", e), a7 = 0, $ = null, x7(!0);
				}
			}, e);
		} else a7 >= o7 && (T5.warn("[SyncPlay] Max reconnect attempts reached, giving up"), a7 = 0, $ = null, l7(), x7(!0));
	}
}
function s9(e, t, n, r) {
	let i = n9(e);
	if (function(e, t) {
		if (/^ws:/i.test(e) && typeof window < "u" && window.__PHLIX__?.enforceSecureSockets === !0) throw new i9(`[phlix-ui] ${t}: refusing the plaintext ws:// dial to ${e} — enforceSecureSockets is ON. To keep the guard AND the socket: serve the page over https: (the same-origin derivation then dials wss://), or pin a TLS endpoint with __PHLIX__.wsUrl='wss://host[:port]' (the R12-02 operator seam). To allow plaintext LAN dials again, set enforceSecureSockets: false (the default).`);
	}(i, "SyncPlay :8097 dial"), t && (t9 = t), r7 && i7 !== e) {
		let e = r7;
		e.onopen = null, e.onmessage = null, e.onclose = null, e.onerror = null, e.close(), $ = i7 = r7 = null, e9();
	}
	if (r7 && i7 === e) return;
	i7 = e;
	let a = n ?? C7 ?? `member_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`, o = r ?? w7 ?? "Anonymous";
	C7 = a, w7 = o, $ = new d5({
		send: (e) => {
			r7 && r7.readyState === WebSocket.OPEN && r7.send(function(e) {
				return JSON.stringify(e);
			}(e));
		},
		now: () => Date.now(),
		memberId: a,
		memberName: o,
		onPlaybackCommand: (e) => {
			t9 && t9({
				type: e.type,
				position: p5(e.position),
				roomId: i7 ?? void 0
			});
		},
		onPlaybackSync: (e, t, n, r, i) => {
			t9 && t9({
				type: n ? "play" : "pause",
				position: p5(t),
				roomId: i7 ?? void 0,
				serverTimeMs: r,
				...i?.suggested_rate === void 0 ? {} : { rate: i.suggested_rate }
			});
		},
		onNudge: (e, t) => {
			T5.log(`[SyncPlay] Server nudge for ${e}: rate=${t.suggested_rate ?? "n/a"} drift=${t.drift_ms ?? "n/a"}ms direction=${t.direction ?? "n/a"}`);
		},
		onDisconnect: () => {},
		onError: (e, t) => {
			T5.error(`[SyncPlay] Error: ${e} - ${t}`), E5?.(e, t), t7?.(e, t);
		},
		onInfo: (e) => {
			T5.log(`[SyncPlay] Info: ${e}`);
		}
	}), T5.log(`[SyncPlay] Opening WebSocket to ${i}`);
	let s = r9(), c;
	!s && ei(ai()) === "cookie" ? g7(!0) : h7 && g7(!1);
	try {
		c = new WebSocket(i, s);
	} catch (e) {
		T5.error("[SyncPlay] WebSocket constructor refused the handshake", e), o9();
		return;
	}
	r7 = c, c.onopen = () => {
		T5.log("[SyncPlay] WebSocket connected"), a7 = 0, $ && i7 && ($.joinGroup(i7, T7 ?? void 0), function(e) {
			e9(), E7 = c5({
				ping: () => e.pingTime(),
				now: () => Date.now(),
				schedule: (e, t) => setTimeout(e, t),
				cancel: (e) => clearTimeout(e),
				intervalMs: o5
			});
		}($));
	}, c.onmessage = a9, c.onclose = o9, c.onerror = (e) => {
		T5.error("[SyncPlay] WebSocket error", e);
	};
}
function c9() {
	if ($) {
		try {
			$.leaveGroup();
		} catch {}
		$.onDisconnect(), $ = null;
	}
	if (e9(), r7) {
		let e = r7;
		e.onopen = null, e.onmessage = null, e.onclose = null, e.onerror = null, e.close(), r7 = null;
	}
	i7 = null, a7 = 0, l7(), x7(!1), g7(!1), T7 = null;
}
function l9(e) {
	if (!$ || !r7 || r7.readyState !== WebSocket.OPEN) return !1;
	switch (e.type) {
		case "play": return $.sendPlay(e.position ?? 0), !0;
		case "pause": return $.sendPause(e.position ?? 0), !0;
		case "seek":
			if (e.position !== void 0) {
				let t = $.getGroup()?.playback_position;
				return typeof t != "number" || !Number.isFinite(t) || t < 0 ? !1 : $.sendSeek(t, e.position);
			}
			return !1;
		case "sync":
			if (e.position !== void 0) {
				let t = e.rate === void 0 ? $.getGroup()?.playback_state === "playing" : e.rate > 0;
				return $.reportPosition(e.position, t);
			}
			return !1;
	}
}
var u9 = !1, d9 = [
	0x428a2f98,
	0x71374491,
	0xb5c0fbcf,
	0xe9b5dba5,
	961987163,
	0x59f111f1,
	0x923f82a4,
	0xab1c5ed5,
	0xd807aa98,
	310598401,
	607225278,
	0x550c7dc3,
	0x72be5d74,
	0x80deb1fe,
	0x9bdc06a7,
	0xc19bf174,
	0xe49b69c1,
	0xefbe4786,
	0xfc19dc6,
	604807628,
	770255983,
	0x4a7484aa,
	0x5cb0a9dc,
	0x76f988da,
	0x983e5152,
	0xa831c66d,
	0xb00327c8,
	0xbf597fc7,
	0xc6e00bf3,
	0xd5a79147,
	0x6ca6351,
	338241895,
	666307205,
	773529912,
	0x4d2c6dfc,
	0x53380d13,
	0x650a7354,
	0x766a0abb,
	0x81c2c92e,
	0x92722c85,
	0xa2bfe8a1,
	0xa81a664b,
	0xc24b8b70,
	0xc76c51a3,
	0xd192e819,
	0xd6990624,
	0xf40e3585,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	0x4ed8aa4a,
	0x5b9cca4f,
	0x682e6ff3,
	0x748f82ee,
	0x78a5636f,
	0x84c87814,
	0x8cc70208,
	0x90befffa,
	0xa4506ceb,
	0xbef9a3f7,
	0xc67178f2
];
function f9(e, t) {
	return (e >>> t | e << 32 - t) >>> 0;
}
function p9(e) {
	let t = [];
	for (let n = 0; n < e.length; n += 1) {
		let r = e.codePointAt(n);
		r > 65535 && (n += 1), r < 128 ? t.push(r) : r < 2048 ? t.push(192 | r >>> 6, 128 | r & 63) : r < 65536 ? t.push(224 | r >>> 12, 128 | r >>> 6 & 63, 128 | r & 63) : t.push(240 | r >>> 18, 128 | r >>> 12 & 63, 128 | r >>> 6 & 63, 128 | r & 63);
	}
	return t;
}
function m9(e) {
	let t = p9(e), n = t.length * 8;
	for (t.push(128); t.length % 64 != 56;) t.push(0);
	let r = Math.floor(n / 4294967296), i = n % 4294967296;
	t.push(r >>> 24 & 255, r >>> 16 & 255, r >>> 8 & 255, r & 255, i >>> 24 & 255, i >>> 16 & 255, i >>> 8 & 255, i & 255);
	let a = 0x6a09e667, o = 0xbb67ae85, s = 0x3c6ef372, c = 0xa54ff53a, l = 0x510e527f, u = 0x9b05688c, d = 528734635, f = 0x5be0cd19, p = /* @__PURE__ */ new Int32Array(64);
	for (let e = 0; e < t.length; e += 64) {
		for (let n = 0; n < 16; n += 1) {
			let r = e + n * 4;
			p[n] = (t[r] << 24 | t[r + 1] << 16 | t[r + 2] << 8 | t[r + 3]) >>> 0;
		}
		for (let e = 16; e < 64; e += 1) {
			let t = (f9(p[e - 15], 7) ^ f9(p[e - 15], 18) ^ p[e - 15] >>> 3) >>> 0, n = (f9(p[e - 2], 17) ^ f9(p[e - 2], 19) ^ p[e - 2] >>> 10) >>> 0;
			p[e] = p[e - 16] + t + p[e - 7] + n >>> 0;
		}
		let n = a, r = o, i = s, m = c, h = l, g = u, _ = d, v = f;
		for (let e = 0; e < 64; e += 1) {
			let t = (f9(h, 6) ^ f9(h, 11) ^ f9(h, 25)) >>> 0, a = (h & g ^ ~h & _) >>> 0, o = v + t + a + d9[e] + p[e] >>> 0, s = ((f9(n, 2) ^ f9(n, 13) ^ f9(n, 22)) >>> 0) + ((n & r ^ n & i ^ r & i) >>> 0) >>> 0;
			v = _, _ = g, g = h, h = m + o >>> 0, m = i, i = r, r = n, n = o + s >>> 0;
		}
		a = a + n >>> 0, o = o + r >>> 0, s = s + i >>> 0, c = c + m >>> 0, l = l + h >>> 0, u = u + g >>> 0, d = d + _ >>> 0, f = f + v >>> 0;
	}
	return [
		a,
		o,
		s,
		c,
		l,
		u,
		d,
		f
	].map((e) => (e >>> 0).toString(16).padStart(8, "0")).join("");
}
function h9(e) {
	if (e === "") throw Error("hashGroupPassword: refusing to hash an empty password — omit the password_hash field instead");
	return m9(e);
}
function g9(e, t) {
	if (typeof e != "object" || !e || Array.isArray(e)) return null;
	let n = e[t];
	return typeof n == "string" && n !== "" ? n : null;
}
function _9(e, t, n) {
	if (e instanceof K) {
		let n = g9(e.body, "code");
		if (n !== null && ur(n)) return pr(n, t);
	}
	return e instanceof Error && e.message !== "" && console.error("[phlix-ui] unlocalized error detail:", e.message), n;
}
var v9 = .25;
function y9(e, t) {
	let n = t.position === void 0 ? {} : { playbackPosition: t.position };
	switch (t.type) {
		case "play": return {
			session: {
				...e,
				...n,
				state: "playing",
				playbackRate: t.rate ?? 1
			},
			reanchor: t.position !== void 0
		};
		case "pause": return {
			session: {
				...e,
				...n,
				state: "paused"
			},
			reanchor: t.position !== void 0
		};
		case "seek": return {
			session: {
				...e,
				...n
			},
			reanchor: t.position !== void 0
		};
		case "sync": return {
			session: {
				...e,
				...n,
				...t.rate === void 0 ? {} : { playbackRate: t.rate }
			},
			reanchor: t.position !== void 0
		};
		default: return {
			session: e,
			reanchor: !1
		};
	}
}
var b9 = .5;
function x9(e, t, n) {
	if (!e) return !0;
	switch (t) {
		case "play": return e.state !== "playing";
		case "pause": return e.state !== "paused";
		case "seek": return n === void 0 || Math.abs(e.playbackPosition - n) > b9;
		default: return !1;
	}
}
var S9 = 5e3;
function C9() {
	let e = Sa().user;
	if (e) {
		for (let t of [
			e.name,
			e.username,
			e.email
		]) if (typeof t == "string" && t.trim() !== "") return t.trim();
	}
}
var w9 = class extends Error {
	constructor(e) {
		super(`SyncPlay '${e}' command was not delivered to the group`), ut(this, "commandType", void 0), this.commandType = e, this.name = "SyncPlayCommandNotDeliveredError";
	}
}, T9 = H("phlix-syncplay", () => {
	let { t: e } = J(), t = f("phlixConfig", null), n = C(null), i = C(null), a = C(null), o = C([]), s = C(null), c = C(!1), l = C(!1);
	(function(e) {
		p7 = e;
	})((e) => {
		l.value = e;
	});
	let u = C(h7);
	(function(e) {
		m7 = e;
	})((e) => {
		u.value = e;
	});
	let d = C(u9), p = C(0), m = 0, h = C(null), g = null, _ = null;
	function v() {
		return Date.now() + (h.value ?? 0);
	}
	function y() {
		m = v();
	}
	function b(e) {
		if (e === void 0 || !Number.isFinite(e)) return;
		let t = e - Date.now(), n = h.value;
		if (n === null) {
			h.value = t;
			return;
		}
		let r = t - n;
		Math.abs(r) <= 500 ? h.value = n + r * v9 : h.value = t;
	}
	let x = r(() => i.value !== null), S = r(() => i.value ? i.value.state === "playing" || i.value.state === "paused" : !1), w = r(() => o.value.filter((e) => e.isOnline)), T = r(() => {
		let e = i.value;
		if (!e || e.state === "paused" || e.state === "waiting") return 0;
		let t = (v() - m) / 1e3, n = e.playbackPosition + t * e.playbackRate;
		return p.value - n;
	});
	function E() {
		let e = i.value;
		e ? e.state === "playing" && function(e) {
			$ && r7 && r7.readyState === WebSocket.OPEN && $.reportPosition(e.playbackPosition, e.playbackRate > 0);
		}({
			sessionId: e.id,
			playbackPosition: p.value * 1e3,
			playbackRate: e.playbackRate > 0 ? e.playbackRate : 1,
			serverTime: e.serverTime,
			timestamp: (/* @__PURE__ */ new Date()).toISOString()
		}) : D();
	}
	function D() {
		g !== null && (clearInterval(g), g = null);
	}
	function O(e, t, r, a, s) {
		let { room: c, session: l } = r;
		i.value = l, h.value = null, y(), n.value = {
			...n.value ?? {},
			...c,
			currentSession: l
		}, o.value = l.activeUsers, function(e, t, n, r, i) {
			a7 = 0, x7(!1), T7 = i ?? null, l7(), u7 = 0, d7 = !1, s9(e, t, n, r);
		}(t, (e) => {
			k(e);
		}, void 0, a, s), _ = e, n7(() => function() {
			let e = _;
			i.value && e && j(e).catch(() => {});
		}()), D(), g = setInterval(E, S9);
	}
	function k(e) {
		if (!i.value) return;
		b("serverTimeMs" in e ? e.serverTimeMs : void 0);
		let t = y9(i.value, e);
		t.reanchor && y(), i.value = t.session;
	}
	function A(t, n, r) {
		if (i.value) {
			if (!l9({
				type: n,
				position: r?.position === void 0 ? void 0 : r.position * 1e3,
				rate: r?.rate,
				issuedBy: i.value.createdBy,
				issuedAt: (/* @__PURE__ */ new Date()).toISOString()
			})) throw s.value = e("syncplay.commandNotDelivered"), new w9(n);
			if (i.value) {
				let e = y9(i.value, {
					type: n,
					position: r?.position,
					rate: r?.rate
				});
				e.reanchor && y(), i.value = e.session;
			}
		}
	}
	async function j(n) {
		if (i.value) try {
			let e = await w5(n).getState(i.value.id);
			i.value = e, y();
		} catch (n) {
			throw s.value = _9(n, t?.locale, e("syncplay.errorRefreshState")), n;
		}
	}
	return {
		currentRoom: n,
		currentSession: i,
		members: o,
		error: s,
		isLoading: c,
		reconnectExhausted: l,
		syncPlayCustodyStarved: u,
		hubRelayCustodyStarved: d,
		localPlaybackPosition: p,
		pendingPlayMedia: a,
		isInRoom: x,
		isSynced: S,
		onlineMembers: w,
		syncStatus: r(() => i.value ? i.value.state === "waiting" ? "re-syncing" : Math.abs(T.value) > 2 ? "outOfSync" : "synced" : "outOfSync"),
		driftAmount: T,
		serverClockOffsetMs: h,
		createAndJoinRoom: async function(r, i) {
			c.value = !0, s.value = null;
			let a = null;
			try {
				let e = w5(r), t = C9(), o = i.password !== void 0 && i.password.trim() !== "" ? i.password : void 0, s = o === void 0 ? void 0 : h9(o), c = await e.createRoom({
					name: i.name,
					...o === void 0 ? {} : { password: o },
					memberName: t
				});
				a = c.id;
				let l = await e.joinRoom(c.id, t, o);
				n.value = c, O(r, c.id, l, t, s);
			} catch (n) {
				if (s.value = _9(n, t?.locale, e("syncplay.errorCreate")), a !== null) try {
					await w5(r).leaveRoom(a);
				} catch {}
				throw n;
			} finally {
				c.value = !1;
			}
		},
		joinRoom: async function(n, r, i) {
			c.value = !0, s.value = null;
			try {
				let e = w5(n), t = C9(), a = i !== void 0 && i !== "" ? i : void 0, o = a === void 0 ? void 0 : h9(a);
				O(n, r, await e.joinRoom(r, t, a), t, o);
			} catch (n) {
				throw s.value = _9(n, t?.locale, e("syncplay.errorJoin")), n;
			} finally {
				c.value = !1;
			}
		},
		leaveRoom: async function(r) {
			if (n.value) {
				c.value = !0, s.value = null;
				try {
					let i = w5(r);
					try {
						await i.leaveRoom(n.value.id);
					} catch (n) {
						s.value = _9(n, t?.locale, e("syncplay.errorLeave"));
					}
				} finally {
					D(), c9(), n.value = null, i.value = null, o.value = [], p.value = 0, h.value = null, n7(null), _ = null, a.value = null, c.value = !1;
				}
			}
		},
		onRemoteStateUpdate: k,
		sendCommand: A,
		notifyTransportCommand: function(e, t, n) {
			let r = i.value;
			if (r && x9(r, t, n?.position)) try {
				A(e, t, n);
			} catch {}
		},
		refreshState: j,
		refreshMembers: async function(r) {
			if (n.value) try {
				let e = await w5(r).getMembers(n.value.id);
				o.value = e;
			} catch (n) {
				throw s.value = _9(n, t?.locale, e("syncplay.errorRefreshMembers")), n;
			}
		},
		clearError: function() {
			s.value = null;
		},
		retryRealtimeConnection: function() {
			return S7();
		},
		updateLocalPosition: function(e) {
			Object.is(p.value, e) || (p.value = e);
		},
		applyPendingPlayMedia: function(e) {
			a.value = e, i.value &&= {
				...i.value,
				currentMediaId: e.mediaId
			};
		},
		consumePendingPlayMedia: function() {
			a.value = null;
		}
	};
}), E9 = {
	key: 0,
	class: "syncplay-overlay"
}, eS = { class: "syncplay-overlay__badge" }, tS = { class: "syncplay-overlay__label" }, nS = { class: "syncplay-overlay__status-label" }, rS = {
	key: 0,
	class: "syncplay-overlay__reconnect",
	role: "alert"
}, iS = { class: "syncplay-overlay__reconnect-label" }, aS = { class: "syncplay-overlay__members" }, oS = { class: "syncplay-overlay__member-count" }, sS = { class: "syncplay-overlay__member-list" }, cS = { class: "syncplay-overlay__member-name" }, lS = {
	key: 0,
	class: "syncplay-overlay__member syncplay-overlay__member--more"
}, uS = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SyncPlayOverlay",
	props: { apiBase: {} },
	setup(t) {
		let n = t, { t: i } = J(), c = T9(), d = ma(), f = r(() => n.apiBase ?? d.value), p = r(() => c.currentRoom?.name ?? "SyncPlay"), m = r(() => c.onlineMembers.length), h = r(() => c.syncStatus), g = r(() => {
			switch (h.value) {
				case "synced": return i("syncplay.synced");
				case "re-syncing": return i("syncplay.reSyncing");
				default: return i("syncplay.outOfSync");
			}
		}), v = r(() => {
			switch (h.value) {
				case "synced": return "check";
				case "re-syncing": return "spinner";
				default: return "alert";
			}
		});
		async function y() {
			await c.leaveRoom(f.value);
		}
		function b() {
			c.retryRealtimeConnection();
		}
		return (t, n) => M(c).isInRoom ? (S(), o("div", E9, [
			s("div", eS, [u(Y, {
				name: "user",
				class: "syncplay-overlay__icon"
			}), s("span", tS, "SyncPlay: " + k(p.value), 1)]),
			s("div", { class: _(["syncplay-overlay__status", `syncplay-overlay__status--${h.value}`]) }, [u(Y, {
				name: v.value,
				class: "syncplay-overlay__status-icon"
			}, null, 8, ["name"]), s("span", nS, k(g.value), 1)], 2),
			M(c).reconnectExhausted ? (S(), o("div", rS, [
				u(Y, {
					name: "alert",
					class: "syncplay-overlay__reconnect-icon"
				}),
				s("span", iS, k(M(i)("syncplay.reconnectExhausted")), 1),
				u(yy, {
					variant: "ghost",
					size: "sm",
					onClick: b
				}, {
					default: R(() => [l(k(M(i)("common.retry")), 1)]),
					_: 1
				})
			])) : a("", !0),
			s("div", aS, [s("span", oS, [u(Y, { name: "user" }), l(" " + k(M(i)("syncplay.members", { count: m.value })), 1)]), s("ul", sS, [(S(!0), o(e, null, w(M(c).onlineMembers.slice(0, 5), (e) => (S(), o("li", {
				key: e.id,
				class: "syncplay-overlay__member"
			}, [n[0] ||= s("span", { class: "syncplay-overlay__member-dot" }, null, -1), s("span", cS, k(e.name ?? i("syncplay.unknownMember")), 1)]))), 128)), M(c).onlineMembers.length > 5 ? (S(), o("li", lS, k(M(i)("syncplay.moreMembers", { count: M(c).onlineMembers.length - 5 })), 1)) : a("", !0)])]),
			u(yy, {
				variant: "ghost",
				size: "sm",
				onClick: y
			}, {
				default: R(() => [l(k(M(i)("syncplay.leaveRoom")), 1)]),
				_: 1
			})
		])) : a("", !0);
	}
}), [["__scopeId", "data-v-a740c0ac"]]), dS = ["aria-label"], fS = ["aria-checked", "tabindex"], pS = ["aria-checked", "tabindex"], mS = {
	key: 0,
	class: "syncplay-modal__fields"
}, hS = { class: "syncplay-modal__field" }, gS = {
	class: "syncplay-modal__label",
	for: "room-name"
}, _S = ["placeholder"], vS = { class: "syncplay-modal__field" }, yS = {
	class: "syncplay-modal__label",
	for: "room-password"
}, bS = { class: "syncplay-modal__pw-wrap" }, xS = ["type"], SS = ["aria-label", "aria-pressed"], CS = {
	id: "room-password-optional",
	class: "syncplay-modal__hint"
}, wS = {
	key: 1,
	class: "syncplay-modal__fields"
}, TS = { class: "syncplay-modal__field" }, ES = {
	class: "syncplay-modal__label",
	for: "room-id"
}, eC = ["placeholder", "aria-describedby"], tC = {
	key: 0,
	id: "room-joining",
	class: "syncplay-modal__hint",
	"data-testid": "syncplay-joining-room"
}, nC = { class: "syncplay-modal__field" }, rC = {
	class: "syncplay-modal__label",
	for: "room-password"
}, iC = { class: "syncplay-modal__pw-wrap" }, aC = [
	"type",
	"required",
	"aria-describedby"
], oC = ["aria-label", "aria-pressed"], sC = {
	key: 0,
	id: "room-password-hint",
	class: "syncplay-modal__hint"
}, cC = {
	key: 2,
	class: "syncplay-modal__error",
	role: "alert"
}, lC = {
	key: 3,
	class: "syncplay-modal__rooms-error",
	role: "alert"
}, uC = {
	key: 4,
	class: "syncplay-modal__rooms"
}, dC = { class: "syncplay-modal__rooms-title" }, fC = { class: "syncplay-modal__rooms-list" }, pC = ["aria-pressed", "onClick"], mC = { class: "syncplay-modal__room-name" }, hC = { class: "syncplay-modal__room-count" }, gC = {
	key: 5,
	class: "syncplay-modal__rooms-empty",
	"data-testid": "syncplay-rooms-empty",
	role: "status"
}, _C = {
	key: 6,
	class: "syncplay-modal__loading",
	role: "status"
}, vC = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SyncPlayModal",
	props: {
		modelValue: { type: Boolean },
		apiBase: {},
		prefilledRoomId: {}
	},
	emits: ["update:modelValue", "joined"],
	setup(t, { emit: n }) {
		let c = t, d = n, { t: p } = J(), m = T9(), h = ma(), v = r(() => c.apiBase ?? h.value), y = C("create"), b = C(null), x = C(null);
		function T(e) {
			switch (e.key) {
				case "ArrowLeft":
				case "ArrowUp":
					e.preventDefault(), y.value = "create", b.value?.focus();
					break;
				case "ArrowRight":
				case "ArrowDown": e.preventDefault(), y.value = "join", x.value?.focus();
			}
		}
		let E = C(""), D = C(""), O = C(""), A = C(!1), j = C(!1), N = C(null), P = f("phlixConfig", null), B = C(!1), ee = C(null), H = C(!1), U = C([]), te = C(!1), ne = r(() => E.value.trim().length > 0), re = r(() => D.value.trim().length > 0 && (!j.value || O.value !== "")), ie = r(() => (y.value === "create" ? ne.value : re.value) && !B.value), ae = r(() => U.value.find((e) => e.id === D.value.trim()) ?? null);
		L(() => c.modelValue, async (e) => {
			e && (ee.value = null, H.value = !1, E.value = "", O.value = "", A.value = !1, j.value = !1, c.prefilledRoomId ? (D.value = c.prefilledRoomId, y.value = "join") : (D.value = "", y.value = "create"), await oe());
		});
		async function oe() {
			te.value = !0, H.value = !1;
			try {
				let e = new b5(v.value);
				U.value = await e.listGroups();
			} catch (e) {
				U.value = [], H.value = !0, console.error("[phlix-ui] SyncPlay room listing failed:", e instanceof Error ? e.message : e);
			} finally {
				te.value = !1;
			}
		}
		async function se() {
			if (ie.value) {
				B.value = !0, ee.value = null;
				try {
					y.value === "create" ? await m.createAndJoinRoom(v.value, {
						name: E.value.trim(),
						password: O.value
					}) : await m.joinRoom(v.value, D.value.trim(), O.value), m.currentRoom && d("joined", m.currentRoom), d("update:modelValue", !1);
				} catch (e) {
					y.value === "join" && x5(e) ? (j.value = !0, ee.value = pr("syncplay.invalid_password", P?.locale, null), g(() => N.value?.focus())) : ee.value = _9(e, P?.locale, y.value === "create" ? p("syncplay.errorCreate") : p("syncplay.errorJoin"));
				} finally {
					B.value = !1;
				}
			}
		}
		function ce() {
			d("update:modelValue", !1);
		}
		return (n, r) => (S(), i(hy, {
			"model-value": t.modelValue,
			title: M(p)("syncplay.title"),
			size: "md",
			"onUpdate:modelValue": r[8] ||= (e) => d("update:modelValue", e),
			onClose: ce
		}, {
			footer: R(() => [u(yy, {
				variant: "ghost",
				type: "button",
				onClick: ce
			}, {
				default: R(() => [l(k(M(p)("common.close")), 1)]),
				_: 1
			}), u(yy, {
				variant: "solid",
				type: "button",
				loading: B.value,
				disabled: !ie.value,
				onClick: se
			}, {
				default: R(() => [l(k(y.value === "create" ? M(p)("syncplay.createRoom") : M(p)("syncplay.joinRoom")), 1)]),
				_: 1
			}, 8, ["loading", "disabled"])]),
			default: R(() => [s("form", {
				class: "syncplay-modal",
				onSubmit: V(se, ["prevent"])
			}, [
				s("div", {
					class: "syncplay-modal__tabs",
					role: "radiogroup",
					"aria-label": M(p)("syncplay.modeSelect"),
					onKeydown: T
				}, [s("button", {
					ref_key: "createOptionEl",
					ref: b,
					type: "button",
					role: "radio",
					class: _(["syncplay-modal__tab", { "is-active": y.value === "create" }]),
					"aria-checked": y.value === "create",
					tabindex: y.value === "create" ? 0 : -1,
					onClick: r[0] ||= (e) => y.value = "create"
				}, k(M(p)("syncplay.createRoom")), 11, fS), s("button", {
					ref_key: "joinOptionEl",
					ref: x,
					type: "button",
					role: "radio",
					class: _(["syncplay-modal__tab", { "is-active": y.value === "join" }]),
					"aria-checked": y.value === "join",
					tabindex: y.value === "join" ? 0 : -1,
					onClick: r[1] ||= (e) => y.value = "join"
				}, k(M(p)("syncplay.joinRoom")), 11, pS)], 40, dS),
				y.value === "create" ? (S(), o("div", mS, [s("div", hS, [s("label", gS, k(M(p)("syncplay.roomName")), 1), z(s("input", {
					id: "room-name",
					"onUpdate:modelValue": r[2] ||= (e) => E.value = e,
					type: "text",
					class: "syncplay-modal__input",
					placeholder: M(p)("syncplay.roomNamePlaceholder"),
					autocomplete: "off"
				}, null, 8, _S), [[I, E.value]])]), s("div", vS, [
					s("label", yS, k(M(p)("syncplay.roomPassword")), 1),
					s("div", bS, [z(s("input", {
						id: "room-password",
						"onUpdate:modelValue": r[3] ||= (e) => O.value = e,
						type: A.value ? "text" : "password",
						class: "syncplay-modal__input",
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": "room-password-optional"
					}, null, 8, xS), [[F, O.value]]), s("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": A.value ? M(p)("auth.hidePassword") : M(p)("auth.showPassword"),
						"aria-pressed": A.value,
						onClick: r[4] ||= (e) => A.value = !A.value
					}, [u(Y, { name: A.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, SS)]),
					s("p", CS, k(M(p)("syncplay.passwordOptional")), 1)
				])])) : (S(), o("div", wS, [s("div", TS, [
					s("label", ES, k(M(p)("syncplay.roomId")), 1),
					z(s("input", {
						id: "room-id",
						"onUpdate:modelValue": r[5] ||= (e) => D.value = e,
						type: "text",
						class: "syncplay-modal__input",
						placeholder: M(p)("syncplay.roomIdPlaceholder"),
						autocomplete: "off",
						"aria-describedby": ae.value ? "room-joining" : void 0
					}, null, 8, eC), [[I, D.value]]),
					ae.value ? (S(), o("p", tC, k(M(p)("syncplay.joiningRoom", { name: ae.value.name })), 1)) : a("", !0)
				]), s("div", nC, [
					s("label", rC, k(M(p)("syncplay.roomPassword")), 1),
					s("div", iC, [z(s("input", {
						id: "room-password",
						ref_key: "passwordInputEl",
						ref: N,
						"onUpdate:modelValue": r[6] ||= (e) => O.value = e,
						type: A.value ? "text" : "password",
						class: "syncplay-modal__input",
						required: j.value,
						autocomplete: "off",
						spellcheck: "false",
						"aria-describedby": j.value ? "room-password-hint" : void 0
					}, null, 8, aC), [[F, O.value]]), s("button", {
						type: "button",
						class: "syncplay-modal__pw-toggle",
						"aria-label": A.value ? M(p)("auth.hidePassword") : M(p)("auth.showPassword"),
						"aria-pressed": A.value,
						onClick: r[7] ||= (e) => A.value = !A.value
					}, [u(Y, { name: A.value ? "eye-off" : "eye" }, null, 8, ["name"])], 8, oC)]),
					j.value ? (S(), o("p", sC, k(M(p)("syncplay.lockedRoomHint")), 1)) : a("", !0)
				])])),
				ee.value ? (S(), o("p", cC, k(ee.value), 1)) : a("", !0),
				y.value === "join" && H.value ? (S(), o("div", lC, [s("span", null, k(M(p)("syncplay.errorLoadRooms")), 1), s("button", {
					class: "syncplay-modal__rooms-retry",
					type: "button",
					onClick: oe
				}, k(M(p)("common.retry")), 1)])) : a("", !0),
				y.value === "join" && U.value.length > 0 ? (S(), o("div", uC, [s("h3", dC, k(M(p)("syncplay.availableRooms")), 1), s("ul", fC, [(S(!0), o(e, null, w(U.value, (e) => (S(), o("li", {
					key: e.id,
					class: "syncplay-modal__room"
				}, [s("button", {
					type: "button",
					class: _(["syncplay-modal__room-btn", { "is-selected": ae.value?.id === e.id }]),
					"aria-pressed": ae.value?.id === e.id ? "true" : "false",
					onClick: (t) => function(e) {
						y.value = "join", D.value = e.id, E.value = e.name, j.value = !e.isPublic;
					}(e)
				}, [
					u(Y, {
						name: "user",
						class: "syncplay-modal__room-icon"
					}),
					s("span", mC, k(e.name), 1),
					e.isPublic ? a("", !0) : (S(), i(Y, {
						key: 0,
						name: "lock",
						label: M(p)("syncplay.lockedRoom"),
						class: "syncplay-modal__room-lock"
					}, null, 8, ["label"])),
					s("span", hC, k(M(p)("syncplay.members", { count: e.memberCount })), 1)
				], 10, pC)]))), 128))])])) : a("", !0),
				y.value === "join" && !te.value && !H.value && U.value.length === 0 ? (S(), o("p", gC, k(M(p)("syncplay.noRooms")), 1)) : a("", !0),
				te.value ? (S(), o("div", _C, [u(Y, { name: "spinner" }), s("span", null, k(M(p)("common.loading")), 1)])) : a("", !0)
			], 32)]),
			_: 1
		}, 8, ["model-value", "title"]));
	}
}), [["__scopeId", "data-v-c7a67a5b"]]), yC = {
	key: 0,
	class: "syncplay-controls"
}, bC = ["aria-label"], xC = { class: "syncplay-controls__wait-label" }, SC = {
	key: 1,
	class: "syncplay-controls__reconnect",
	role: "alert"
}, CC = { class: "syncplay-controls__reconnect-label" }, wC = {
	key: 2,
	class: "syncplay-controls__reconnect syncplay-controls__custody",
	role: "alert"
}, TC = { class: "syncplay-controls__reconnect-label" }, EC = { class: "syncplay-controls__transport" }, ew = ["aria-label"], tw = ["aria-label"], nw = ["aria-label"], rw = { class: "syncplay-controls__status-label" }, iw = 10, aw = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "SyncPlayControls",
	props: {
		position: {},
		duration: {},
		isPlaying: { type: Boolean },
		isBuffering: { type: Boolean },
		apiBase: {}
	},
	emits: [
		"seek",
		"play",
		"pause"
	],
	setup(e, { emit: t }) {
		let n = e, i = t, { t: c } = J(), l = T9(), d = vo(), p = f("phlixConfig", null), m = ma(), h = r(() => n.apiBase ?? m.value);
		e7((e) => {
			d.error(pr(e, p?.locale, c("syncplay.commandRejected")));
		}), x(() => e7(null));
		let g = C(!1), v = r(() => g.value || l.syncStatus === "re-syncing");
		function y() {
			l.retryRealtimeConnection();
		}
		async function b() {
			if (l.isInRoom) try {
				await l.sendCommand(h.value, "play"), i("play");
			} catch {
				d.error(c("syncplay.commandFailed"));
			}
		}
		async function w() {
			if (l.isInRoom) try {
				await l.sendCommand(h.value, "pause"), i("pause");
			} catch {
				d.error(c("syncplay.commandFailed"));
			}
		}
		async function T() {
			n.isPlaying ? await w() : await b();
		}
		async function E(e) {
			if (l.isInRoom) try {
				await l.sendCommand(h.value, "seek", { position: e }), i("seek", e);
			} catch {
				d.error(c("syncplay.commandFailed"));
			}
		}
		async function D() {
			await E(Math.max(0, n.position - iw));
		}
		async function O() {
			await E(Math.min(n.duration, n.position + iw));
		}
		return L(() => l.syncStatus, (e) => {
			e === "re-syncing" ? g.value = !0 : g.value = !1;
		}), (t, n) => M(l).isInRoom ? (S(), o("div", yC, [
			v.value ? (S(), o("div", {
				key: 0,
				class: "syncplay-controls__wait",
				role: "status",
				"aria-label": M(c)("syncplay.waitingForMembers")
			}, [u(Y, {
				name: "spinner",
				class: "syncplay-controls__wait-icon"
			}), s("span", xC, k(M(c)("syncplay.waitingForMembers")), 1)], 8, bC)) : a("", !0),
			M(l).reconnectExhausted ? (S(), o("div", SC, [
				u(Y, {
					name: "alert",
					class: "syncplay-controls__reconnect-icon"
				}),
				s("span", CC, k(M(c)("syncplay.reconnectExhausted")), 1),
				s("button", {
					type: "button",
					class: "syncplay-controls__reconnect-retry",
					onClick: y
				}, k(M(c)("common.retry")), 1)
			])) : a("", !0),
			M(l).syncPlayCustodyStarved || M(l).hubRelayCustodyStarved ? (S(), o("div", wC, [u(Y, {
				name: "alert",
				class: "syncplay-controls__reconnect-icon"
			}), s("span", TC, k(M(c)("syncplay.cookieCustodyUnavailable")), 1)])) : a("", !0),
			s("div", EC, [
				s("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": M(c)("syncplay.rewind"),
					onClick: D
				}, [u(Y, { name: "rewind" })], 8, ew),
				s("button", {
					type: "button",
					class: "syncplay-controls__btn syncplay-controls__btn--primary",
					"aria-label": e.isPlaying ? M(c)("syncplay.pauseAll") : M(c)("syncplay.playAll"),
					onClick: T
				}, [u(Y, { name: e.isPlaying ? "pause" : "play" }, null, 8, ["name"])], 8, tw),
				s("button", {
					type: "button",
					class: "syncplay-controls__btn",
					"aria-label": M(c)("syncplay.fastForward"),
					onClick: O
				}, [u(Y, { name: "forward" })], 8, nw)
			]),
			s("div", { class: _(["syncplay-controls__status", `syncplay-controls__status--${M(l).syncStatus}`]) }, [u(Y, {
				name: M(l).syncStatus === "synced" ? "check" : M(l).syncStatus === "outOfSync" ? "alert" : "spinner",
				class: "syncplay-controls__status-icon"
			}, null, 8, ["name"]), s("span", rw, k(M(l).syncStatus === "synced" ? M(c)("syncplay.synced") : M(l).syncStatus === "outOfSync" ? M(c)("syncplay.outOfSync") : M(c)("syncplay.reSyncing")), 1)], 2)
		])) : a("", !0);
	}
}), [["__scopeId", "data-v-d499a9c7"]]);
function ow(e, t) {
	let n = !1, r = t.map((t) => {
		let r = function(e, t) {
			return h3(e, t);
		}(e, t.url);
		return r === t.url ? t : (n = !0, {
			...t,
			url: r
		});
	});
	return n ? r : t;
}
// src/components/Player.vue?vue&type=script&setup=true&lang.ts
var sw = { class: "player__stage" }, cw = ["src", "poster"], lw = [
	"src",
	"srclang",
	"label"
], uw = {
	key: 0,
	class: "player__buffering"
}, dw = {
	class: "player__buffering-text",
	"aria-hidden": "true"
}, fw = { class: "player__meta" }, pw = ["aria-label"], mw = { class: "player__meta-text" }, hw = { class: "player__eyebrow" }, gw = { class: "player__title" }, _w = { class: "player__sub numeric" }, vw = {
	key: 0,
	class: "player__dot",
	"aria-hidden": "true"
}, yw = {
	key: 1,
	class: "player__center"
}, bw = ["aria-label"], xw = ["aria-label"], Sw = ["aria-label"], Cw = { class: "player__btnrow" }, ww = ["aria-label"], Tw = ["aria-label"], Ew = ["aria-label"], eT = { class: "player__time numeric" }, tT = ["aria-label", "aria-pressed"], nT = ["title"], rT = ["aria-label"], iT = ["aria-label"], aT = ["aria-label", "aria-pressed"], oT = ["aria-label", "aria-pressed"], sT = ["aria-label"], cT = { class: "similar-modal" }, lT = {
	key: 0,
	class: "similar-modal__loading",
	role: "status",
	"aria-busy": "true"
}, uT = {
	key: 1,
	class: "similar-modal__state",
	role: "alert"
}, dT = { class: "similar-modal__state-title" }, fT = {
	key: 2,
	class: "similar-modal__state",
	role: "status"
}, pT = { class: "similar-modal__state-title" }, mT = { class: "similar-modal__state-hint" }, hT = {
	key: 3,
	class: "similar-modal__results"
}, gT = ["onClick"], _T = { class: "similar-modal__poster" }, vT = ["src", "alt"], yT = {
	key: 1,
	class: "similar-modal__poster-fallback",
	"aria-hidden": "true"
}, bT = { class: "similar-modal__result-body" }, xT = { class: "similar-modal__result-title" }, ST = {
	key: 0,
	class: "similar-modal__result-meta numeric"
}, CT = { key: 0 }, wT = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "Player",
	props: {
		media: {},
		streamUrl: {},
		idleTimeout: {},
		chapters: {},
		introMarker: {},
		outroMarker: {},
		markers: {},
		thumbnailAt: { type: Function },
		streamUrlFor: { type: Function },
		resolvePendingMedia: { type: Function },
		apiBase: {},
		prevEpisode: {},
		nextEpisode: {},
		playbackAudioTracks: {},
		playbackSubtitleTracks: {},
		autoplay: { type: Boolean }
	},
	emits: [
		"back",
		"captions",
		"theater",
		"pip",
		"play-next",
		"play-episode",
		"pending-media"
	],
	setup(t, { emit: n }) {
		let { imgSrc: c } = _3(), d = t, p = n, m = fo(), h = st(), { t: v } = J(), x = T9(), T = Ts(), E = r(() => T.isFavorite(d.media.id)), D = r(() => T.likeLevel(d.media.id));
		function O() {
			T.toggleFavorite(d.media.id, tt());
		}
		function A(e) {
			T.setLike(d.media.id, e, tt());
		}
		let j = [
			.25,
			.5,
			.75,
			1,
			1.25,
			1.5,
			1.75,
			2
		], N = C(null), P = C(null), F = C(null), I = C(!0), z = r(() => Math.floor(m.position)), B = C(!1), H = C(!1), U = C(!1), te = C(!1), ne = wg(), re = C(!1), ie = C(!1), ae = C(!1), oe = C(!1), se = C(null), ce = C(null), de = C(!1), fe = C(!1), pe = r(() => Math.floor(m.duration || 0)), _e = vo(), ve = C(!1);
		function ye(e) {
			_e.success(v("syncplay.joinedRoom", { name: e.name }));
		}
		let be = r(() => re.value ? 1.35 : 1), W = C(C4(d.streamUrl, d.media.path)), xe = r(() => l3(d.media.streams)), Se = 0;
		async function Ce() {
			let e = ++Se;
			if (W.value) return;
			let t = await m3([d.streamUrl, d.media.path], d.playbackAudioTracks ?? [], xe.value);
			if (e !== Se || !t || W.value) return;
			W.value = !0;
			let n = N.value?.currentTime ?? 0;
			K(n > 0 ? n : gt.value);
		}
		L([() => d.playbackAudioTracks, xe], () => {
			Ce();
		}, { immediate: !0 });
		let we = f("phlixConfig", null), Te = ma(), Ee = f("resumeReporter", null), et = !1;
		function tt() {
			return Te.value;
		}
		let G = xh({
			apiBase: () => d.apiBase ?? "",
			hlsConfig: we?.playerHlsConfig
		}), nt = dm({ apiBase: () => d.apiBase ?? "" }), rt = null;
		function it(e) {
			rt !== null && clearTimeout(rt), rt = setTimeout(() => {
				rt = null, nt.fetch(e);
			}, 0);
		}
		let at = r(() => d.thumbnailAt ?? nt.thumbnailAt), ot = r(() => W.value ? void 0 : d.streamUrl), ct = r(() => W.value && G.state.value !== "ready"), lt = r(() => W.value && (G.state.value === "preparing" || G.state.value === "idle")), ut = r(() => W.value && G.state.value === "error");
		function K(e = 0) {
			let t = N.value, n = fh(navigator.connection?.downlinkMax);
			t && G.start(t, d.media.id, n, e);
		}
		function dt() {
			let e = N.value?.currentTime ?? 0;
			K(e > 0 ? e : gt.value);
		}
		function ft(e) {
			m.quality === "original" && e !== "auto" ? G.loadVariantPlaylist(ue) : typeof e == "number" || e === "auto" ? G.setLevel(e) : G.loadVariantPlaylist(e);
		}
		let pt = !1;
		function mt() {
			h.defaultQuality = le;
		}
		function ht() {
			let e = G.levels.value;
			if (e.length === 0) return !1;
			let t = h.defaultQuality;
			if (!t || t === "auto") return !0;
			if (t === "original") {
				let t = G.variants.value;
				if (!t || t.length === 0) return !1;
				if (function(e, t) {
					let n = t?.find((e) => e.id === "original" && e.height > 0) ?? null;
					return !!n && he(e, n) >= 0;
				}(e, t)) G.loadVariantPlaylist(ue);
				else {
					let t = ge(e);
					t >= 0 && G.setNextLevel(t), mt();
				}
				return !0;
			}
			let n = me(e, t);
			return n >= 0 ? G.setNextLevel(n) : mt(), !0;
		}
		L(() => G.levels.value, (e) => {
			pt || e.length === 0 || ht() && (pt = !0);
		}), L(() => G.variants.value, (e) => {
			!pt && e?.length && g(() => {
				pt || ht() && (pt = !0);
			});
		}, { deep: !0 });
		let gt = C(m.resumePositionFor(d.media.id) ?? 0), q = C(!W.value && gt.value > 0), _t = null, vt = C(!1), yt = C(8), bt, xt = C(null), St = C(0), Ct = C(!1), wt = C([]), Tt = C(!1), Et = C(null);
		function en(e, t) {
			xt.value = e, St.value = t, wt.value = [], Et.value = null, Ct.value = !0, on(e, t);
		}
		let tn = null, nn = null, rn = null;
		function an() {
			let e = d.apiBase ?? "";
			return (nn === null || rn !== e) && (nn = new da({ baseUrl: e }), rn = e), nn;
		}
		async function on(e, t) {
			tn?.abort();
			let n = tn = new AbortController();
			Tt.value = !0, Et.value = null;
			try {
				let r = await an().searchByMarker(e, t, 30, 20, n.signal);
				wt.value = Array.isArray(r.items) ? r.items : [];
			} catch (e) {
				if (e instanceof Error && e.name === "AbortError") return;
				Et.value = v("player.similarFailed"), wt.value = [];
			} finally {
				tn === n && (Tt.value = !1);
			}
		}
		function sn() {
			tn?.abort(), Ct.value = !1, wt.value = [], Et.value = null, xt.value = null;
		}
		function cn() {
			xt.value !== null && on(xt.value, St.value);
		}
		let ln = f(ee, null), un = {
			intro: "player.similarIntro",
			outro: "player.similarOutro",
			credits: "player.similarCredits",
			ad: "player.similarAd"
		}, dn = r(() => xt.value ? v(un[xt.value]) : v("player.similarMedia")), fn = r(() => m.upNext);
		function pn() {
			W.value = C4(d.streamUrl, d.media.path), Ce(), gt.value = m.resumePositionFor(d.media.id) ?? 0, q.value = !W.value && gt.value > 0, _t = null, ai = !1, xr = !1, vr.value = [], _r.value = !1, Sr = !1, lr.value = -1, ei = null, pt = !1, et = !1, tr(), Sn = !1, Tn = 0, wn = 0, _n(), vt.value = !1, G.reset(), N.value && (N.value.currentTime = 0), W.value && K(gt.value), it(d.media.id);
		}
		function mn(e) {
			let t = N.value;
			if (!t) return;
			let n = t.duration && t.duration > 0 ? Math.min(t.duration, Math.max(0, e)) : Math.max(0, e);
			t.duration && t.duration > 0 ? t.currentTime = n : _t = n, x.notifyTransportCommand("", "seek", { position: n });
		}
		function hn() {
			mn(gt.value), q.value = !1, N.value?.play()?.catch(() => {});
		}
		function gn() {
			_t = null, mn(0), m.clearResume(d.media.id), q.value = !1, N.value?.play()?.catch(() => {});
		}
		function _n() {
			bt &&= (clearInterval(bt), void 0);
		}
		function vn() {
			et || (et = !0, Ee?.finish()), ua(), I.value = !0, m.upNext && (vt.value = !0, h.autoplay && (yt.value = 8, _n(), bt = setInterval(() => {
				--yt.value, yt.value <= 0 && (_n(), yn());
			}, 1e3)));
		}
		function yn() {
			_n(), vt.value = !1;
			let e = m.next(d.streamUrlFor);
			e && p("play-next", e);
		}
		function bn() {
			_n(), vt.value = !1;
		}
		function xn() {
			if (W.value) return;
			let e = N.value, t = function(e) {
				return e?.error?.code === 2;
			}(e) && (e?.currentTime ?? 0) === 0;
			(w4(e) || t) && (En(), tr(), W.value = !0, K(e?.currentTime ?? 0));
		}
		let Sn = !1, Cn = null, wn = 0, Tn = 0;
		function En() {
			if (Sn) return;
			Sn = !0;
			let e = d.media?.id;
			e != null && e !== "" && an().get(`/api/v1/media/${encodeURIComponent(e)}/playback-info`, E4({ videoCodec: xe.value })).catch(() => {});
		}
		function er() {
			if (Cn !== null || Sn || W.value) return;
			let e = N.value;
			e && (wn = Date.now(), Tn = e.currentTime, Cn = setTimeout(() => {
				Cn = null;
				let e = N.value;
				e && !W.value && function(e, t, n, r) {
					return t <= 0 || e - t < 3e4 ? !1 : n <= r;
				}(Date.now(), wn, e.currentTime, Tn) && (En(), W.value = !0, K(e.currentTime));
			}, T4));
		}
		function tr() {
			Cn !== null && (clearTimeout(Cn), Cn = null);
		}
		let nr = C([]), rr = C([]), ir = C(-1), ar = C(!1), or = r(() => G.state.value === "ready" && G.audioTracks.value.length > 0), sr = r(() => G.audioTracks.value.map((e) => ({
			index: e.index,
			language: e.lang || `audio-${e.index}`,
			label: e.name || `Audio ${e.index + 1}`,
			kind: "audio"
		}))), cr = r(() => (d.playbackAudioTracks ?? []).map((e) => ({
			index: e.index,
			language: e.language || `audio-${e.index}`,
			label: e.label,
			kind: "audio"
		}))), lr = C(-1), ur = r(() => !or.value && !W.value && rr.value.length === 0 && cr.value.length > 1), dr = r(() => rr.value.length > 0 ? !1 : G.state.value === "ready" ? !or.value && G.hasAudio.value : !W.value && !ur.value && cr.value.length === 1), fr = r(() => or.value ? sr.value : ur.value ? cr.value : rr.value.length > 0 ? rr.value : dr.value ? [{
			index: 0,
			language: "",
			label: v("player.audioOriginal"),
			kind: "audio"
		}] : rr.value), pr = r(() => {
			if (or.value) return G.currentAudioTrack.value;
			if (ur.value) {
				if (lr.value >= 0) return lr.value;
				let e = (d.playbackAudioTracks ?? []).find((e) => e.default);
				return e ? e.index : d.playbackAudioTracks?.[0]?.index ?? 0;
			}
			return rr.value.length === 0 && dr.value ? 0 : ir.value;
		}), mr = C(!1), hr = m.subtitleLang, gr = r(() => {
			let e = d.apiBase ?? "", t = W.value ? G.subtitleTracks.value : ow(e, d.playbackSubtitleTracks ?? []);
			if (vr.value.length === 0) return t;
			let n = (e) => e.url.split("?")[0], r = ow(e, vr.value), i = new Set(t.map(n)), a = r.filter((e) => !i.has(n(e)));
			return a.length === 0 ? t : [...t, ...a];
		}), _r = C(!1), vr = C([]), yr = r(() => {
			let e = [], t = (t) => {
				if (!t) return;
				let n = t.split("-")[0].toLowerCase();
				n && !e.includes(n) && e.push(n);
			};
			return t(h.defaultSubtitleLang), t(h.defaultAudioLang), typeof navigator < "u" && t(navigator.language), t("en"), e;
		});
		function br(e) {
			let t = e.url.split("?")[0];
			vr.value.some((e) => e.url.split("?")[0] === t) || (vr.value = [...vr.value, e]);
		}
		let xr = !1, Sr = !1;
		function Cr() {
			if (xr) return;
			if (h.subtitlePreferenceSet) {
				xr = !0;
				return;
			}
			let e = gr.value.find((e) => e.default);
			if (!e) return;
			let t = nr.value.find((t) => t.language === (e.language || e.label));
			t && (m.setSubtitle(t.language), hr = t.language, xr = !0);
		}
		function wr() {
			if (Sr) return;
			let e = h.defaultAudioLang;
			if (!e || ur.value) return;
			let t = fr.value;
			if (!t.length) return;
			let n = t.findIndex((t) => t.language?.toLowerCase() === e.toLowerCase());
			n < 0 || (ti(n), Sr = !0);
		}
		let Tr = r(() => nr.value.some((e) => e.language === m.subtitleLang));
		function Er() {
			let e = N.value;
			nr.value = x1(e), rr.value = S1(e), ir.value = e0(e), Cr(), wr();
		}
		let ei = null;
		function ti(e) {
			if (!dr.value) {
				if (Sr = !0, or.value) G.setAudioTrack(e);
				else if (ur.value) {
					if (e === pr.value) return;
					lr.value = e, ei = e, W.value = !0, K(N.value?.currentTime ?? 0);
				} else E1(N.value, e), ir.value = e;
			}
		}
		L(or, (e) => {
			if (!e || ei === null) return;
			let t = ei;
			ei = null, t >= 0 && t < G.audioTracks.value.length && G.setAudioTrack(t);
		}), L(gr, () => {
			g(() => Er());
		}, { deep: !0 });
		let ni = null, ri, ii = r(() => {
			let e = [];
			d.media.year && e.push({ text: String(d.media.year) }), d.media.rating && e.push({
				text: d.media.rating,
				cert: !0
			}), d.media.runtime && e.push({ text: `${d.media.runtime}m` });
			let t = d.media.genres?.[0];
			return t && e.push({ text: t }), e;
		}), ai = !1;
		function oi() {
			if (!d.autoplay || ai || q.value || ct.value) return;
			let e = N.value;
			if (!e || !e.paused) return;
			ai = !0;
			let t = e.play();
			t && typeof t.then == "function" && t.catch((t) => {
				t instanceof DOMException && t.name === "NotAllowedError" && (m.muteForAutoplay(), e.muted = !0, e.play()?.catch(() => {}));
			});
		}
		function si() {
			oi();
		}
		function ci() {
			d.prevEpisode && p("play-episode", d.prevEpisode);
		}
		function li() {
			d.nextEpisode && p("play-episode", d.nextEpisode);
		}
		function ui() {
			let e = N.value;
			e && (e.paused ? e.play()?.catch((e) => {
				e instanceof DOMException && e.name === "NotAllowedError" || (console.debug("[phlix-ui] togglePlay: play() rejected", e), En());
			}) : e.pause());
		}
		function di(e) {
			try {
				return e.buffered.length ? e.buffered.end(e.buffered.length - 1) : 0;
			} catch {
				return 0;
			}
		}
		function fi() {
			if (ea !== null && (clearInterval(ea), ea = null), ta) {
				ta = !1;
				let e = N.value;
				e && Math.abs(e.volume - m.volume) > .001 && (e.volume = m.volume);
			}
			m.play(), m.setMediaPositionState(), er(), x.notifyTransportCommand("", "play");
		}
		function pi() {
			m.pause(), m.setMediaPositionState(), B.value = !1, x.notifyTransportCommand("", "pause");
		}
		function mi() {
			B.value = !0, ua(), I.value = !0;
		}
		function hi() {
			B.value = !1, ga();
		}
		function gi() {
			let e = N.value;
			e && (Cn !== null && e.currentTime > Tn && tr(), m.updateProgress(e.currentTime, e.duration, di(e)), x.isInRoom && x.updateLocalPosition(e.currentTime));
		}
		function _i() {
			let e = N.value;
			e && (e.volume = m.volume, e.muted = m.muted, e.playbackRate = m.rate, _t !== null && (e.currentTime = e.duration ? Math.min(e.duration, _t) : _t, _t = null), m.updateProgress(e.currentTime, e.duration, di(e), !0), m.setMediaPositionState(), Er());
		}
		function vi() {
			let e = N.value;
			e && m.updateProgress(e.currentTime, e.duration, di(e));
		}
		function yi() {
			let e = N.value;
			e && (!ta && Math.abs(e.volume - m.volume) > .001 && m.setVolume(e.volume), e.muted !== m.muted && m.toggleMute());
		}
		function bi() {
			let e = N.value;
			e && e.playbackRate !== m.rate && m.setRate(e.playbackRate), m.setMediaPositionState();
		}
		function xi() {
			m.setMediaPositionState();
		}
		function Si() {
			m.setMediaPositionState();
		}
		function Ci(e) {
			let t = N.value;
			if (t && m.duration > 0) {
				let n = Math.min(m.duration, Math.max(0, e));
				t.currentTime = n, x.notifyTransportCommand("", "seek", { position: n });
			}
		}
		function wi(e) {
			Ci(m.position + e);
		}
		function Ti() {
			U.value = !0, ga();
		}
		function Ei() {
			U.value = !1, ga();
		}
		let ea = null, ta = !1;
		function na() {
			let e = N.value;
			if (!e) {
				m.pause();
				return;
			}
			if (e.muted || e.volume < .05) {
				e.pause(), m.pause();
				return;
			}
			ea !== null && (clearInterval(ea), ea = null), ta = !0;
			let t = .05;
			ea = setInterval(() => {
				e.volume > t ? e.volume = Math.max(0, e.volume - t) : (ea !== null && clearInterval(ea), ea = null, e.volume = 0, e.pause(), m.pause());
			}, 50);
		}
		s_({
			playPause: ui,
			seekBy: wi,
			frameStep: (e) => {
				m.playing || Ci(m.position + e / 30);
			},
			volumeBy: (e) => m.setVolume(m.volume + e),
			toggleMute: function() {
				m.toggleMute();
			},
			toggleFullscreen: ia,
			toggleCaptions: function() {
				if (Tr.value) hr = m.subtitleLang, m.setSubtitle(null);
				else {
					let e = hr && nr.value.some((e) => e.language === hr) ? hr : nr.value[0]?.language ?? null;
					m.setSubtitle(e);
				}
				p("captions");
			},
			toggleTheater: ra,
			togglePip: oa,
			skipIntro: function() {
				if (!d.markers) return;
				let e = m.position, t = d.markers.filter((t) => t.type === "intro" && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && Ci(t.startMs / 1e3);
			},
			skipOutro: function() {
				if (!d.markers) return;
				let e = m.position, t = d.markers.filter((t) => (t.type === "outro" || t.type === "credits") && t.startMs / 1e3 > e && t.startMs / 1e3 - e <= 60).sort((e, t) => e.startMs - t.startMs)[0];
				t && Ci(t.startMs / 1e3);
			},
			sleepTimer: function() {
				se.value?.toggleOpen();
			},
			seekToPercent: (e) => Ci(e * m.duration),
			speedStep: function(e) {
				let t = j.reduce((e, t, n) => Math.abs(t - m.rate) < Math.abs(j[e] - m.rate) ? n : e, 0), n = j[Math.min(j.length - 1, Math.max(0, t + e))];
				m.setRate(n);
			},
			toggleHelp: () => {
				te.value = !te.value;
			},
			toggleQuality: () => {
				W.value ? (de.value = !de.value, ce.value?.toggleMenu?.()) : _e.show({
					message: v("player.qualityDirectStream"),
					tone: "info",
					duration: 3e3
				});
			}
		}, { enabled: () => !te.value && !ar.value && !mr.value && !ve.value && !_r.value && !Ct.value && !fe.value });
		function ra() {
			re.value = !re.value, p("theater", re.value);
		}
		L(() => m.muted, (e) => {
			let t = N.value;
			t && t.muted !== e && (t.muted = e);
		}), L(() => m.volume, (e) => {
			let t = N.value;
			t && Math.abs(t.volume - e) > .001 && (t.volume = e);
		}), L(() => m.rate, (e) => {
			let t = N.value;
			t && t.playbackRate !== e && (t.playbackRate = e);
		}), L(() => m.lastCommand, (e) => {
			e && (e.type === "seekTo" ? mn(e.value) : e.type === "seekBy" && mn(m.position + e.value));
		});
		function ia() {
			if (typeof document > "u") return;
			if (!oe.value) {
				ra();
				return;
			}
			let e = P.value;
			e && (document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : e.requestFullscreen?.().catch(() => {}));
		}
		function aa() {
			H.value = typeof document < "u" && !!document.fullscreenElement;
		}
		async function oa() {
			let e = N.value;
			if (typeof document < "u" && e) try {
				document.pictureInPictureElement ? await document.exitPictureInPicture() : typeof e.requestPictureInPicture == "function" && await e.requestPictureInPicture();
			} catch {}
			p("pip");
		}
		function sa() {
			ie.value = !0;
		}
		function ca() {
			ie.value = !1;
		}
		let la = 0;
		function ua() {
			ri &&= (clearTimeout(ri), void 0);
		}
		function fa(e) {
			ri = setTimeout(pa, e);
		}
		function pa() {
			if (ri = void 0, !m.playing || U.value || B.value) return;
			let e = d.idleTimeout ?? 3e3, t = Date.now() - la;
			t < e ? fa(e - t) : I.value = !1;
		}
		function ha() {
			ua(), !m.playing || U.value || B.value || fa(d.idleTimeout ?? 3e3);
		}
		function ga() {
			la = Date.now(), I.value = !0, ha();
		}
		function _a() {
			la = Date.now(), I.value && ri !== void 0 || ga();
		}
		function va(e) {
			a_(e) && ga();
		}
		let ya = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]", ba = "data-phlix-prev-tabindex", xa = "__phlix_no_tabindex__";
		function Sa(e) {
			let t = P.value;
			if (t) for (let n of Array.from(t.querySelectorAll(".player__meta, .player__controls, .player__bigplay"))) {
				let t = n.matches(ya) ? [n] : Array.from(n.querySelectorAll(ya));
				for (let n of t) if (e) {
					let e = n.getAttribute(ba);
					e === null || e === xa ? n.removeAttribute("tabindex") : n.setAttribute("tabindex", e), n.removeAttribute(ba);
				} else n.getAttribute("tabindex") !== "-1" && (n.setAttribute(ba, n.getAttribute("tabindex") ?? xa), n.setAttribute("tabindex", "-1"));
			}
		}
		L(I, (e) => {
			typeof document < "u" && (Sa(e), !e && document.activeElement instanceof HTMLElement && P.value?.contains(document.activeElement) && document.activeElement.blur());
		}, { flush: "post" }), L(() => m.playing, (e) => {
			e ? (q.value = !1, bn(), ha()) : (ua(), B.value = !1, I.value = !0);
		}), _o(N);
		let Ca = null;
		b(() => {
			m.fullPlayerMounted = !0, m.setCurrent(d.media, {
				resetPosition: !1,
				streamUrl: d.streamUrl
			}), T.hydrate(d.media), typeof document < "u" && (document.addEventListener("fullscreenchange", aa), document.addEventListener("keydown", va), ae.value = document.pictureInPictureEnabled === !0, oe.value = document.fullscreenEnabled === !0), Ca = m.bindMediaSession({
				onPlay: () => void N.value?.play()?.catch(() => {}),
				onPause: () => N.value?.pause(),
				onSeek: (e) => Ci(e),
				onNext: () => yn(),
				onPrevious: () => ci()
			}), ni = N.value?.textTracks ?? null, ni?.addEventListener?.("addtrack", Er), ni?.addEventListener?.("removetrack", Er), Er(), W.value && K(gt.value), it(d.media.id);
		}), L(() => d.media, (e) => {
			m.setCurrent(e, {
				resetPosition: !1,
				streamUrl: d.streamUrl
			}), pn();
		}), L(() => d.media?.id, () => {
			T.hydrate(d.media);
		}), L(() => x.currentSession, (e) => {
			e && (e.state === "playing" ? (N.value?.play()?.catch(() => {}), m.play()) : e.state === "paused" && (N.value?.pause(), m.pause()), x.updateLocalPosition(m.position), Math.abs(x.driftAmount) > 2 && mn(e.playbackPosition));
		});
		let wa = null;
		return L(() => x.pendingPlayMedia, async (e) => {
			if (!e) return;
			let t = null;
			if (d.resolvePendingMedia) {
				try {
					t = await d.resolvePendingMedia({
						mediaId: e.mediaId,
						title: e.title
					});
				} catch {
					t = null;
				}
				if (x.pendingPlayMedia !== e) return;
			}
			if (t) {
				m.setCurrent(t, {
					resetPosition: !0,
					streamUrl: d.streamUrlFor?.(t) ?? ""
				}), N.value?.play()?.catch(() => {}), m.play(), x.consumePendingPlayMedia(), wa = null;
				return;
			}
			let n = `${e.mediaId}@${e.issuedAt}`;
			wa !== n && (wa = n, p("pending-media", e.mediaId, e.title));
		}, { immediate: !0 }), y(() => {
			Ee?.reportFinal?.(), m.fullPlayerMounted = !1, ua(), _n(), G.cleanup(), m.miniPlayer || (m.hlsMasterUrl = ""), typeof document < "u" && (document.removeEventListener("fullscreenchange", aa), document.removeEventListener("keydown", va)), Ca?.(), ni?.removeEventListener?.("addtrack", Er), ni?.removeEventListener?.("removetrack", Er), ea !== null && (clearInterval(ea), ea = null), rt !== null && (clearTimeout(rt), rt = null), tr(), tn?.abort();
		}), (n, r) => (S(), o("div", {
			ref_key: "containerRef",
			ref: P,
			class: _(["player", {
				"is-chrome-hidden": !I.value,
				"is-theater": re.value
			}]),
			"data-player-surface": "",
			onPointermove: _a,
			onPointerdown: ga,
			onFocusin: ga
		}, [u(p4, {
			video: N.value,
			enabled: M(h).atmosphere,
			"tv-opt-in": M(h).atmosphere,
			playing: M(m).playing,
			"reduced-motion": M(h).effectiveReducedMotion,
			intensity: be.value
		}, null, 8, [
			"video",
			"enabled",
			"tv-opt-in",
			"playing",
			"reduced-motion",
			"intensity"
		]), s("div", sw, [
			s("video", {
				ref_key: "videoRef",
				ref: N,
				class: "player__video",
				src: ot.value,
				poster: M(c)(t.media.poster_url) ?? void 0,
				preload: "metadata",
				playsinline: "",
				onPlay: fi,
				onPause: pi,
				onTimeupdate: gi,
				onLoadedmetadata: _i,
				onCanplay: si,
				onWaiting: mi,
				onStalled: mi,
				onPlaying: hi,
				onProgress: vi,
				onVolumechange: yi,
				onRatechange: bi,
				onSeeked: xi,
				onDurationchange: Si,
				onEnded: vn,
				onError: xn,
				onEnterpictureinpicture: sa,
				onLeavepictureinpicture: ca,
				onClick: ui
			}, [(S(!0), o(e, null, w(gr.value, (e) => (S(), o("track", {
				key: e.url,
				kind: "subtitles",
				src: e.url,
				srclang: e.language || void 0,
				label: e.label || void 0
			}, null, 8, lw))), 128))], 40, cw),
			r[21] ||= s("div", {
				class: "player__scrim player__scrim--top",
				"aria-hidden": "true"
			}, null, -1),
			r[22] ||= s("div", {
				class: "player__scrim player__scrim--bottom",
				"aria-hidden": "true"
			}, null, -1),
			B.value ? (S(), o("div", uw, [u(Ty, {
				size: 38,
				label: M(v)("player.buffering")
			}, null, 8, ["label"]), s("span", dw, k(M(v)("player.buffering")), 1)])) : a("", !0),
			s("div", fw, [s("button", {
				type: "button",
				class: "player__iconbtn player__back",
				"aria-label": M(v)("player.back"),
				onClick: r[0] ||= V((e) => p("back"), ["stop"])
			}, [u(Y, { name: "arrow-left" })], 8, pw), s("div", mw, [
				s("p", hw, k(M(v)("player.nowPlaying")), 1),
				s("h2", gw, k(t.media.name), 1),
				s("div", _w, [(S(!0), o(e, null, w(ii.value, (t, n) => (S(), o(e, { key: n }, [n > 0 && !t.cert ? (S(), o("span", vw, "·")) : a("", !0), s("span", { class: _({ player__cert: t.cert }) }, k(t.text), 3)], 64))), 128))])
			])]),
			ct.value ? a("", !0) : (S(), o("div", yw, [
				I.value ? (S(), o("button", {
					key: 0,
					type: "button",
					class: "player__center-skip",
					"aria-label": M(v)("player.seekBackward"),
					onClick: r[1] ||= V((e) => wi(-10), ["stop"])
				}, [u(Y, { name: "rewind" }), s("span", { class: "player__center-skip-count" }, k(10))], 8, bw)) : a("", !0),
				s("button", {
					type: "button",
					class: _(["player__bigplay", { "is-playing": M(m).playing }]),
					"aria-label": M(m).playing ? M(v)("player.pause") : M(v)("player.play"),
					onClick: V(ui, ["stop"])
				}, [u(Y, { name: M(m).playing ? "pause" : "play" }, null, 8, ["name"])], 10, xw),
				I.value ? (S(), o("button", {
					key: 1,
					type: "button",
					class: "player__center-skip",
					"aria-label": M(v)("player.seekForward"),
					onClick: r[2] ||= V((e) => wi(10), ["stop"])
				}, [u(Y, { name: "forward" }), s("span", { class: "player__center-skip-count" }, k(10))], 8, Sw)) : a("", !0)
			])),
			u(b0, {
				video: N.value,
				language: M(m).subtitleLang,
				"style-config": M(h).captionStyle,
				lifted: I.value,
				"controls-root": F.value
			}, null, 8, [
				"video",
				"language",
				"style-config",
				"lifted",
				"controls-root"
			]),
			ct.value ? a("", !0) : (S(), o("div", {
				key: 2,
				ref_key: "controlsRef",
				ref: F,
				class: "player__controls",
				onClick: r[10] ||= V(() => {}, ["stop"])
			}, [
				u(_m, {
					position: z.value,
					duration: M(m).duration,
					buffered: M(m).buffered,
					chapters: t.chapters,
					"thumbnail-at": at.value,
					onSeek: Ci,
					onScrubStart: Ti,
					onScrubEnd: Ei
				}, null, 8, [
					"position",
					"duration",
					"buffered",
					"chapters",
					"thumbnail-at"
				]),
				M(h).showMarkerTimeline && t.markers && t.markers.length > 0 ? (S(), i(mb, {
					key: 0,
					position: z.value,
					duration: M(m).duration,
					markers: t.markers,
					onSeek: Ci,
					onSimilar: en
				}, null, 8, [
					"position",
					"duration",
					"markers"
				])) : a("", !0),
				s("div", Cw, [
					t.prevEpisode ? (S(), o("button", {
						key: 0,
						type: "button",
						class: "player__iconbtn",
						"aria-label": M(v)("player.previousEpisode"),
						onClick: ci
					}, [u(Y, { name: "skip-back" })], 8, ww)) : a("", !0),
					s("button", {
						type: "button",
						class: "player__iconbtn player__iconbtn--lg",
						"aria-label": M(m).playing ? M(v)("player.pause") : M(v)("player.play"),
						onClick: ui
					}, [u(Y, { name: M(m).playing ? "pause" : "play" }, null, 8, ["name"])], 8, Tw),
					t.nextEpisode ? (S(), o("button", {
						key: 1,
						type: "button",
						class: "player__iconbtn",
						"aria-label": M(v)("player.nextEpisode"),
						onClick: li
					}, [u(Y, { name: "skip-forward" })], 8, Ew)) : a("", !0),
					s("span", eT, [
						l(k(M(nm)(z.value)), 1),
						r[19] ||= s("span", { class: "player__sep" }, " / ", -1),
						l(k(M(nm)(M(m).duration)), 1)
					]),
					r[20] ||= s("span", { class: "player__grow" }, null, -1),
					s("button", {
						type: "button",
						class: _(["player__iconbtn player__favorite", { "is-on": E.value }]),
						"aria-label": E.value ? M(v)("itemActions.removeFavorite") : M(v)("itemActions.addFavorite"),
						"aria-pressed": E.value ? "true" : "false",
						onClick: O
					}, [u(Y, { name: E.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, tT),
					u(tm, {
						level: D.value,
						onCycle: A
					}, null, 8, ["level"]),
					u(E_),
					u(p1),
					u(m1, {
						ref_key: "qualityMenuRef",
						ref: ce,
						open: de.value,
						"onUpdate:open": r[3] ||= (e) => de.value = e,
						levels: M(G).levels.value,
						variants: M(G).variants.value,
						"current-level": M(G).currentLevel.value,
						"auto-enabled": M(G).autoEnabled.value,
						"active-height": M(G).activeLevelHeight.value,
						onSelect: ft
					}, null, 8, [
						"open",
						"levels",
						"variants",
						"current-level",
						"auto-enabled",
						"active-height"
					]),
					W.value ? a("", !0) : (S(), o("span", {
						key: 2,
						class: "player__direct-badge",
						title: M(v)("player.qualityDirectStream")
					}, k(M(v)("player.directStream")), 9, nT)),
					u(ly, {
						open: ar.value,
						"onUpdate:open": r[4] ||= (e) => ar.value = e,
						tracks: nr.value,
						"audio-tracks": fr.value,
						"active-audio": pr.value,
						onSelectAudio: ti,
						onAddSubtitles: r[5] ||= (e) => _r.value = !0
					}, null, 8, [
						"open",
						"tracks",
						"audio-tracks",
						"active-audio"
					]),
					u(ob, {
						open: mr.value,
						"onUpdate:open": r[6] ||= (e) => mr.value = e,
						chapters: t.chapters ?? [],
						onSeek: Ci
					}, null, 8, ["open", "chapters"]),
					u(yb, {
						ref_key: "sleepTimerRef",
						ref: se,
						"on-expire": na
					}, null, 512),
					u(gx, {
						open: fe.value,
						"onUpdate:open": r[7] ||= (e) => fe.value = e,
						"api-base": t.apiBase ?? "",
						"media-url": t.streamUrl,
						"media-item-id": t.media.id,
						title: t.media.name,
						"duration-seconds": pe.value
					}, null, 8, [
						"open",
						"api-base",
						"media-url",
						"media-item-id",
						"title",
						"duration-seconds"
					]),
					s("button", {
						type: "button",
						class: _(["player__iconbtn player__syncplay", { "is-on": M(x).isInRoom }]),
						"aria-label": M(x).isInRoom ? M(v)("syncplay.inRoom") : M(v)("syncplay.syncPlay"),
						"aria-haspopup": "dialog",
						onClick: r[8] ||= (e) => ve.value = !0
					}, [u(Y, { name: "user" })], 10, rT),
					s("button", {
						type: "button",
						class: "player__iconbtn",
						"aria-label": M(v)("player.keyboardShortcuts"),
						"aria-haspopup": "dialog",
						onClick: r[9] ||= (e) => te.value = !0
					}, [u(Y, { name: "info" })], 8, iT),
					ae.value ? (S(), o("button", {
						key: 3,
						type: "button",
						class: _(["player__iconbtn", { "is-on": ie.value }]),
						"aria-label": ie.value ? M(v)("player.exitPip") : M(v)("player.pip"),
						"aria-pressed": ie.value,
						onClick: oa
					}, [u(Y, { name: "pip" })], 10, aT)) : a("", !0),
					s("button", {
						type: "button",
						class: _(["player__iconbtn", { "is-on": re.value }]),
						"aria-label": re.value ? M(v)("player.exitTheater") : M(v)("player.theater"),
						"aria-pressed": re.value,
						onClick: ra
					}, [u(Y, { name: "theater" })], 10, oT),
					oe.value ? (S(), o("button", {
						key: 4,
						type: "button",
						class: "player__iconbtn",
						"aria-label": H.value ? M(v)("player.exitFullscreen") : M(v)("player.fullscreen"),
						onClick: ia
					}, [u(Y, { name: H.value ? "fullscreen-exit" : "fullscreen" }, null, 8, ["name"])], 8, sT)) : a("", !0)
				])
			], 512)),
			ct.value ? a("", !0) : (S(), i(m6, {
				key: 3,
				position: z.value,
				"intro-marker": t.introMarker,
				"outro-marker": t.outroMarker,
				onSkip: Ci
			}, null, 8, [
				"position",
				"intro-marker",
				"outro-marker"
			])),
			ct.value ? a("", !0) : (S(), i(b6, {
				key: 4,
				position: z.value,
				markers: t.markers,
				onSkip: Ci
			}, null, 8, ["position", "markers"])),
			q.value && !ct.value ? (S(), i(v4, {
				key: 5,
				seconds: gt.value,
				onResume: hn,
				onRestart: gn
			}, null, 8, ["seconds"])) : a("", !0),
			vt.value && fn.value && !ct.value ? (S(), i(t6, {
				key: 6,
				media: fn.value,
				remaining: yt.value,
				total: M(8),
				counting: M(h).autoplay,
				onPlayNow: yn,
				onCancel: bn
			}, null, 8, [
				"media",
				"remaining",
				"total",
				"counting"
			])) : a("", !0),
			u(hy, {
				modelValue: Ct.value,
				"onUpdate:modelValue": r[11] ||= (e) => Ct.value = e,
				title: dn.value,
				size: "lg",
				onClose: sn
			}, {
				default: R(() => [s("div", cT, [Tt.value ? (S(), o("div", lT, [u(Ty, { label: M(v)("player.similarSearching") }, null, 8, ["label"])])) : Et.value ? (S(), o("div", uT, [
					u(Y, {
						name: "error",
						class: "similar-modal__state-icon"
					}),
					s("p", dT, k(Et.value), 1),
					s("button", {
						type: "button",
						class: "similar-modal__retry",
						onClick: cn
					}, k(M(v)("common.retry")), 1)
				])) : !Tt.value && wt.value.length === 0 ? (S(), o("div", fT, [
					u(Y, {
						name: "search",
						class: "similar-modal__state-icon"
					}),
					s("p", pT, k(M(v)("player.similarEmpty")), 1),
					s("p", mT, k(M(v)("player.similarEmptyHint")), 1)
				])) : (S(), o("ul", hT, [(S(!0), o(e, null, w(wt.value, (e) => (S(), o("li", {
					key: e.id,
					class: "similar-modal__result"
				}, [s("button", {
					type: "button",
					class: "similar-modal__result-btn",
					onClick: (t) => function(e) {
						sn(), ln?.hasRoute("player") && ln.push({
							name: "player",
							params: { id: e.id }
						}).catch(() => {});
					}(e)
				}, [s("span", _T, [e.poster_url ? (S(), o("img", {
					key: 0,
					src: M(c)(e.poster_url),
					alt: e.name,
					loading: "lazy",
					decoding: "async"
				}, null, 8, vT)) : (S(), o("span", yT, [u(Y, { name: "film" })]))]), s("span", bT, [s("span", xT, k(e.name), 1), e.year ? (S(), o("span", ST, [l(k(e.year) + " ", 1), e.runtime ? (S(), o("span", CT, " · " + k(e.runtime) + "m", 1)) : a("", !0)])) : a("", !0)])], 8, gT)]))), 128))]))])]),
				_: 1
			}, 8, ["modelValue", "title"]),
			lt.value ? (S(), i(p6, {
				key: 7,
				title: t.media.name,
				progress: M(G).progress.value,
				onBack: r[12] ||= (e) => p("back")
			}, null, 8, ["title", "progress"])) : a("", !0),
			ut.value ? (S(), i(s6, {
				key: 8,
				title: t.media.name,
				onBack: r[13] ||= (e) => p("back"),
				onRetry: dt
			}, null, 8, ["title"])) : a("", !0),
			M(x).isInRoom ? (S(), i(aw, {
				key: 9,
				position: z.value,
				duration: M(m).duration,
				"is-playing": M(m).playing,
				onSeek: Ci,
				onPlay: r[14] ||= (e) => void N.value?.play()?.catch(() => {}),
				onPause: r[15] ||= (e) => void N.value?.pause()
			}, null, 8, [
				"position",
				"duration",
				"is-playing"
			])) : a("", !0),
			M(x).isInRoom ? (S(), i(uS, { key: 10 })) : a("", !0),
			u(vC, {
				modelValue: ve.value,
				"onUpdate:modelValue": r[16] ||= (e) => ve.value = e,
				onJoined: ye
			}, null, 8, ["modelValue"]),
			u(g_, {
				open: te.value,
				shortcuts: M(ne),
				onClose: r[17] ||= (e) => te.value = !1
			}, null, 8, ["open", "shortcuts"]),
			u(w2, {
				open: _r.value,
				"onUpdate:open": r[18] ||= (e) => _r.value = e,
				"media-id": t.media.id,
				"api-base": t.apiBase ?? "",
				"preferred-langs": yr.value,
				onAdded: br
			}, null, 8, [
				"open",
				"media-id",
				"api-base",
				"preferred-langs"
			])
		])], 34));
	}
}), [["__scopeId", "data-v-05673ae2"]]), TT = "1.1.2";
function ET(e, t) {
	if (!isFinite(e) || e <= 0) return 0;
	let n = !isFinite(t) || t <= 0 ? 50 : Math.min(50, Math.max(1, Math.floor(t)));
	return Math.min(n, Math.floor(Number((Math.min(1, e) * n).toFixed(9)))) / n;
}
// src/components/MiniPlayer.vue?vue&type=script&setup=true&lang.ts
var eE = ["aria-label"], tE = ["src", "poster"], nE = {
	key: 0,
	class: "mini__body"
}, rE = { class: "mini__title" }, iE = { class: "mini__controls" }, aE = ["aria-label"], oE = ["aria-label", "aria-pressed"], sE = ["aria-label"], cE = ["aria-label"], lE = {
	key: 1,
	class: "mini__unavailable",
	role: "alert"
}, uE = { class: "mini__title mini__unavailable-text" }, dE = { class: "mini__controls" }, fE = ["aria-label"], pE = ["aria-label"], mE = {
	class: "mini__progress",
	"aria-hidden": "true"
}, hE = /*#__PURE__*/ X(/* @__PURE__ */ d({
	__name: "MiniPlayer",
	emits: ["expand"],
	setup(e, { emit: t }) {
		let c = {
			play: {
				group: "miniplayer",
				order: 90
			},
			favorite: {
				group: "miniplayer",
				order: 91
			},
			expand: {
				group: "miniplayer",
				order: 92
			},
			close: {
				group: "miniplayer",
				order: 93
			},
			openFull: {
				group: "miniplayer",
				order: 94
			}
		}, { imgSrc: l } = _3(), d = t, p = fo(), m = T9(), { t: h } = J(), g = C(null), x = C(null), w = f("resumeReporter", null), T = !1, E = C(!1), D = !1, O = !1, A = Ts(), N = ma(), P = function() {
			let e = f("mediaDirectBase", void 0);
			return r(() => fa(e));
		}(), F = r(() => p.current ? A.isFavorite(p.current.id) : !1);
		function I() {
			let e = p.current?.id;
			e && A.toggleFavorite(e, N.value);
		}
		let B = r(() => p.miniPlayer && !!p.current && (!!p.streamUrl || !!p.hlsMasterUrl)), V = r(() => !p.fullPlayerMounted), ee = r(() => p.current?.name ?? ""), H = function(e, t) {
			return r(() => ET(j(e), j(t)));
		}(() => p.progress, () => p.duration);
		L(() => m.currentSession, (e) => {
			if (!B.value || !e) return;
			let t = g.value;
			if (t && (e.state === "playing" ? (t.play()?.catch(() => {}), p.play()) : e.state === "paused" && (t.pause(), p.pause()), m.updateLocalPosition(t.currentTime), Math.abs(m.driftAmount) > 2)) {
				let n = Math.min(t.duration || e.playbackPosition, Math.max(0, e.playbackPosition));
				t.currentTime = n, p.updateProgress(n, t.duration || p.duration);
			}
		});
		function U() {
			let e = g.value;
			e && (e.volume = p.volume, e.muted = p.muted, e.playbackRate = p.rate, p.position > 0 && (!e.duration || p.position < e.duration) && (e.currentTime = p.position), p.playing && e.play()?.catch(() => {}));
		}
		function te() {
			p.play(), m.notifyTransportCommand("", "play");
		}
		function ne() {
			p.pause(), m.notifyTransportCommand("", "pause");
		}
		function re() {
			let e = g.value;
			e && (p.updateProgress(e.currentTime, e.duration), m.isInRoom && m.updateLocalPosition(e.currentTime));
		}
		function ie() {
			T || (T = !0, w?.finish());
		}
		function ae() {
			let e = g.value;
			e && (e.paused ? e.play()?.catch(() => {}) : e.pause());
		}
		function oe() {
			p.current && d("expand", p.current.id);
		}
		function se() {
			w?.reportFinal?.(), p.closePlayer();
		}
		function ce() {
			p.pause(), E.value = !0;
		}
		function le() {
			let e = g.value?.error?.code;
			console.debug("[phlix-ui] MiniPlayer: media error", e ?? "unknown"), p.hlsMasterUrl && V.value ? ue() : ce();
		}
		function ue() {
			let e = p.current?.id;
			O || (!e || D ? ce() : (D = !0, O = !0, p.pause(), (async () => {
				try {
					let t = P.value || N.value, n = (await new da({ baseUrl: N.value }).get(`/api/v1/media/${encodeURIComponent(e)}`))?.item?.stream_url;
					if (p.current?.id !== e || !n) throw Error("dock re-mint unavailable");
					x.value?.destroy(), x.value = null, p.streamUrl = /^https?:\/\//.test(n) ? n : `${t}${n}`, p.hlsMasterUrl = "", E.value = !1;
				} catch {
					ce();
				} finally {
					O = !1;
				}
			})()));
		}
		let de = 0;
		async function fe() {
			let e = g.value;
			if (!e || !p.hlsMasterUrl) return;
			let t = ++de, n = p.hlsMasterUrl;
			x.value?.destroy(), x.value = null;
			try {
				let r = await Tm(e, n, {
					startPosition: p.position,
					onReady: () => {
						let e = g.value;
						e && (e.volume = p.volume, e.muted = p.muted, e.playbackRate = p.rate, p.playing && e.play()?.catch(() => {}));
					},
					onError: () => {
						t === de && p.hlsMasterUrl === n && ue();
					}
				});
				if (t !== de || !B.value || !V.value || p.hlsMasterUrl !== n) {
					r.destroy();
					return;
				}
				x.value = r;
			} catch {}
		}
		return L(() => [
			B.value,
			p.hlsMasterUrl,
			V.value
		], async ([e, t, n]) => {
			!e || !t || !n ? (x.value?.destroy(), x.value = null) : await fe();
		}, { flush: "post" }), b(async () => {
			B.value && p.hlsMasterUrl && V.value && await fe();
		}), L(() => p.current?.id, () => {
			T = !1, E.value = !1, D = !1, O = !1;
		}), L(() => p.playing, (e) => {
			let t = g.value;
			t && (e && t.paused ? t.play()?.catch(() => {}) : !e && !t.paused && t.pause());
		}), L(() => p.lastCommand, (e) => {
			let t = g.value;
			if (!e || !t) return;
			let n = e.type === "seekTo" ? e.value : p.position + e.value, r = t.duration && t.duration > 0 ? t.duration : p.duration, i = r > 0 ? Math.min(r, Math.max(0, n)) : Math.max(0, n);
			t.currentTime = i, p.updateProgress(i, t.duration || void 0), m.notifyTransportCommand("", "seek", { position: i });
		}), y(() => {
			w?.reportFinal?.(), de++, x.value?.destroy(), x.value = null, g.value?.pause?.();
		}), (e, t) => (S(), i(n, { name: "mini" }, {
			default: R(() => [B.value ? (S(), o("div", {
				key: 0,
				class: "mini",
				role: "region",
				"data-player-surface": "",
				"aria-label": M(h)("player.miniPlayer")
			}, [
				s("video", {
					ref_key: "videoRef",
					ref: g,
					class: "mini__video",
					src: M(p).streamUrl,
					poster: M(l)(M(p).current?.poster_url) ?? void 0,
					preload: "metadata",
					playsinline: "",
					onLoadedmetadata: U,
					onPlay: te,
					onPause: ne,
					onTimeupdate: re,
					onEnded: ie,
					onError: le,
					onClick: oe
				}, null, 40, tE),
				E.value ? (S(), o("div", lE, [s("p", uE, k(M(h)("player.transcodeHeading")), 1), s("div", dE, [z((S(), o("button", {
					type: "button",
					class: "mini__btn mini__btn--open",
					"data-testid": "mini-open-full",
					"aria-label": M(h)("player.expand"),
					onClick: oe
				}, [u(Y, { name: "expand" })], 8, fE)), [[M(rg), c.openFull]]), z((S(), o("button", {
					type: "button",
					class: "mini__btn mini__btn--close",
					"aria-label": M(h)("player.closePlayer"),
					onClick: se
				}, [u(Y, { name: "x" })], 8, pE)), [[M(rg), c.close]])])])) : (S(), o("div", nE, [s("p", rE, k(ee.value), 1), s("div", iE, [
					z((S(), o("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": M(p).playing ? M(h)("player.pause") : M(h)("player.play"),
						onClick: ae
					}, [u(Y, { name: M(p).playing ? "pause" : "play" }, null, 8, ["name"])], 8, aE)), [[M(rg), c.play]]),
					M(p).current ? z((S(), o("button", {
						key: 0,
						type: "button",
						class: _(["mini__btn mini__btn--favorite", { "is-on": F.value }]),
						"aria-label": F.value ? M(h)("itemActions.removeFavorite") : M(h)("itemActions.addFavorite"),
						"aria-pressed": F.value ? "true" : "false",
						onClick: I
					}, [u(Y, { name: F.value ? "bookmark" : "bookmark-plus" }, null, 8, ["name"])], 10, oE)), [[M(rg), c.favorite]]) : a("", !0),
					z((S(), o("button", {
						type: "button",
						class: "mini__btn",
						"aria-label": M(h)("player.expand"),
						onClick: oe
					}, [u(Y, { name: "expand" })], 8, sE)), [[M(rg), c.expand]]),
					z((S(), o("button", {
						type: "button",
						class: "mini__btn mini__btn--close",
						"aria-label": M(h)("player.closePlayer"),
						onClick: se
					}, [u(Y, { name: "x" })], 8, cE)), [[M(rg), c.close]])
				])])),
				s("div", mE, [s("div", {
					class: "mini__progress-fill",
					style: v({ transform: `scaleX(${M(H)})` })
				}, null, 4)])
			], 8, eE)) : a("", !0)]),
			_: 1
		}));
	}
}), [["__scopeId", "data-v-2fbe642f"]]);
export { E2 as AMBIENT_SAMPLE_H, e4 as AMBIENT_SAMPLE_INTERVAL_MS, T2 as AMBIENT_SAMPLE_W, Tg as ARROW_ICONS, n_ as ARROW_LABELS, p4 as AmbientCanvas, p0 as CAPTION_BACKGROUND_OPTIONS, f0 as CAPTION_COLOR_OPTIONS, m0 as CAPTION_EDGE_OPTIONS, d0 as CAPTION_SIZE_OPTIONS, l0 as CAPTION_SIZE_SCALE, b0 as CaptionOverlay, ly as CaptionsMenu, y4 as DIRECT_PLAY_EXTENSIONS, hE as MiniPlayer, xg as PLAYER_SHORTCUTS, wT as Player, m1 as QualityMenu, wa as RESUME_MAX_RATIO, Ca as RESUME_MIN_SECONDS, v4 as ResumePrompt, _m as Scrubber, g_ as ShortcutsHelp, m6 as SkipButton, p1 as SpeedMenu, w2 as SubtitleSearch, b4 as TRANSCODE_EXTENSIONS, s6 as TranscodeNotice, p6 as TranscodePreparing, e3 as UPNEXT_COUNTDOWN_SECONDS, n3 as UPNEXT_RING_CIRCUMFERENCE, t3 as UPNEXT_RING_RADIUS, t6 as UpNext, E_ as VolumeControl, e0 as activeAudioIndex, s4 as ambientGradient, E1 as applyAudioTrack, T1 as applyTrackModes, Tm as attachHls, n4 as averageRegion, y0 as captionStyleVars, r0 as cleanCueText, v0 as edgeShadow, S4 as extensionOf, nm as formatTime, o_ as handleShortcut, w1 as hasActiveCaptions, d4 as isBatterySaving, _h as isFailedStatus, w4 as isFatalMediaError, Sm as isNativeHlsSupported, gh as isPlayable, i_ as isTypingTarget, S1 as listAudioTracks, x1 as listSubtitleTracks, C4 as needsTranscode, ah as parseSubtitleTracks, mh as parseTranscodeStart, hh as parseTranscodeStatus, TT as phlixUiVersion, i0 as readActiveCueLines, vh as resolveStreamUrl, C1 as resolveTextTrack, i4 as rgbString, a4 as rgbaString, r3 as ringDashoffset, r4 as sampleAmbient, sh as transcodeStartPath, ph as transcodeStatusPath, xh as useHlsTranscode, s_ as useKeyboardShortcuts, fo as usePlayerStore };

//# sourceMappingURL=player.js.map