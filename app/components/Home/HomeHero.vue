<template>
  <section aria-labelledby="hero-heading" class="shell pt-6 md:pt-8">
    <div class="relative overflow-hidden rounded-xs">
      <NuxtImg
        src="/images/Hero3.jpg"
        alt="A tan leather three-seat sofa against a pale wall"
        width="1350"
        height="385"
        sizes="xs:100vw 2xl:1440px"
        loading="eager"
        fetchpriority="high"
        class="aspect-[4/3] w-full object-cover sm:aspect-[16/9] md:aspect-auto md:h-[26rem] lg:h-[30rem]"
      />
      <div class="absolute inset-x-4 bottom-6 flex justify-center md:bottom-12">
        <h1 id="hero-heading" class="bg-ink px-6 py-3 text-center text-title font-bold text-paper md:px-12 md:py-4">
          Good things, plainly sold.
        </h1>
      </div>
    </div>
  </section>
</template>
