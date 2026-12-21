const copy = document.querySelector('.copy');
const address = document.querySelector('.mail a');
const notice = document.querySelector('.notice');
copy.hidden = false;
copy.addEventListener('click',async()=>{
  try {
    await navigator.clipboard.writeText(address.textContent);
    notice.textContent = 'address copied.';
  } catch {
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.selectAllChildren(address);
    notice.textContent = 'address selected. you can copy it now.';
  }
});
