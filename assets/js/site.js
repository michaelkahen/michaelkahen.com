(() => {
	const shell = document.getElementById("site-shell");
	const copyEmailButton = document.getElementById("copy-email-button");
	const toast = document.getElementById("site-toast");
	const routeAnnouncer = document.getElementById("route-announcer");
	const views = new Map();
	const navigationLinks = Array.from(
		document.querySelectorAll("[data-nav-route]"),
	);
	const index = document.querySelector(".index");
	const indexSections = new Set(["home", "projects", "contact", "resume"]);
	const routes = {
		home: {
			title: "Michael Kahen | Computer Engineer & Software Developer",
			announcement: "Portfolio",
			navigationRoute: "home",
		},
		projects: {
			title: "Projects | Michael Kahen",
			announcement: "Projects",
			navigationRoute: "projects",
		},
		ecosystem: {
			title: "ASCII ecosystem simulation | Michael Kahen",
			announcement: "ASCII ecosystem simulation",
			navigationRoute: "projects",
		},
		cpu: {
			title: "RISC-V Pipeline Lab | Michael Kahen",
			announcement: "RISC-V pipeline lab",
			navigationRoute: "projects",
		},
		resume: {
			title: "Resume | Michael Kahen",
			announcement: "Resume",
			navigationRoute: "resume",
		},
		contact: {
			title: "Contact | Michael Kahen",
			announcement: "Contact",
			navigationRoute: "contact",
		},
	};
	const featureModules = {
		ecosystem: {
			apiName: "ECOSYSTEM",
			api: window.ECOSYSTEM,
			loader: document.getElementById("ecosystem-loader"),
			scriptUrl: shell.dataset.ecosystemScript,
			stylesheetUrl: shell.dataset.ecosystemStyle,
			failureTitle: "ASCII ecosystem simulation couldn’t load",
			respectsMotionPreference: true,
		},
		cpu: {
			apiName: "CPU_LAB",
			api: window.CPU_LAB,
			loader: document.getElementById("cpu-loader"),
			scriptUrl: shell.dataset.cpuScript,
			stylesheetUrl: shell.dataset.cpuStyle,
			failureTitle: "RISC-V Pipeline Lab couldn’t load",
			respectsMotionPreference: false,
		},
	};

	let activeRoute = null;
	let toastTimer = 0;
	const motionPreference = window.matchMedia(
		"(prefers-reduced-motion: reduce)",
	);
	let motionChoice = readPreference("mk-motion");
	const prefersPause = () =>
		motionChoice === "paused" ||
		(motionChoice !== "running" && motionPreference.matches);

	document.querySelectorAll("[data-view]").forEach((view) => {
		views.set(view.dataset.view, view);
	});

	// Demo views are mutually exclusive and only available with JavaScript.
	document.querySelectorAll("#cpu-title, #ecosystem-title").forEach((title) => {
		const heading = document.createElement("h1");
		heading.id = title.id;
		heading.append(...title.childNodes);
		title.replaceWith(heading);
	});

	function readPreference(key) {
		try {
			return window.localStorage.getItem(key);
		} catch (_error) {
			return null;
		}
	}

	function writePreference(key, value) {
		try {
			window.localStorage.setItem(key, value);
		} catch (_error) {
			// Preferences are optional when storage is unavailable.
		}
	}

	function routeFromHash() {
		const requestedRoute = window.location.hash.slice(1).toLowerCase();
		return Object.hasOwn(routes, requestedRoute) ? requestedRoute : "home";
	}

	function applyMotionPreference() {
		featureModules.ecosystem.api?.setPaused(prefersPause());
	}

	function showToast(message) {
		window.clearTimeout(toastTimer);
		toast.textContent = message;
		toast.hidden = false;
		toastTimer = window.setTimeout(() => {
			toast.hidden = true;
		}, 2200);
	}

	function updateNavigation(route) {
		const currentNavigationRoute = routes[route].navigationRoute;
		navigationLinks.forEach((link) => {
			if (link.dataset.navRoute === currentNavigationRoute) {
				link.setAttribute("aria-current", "page");
			} else {
				link.removeAttribute("aria-current");
			}
		});
	}

	function focusViewHeading(view) {
		const heading = view.querySelector("h1, h2");
		if (!heading) {
			return;
		}

		heading.setAttribute("tabindex", "-1");
		heading.focus({ preventScroll: true });
		heading.addEventListener(
			"blur",
			() => {
				heading.removeAttribute("tabindex");
			},
			{ once: true },
		);
	}

	function revealView(route, moveFocus) {
		const nextView = views.get(route);
		if (!nextView) {
			return;
		}

		if (activeRoute !== route) {
			featureModules[activeRoute]?.api?.setActive(false);
		}

		// The index uses ordinary anchors. Only the full-screen tools replace it.
		index.hidden = !indexSections.has(route);
		views.forEach((view, viewRoute) => {
			view.hidden = indexSections.has(viewRoute) ? index.hidden : viewRoute !== route;
		});

		activeRoute = route;
		shell.dataset.route = route;
		document.title = routes[route].title;
		updateNavigation(route);
		if (moveFocus || route !== "home") {
			nextView.scrollIntoView({ block: "start" });
		}

		const feature = featureModules[route];
		if (moveFocus || feature) {
			// Direct launches also need focus inside the lab for keyboard shortcuts.
			const focus = () => window.requestAnimationFrame(() => {
				if (activeRoute !== route) return;
				if (feature && !feature.api) {
					feature.loader.querySelector("button")?.focus();
				} else {
					focusViewHeading(nextView);
				}
			});
			if (feature) loadFeatureModule(route).then(focus);
			else focus();
		}

		routeAnnouncer.textContent = routes[route].announcement + " opened";
	}

	function loadAsset(feature, type) {
		// Keep successful and in-flight requests when the other asset fails.
		if (feature[type]) return feature[type];
		const url = feature[type + "Url"];
		const isScript = type === "script";
		const element = document.createElement(isScript ? "script" : "link");
		if (isScript) {
			element.src = url;
			element.async = true;
		} else {
			element.rel = "stylesheet";
			element.href = url;
		}

		feature[type] = new Promise((resolve, reject) => {
			element.addEventListener("load", () => {
				if (isScript && typeof window[feature.apiName]?.setActive !== "function") {
					reject(new Error("The demo could not start."));
				} else {
					resolve();
				}
			}, { once: true });
			element.addEventListener("error", () => {
				reject(new Error("Unable to load " + url + "."));
			}, { once: true });
			(isScript ? document.body : document.head).appendChild(element);
		}).catch((error) => {
			element.remove();
			feature[type] = null;
			throw error;
		});
		return feature[type];
	}

	function featureShouldBeActive(route) {
		return !document.hidden && activeRoute === route;
	}

	function showFeatureError(route) {
		const feature = featureModules[route];
		const content = document.createElement("div");
		const title = document.createElement("strong");
		const detail = document.createElement("small");
		const retry = document.createElement("button");
		const back = document.createElement("a");
		retry.type = "button";
		retry.textContent = "Try again";
		retry.addEventListener("click", () => revealView(route, true));
		back.href = "#projects";
		back.textContent = "← Back to projects";
		content.className = "feature-loader__error";
		title.textContent = feature.failureTitle;
		detail.textContent = "Check your connection and try again.";
		content.append(title, detail, retry, back);
		feature.loader.setAttribute("role", "alert");
		feature.loader.append(content);
	}

	function loadFeatureModule(route) {
		const feature = featureModules[route];
		const view = views.get(route);
		if (feature.api) {
			feature.loader.hidden = true;
			feature.api.setActive(featureShouldBeActive(route));
			return Promise.resolve();
		}
		if (feature.loading) return feature.loading;

		feature.loader.querySelector(".feature-loader__error")?.remove();
		feature.loader.setAttribute("role", "status");
		view.setAttribute("aria-busy", "true");
		feature.loading = Promise.all([
			loadAsset(feature, "stylesheet"),
			loadAsset(feature, "script"),
		])
			.then(() => {
				feature.api = window[feature.apiName];
				feature.loader.hidden = true;
				if (feature.respectsMotionPreference) applyMotionPreference();
				feature.api.setActive(featureShouldBeActive(route));
			})
			.catch(() => {
				feature.api = null;
				feature.loader.hidden = false;
				showFeatureError(route);
			})
			.finally(() => {
				view.removeAttribute("aria-busy");
				feature.loading = null;
			});
		return feature.loading;
	}

	function copyEmailAddress() {
		const email = copyEmailButton.dataset.email;
		const fallbackCopy = () => {
			const field = document.createElement("textarea");
			field.value = email;
			field.setAttribute("readonly", "");
			field.style.position = "fixed";
			field.style.opacity = "0";
			document.body.appendChild(field);
			field.select();
			try {
				return document.execCommand("copy");
			} catch (_error) {
				return false;
			} finally {
				field.remove();
				copyEmailButton.focus({ preventScroll: true });
			}
		};

		if (navigator.clipboard && window.isSecureContext) {
			navigator.clipboard.writeText(email).then(
				() => {
					showToast("Email address copied");
				},
				() => {
					showToast(fallbackCopy() ? "Email address copied" : email);
				},
			);
			return;
		}

		showToast(fallbackCopy() ? "Email address copied" : email);
	}

	copyEmailButton.addEventListener("click", copyEmailAddress);

	document.addEventListener("keydown", (event) => {
		const target = event.target;
		const targetIsEditable =
			target instanceof HTMLElement &&
			(target.isContentEditable ||
				["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName));

		if (event.key === "Escape") {
			if (!targetIsEditable && activeRoute !== "home") {
				event.preventDefault();
				window.location.hash = ["ecosystem", "cpu"].includes(activeRoute)
					? "projects"
					: "home";
			}
			return;
		}

		if (targetIsEditable || event.repeat || !event.altKey) {
			return;
		}

		const ecosystem = featureModules.ecosystem.api;
		if (
			activeRoute === "ecosystem" &&
			ecosystem &&
			(event.code === "KeyM" || event.key.toLowerCase() === "m")
		) {
			event.preventDefault();
			const paused = !ecosystem.isPaused();
			ecosystem.setPaused(paused);
			motionChoice = paused ? "paused" : "running";
			writePreference("mk-motion", motionChoice);
			showToast(paused ? "Simulation paused" : "Simulation resumed");
		}
	});

	document.querySelector(".skip-link").addEventListener("click", (event) => {
		event.preventDefault();
		views.get(activeRoute).scrollIntoView({ block: "start" });
		focusViewHeading(views.get(activeRoute));
	});

	motionPreference.addEventListener("change", () => {
		if (motionChoice !== "paused" && motionChoice !== "running") {
			applyMotionPreference();
		}
	});

	document.addEventListener("visibilitychange", () => {
		for (const [route, feature] of Object.entries(featureModules)) {
			feature.api?.setActive(featureShouldBeActive(route));
		}
	});

	window.addEventListener("hashchange", () => {
		revealView(routeFromHash(), true);
	});

	applyMotionPreference();
	revealView(routeFromHash(), false);
})();
