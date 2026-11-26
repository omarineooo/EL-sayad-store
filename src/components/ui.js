// Shared Tailwind class strings, so the look is changed in one place.
export const container = 'w-[min(1200px,92%)] mx-auto'

export const btn =
  'inline-block cursor-pointer border-2 border-sayad bg-sayad px-6 py-3 font-extrabold uppercase text-night transition duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:bg-transparent hover:text-sayad'
export const btnDark =
  'inline-block cursor-pointer border-2 border-night bg-night px-6 py-3 font-extrabold uppercase text-sayad transition duration-300 hover:-translate-y-0.5 active:translate-y-0 hover:bg-transparent hover:text-night'

// Big bold headings: Anton in English, Cairo black in Arabic.
export const display =
  'font-display uppercase leading-none tracking-wide rtl:font-body rtl:font-black rtl:normal-case rtl:leading-tight rtl:tracking-normal'

export const sectionTitle = `${display} mb-8 border-s-[10px] border-sayad ps-4 text-[clamp(2rem,5vw,3.5rem)]`
export const section = 'py-16'
