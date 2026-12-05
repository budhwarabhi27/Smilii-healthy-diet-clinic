// Mobile navigation toggle (keeps aria-expanded in sync, closes on Escape)
const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");

if (menuToggle && navMenu) {
	menuToggle.setAttribute("aria-controls", "nav-menu");
	menuToggle.setAttribute("aria-expanded", "false");

	function setMenu(open) {
		navMenu.classList.toggle("open", open);
		menuToggle.setAttribute("aria-expanded", String(open));
		menuToggle.textContent = open ? "Close" : "Menu";
	}

	menuToggle.addEventListener("click", function () {
		setMenu(!navMenu.classList.contains("open"));
	});

	document.addEventListener("keydown", function (event) {
		if (event.key === "Escape" && navMenu.classList.contains("open")) {
			setMenu(false);
			menuToggle.focus();
		}
	});
}

// Client testimonials switcher on the home page
const testimonials = [
	{
		quote: '"Thank you so much for healing my body towards healthy lifestyle and gain weight in few days... cure my under weight problem and fatty liver too."',
		client: "— Manohar Kumar",
	},
	{
		quote: '"I have lost 8kg in a couple of weeks, i am very thankful to Dr. Monika badhwar who gave me a diet which was easy to follow..."',
		client: "— Ritu Sharma",
	},
	{
		quote: '"I loose my inches inches and weight 7 kg in 2 months... My cholesterol medicine dropped and really I feel energetic now..."',
		client: "— Rampal Prasad",
	},
];

let currentTestimonialIndex = 0;
const quoteElement = document.getElementById("testimonial-quote");
const clientElement = document.getElementById("testimonial-client");
const prevButton = document.getElementById("prev-testimonial");
const nextButton = document.getElementById("next-testimonial");
let dotButtons = [];
let autoTimer = null;

const ARROW_LEFT =
	'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const ARROW_RIGHT =
	'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';

function showTestimonial(index, instant) {
	if (!quoteElement || !clientElement) {
		return;
	}
	const safeIndex =
		((index % testimonials.length) + testimonials.length) %
		testimonials.length;
	currentTestimonialIndex = safeIndex;

	function swap() {
		// The big decorative quote mark is drawn in CSS, so strip the plain ones
		quoteElement.textContent = testimonials[safeIndex].quote.replace(
			/^"|"$/g,
			"",
		);
		clientElement.textContent = testimonials[safeIndex].client;
		quoteElement.classList.remove("is-fading");
		clientElement.classList.remove("is-fading");
	}

	dotButtons.forEach(function (dot, i) {
		const active = i === safeIndex;
		dot.classList.toggle("active-dot", active);
		dot.setAttribute("aria-current", active ? "true" : "false");
	});

	if (instant) {
		swap();
	} else {
		quoteElement.classList.add("is-fading");
		clientElement.classList.add("is-fading");
		setTimeout(swap, 220);
	}
}

function restartAutoPlay() {
	clearInterval(autoTimer);
	const reduceMotion = window.matchMedia(
		"(prefers-reduced-motion: reduce)",
	).matches;
	if (!reduceMotion) {
		autoTimer = setInterval(function () {
			showTestimonial(currentTestimonialIndex + 1);
		}, 8000);
	}
}

if (prevButton && nextButton && quoteElement && clientElement) {
	// Screen readers announce each new story
	quoteElement.setAttribute("aria-live", "polite");

	// Round arrow buttons (labels stay available to screen readers)
	prevButton.innerHTML = ARROW_LEFT;
	prevButton.setAttribute("aria-label", "Previous story");
	nextButton.innerHTML = ARROW_RIGHT;
	nextButton.setAttribute("aria-label", "Next story");

	// One dot per story, placed between the arrows
	const dots = document.createElement("div");
	dots.className = "testimonial-dots";
	testimonials.forEach(function (item, i) {
		const dot = document.createElement("button");
		dot.type = "button";
		dot.className = "testimonial-dot";
		dot.setAttribute("aria-label", "Show story " + (i + 1));
		dot.addEventListener("click", function () {
			showTestimonial(i);
			restartAutoPlay();
		});
		dots.appendChild(dot);
		dotButtons.push(dot);
	});
	prevButton.insertAdjacentElement("afterend", dots);

	prevButton.addEventListener("click", function () {
		showTestimonial(currentTestimonialIndex - 1);
		restartAutoPlay();
	});
	nextButton.addEventListener("click", function () {
		showTestimonial(currentTestimonialIndex + 1);
		restartAutoPlay();
	});

	// Arrow keys work when the story area has focus
	const box = quoteElement.closest(".testimonial-box");
	if (box) {
		box.addEventListener("keydown", function (event) {
			if (event.key === "ArrowLeft") {
				prevButton.click();
			} else if (event.key === "ArrowRight") {
				nextButton.click();
			}
		});
		// Pause auto-rotation while the visitor is reading or interacting
		box.addEventListener("mouseenter", function () {
			clearInterval(autoTimer);
		});
		box.addEventListener("focusin", function () {
			clearInterval(autoTimer);
		});
		box.addEventListener("mouseleave", restartAutoPlay);
		box.addEventListener("focusout", restartAutoPlay);
	}

	showTestimonial(0, true);
	restartAutoPlay();
}

