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

// Expand the static project links with mouse, keyboard and touch controls.
(function() {
    var menu = document.querySelector('.portfolio-menu');
    if (!menu) return;

    var toggle = menu.querySelector('.portfolio-submenu-toggle');
    document.body.classList.add('js-project-nav');

    function setOpen(open) {
        menu.classList.toggle('is-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Hide portfolio projects' : 'Show portfolio projects');
    }

    toggle.addEventListener('click', function() {
        setOpen(!menu.classList.contains('is-open'));
    });
    toggle.addEventListener('keydown', function(event) {
        if (event.key !== 'Enter' && event.key !== ' ' && event.key !== 'Spacebar') return;
        event.preventDefault();
        setOpen(!menu.classList.contains('is-open'));
    });
    menu.addEventListener('pointerenter', function(event) {
        if (event.pointerType === 'mouse') setOpen(true);
    });
    menu.addEventListener('pointerleave', function(event) {
        if (event.pointerType === 'mouse') setOpen(false);
    });
    menu.addEventListener('focusout', function(event) {
        if (!menu.contains(event.relatedTarget)) setOpen(false);
    });
    document.addEventListener('keyup', function(event) {
        if (event.key === 'Tab' && menu.classList.contains('is-open') && !menu.contains(document.activeElement)) setOpen(false);
    });
    document.addEventListener('click', function(event) {
        if (!menu.contains(event.target)) setOpen(false);
    });
    menu.addEventListener('keydown', function(event) {
        if (event.key !== 'Escape' || !menu.classList.contains('is-open')) return;
        event.preventDefault();
        setOpen(false);
        toggle.focus();
    });
})();

