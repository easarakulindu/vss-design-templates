// Show an offer only from its first day to its last day.
const today = new Date().toLocaleDateString('en-CA');
document.querySelectorAll<HTMLElement>('[data-until]').forEach((el) => el.classList.toggle('has-offer', today >= el.dataset.from! && today <= el.dataset.until!));
