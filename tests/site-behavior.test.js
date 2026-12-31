const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const source = fs.readFileSync(
	path.join(__dirname, "../assets/js/site.js"),
	"utf8",
);

// Minimal DOM fixture: exercise the real controller without browser dependencies.
function boot({
	reduced = false,
	storedMotion = null,
	hash = "",
	blockedStorage = false,
} = {}) {
	class Element {
		constructor() {
			this.dataset = {};
			this.attributes = new Map();
			this.listeners = new Map();
			this.classes = new Set();
			this.children = [];
			this.classList = {
				add: (value) => this.classes.add(value),
				remove: (value) => this.classes.delete(value),
				toggle: (value, enabled) =>
					enabled ? this.classes.add(value) : this.classes.delete(value),
			};
		}
		addEventListener(type, callback) {
			const callbacks = this.listeners.get(type) || [];
			callbacks.push(callback);
			this.listeners.set(type, callbacks);
		}
		emit(type, event = {}) {
			for (const callback of this.listeners.get(type) || []) callback(event);
		}
		setAttribute(key, value) {
			this.attributes.set(key, value);
		}
		removeAttribute(key) {
			this.attributes.delete(key);
		}
		append(...children) {
			for (const child of children) {
				child.parent = this;
				this.children.push(child);
			}
		}
		appendChild(child) { this.append(child); }
		remove() {
			this.parent.children = this.parent.children.filter((node) => node !== this);
		}
		querySelector(selector) {
			if (selector === ".feature-loader__error") {
				return this.children.find((node) => node.className === "feature-loader__error");
			}
			if (selector === "button") {
				return this.children.flatMap((node) => node.children).find((node) => node.tagName === "BUTTON");
			}
			return this.child || (this.child = new Element());
		}
		scrollIntoView() { this.scrolled = true; }
		focus() {
			document.activeElement = this;
		}
	}
	const elements = new Map();
	const get = (id) => {
		if (!elements.has(id)) elements.set(id, new Element());
		return elements.get(id);
	};
	const views = [
		"home",
		"projects",
		"resume",
		"contact",
		"cpu",
		"ecosystem",
	].map((route) => {
		const view = get(route);
		view.dataset.view = route;
		return view;
	});
	const links = views.map((view) => {
		const link = new Element();
		link.dataset.navRoute = view.dataset.view;
		return link;
	});
	const document = new Element();
	document.head = new Element();
	document.body = new Element();
	document.createElement = (tag) => Object.assign(new Element(), { tagName: tag.toUpperCase() });
	document.hidden = false;
	document.getElementById = get;
	document.querySelector = get;
	document.querySelectorAll = (selector) =>
		({
			"[data-view]": views,
			"[data-nav-route]": links,
		})[selector] || [];
	const storage = new Map(storedMotion ? [["mk-motion", storedMotion]] : []);
	const preference = new Element();
	preference.matches = reduced;
	const window = new Element();
	window.location = { hash };
	window.matchMedia = () => preference;
	window.localStorage = {
		getItem(key) {
			if (blockedStorage) throw new Error("Storage blocked");
			return storage.get(key) || null;
		},
		setItem(key, value) {
			if (blockedStorage) throw new Error("Storage blocked");
			storage.set(key, value);
		},
	};
	window.requestAnimationFrame = (callback) => {
		callback();
		return 1;
	};
	window.cancelAnimationFrame = () => {};
	window.setTimeout = () => 1;
	window.clearTimeout = () => {};
	const featureCalls = [];
	let paused = false;
	window.ECOSYSTEM = {
		setActive: (value) => featureCalls.push(["active", value]),
		isPaused: () => paused,
		setPaused(value) {
			paused = value;
			featureCalls.push(["paused", value]);
		},
	};
	vm.runInNewContext(source, {
		window,
		document,
		navigator: {},
		Element,
		HTMLElement: Element,
	});
	return { get, document, window, storage, preference, featureCalls, links };
}

function toggleMotion(app) {
	app.document.emit("keydown", { altKey: true, key: "m", preventDefault() {} });
}

test("reduced motion starts the ecosystem paused", () => {
	const app = boot({ reduced: true, hash: "#ecosystem" });
	assert.deepEqual(app.featureCalls, [
		["paused", true],
		["active", true],
	]);
	assert.equal(app.get("ecosystem").hidden, false);
});

test("Alt+M toggles the live pause state after a button or Space change", () => {
	const app = boot({ reduced: true, hash: "#ecosystem" });
	const simulation = app.window.ECOSYSTEM;
	simulation.setPaused(false);
	toggleMotion(app);
	assert.equal(simulation.isPaused(), true);
	assert.equal(app.storage.get("mk-motion"), "paused");
});

const settle = () => new Promise((resolve) => setImmediate(resolve));

