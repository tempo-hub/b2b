import Link from "next/link";

const steps = [
  {
    number: "1",
    title: "Register Your Agent Account",
    description:
      "Sign up in under 2 minutes with your name, city, and contact details. No paperwork required.",
  },
  {
    number: "2",
    title: "Choose Trip & Route",
    description:
      "Pick from 4 trip types and explore 15L+ routes across India.",
  },
  {
    number: "3",
    title: "Confirm Your Booking",
    description:
      "Complete your booking with 3 simple and flexible payment options.",
  },
];

export default function HowItWorksSection() {
  return (
    <section className="relative w-full overflow-hidden bg-white py-20 lg:py-24">
      {/* Subtle Background Ambient Glows (Bottom-Left Cyan & Top-Right Peach) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-100/60 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-20 -right-20 h-96 w-96 rounded-full bg-orange-50/70 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-8">
        {/* Section Header */}
        <div className="mb-14 lg:mb-16">
          <p className="mb-2.5 text-xs font-bold uppercase tracking-widest text-[#f58216]">
            HOW IT WORKS
          </p>
          <h2 className="text-3xl font-extrabold leading-[1.18] tracking-tight text-[#111827] sm:text-4xl lg:text-[42px]">
            Don&apos;t Wait Anymore.
            <br />
            Get Started in Just{" "}
            <span className="text-[#18a4e0]">3 Steps</span>
          </h2>
        </div>

        {/* 3 Steps Timeline */}
        <div className="relative grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-8">
          {/* Horizontal Connecting Line (Desktop Only) */}
          <div
            aria-hidden="true"
            className="hidden md:block absolute top-9 left-[14%] right-[14%] h-[2px] bg-gradient-to-r from-[#f58216] via-[#f04e5e] to-[#f7a072]"
          />

          {steps.map((step) => (
            <div
              key={step.number}
              className="relative flex flex-col items-center text-center"
            >
              {/* Numbered Gradient Circle with White Ring */}
              <div className="relative z-10 mb-6 flex h-[74px] w-[74px] items-center justify-center rounded-full border-4 border-white bg-gradient-to-br from-[#f58216] to-[#ef3e5c] text-2xl font-bold text-white shadow-[0_8px_20px_rgba(245,130,22,0.28)]">
                {step.number}
              </div>

              {/* Step Title */}
              <h3 className="mb-2.5 text-lg font-bold text-[#111827]">
                {step.title}
              </h3>

              {/* Step Description */}
              <p className="max-w-[270px] text-sm leading-relaxed text-[#6b7280]">
                {step.description}
              </p>
            </div>
          ))}
        </div>

        {/* Bottom CTA Button */}
        <div className="mt-14 flex justify-center">
          <Link
            href="/register"
            className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-[#f58216] to-[#ef3e5c] px-11 py-3.5 text-xs font-bold uppercase tracking-wider text-white shadow-[0_10px_25px_rgba(239,62,92,0.3)] transition-all duration-200 hover:scale-[1.02] hover:opacity-95"
          >
            REGISTER
          </Link>
        </div>
      </div>
    </section>
  );
}