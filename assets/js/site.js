(() => {
	const shell = document.getElementById("site-shell");
	const factoryMap = document.getElementById("factory-map");
	const altModeButton = document.getElementById("alt-mode-button");
	const motionButton = document.getElementById("motion-button");
	const copyEmailButton = document.getElementById("copy-email-button");
	const toast = document.getElementById("site-toast");
	const routeAnnouncer = document.getElementById("route-announcer");
	const views = new Map();
	const navigationLinks = Array.from(
		document.querySelectorAll("[data-nav-route]"),
	);
	const machines = Array.from(document.querySelectorAll("[data-machine]"));
	const index = document.querySelector(".index");
	const indexSections = new Set(["home", "projects", "contact", "resume"]);
	let factoryStyles;
	const routes = {
		home: {
			title: "Michael Kahen | Computer Engineer & Software Developer",
			announcement: "Portfolio",
			navigationRoute: "home",
		},
		factory: {
			title: "Factory | Michael Kahen",
			announcement: "Factory floor",
			navigationRoute: "factory",
		},
		projects: {
			title: "Projects | Michael Kahen",
			announcement: "Projects",
			navigationRoute: "projects",
		},
		ecosystem: {
			title: "Autonomous Ecosystem | Michael Kahen",
			announcement: "Autonomous ecosystem simulation",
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
			loader: document.getElementById("ecosystem-loader"),
			scriptUrl: shell.dataset.ecosystemScript,
			stylesheetUrl: shell.dataset.ecosystemStyle,
			failureTitle: "BIOSPHERE FAILED TO INITIALIZE",
			failureToast: "Unable to load the ecosystem",
			respectsMotionPreference: true,
		},
		cpu: {
			apiName: "CPU_LAB",
			loader: document.getElementById("cpu-loader"),
			scriptUrl: shell.dataset.cpuScript,
			stylesheetUrl: shell.dataset.cpuStyle,
			failureTitle: "CPU LAB FAILED TO INITIALIZE",
			failureToast: "Unable to load the CPU lab",
			respectsMotionPreference: false,
		},
	};
	const featureLoadPromises = new Map();

	let activeRoute = null;
	let toastTimer = 0;
	let altModeEnabled = readPreference("mk-alt-mode") === "enabled";
	const motionPreference = window.matchMedia(
		"(prefers-reduced-motion: reduce)",
	);
	let motionChoice = readPreference("mk-motion");
	let motionPaused =
		motionChoice === "paused" ||
		(motionChoice !== "running" && motionPreference.matches);

	document.querySelectorAll("[data-view]").forEach((view) => {
		views.set(view.dataset.view, view);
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

	function setAltMode(enabled, announce) {
		altModeEnabled = Boolean(enabled);
		shell.classList.toggle("is-alt-mode", altModeEnabled);
		altModeButton.setAttribute("aria-pressed", String(altModeEnabled));
		altModeButton.querySelector(".utility-button__label").textContent =
			altModeEnabled ? "ALT MODE ON" : "ALT MODE";
		writePreference("mk-alt-mode", altModeEnabled ? "enabled" : "disabled");

		if (announce) {
			showToast(altModeEnabled ? "Alt mode enabled" : "Alt mode disabled");
		}
	}

	function setMotionPaused(paused, announce) {
		motionPaused = Boolean(paused);
		shell.classList.toggle("is-motion-paused", motionPaused);
		motionButton.setAttribute("aria-pressed", String(motionPaused));
		motionButton.querySelector(".utility-button__label").textContent =
			motionPaused ? "MOTION OFF" : "MOTION ON";
		if (window.ECOSYSTEM) {
			window.ECOSYSTEM.setPaused(motionPaused);
		}

		if (announce) {
			motionChoice = motionPaused ? "paused" : "running";
			writePreference("mk-motion", motionChoice);
			showToast(
				motionPaused ? "Ambient motion paused" : "Ambient motion resumed",
			);
		}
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

		if (
			activeRoute === "ecosystem" &&
			route !== "ecosystem" &&
			window.ECOSYSTEM
		) {
			window.ECOSYSTEM.setActive(false);
		}

		if (activeRoute === "cpu" && route !== "cpu" && window.CPU_LAB) {
			window.CPU_LAB.setActive(false);
		}

		// The index uses ordinary anchors. Only the full-screen tools replace it.
		index.hidden = !indexSections.has(route);
		views.forEach((view, viewRoute) => {
			view.hidden = indexSections.has(viewRoute) ? index.hidden : viewRoute !== route;
		});

		if (route === "factory" && !factoryStyles) {
			factoryStyles = loadStylesheet(shell.dataset.factoryStyle)
				.then(() => nextView.classList.add("ready"))
				.catch(() => {
					factoryStyles = null;
					showToast("Unable to load the factory view");
					window.location.hash = "home";
				});
		}

		activeRoute = route;
		shell.dataset.route = route;
		document.title = routes[route].title;
		updateNavigation(route);
		if (moveFocus || route !== "home") {
			nextView.scrollIntoView({ block: "start" });
		}

		const ready = route === "factory" ? factoryStyles :
			featureModules[route] && loadFeatureModule(route);

		if (moveFocus) {
			// Lazy views hide their headings until the stylesheet has loaded.
			const focus = () => window.requestAnimationFrame(() => {
				if (activeRoute === route) focusViewHeading(nextView);
			});
			if (ready) ready.then(focus);
			else focus();
		}

		routeAnnouncer.textContent = routes[route].announcement + " opened";
	}

	function loadStylesheet(url) {
		return new Promise((resolve, reject) => {
			const link = document.createElement("link");
			link.rel = "stylesheet";
			link.href = url;
			link.addEventListener(
				"load",
				() => {
					resolve(link);
				},
				{ once: true },
			);
			link.addEventListener(
				"error",
				() => {
					link.remove();
					reject(new Error("Unable to load " + url + "."));
				},
				{ once: true },
			);
			document.head.appendChild(link);
		});
	}

	function loadScript(url) {
		return new Promise((resolve, reject) => {
			const script = document.createElement("script");
			script.src = url;
			script.async = true;
			script.addEventListener(
				"load",
				() => {
					resolve(script);
				},
				{ once: true },
			);
			script.addEventListener(
				"error",
				() => {
					script.remove();
					reject(new Error("Unable to load " + url + "."));
				},
				{ once: true },
			);
			document.body.appendChild(script);
		});
	}

	function featureShouldBeActive(route) {
		return !document.hidden && activeRoute === route;
	}

	function showFeatureError(feature, error) {
		const content = document.createElement("div");
		const title = document.createElement("strong");
		const detail = document.createElement("small");
		const back = document.createElement("a");
		back.href = "#projects";
		back.textContent = "← Back to projects";
		content.className = "feature-loader__error";
		title.textContent = feature.failureTitle;
		detail.textContent = error.message;
		content.append(title, detail, back);
		feature.loader.replaceChildren(content);
		feature.loader.setAttribute("role", "alert");
		showToast(feature.failureToast);
	}

	function loadFeatureModule(route) {
		const feature = featureModules[route];
		const view = views.get(route);
		const existingApi = window[feature.apiName];
		const pendingLoad = featureLoadPromises.get(route);

		if (pendingLoad) {
			return pendingLoad.then((api) => {
				if (api) {
					api.setActive(featureShouldBeActive(route));
				}
				return api;
			});
		}

		if (existingApi) {
			feature.loader.hidden = true;
			existingApi.setActive(featureShouldBeActive(route));
			return Promise.resolve(existingApi);
		}

		feature.loader.hidden = false;
		feature.loader.setAttribute("role", "status");
		view.setAttribute("aria-busy", "true");
		const loadPromise = Promise.all([
			loadStylesheet(feature.stylesheetUrl),
			loadScript(feature.scriptUrl),
		])
			.then(() => {
				const api = window[feature.apiName];
				if (!api || typeof api.setActive !== "function") {
					throw new Error("The feature lifecycle API did not initialize.");
				}

				feature.loader.hidden = true;
				view.removeAttribute("aria-busy");
				if (feature.respectsMotionPreference) api.setPaused(motionPaused);
				api.setActive(featureShouldBeActive(route));
				return api;
			})
			.catch((error) => {
				const api = window[feature.apiName];
				if (api && typeof api.setActive === "function") {
					api.setActive(false);
				}
				view.removeAttribute("aria-busy");
				showFeatureError(feature, error);
				return null;
			});

		featureLoadPromises.set(route, loadPromise);
		return loadPromise;
	}

	function setFactoryRoute(machineName) {
		factoryMap.dataset.activeMachine = machineName || "";
	}

	function machineLostFocus(machine) {
		window.requestAnimationFrame(() => {
			if (
				!machine.matches(":hover") &&
				!machine.contains(document.activeElement)
			) {
				setFactoryRoute("");
			}
		});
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

	machines.forEach((machine) => {
		const machineName = machine.dataset.machine;
		machine.addEventListener("pointerenter", () => {
			setFactoryRoute(machineName);
		});
		machine.addEventListener("pointerleave", () => {
			machineLostFocus(machine);
		});
		machine.addEventListener("focus", () => {
			setFactoryRoute(machineName);
		});
		machine.addEventListener("blur", () => {
			machineLostFocus(machine);
		});
	});

	altModeButton.addEventListener("click", () => {
		setAltMode(!altModeEnabled, true);
	});

	motionButton.addEventListener("click", () => {
		setMotionPaused(!motionPaused, true);
	});

	copyEmailButton.addEventListener("click", copyEmailAddress);

	document.addEventListener("keydown", (event) => {
		const target = event.target;
		const targetIsEditable =
			target instanceof HTMLElement &&
			(target.isContentEditable ||
				["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName));

		if (event.key === "Escape") {
			const focusedMachine =
				target instanceof Element && target.closest(".machine");
			if (focusedMachine) {
				focusedMachine.blur();
				setFactoryRoute("");
				return;
			}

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

		if (event.key.toLowerCase() === "a") {
			event.preventDefault();
			setAltMode(!altModeEnabled, true);
		} else if (event.key.toLowerCase() === "m") {
			event.preventDefault();
			setMotionPaused(!motionPaused, true);
		}
	});

	document.querySelector(".skip-link").addEventListener("click", (event) => {
		event.preventDefault();
		views.get(activeRoute).scrollIntoView({ block: "start" });
		focusViewHeading(views.get(activeRoute));
	});

	motionPreference.addEventListener("change", () => {
		if (motionChoice !== "paused" && motionChoice !== "running") {
			setMotionPaused(motionPreference.matches, false);
		}
	});

	document.addEventListener("visibilitychange", () => {
		shell.classList.toggle("is-background", document.hidden);
		for (const [route, feature] of Object.entries(featureModules)) {
			const api = window[feature.apiName];
			if (api) api.setActive(featureShouldBeActive(route));
		}
	});

	window.addEventListener("hashchange", () => {
		revealView(routeFromHash(), true);
	});

	setAltMode(altModeEnabled, false);
	setMotionPaused(motionPaused, false);
	revealView(routeFromHash(), false);
})();
