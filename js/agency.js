/*!
 * Start Bootstrap - Agency Bootstrap Theme (http://startbootstrap.com)
 * Code licensed under the Apache License v2.0.
 * For details, see http://www.apache.org/licenses/LICENSE-2.0.
 */

// jQuery for page scrolling feature - requires jQuery Easing plugin
$(function() {
    $('a.page-scroll').bind('click', function(event) {
        var $anchor = $(this);
        var target = $anchor.attr('href');
        if (!target || target.charAt(0) !== '#' || !$(target).length) {
            return;
        }
        $('html, body').stop().animate({
            scrollTop: $(target).offset().top
        }, 1500, 'easeInOutExpo');
        event.preventDefault();
    });
});

// Highlight the top nav as scrolling occurs
$('body').scrollspy({
    target: '.navbar-fixed-top'
});

// Subtle hero background zoom/parallax on scroll
(function() {
    var hero = document.querySelector('header');
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (!hero || reduceMotion.matches) {
        return;
    }

    function updateHeroBackground() {
        var scrollY = window.pageYOffset || document.documentElement.scrollTop;
        var progress = Math.min(scrollY / hero.offsetHeight, 1);
        var scale = 1 + progress * 0.2;
        var translateY = progress * 28;

        hero.style.setProperty('--hero-scale', scale.toFixed(3));
        hero.style.setProperty('--hero-y', translateY.toFixed(1) + 'px');
    }

    updateHeroBackground();
    window.addEventListener('scroll', updateHeroBackground, { passive: true });
})();

// Typewriter line in the hero section
(function() {
    var typewriter = document.querySelector('.hero-typewriter');

    if (!typewriter) {
        return;
    }

    var text = typewriter.getAttribute('data-typewriter-text') || '';
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    if (reduceMotion.matches) {
        typewriter.textContent = text;
        typewriter.classList.add('is-complete');
        return;
    }

    var index = 0;

    function typeNextCharacter() {
        typewriter.textContent = text.slice(0, index);
        index += 1;

        if (index <= text.length) {
            window.setTimeout(typeNextCharacter, 75);
            return;
        }

        window.setTimeout(function() {
            typewriter.classList.add('is-complete');
        }, 700);
    }

    window.setTimeout(typeNextCharacter, 900);
})();

// Reveal the Ocado brand shops one at a time in the single-column layout.
(function() {
    var gallery = document.querySelector('[data-brandshops-gallery]');
    if (!gallery) return;

    var images = gallery.querySelectorAll('.case-study-image');
    var buttons = gallery.querySelectorAll('[data-brandshops-reveal]');
    var singleColumn = window.matchMedia('(max-width: 767px)');
    var visibleCount = 2;

    function updateGallery() {
        images.forEach(function(image, index) {
            image.hidden = singleColumn.matches && index >= visibleCount;
        });
        buttons.forEach(function(button, index) {
            button.hidden = !singleColumn.matches || visibleCount !== index + 2;
        });
    }

    buttons.forEach(function(button) {
        button.addEventListener('click', function() {
            visibleCount = Math.min(visibleCount + 1, images.length);
            updateGallery();

            var revealedImage = images[visibleCount - 1];
            revealedImage.setAttribute('tabindex', '-1');
            revealedImage.focus({ preventScroll: true });
        });
    });

    if (singleColumn.addEventListener) {
        singleColumn.addEventListener('change', updateGallery);
    } else {
        singleColumn.addListener(updateGallery);
    }
    updateGallery();
})();

// Resize the live preview without changing the visitor's browser window.
(function() {
    var preview = document.getElementById('dc-preview');
    if (!preview) return;

    var stage = preview.parentElement;
    var controls = document.querySelector('.dc-preview-controls');
    var slider = document.getElementById('dc-preview-width');
    var size = document.getElementById('dc-preview-size');
    var presets = controls.querySelectorAll('[data-preview-width]');
    var requestedWidth = null;

    function updateWidth() {
        var maximum = Math.floor(stage.getBoundingClientRect().width);
        var minimum = Math.min(320, maximum);
        var width = requestedWidth === null ? maximum : Math.max(minimum, Math.min(requestedWidth, maximum));
        slider.min = minimum;
        slider.max = maximum;
        slider.value = width;
        slider.disabled = maximum <= minimum;
        slider.setAttribute('aria-valuetext', width + ' pixels');
        preview.style.width = width + 'px';
        size.value = width + 'px';
        presets.forEach(function(button) {
            var presetWidth = Number(button.getAttribute('data-preview-width'));
            button.hidden = presetWidth > maximum || maximum <= minimum;
            var position = maximum > minimum ? (presetWidth - minimum) / (maximum - minimum) * 100 : 0;
            button.style.setProperty('--preset-position', position + '%');
            button.setAttribute('aria-pressed', String(width === presetWidth));
        });
    }

    slider.addEventListener('input', function() {
        requestedWidth = Number(slider.value);
        updateWidth();
    });
    presets.forEach(function(button) {
        button.addEventListener('click', function() {
            requestedWidth = Number(button.getAttribute('data-preview-width'));
            updateWidth();
        });
    });
    controls.querySelector('.dc-preview-reset').addEventListener('click', function() {
        requestedWidth = null;
        updateWidth();
    });
    controls.hidden = false;
    updateWidth();
    if (window.ResizeObserver) {
        new ResizeObserver(updateWidth).observe(stage);
    } else {
        window.addEventListener('resize', updateWidth);
    }
})();

