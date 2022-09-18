
document.addEventListener('watchRequest', () => {
  forEachTd();
})


function forEachTd() {
  const td = document.getElementsByTagName('td');
  for (const item of td) {
    if (isNaN(Number(item.innerText))) continue;
    const find = item.innerText.trim().indexOf('-', 0);
    if (find != -1) item.classList.add('color_red');
  }
}

export const checlMinusTd = () => forEachTd();
