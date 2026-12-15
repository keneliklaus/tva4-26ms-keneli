const list = document.getElementById('markmed');
const input = document.getElementById('uus');
const button = document.getElementById('lisa');

async function laadi() {
  const res = await fetch('/api/notes');
  const notes = await res.json();
  list.textContent = '';
  for (const n of notes) {
    const li = document.createElement('li');
    li.textContent = n.text;
    list.appendChild(li);
  }
}

button.addEventListener('click', async () => {
  const text = input.value.trim();
  if (!text) return;
  await fetch('/api/notes', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  input.value = '';
  laadi();
});

laadi();