// Keep the Gen-Infinity carousel dots in sync with the swipeable cards.
(function() {
    function initCarousel(carouselId, dotsSelector, targetAttribute, autoAdvance) {
        var carousel = document.getElementById(carouselId);
        if (!carousel) return;

        var dots = Array.prototype.slice.call(document.querySelectorAll(dotsSelector));
        var cards = dots.map(function(dot) { return document.getElementById(dot.getAttribute(targetAttribute)); });
        var activeCard = cards[0];
        var scrollFrame = null;
        var settleTimer = null;
        var selecting = false;
        var advanceTimer = null;
        var inView = false;
        var interacting = false;
        var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

        function scheduleAdvance() {
            window.clearTimeout(advanceTimer);
            if (!autoAdvance || !inView || interacting || document.hidden || reducedMotion.matches || !isCarousel()) return;
            advanceTimer = window.setTimeout(function() {
                var next = (cards.indexOf(activeCard) + 1) % cards.length;
                selectCard(cards[next]);
            }, 8000);
        }

        function isCarousel() {
            return window.getComputedStyle(carousel).display === 'flex';
        }

        function setActive(card) {
            activeCard = card;
            cards.forEach(function(item, index) {
                item.classList.toggle('is-active', item === card);
                dots[index].setAttribute('aria-pressed', String(item === card));
            });
        }

        function scrollToCard(card, behavior) {
            if (!isCarousel()) return;
            var carouselRect = carousel.getBoundingClientRect();
            var cardRect = card.getBoundingClientRect();
            var left = carousel.scrollLeft + cardRect.left - carouselRect.left - (carousel.clientWidth - cardRect.width) / 2;
            carousel.scrollTo({ left: left, behavior: behavior });
        }

        function syncToScroll() {
            scrollFrame = null;
            if (!isCarousel() || selecting) return;
            var center = carousel.getBoundingClientRect().left + carousel.clientWidth / 2;
            var closest = cards.reduce(function(best, card) {
                var cardCenter = card.getBoundingClientRect().left + card.getBoundingClientRect().width / 2;
                var bestCenter = best.getBoundingClientRect().left + best.getBoundingClientRect().width / 2;
                return Math.abs(cardCenter - center) < Math.abs(bestCenter - center) ? card : best;
            }, cards[0]);
            setActive(closest);
        }

        function selectCard(card) {
            selecting = true;
            setActive(card);
            scrollToCard(card, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth');
            window.clearTimeout(settleTimer);
            settleTimer = window.setTimeout(function() {
                selecting = false;
                syncToScroll();
            }, 700);
            scheduleAdvance();
        }

        dots.forEach(function(dot, index) {
            dot.addEventListener('click', function() { selectCard(cards[index]); });
        });
        carousel.addEventListener('scroll', function() {
            if (scrollFrame === null) scrollFrame = window.requestAnimationFrame(syncToScroll);
        }, { passive: true });
        carousel.addEventListener('pointerdown', function() {
            selecting = false;
            window.clearTimeout(settleTimer);
            window.clearTimeout(advanceTimer);
        });
        carousel.addEventListener('pointerup', scheduleAdvance);
        carousel.addEventListener('keydown', function(event) {
            if (!isCarousel() || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
            var current = cards.indexOf(activeCard);
            var next = Math.max(0, Math.min(cards.length - 1, current + (event.key === 'ArrowRight' ? 1 : -1)));
            if (next === current) return;
            event.preventDefault();
            selectCard(cards[next]);
        });
        if (window.ResizeObserver) {
            new ResizeObserver(function() {
                scrollToCard(activeCard, 'auto');
                scheduleAdvance();
            }).observe(carousel);
        }
        if (autoAdvance) {
            var section = carousel.closest('section');
            section.addEventListener('mouseenter', function() {
                interacting = true;
                window.clearTimeout(advanceTimer);
            });
            section.addEventListener('mouseleave', function() {
                interacting = false;
                scheduleAdvance();
            });
            section.addEventListener('focusin', function() {
                interacting = true;
                window.clearTimeout(advanceTimer);
            });
            section.addEventListener('focusout', function(event) {
                if (section.contains(event.relatedTarget)) return;
                interacting = false;
                scheduleAdvance();
            });
            document.addEventListener('visibilitychange', scheduleAdvance);
            if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', scheduleAdvance);
            if (window.IntersectionObserver) {
                new IntersectionObserver(function(entries) {
                    inView = entries[0].isIntersecting;
                    scheduleAdvance();
                }, { threshold: 0.4 }).observe(carousel);
            } else {
                inView = true;
                scheduleAdvance();
            }
        }
    }

    initCarousel('gi-pricing-cards', '.gi-plan-dots button', 'data-gi-plan');
    initCarousel('gi-quotes', '.gi-quote-dots button', 'data-gi-quote', true);
})();

// Keep the embedded case-study demo local; it has no live waitlist endpoint.
(function() {
    var site = document.querySelector('.dc-site');
    if (!site) return;

    var menu = site.querySelector('.dc-mobile-menu');
    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    site.addEventListener('click', function(event) {
        var link = event.target.closest('a[href^="#dc-"]');
        if (link) {
            var target = document.querySelector(link.getAttribute('href'));
            if (target) {
                event.preventDefault();
                menu.open = false;
                target.setAttribute('tabindex', '-1');
                target.focus({ preventScroll: true });
                target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth', block: 'start' });
            }
        }
    });
    menu.addEventListener('keydown', function(event) {
        if (event.key === 'Escape') {
            menu.open = false;
            menu.querySelector('summary').focus();
        }
    });

    site.querySelector('[data-dc-privacy]').addEventListener('click', function() {
        site.querySelector('.dc-privacy-dialog').showModal();
    });

    if (!window.IntersectionObserver || reducedMotion.matches) return;

    var revealItems = [];
    function addReveals(selector, direction, step, firstDelay) {
        site.querySelectorAll(selector).forEach(function(item, index) {
            item.classList.add('dc-reveal', 'dc-reveal-' + direction);
            item.classList.add('dc-reveal-delay-' + Math.min(8, (firstDelay || 0) + index * (step || 0)));
            revealItems.push(item);
        });
    }

    addReveals('.dc-hero-logo', 'down', 0, 2);
    addReveals('.dc-hero h3', 'up', 0, 4);
    addReveals('.dc-hero .dc-actions', 'up', 0, 8);
    addReveals('.dc-section-heading', 'up');
    addReveals('.dc-problem-card', 'up', 1);
    addReveals('.dc-benefit', 'up', 1);
    addReveals('.dc-product > .dc-button', 'up', 0, 4);
    addReveals('.dc-mission > *', 'up', 2);
    addReveals('.dc-person', 'up', 2);
    addReveals('.dc-story', 'up', 0, 6);
    addReveals('.dc-signup .dc-form', 'up', 0, 2);

    var revealObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -100px 0px', threshold: 0.01 });

    site.classList.add('dc-motion-ready');
    revealItems.forEach(function(item) { revealObserver.observe(item); });
})();

// Submit the contact form without leaving the page.
(function() {
    var form = document.querySelector('.contact-form');

    if (!form || !window.fetch) {
        return;
    }

    var status = form.querySelector('.contact-form-status');
    var submitButton = form.querySelector('button[type="submit"]');
    var successMessage = "Thanks! Your message has been sent.";
    var errorMessage = "Sorry, something went wrong. Please try again.";

    form.addEventListener('submit', function(event) {
        event.preventDefault();

        if (status) {
            status.textContent = '';
            status.classList.remove('is-error');
        }

        if (submitButton) {
            submitButton.disabled = true;
            submitButton.textContent = 'Sending...';
        }

        fetch(form.action, {
            method: form.method,
            body: new FormData(form),
            headers: {
                Accept: 'application/json'
            }
        })
            .then(function(response) {
                if (!response.ok) {
                    throw new Error('Form submission failed');
                }

                form.reset();

                if (status) {
                    status.textContent = successMessage;
                }
            })
            .catch(function() {
                if (status) {
                    status.textContent = errorMessage;
                    status.classList.add('is-error');
                }
            })
            .finally(function() {
                if (submitButton) {
                    submitButton.disabled = false;
                    submitButton.textContent = 'Send Message';
                }
            });
    });
})();
