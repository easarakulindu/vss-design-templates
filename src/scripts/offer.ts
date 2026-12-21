// Show the offer price only up to and including its last day.
const today = new Date().toLocaleDateString('en-CA');
document.querySelectorAll<HTMLElement>('[data-until]').forEach((el) => el.classList.toggle('has-offer', today <= el.dataset.until!));