// Subtle hero background zoom/parallax on scroll
(function() {
    var hero = document.querySelector('body > header');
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

// Ascenta landing-page interactions and restrained scroll reveals.
(function() {
    var site = document.querySelector('.asc-site');
    if (!site) return;

    site.querySelectorAll('.asc-brand-gallery').forEach(function(gallery) {
        var images = Array.prototype.slice.call(gallery.querySelectorAll('img'));
        var current = 0;
        gallery.querySelectorAll('button').forEach(function(button) {
            button.addEventListener('click', function() {
                images[current].hidden = true;
                current = (current + (button.classList.contains('asc-brand-gallery-next') ? 1 : -1) + images.length) % images.length;
                images[current].hidden = false;
            });
        });
    });

    var testimonials = Array.prototype.slice.call(site.querySelectorAll('.asc-testimonial'));
    var active = 0;
    site.querySelectorAll('[data-asc-direction]').forEach(function(button) {
        button.addEventListener('click', function() {
            testimonials[active].hidden = true;
            active = (active + Number(button.getAttribute('data-asc-direction')) + testimonials.length) % testimonials.length;
            testimonials[active].hidden = false;
        });
    });

    var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!window.IntersectionObserver || reducedMotion.matches) return;

    var revealItems = site.querySelectorAll(
        '.asc-hero-inner, .asc-intro-copy, .asc-intro-image-frame, ' +
        '.asc-services > h2, .asc-service-grid article, .asc-services > .asc-button, ' +
        '.asc-statement p, .asc-process-image, .asc-process-copy, .asc-process > .asc-button, ' +
        '.asc-testimonials > h2, .asc-testimonial-row, ' +
        '.asc-organizations > h2, .asc-organization-grid, ' +
        '.asc-brand-item, ' +
        '.asc-p2p-stat-section .asc-p2p-image-frame, .asc-p2p-stat, ' +
        '.asc-p2p-benefits > h2, .asc-p2p-benefit-list li, .asc-p2p-benefit-image, ' +
        '.asc-p2p-closing p, .asc-footer-top, .asc-footer-associations'
    );
    var fadeItems = site.querySelectorAll(
        '.asc-brand-item, ' +
        '.asc-p2p-stat-section .asc-p2p-image-frame, .asc-p2p-stat, ' +
        '.asc-p2p-benefit-list li, .asc-p2p-benefit-image'
    );
    var leftItems = site.querySelectorAll('.asc-p2p-closing p');
    var delayedItems = site.querySelectorAll(
        '.asc-intro-image-frame, .asc-service-grid article:nth-child(2), ' +
        '.asc-service-grid article:nth-child(3), .asc-process-copy, ' +
        '.asc-testimonial-row, .asc-organization-grid, .asc-brand-item:nth-child(even), ' +
        '.asc-p2p-stat, .asc-p2p-benefit-list li:nth-child(even), ' +
        '.asc-p2p-benefit-image, .asc-footer-associations'
    );
    revealItems.forEach(function(item) { item.classList.add('asc-reveal'); });
    fadeItems.forEach(function(item) { item.classList.add('asc-reveal-fade'); });
    leftItems.forEach(function(item) { item.classList.add('asc-reveal-from-left'); });
    delayedItems.forEach(function(item) { item.classList.add('asc-reveal-delay'); });

    var revealObserver = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            revealObserver.unobserve(entry.target);
        });
    }, { rootMargin: '0px 0px -80px 0px', threshold: 0.01 });

    site.classList.add('asc-motion-ready');
    revealItems.forEach(function(item) { revealObserver.observe(item); });

    var logoGrid = site.querySelector('.asc-organization-grid');
    if (!logoGrid) return;
    var logoSlots = Array.prototype.slice.call(logoGrid.querySelectorAll('.asc-organization-slot'));
    var logoSets = [
        [['sierra', 'Sierra Club'], ['medicins', 'Médecins Sans Frontières'], ['ready-refresh', 'ReadyRefresh'], ['ifaw', 'International Fund for Animal Welfare'], ['heifer', 'Heifer International'], ['aspca', 'ASPCA']],
        [['american-ccbf', 'American Children’s Cancer Benevolence Fund'], ['habitat', 'Habitat for Humanity'], ['dav', 'Disabled American Veterans'], ['un-wfp', 'World Food Programme USA'], ['child-fund', 'ChildFund'], ['no-kid-hungry', 'No Kid Hungry']],
        [['asdf', 'Autism Spectrum Disorder Foundation'], ['cmt', 'CMT Research Foundation'], ['food-ww', 'Food & Water Watch'], ['ftc', 'Feed the Children'], ['the-nature', 'The Nature Conservancy'], ['uso', 'USO']]
    ];
    if (logoSlots.length !== logoSets[0].length) return;
    function logoPath(name) { return 'img/portfolio/ascenta-site/org-logo-' + name + '.webp'; }

    var logoLayers = logoSlots.map(function(slot, index) {
        var current = slot.querySelector('img');
        var next = current.cloneNode(false);
        next.classList.add('is-hidden');
        next.loading = 'eager';
        next.src = logoPath(logoSets[1][index][0]);
        slot.appendChild(next);
        return [current, next];
    });
    var activeLogoLayer = 0;
    var activeLogoSet = 0;
    var logoTimer = null;
    var logosInView = false;

    function rotateLogos() {
        var incomingLayer = 1 - activeLogoLayer;
        if (logoLayers.some(function(pair) { return !pair[incomingLayer].complete || !pair[incomingLayer].naturalWidth; })) return;

        activeLogoSet = (activeLogoSet + 1) % logoSets.length;
        logoSlots.forEach(function(slot, index) {
            logoLayers[index][activeLogoLayer].classList.add('is-hidden');
            logoLayers[index][incomingLayer].classList.remove('is-hidden');
            slot.setAttribute('aria-label', logoSets[activeLogoSet][index][1]);
        });
        activeLogoLayer = incomingLayer;

        window.setTimeout(function() {
            var followingSet = logoSets[(activeLogoSet + 1) % logoSets.length];
            logoLayers.forEach(function(pair, index) {
                pair[1 - activeLogoLayer].src = logoPath(followingSet[index][0]);
            });
        }, 700);
    }

    function syncLogoTimer() {
        if (logosInView && !document.hidden && !reducedMotion.matches) {
            if (logoTimer === null) logoTimer = window.setInterval(rotateLogos, 4200);
        } else if (logoTimer !== null) {
            window.clearInterval(logoTimer);
            logoTimer = null;
        }
    }

    var logoObserver = new IntersectionObserver(function(entries) {
        logosInView = entries[0].isIntersecting;
        syncLogoTimer();
    }, { threshold: 0.25 });
    logoObserver.observe(logoGrid);
    document.addEventListener('visibilitychange', syncLogoTimer);
    if (reducedMotion.addEventListener) reducedMotion.addEventListener('change', syncLogoTimer);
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