// Plans page: show the effective monthly price under each multi-month tier
document.querySelectorAll(".tier-box").forEach(function (box) {
	const label = box.querySelector(".tier-label");
	const price = box.querySelector(".tier-price");
	if (!label || !price) {
		return;
	}
	const months = parseInt(label.textContent, 10);
	const total = parseInt(price.textContent.replace(/[^0-9]/g, ""), 10);
	if (months > 1 && total > 0) {
		const sub = document.createElement("span");
		sub.className = "tier-sub";
		sub.textContent =
			"≈ ₹" +
			Math.round(total / months).toLocaleString("en-IN") +
			" / month";
		box.appendChild(sub);
	}
});

// Contact form: validate, then open the visitor's email app with the details filled in
const contactForm = document.getElementById("contact-form");
const formFeedback = document.getElementById("form-feedback");
const CLINIC_EMAIL = "nishitabadhwar@gmail.com";

if (contactForm && formFeedback) {
	const autofill = {
		"full-name": "name",
		"email-address": "email",
		"phone-number": "tel",
	};
	Object.keys(autofill).forEach(function (id) {
		const field = document.getElementById(id);
		if (field) {
			field.setAttribute("autocomplete", autofill[id]);
		}
	});
	const phoneField = document.getElementById("phone-number");
	if (phoneField) {
		phoneField.setAttribute("inputmode", "tel");
	}

	contactForm.addEventListener("submit", function (event) {
		const nameValue = document.getElementById("full-name").value.trim();
		const emailValue = document.getElementById("email-address").value.trim();
		const phoneValue = document.getElementById("phone-number").value.trim();
		const goalValue = document.getElementById("health-goal").value.trim();
		const isChecked = document.getElementById("confirm-info").checked;
		const planChoice = contactForm.elements["plan"].value;

		event.preventDefault();

		if (
			nameValue.length < 2 ||
			emailValue === "" ||
			phoneValue.length < 7 ||
			goalValue === "" ||
			!isChecked
		) {
			formFeedback.classList.add("is-error");
			formFeedback.textContent =
				"Please fill out all required fields and tick the confirmation box.";
			return;
		}

		const subject = "Consultation inquiry: " + planChoice;
		const body =
			"Name: " + nameValue + "\n" +
			"Email: " + emailValue + "\n" +
			"Phone / WhatsApp: " + phoneValue + "\n" +
			"Interested plan: " + planChoice + "\n\n" +
			"Health goal or question:\n" + goalValue;

		formFeedback.classList.remove("is-error");
		formFeedback.textContent =
			"Opening your email app. Press send there to complete your inquiry.";
		window.location.href =
			"mailto:" + CLINIC_EMAIL +
			"?subject=" + encodeURIComponent(subject) +
			"&body=" + encodeURIComponent(body);
	});
}

// Scroll reveal for cards + count-up for the home page stats
(function () {
	const reduceMotion = window.matchMedia(
		"(prefers-reduced-motion: reduce)",
	).matches;
	if (reduceMotion || !("IntersectionObserver" in window)) {
		return;
	}

	function countUp(el) {
		const match = el.textContent.match(/^([\d,]+)(.*)$/);
		if (!match) {
			return;
		}
		const target = parseInt(match[1].replace(/,/g, ""), 10);
		const rest = match[2];
		const duration = 1200;
		const start = performance.now();
		function frame(now) {
			const t = Math.min((now - start) / duration, 1);
			const eased = 1 - Math.pow(1 - t, 3);
			const value = Math.round(target * eased);
			el.textContent = value.toLocaleString("en-IN") + rest;
			if (t < 1) {
				requestAnimationFrame(frame);
			}
		}
		requestAnimationFrame(frame);
	}

	const observer = new IntersectionObserver(
		function (entries) {
			entries.forEach(function (entry) {
				if (!entry.isIntersecting) {
					return;
				}
				const el = entry.target;
				observer.unobserve(el);
				el.classList.add("in");
				const number = el.querySelector(".stat-number");
				if (number) {
					countUp(number);
				}
				// Hand hover effects back to the normal card styles afterwards
				setTimeout(function () {
					el.classList.remove("reveal", "in");
				}, 1300);
			});
		},
		{ threshold: 0.15 },
	);

	document
		.querySelectorAll(
			".info-card, .plan-card, .stat-card, .testimonial-box, .form-card",
		)
		.forEach(function (el) {
			const siblings = Array.from(el.parentElement.children);
			el.style.setProperty("--d", siblings.indexOf(el) * 0.1 + "s");
			el.classList.add("reveal");
			observer.observe(el);
		});
})();
