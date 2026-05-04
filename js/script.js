class Slider {
    constructor(container) {
        this.container = container;
        this.track = container.querySelector('.slider-track');
        this.slides = Array.from(this.track.querySelectorAll('.slide'));
        this.prevBtns = Array.from(container.querySelectorAll('.slider-prev'));
        this.nextBtns = Array.from(container.querySelectorAll('.slider-next'));
        this.counterSpans = Array.from(container.querySelectorAll('.slider-counter'));
        this.dotsContainer = container.querySelector('.slider-dots');
        this.currentIndex = 0;
        this.slideWidth = 0;
        this.gap = 20;

        if (!this.slides.length) return;

        this.init();
    }

    init() {
        this.updateSlideWidth();
        this.renderDots();
        this.update();

        this.prevBtns.forEach(btn => btn.addEventListener('click', () => this.prev()));
        this.nextBtns.forEach(btn => btn.addEventListener('click', () => this.next()));

        window.addEventListener('resize', () => {
            this.updateSlideWidth();
            this.update();
        });

        this.track.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn-detail');
            if (btn) {
                const slide = btn.closest('.slide');
                const name = slide?.querySelector('.player-name')?.innerText || 'участник';
                alert(`${name} — детальная информация.`);
            }
        });
    }

    updateSlideWidth() {
        if (this.slides.length) {
            this.slideWidth = this.slides[0].offsetWidth;
        }
    }

    renderDots() {
        if (!this.dotsContainer) return;
        this.dotsContainer.innerHTML = '';
        for (let i = 0; i < this.slides.length; i++) {
            const dot = document.createElement('div');
            dot.classList.add('slider-dot');
            if (i === this.currentIndex) dot.classList.add('active');
            dot.addEventListener('click', () => this.goToSlide(i));
            this.dotsContainer.appendChild(dot);
        }
    }

    update() {
        if (!this.slides.length) return;
        const offset = (this.slideWidth + this.gap) * this.currentIndex;
        this.track.style.transform = `translateX(-${offset}px)`;

        if (this.counterSpans.length) {
            const newText = `${this.currentIndex + 1}/${this.slides.length}`;
            this.counterSpans.forEach(span => {
                span.textContent = newText;
            });
        }
        if (this.dotsContainer) {
            const dots = this.dotsContainer.querySelectorAll('.slider-dot');
            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === this.currentIndex);
            });
        }
    }

    goToSlide(index) {
        if (index < 0) index = 0;
        if (index >= this.slides.length) index = this.slides.length - 1;
        this.currentIndex = index;
        this.update();
    }

    next() {
        if (this.currentIndex < this.slides.length - 1) {
            this.currentIndex++;
            this.update();
        }
    }

    prev() {
        if (this.currentIndex > 0) {
            this.currentIndex--;
            this.update();
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const sliders = document.querySelectorAll('.slider');
    sliders.forEach(slider => new Slider(slider));
});