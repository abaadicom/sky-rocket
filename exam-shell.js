const modal = document.querySelector('#modal');
let active = false;
export const examLocked = () => active;
const stopExit = event => { event.preventDefault(); event.returnValue = true; };
const stopCancel = event => event.preventDefault();
export function lockExam() {
 if (active) return;
 active = true;
 modal.classList.add('exam-in-progress');
 document.body.classList.add('exam-locked');
 modal.addEventListener('cancel', stopCancel);
 window.addEventListener('beforeunload', stopExit);
 if (!document.fullscreenElement) modal.requestFullscreen?.().catch(() => {});
}
export function releaseExam() {
 if (!active) return;
 active = false;
 modal.classList.remove('exam-in-progress');
 document.body.classList.remove('exam-locked');
 modal.removeEventListener('cancel', stopCancel);
 window.removeEventListener('beforeunload', stopExit);
 if (document.fullscreenElement === modal) document.exitFullscreen?.().catch(() => {});
}
