const gallery = document.querySelector('#review-groups');
const groups = [...gallery.children];
const interval = 12_000;

let current = 0;
let inView = false;
let timer;

function showGroup(index) {
  current = index;
  groups.forEach((group, position) => {
    const active = position === current;
    group.classList.toggle('is-current', active);
    group.inert = !active;
  });
}

function scheduleNext() {
  clearTimeout(timer);
  if (inView && !document.hidden) {
    timer = setTimeout(nextGroup, interval);
  }
}

function nextGroup() {
  showGroup((current + 1) % groups.length);
  scheduleNext();
}

document.addEventListener('visibilitychange', scheduleNext);
const observer = new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  scheduleNext();
}, { rootMargin: '0px 0px -15% 0px' });
observer.observe(gallery);

showGroup(current);
gallery.classList.add('is-rotating');