test("direct CPU launches focus the lab once both assets load", async () => {
	const { document, window, get } = boot({ hash: "#cpu" });
	window.CPU_LAB = { setActive() {} };
	document.body.children[0].emit("load");
	await settle();
	assert.equal(document.activeElement, undefined);
	document.head.children[0].emit("load");
	await settle();
	assert.equal(document.activeElement, get("cpu").child);
	assert.equal(get("cpu-loader").hidden, true);
});

for (const failure of ["script", "stylesheet"]) {
	test("CPU lab retries only the failed " + failure, async () => {
		const { document, window, get } = boot({ hash: "#cpu" });
		const loader = get("cpu-loader");
		const failed = failure === "script" ? document.body : document.head;
		const other = failure === "script" ? document.head : document.body;
		const success = other.children[0];
		const calls = [];
		const api = { setActive: (active) => calls.push(active) };
		if (failure === "stylesheet") window.CPU_LAB = api;
		success.emit("load");
		failed.children[0].emit("error");
		await settle();
		document.emit("visibilitychange");
		assert.deepEqual(calls, []);
		assert.equal(failed.children.length, 0);
		assert.equal(loader.attributes.get("role"), "alert");
		assert.equal(document.activeElement, loader.querySelector("button"));
		if (failure === "script") {
			document.activeElement.emit("click");
		} else {
			window.location.hash = "#projects";
			window.emit("hashchange");
			window.location.hash = "#cpu";
			window.emit("hashchange");
		}
		assert.equal(other.children.length, 1);
		assert.equal(other.children[0], success);
		assert.equal(failed.children.length, 1);
		window.CPU_LAB = api;
		failed.children[0].emit("load");
		await settle();
		assert.deepEqual(calls, [true]);
		assert.equal(loader.hidden, true);
		assert.equal(document.activeElement, get("cpu").child);
	});
}

test("explicit ecosystem motion choice overrides the system and is persisted", () => {
	const app = boot({ reduced: true, storedMotion: "running", hash: "#ecosystem" });
	assert.deepEqual(app.featureCalls[0], ["paused", false]);
	toggleMotion(app);
	assert.equal(app.storage.get("mk-motion"), "paused");
	app.preference.matches = false;
	app.preference.emit("change");
	assert.deepEqual(app.featureCalls.at(-1), ["paused", true]);
});

test("system motion changes are followed until the visitor makes a choice", () => {
	const app = boot();
	app.preference.matches = true;
	app.preference.emit("change");
	assert.deepEqual(app.featureCalls.at(-1), ["paused", true]);
	assert.equal(app.storage.has("mk-motion"), false);
});

test("blocked browser storage does not break routing or motion preferences", () => {
	const app = boot({ blockedStorage: true, hash: "#ecosystem" });
	toggleMotion(app);
	assert.deepEqual(app.featureCalls.at(-1), ["paused", true]);
	app.window.location.hash = "#contact";
	app.window.emit("hashchange");
	assert.equal(app.get("contact").hidden, false);
	assert.equal(app.document.title, "Contact | Michael Kahen");
});

test("skip link focuses the current route without changing its URL", () => {
	const app = boot({ hash: "#resume" });
	let prevented = false;
	app.get(".skip-link").emit("click", {
		preventDefault: () => {
			prevented = true;
		},
	});
	assert.equal(prevented, true);
	assert.equal(app.window.location.hash, "#resume");
	assert.equal(app.document.activeElement, app.get("resume").child);
});

test("route changes update focus and stop the outgoing demo", () => {
	const app = boot({ hash: "#ecosystem" });
	app.window.location.hash = "#contact";
	app.window.emit("hashchange");
	assert.deepEqual(app.featureCalls.at(-1), ["active", false]);
	assert.equal(app.get("ecosystem").hidden, true);
	assert.equal(app.get("contact").hidden, false);
	assert.equal(app.document.activeElement, app.get("contact").child);
	assert.equal(
		app.links
			.find((link) => link.dataset.navRoute === "contact")
			.attributes.get("aria-current"),
		"page",
	);
});

test("background tabs suspend demos and restore only the current route", () => {
	const app = boot({ hash: "#ecosystem" });
	app.document.hidden = true;
	app.document.emit("visibilitychange");
	assert.deepEqual(app.featureCalls.at(-1), ["active", false]);
	app.document.hidden = false;
	app.document.emit("visibilitychange");
	assert.deepEqual(app.featureCalls.at(-1), ["active", true]);
});

test("unknown routes fall back to home", () => {
	const app = boot({ hash: "#not-a-route" });
	assert.equal(app.get("home").hidden, false);
	assert.equal(app.get("site-shell").dataset.route, "home");
});

test("index anchors keep all portfolio sections readable and both demos inactive", () => {
	const app = boot();
	for (const route of ["projects", "resume", "contact", "home"]) {
		app.window.location.hash = "#" + route;
		app.window.emit("hashchange");
		for (const section of ["home", "projects", "resume", "contact"]) {
			assert.equal(app.get(section).hidden, false);
		}
		assert.equal(app.get(route).scrolled, true);
		assert.equal(app.get("cpu").hidden, true);
		assert.equal(app.get("ecosystem").hidden, true);
	}
});
