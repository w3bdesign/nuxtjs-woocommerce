<script setup lang="ts">
const slides = [
  { src: "/images/Hero3.jpg", alt: "A tan leather three-seat sofa against a pale wall" },
  { src: "/images/Hero.jpg", alt: "A grey sofa with patterned, black and yellow cushions beside a vase of white roses" },
  { src: "/images/Hero2.jpg", alt: "A potted plant and a white lamp on a low white shelf" },
];

const track = ref<HTMLElement | null>(null);
const active = ref(0);

function goTo(index: number) {
  const el = track.value;
  if (!el) return;
  const next = (index + slides.length) % slides.length;
  el.scrollTo({ left: next * el.clientWidth });
}

let frame = 0;
function onScroll() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const el = track.value;
    if (el && el.clientWidth) active.value = Math.round(el.scrollLeft / el.clientWidth);
  });
}

// Mouse drag. Touch, trackpads and wheels already scroll natively; a mouse
// does not, so drag the track by hand with snapping off, then glide to the
// nearest slide (or the next one if dragged past a small threshold) and turn
// snapping back on once it has settled.
const dragging = ref(false);
const settling = ref(false);
let startX = 0;
let startScroll = 0;
let settleTimer: ReturnType<typeof setTimeout> | undefined;

function onPointerDown(e: PointerEvent) {
  const el = track.value;
  if (!el || e.pointerType !== "mouse" || e.button !== 0) return;
  clearTimeout(settleTimer);
  settling.value = false;
  dragging.value = true;
  startX = e.clientX;
  startScroll = el.scrollLeft;
  el.setPointerCapture(e.pointerId);
}

function onPointerMove(e: PointerEvent) {
  const el = track.value;
  if (!dragging.value || !el) return;
  el.scrollLeft = startScroll - (e.clientX - startX);
}

function onPointerUp(e: PointerEvent) {
  const el = track.value;
  if (!dragging.value || !el) return;
  dragging.value = false;

  const width = el.clientWidth;
  const dx = e.clientX - startX;
  let target = Math.round(startScroll / width);
  if (dx < -width * 0.15) target += 1;
  else if (dx > width * 0.15) target -= 1;
  target = Math.min(Math.max(target, 0), slides.length - 1);

  settling.value = true;
  const done = () => {
    clearTimeout(settleTimer);
    el.removeEventListener("scrollend", done);
    settling.value = false;
  };
  el.addEventListener("scrollend", done, { once: true });
  settleTimer = setTimeout(done, 700); // browsers without scrollend, or no movement needed
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  el.scrollTo({ left: target * width, behavior: reduce ? "auto" : "smooth" });
}

onBeforeUnmount(() => {
  cancelAnimationFrame(frame);
  clearTimeout(settleTimer);
});
</script>

<template>
  <section aria-labelledby="hero-heading" class="shell pt-6 md:pt-8">
    <div
      class="relative overflow-hidden rounded-xs"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured interiors"
    >
      <div
        ref="track"
        class="flex cursor-grab overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        :class="
          dragging || settling
            ? 'snap-none'
            : 'snap-x snap-mandatory scroll-smooth motion-reduce:scroll-auto'
        "
        :style="dragging ? { cursor: 'grabbing', userSelect: 'none' } : undefined"
        @scroll.passive="onScroll"
        @pointerdown="onPointerDown"
        @pointermove="onPointerMove"
        @pointerup="onPointerUp"
        @pointercancel="onPointerUp"
        @lostpointercapture="onPointerUp"
        @dragstart.prevent
      >
        <div
          v-for="(slide, i) in slides"
          :key="slide.src"
          role="group"
          aria-roledescription="slide"
          :aria-label="`${i + 1} of ${slides.length}`"
          class="w-full shrink-0 snap-start"
        >
          <NuxtImg
            :src="slide.src"
            :alt="slide.alt"
            width="1350"
            height="385"
            sizes="xs:100vw 2xl:1440px"
            :loading="i === 0 ? 'eager' : 'lazy'"
            :fetchpriority="i === 0 ? 'high' : 'auto'"
            draggable="false"
            class="aspect-[4/3] w-full object-cover sm:aspect-[16/9] md:aspect-auto md:h-[26rem] lg:h-[30rem]"
          />
        </div>
      </div>

      <button
        type="button"
        aria-label="Previous slide"
        class="absolute top-1/2 left-3 grid size-10 -translate-y-1/2 place-items-center rounded-xs bg-paper/85 text-ink transition-colors hover:bg-paper md:left-5"
        @click="goTo(active - 1)"
      >
        <Icon name="lucide:chevron-left" class="size-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label="Next slide"
        class="absolute top-1/2 right-3 grid size-10 -translate-y-1/2 place-items-center rounded-xs bg-paper/85 text-ink transition-colors hover:bg-paper md:right-5"
        @click="goTo(active + 1)"
      >
        <Icon name="lucide:chevron-right" class="size-5" aria-hidden="true" />
      </button>

      <div class="pointer-events-none absolute inset-x-4 bottom-6 flex justify-center md:bottom-12">
        <h1 id="hero-heading" class="bg-ink px-6 py-3 text-center text-title font-bold text-paper md:px-12 md:py-4">
          Good things, plainly sold.
        </h1>
      </div>
    </div>

    <div class="mt-3 flex justify-center gap-2">
      <button
        v-for="(slide, i) in slides"
        :key="slide.src"
        type="button"
        :aria-label="`Show slide ${i + 1}`"
        :aria-current="i === active ? 'true' : undefined"
        class="grid h-6 w-8 place-items-center"
        @click="goTo(i)"
      >
        <span
          class="h-0.5 w-full rounded-xs transition-colors"
          :class="i === active ? 'bg-ink' : 'bg-line-strong'"
        />
      </button>
    </div>
  </section>
</template>
