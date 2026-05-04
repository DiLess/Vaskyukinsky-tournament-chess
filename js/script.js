document.addEventListener('DOMContentLoaded', () => {
    function initInfiniteSlider(sliderElement, options = {}) {
        const {
            autoSlide = false,
            counterSelector = '.slider-counter'
        } = options;

        const track = sliderElement.querySelector('.slider-track');
        const prevBtn = sliderElement.querySelector('.slider-prev');
        const nextBtn = sliderElement.querySelector('.slider-next');
        const counterSpan = sliderElement.querySelector(counterSelector);

        if (!track || !prevBtn || !nextBtn) return;

        const originalSlides = Array.from(track.children);
        if (originalSlides.length === 0) return;
        const slideCount = originalSlides.length;

        const COPIES = 3;
        let allSlides = [];  
        let currentAbsoluteIndex = 0;
        let currentRealIndex = 0; 
        let autoInterval = null;
        let isTransitioning = false;

        function buildMultiCopyTrack() {
            track.innerHTML = '';
            allSlides = [];
            for (let i = 0; i < COPIES; i++) {
                originalSlides.forEach(slide => {
                    const clone = slide.cloneNode(true);
                    allSlides.push(clone);
                    track.appendChild(clone);
                });
            }
            const startCopyIndex = Math.floor(COPIES / 2);
            currentAbsoluteIndex = startCopyIndex * slideCount;
            currentRealIndex = 0;
            track.style.transition = 'none';
            updateSliderPosition(false);
            track.offsetHeight;
            track.style.transition = 'transform 0.4s ease-in-out';
        }

        function updateSliderPosition(withTransition = true) {
            if (!allSlides.length) return;
            if (!withTransition) {
                track.style.transition = 'none';
            }
            const slideWidth = allSlides[0].offsetWidth;
            const gap = parseFloat(getComputedStyle(track).gap) || 0;
            const offset = (slideWidth + gap) * currentAbsoluteIndex;
            track.style.transform = `translateX(-${offset}px)`;
            if (counterSpan) {
                counterSpan.textContent = `${currentRealIndex + 1}/${slideCount}`;
            }
            if (!withTransition) {
                track.offsetHeight;
                track.style.transition = 'transform 0.4s ease-in-out';
            }
        }

        function recenterIfNeeded() {
            const threshold = slideCount;
            if (currentAbsoluteIndex < threshold) {
                const shift = slideCount * (COPIES - 1);
                currentAbsoluteIndex += shift;
                rebuildTrackSilently();
            } else if (currentAbsoluteIndex > allSlides.length - threshold) {
                const shift = -slideCount * (COPIES - 1);
                currentAbsoluteIndex += shift;
                rebuildTrackSilently();
            }
        }

        function rebuildTrackSilently() {
            const savedRealIndex = currentRealIndex;
            buildMultiCopyTrack();
            const middleCopy = Math.floor(COPIES / 2);
            currentAbsoluteIndex = middleCopy * slideCount + savedRealIndex;
            currentRealIndex = savedRealIndex;
            updateSliderPosition(false);
            if (autoSlide) startAutoSlide();
        }

        function goToSlide(delta) {
            if (isTransitioning) return;
            isTransitioning = true;

            const newAbsolute = currentAbsoluteIndex + delta;
            currentAbsoluteIndex = newAbsolute;
            currentRealIndex = (currentRealIndex + delta + slideCount) % slideCount;

            updateSliderPosition(true);

            const onTransitionEnd = () => {
                track.removeEventListener('transitionend', onTransitionEnd);
                isTransitioning = false;
                recenterIfNeeded();
            };
            track.addEventListener('transitionend', onTransitionEnd, { once: true });
            setTimeout(() => {
                if (isTransitioning) onTransitionEnd();
            }, 500);
        }

        function nextSlide() { goToSlide(1); }
        function prevSlide() { goToSlide(-1); }

        function startAutoSlide() {
            if (!autoSlide) return;
            if (autoInterval) clearInterval(autoInterval);
            autoInterval = setInterval(() => {
                nextSlide();
            }, autoSlide);
        }
        function resetAutoSlide() {
            if (autoSlide) {
                startAutoSlide();
            }
        }

        prevBtn.addEventListener('click', () => { prevSlide(); resetAutoSlide(); });
        nextBtn.addEventListener('click', () => { nextSlide(); resetAutoSlide(); });
        window.addEventListener('resize', () => {
            setTimeout(() => updateSliderPosition(false), 100);
        });

        buildMultiCopyTrack();
        startAutoSlide();
    }

    function initSimpleSlider(sliderElement, options = {}) {
        const {
            autoSlide = false,
            createDots = false,
            dotsContainerSelector = '.slider-dots',
            counterSelector = '.slider-counter'
        } = options;

        const track = sliderElement.querySelector('.slider-track');
        const prevBtn = sliderElement.querySelector('.slider-prev');
        const nextBtn = sliderElement.querySelector('.slider-next');
        const counterSpan = sliderElement.querySelector(counterSelector);
        const dotsContainer = sliderElement.querySelector(dotsContainerSelector);

        if (!track || !prevBtn || !nextBtn) return;

        let slides = Array.from(track.children);
        let currentIndex = 0;
        let autoInterval = null;

        if (slides.length === 0) return;

        function updateSliderPosition() {
            const slideWidth = slides[0].offsetWidth;
            const gap = parseFloat(getComputedStyle(track).gap) || 0;
            const offset = (slideWidth + gap) * currentIndex;
            track.style.transform = `translateX(-${offset}px)`;
            if (counterSpan) counterSpan.textContent = `${currentIndex + 1}/${slides.length}`;
            if (createDots && dotsContainer) {
                const dots = dotsContainer.querySelectorAll('.dot');
                dots.forEach((dot, i) => {
                    if (i === currentIndex) dot.classList.add('active');
                    else dot.classList.remove('active');
                });
            }
        }

        function goToSlide(index) {
            if (index < 0) index = 0;
            if (index >= slides.length) index = slides.length - 1;
            if (index === currentIndex) return;
            currentIndex = index;
            updateSliderPosition();
        }

        function nextSlide() {
            if (currentIndex < slides.length - 1) {
                goToSlide(currentIndex + 1);
            }
        }

        function prevSlide() {
            if (currentIndex > 0) {
                goToSlide(currentIndex - 1);
            }
        }

        function startAutoSlide() {
            if (!autoSlide) return;
            if (autoInterval) clearInterval(autoInterval);
            autoInterval = setInterval(() => {
                nextSlide();
            }, autoSlide);
        }
        function resetAutoSlide() { startAutoSlide(); }

        if (createDots && dotsContainer) {
            dotsContainer.innerHTML = '';
            for (let i = 0; i < slides.length; i++) {
                const dot = document.createElement('div');
                dot.classList.add('dot');
                if (i === currentIndex) dot.classList.add('active');
                dot.addEventListener('click', () => { goToSlide(i); resetAutoSlide(); });
                dotsContainer.appendChild(dot);
            }
        }

        prevBtn.addEventListener('click', () => { prevSlide(); resetAutoSlide(); });
        nextBtn.addEventListener('click', () => { nextSlide(); resetAutoSlide(); });
        window.addEventListener('resize', () => setTimeout(updateSliderPosition, 100));
        updateSliderPosition();
        startAutoSlide();
    }

    const slider1 = document.getElementById('slider1');
    if (slider1) {
        initInfiniteSlider(slider1, {
            autoSlide: 2000,
            counterSelector: '.slider-counter'
        });
    }

    const slider2 = document.getElementById('slider2');
    if (slider2) {
        initSimpleSlider(slider2, {
            autoSlide: false,
            createDots: true,
            dotsContainerSelector: '.slider-dots',
            counterSelector: '.slider-counter'
        });
    }
});