// --- State ---
let selectedStyle   = '';
let selectedWidth   = 800;
let selectedHeight  = 800;
let currentUrl      = '';
let isGenerating    = false;
let sessionHistory  = [];
let loadingInterval = null;
let lastPrompt      = '';

const loadingMessages = [
  'generating...',
  'painting pixels...',
  'adding details...',
  'almost ready...',
];

// --- DOM References ---
const promptEl         = document.getElementById('prompt');
const genBtn           = document.getElementById('gen-btn');
const dlBtn            = document.getElementById('dl-btn');
const retryBtn         = document.getElementById('retry-btn');
const chatMessages     = document.getElementById('chat-messages');
const resultImg        = document.getElementById('result-img');
const loadingEl        = document.getElementById('loading');
const loadingText      = document.getElementById('loading-text');
const placeholder      = document.getElementById('placeholder');
const imageMetaEl      = document.getElementById('image-meta');
const metaStyle        = document.getElementById('meta-style');
const metaSize         = document.getElementById('meta-size');
const historySidebar   = document.getElementById('history-sidebar-section');
const historyList      = document.getElementById('history-list');
const newChatBtn       = document.getElementById('new-chat-btn');
const sidebarCloseBtn  = document.getElementById('sidebar-close-btn');
const sidebarToggleBtn = document.getElementById('sidebar-toggle-btn');
const layout           = document.querySelector('.layout');

// --- Sidebar Toggle ---
sidebarCloseBtn.addEventListener('click', () => {
  layout.classList.add('sidebar-collapsed');
});

sidebarToggleBtn.addEventListener('click', () => {
  layout.classList.toggle('sidebar-collapsed');
});

// --- Style Selection ---
document.querySelectorAll('.style-item').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.style-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedStyle = btn.dataset.style;
  });
});

// --- Size Selection ---
document.querySelectorAll('.size-item').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.size-item').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    selectedWidth  = parseInt(btn.dataset.w);
    selectedHeight = parseInt(btn.dataset.h);
  });
});

// --- Send on Ctrl+Enter ---
promptEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    generate();
  }
});

// Auto-resize textarea
promptEl.addEventListener('input', () => {
  promptEl.style.height = 'auto';
  promptEl.style.height = promptEl.scrollHeight + 'px';
});

// --- Buttons ---
genBtn.addEventListener('click', generate);
retryBtn.addEventListener('click', generate);
dlBtn.addEventListener('click', downloadImage);
newChatBtn.addEventListener('click', clearSession);

//  CORE: GENERATE IMAGE
function generate() {
  if (isGenerating) return;

  const rawPrompt = promptEl.value.trim() || lastPrompt;
  if (!rawPrompt) { promptEl.focus(); return; }

  lastPrompt = rawPrompt;
  isGenerating = true;

  // 1. Add user message to chat
  addUserMessage(rawPrompt);

  // 2. Add thinking bubble
  const thinkingId = addThinkingBubble();

  // 3. Clear input
  promptEl.value = '';
  promptEl.style.height = 'auto';

  // 4. Disable buttons
  genBtn.disabled = true;
  dlBtn.disabled  = true;
  retryBtn.disabled = true;

  // 5. Show loading on canvas
  showLoading();

  // 6. Build URL
  const fullPrompt = selectedStyle ? `${rawPrompt}, ${selectedStyle}` : rawPrompt;
  const encoded    = encodeURIComponent(fullPrompt);
  const seed       = Math.floor(Math.random() * 999999);
  currentUrl = `https://image.pollinations.ai/prompt/${encoded}?width=${selectedWidth}&height=${selectedHeight}&seed=${seed}&nologo=true`;

  // 7. Preload image
  const img = new Image();

  img.onload = () => {
    removeThinkingBubble(thinkingId);
    showResult(currentUrl, rawPrompt);
    addAIMessage(rawPrompt, currentUrl);
    addToHistory(currentUrl, rawPrompt);
    isGenerating = false;
  };

  img.onerror = () => {
    removeThinkingBubble(thinkingId);
    showError();
    addAIErrorMessage();
    isGenerating = false;
  };

  img.src = currentUrl;
}

//  CHAT HELPERS
function addUserMessage(text) {
  const msg = document.createElement('div');
  msg.className = 'msg msg-user';
  msg.innerHTML = `<div class="msg-bubble">${escapeHtml(text)}</div>`;
  chatMessages.appendChild(msg);
  scrollChat();
}

function addThinkingBubble() {
  const id = 'thinking-' + Date.now();
  const msg = document.createElement('div');
  msg.className = 'msg msg-ai msg-thinking';
  msg.id = id;
  msg.innerHTML = `
    <div class="msg-avatar">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/>
      </svg>
    </div>
    <div class="msg-bubble">
      <div class="dot-pulse">
        <span></span><span></span><span></span>
      </div>
    </div>`;
  chatMessages.appendChild(msg);
  scrollChat();
  return id;
}

function removeThinkingBubble(id) {
  const el = document.getElementById(id);
  if (el) el.remove();
}

function addAIMessage(prompt, imgUrl) {
  const msg = document.createElement('div');
  msg.className = 'msg msg-ai';
  msg.innerHTML = `
    <div class="msg-avatar">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/>
      </svg>
    </div>
    <div class="msg-bubble">
      <p>here's your image ✦</p>
      <img
        src="${imgUrl}"
        alt="${escapeHtml(prompt)}"
        class="chat-img-preview"
        onclick="viewInCanvas('${imgUrl}')"
        title="click to view full size"
      />
    </div>`;
  chatMessages.appendChild(msg);
  scrollChat();
}

function addAIErrorMessage() {
  const msg = document.createElement('div');
  msg.className = 'msg msg-ai';
  msg.innerHTML = `
    <div class="msg-avatar">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/>
      </svg>
    </div>
    <div class="msg-bubble">
      <p style="color: #f87171;">something went wrong. try rephrasing your prompt.</p>
    </div>`;
  chatMessages.appendChild(msg);
  scrollChat();
}

function scrollChat() {
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

//  CANVAS STATE
function showLoading() {
  placeholder.classList.add('hidden');
  resultImg.classList.add('hidden');
  loadingEl.classList.remove('hidden');
  loadingEl.removeAttribute('aria-hidden');

  let i = 0;
  clearInterval(loadingInterval);
  loadingInterval = setInterval(() => {
    i = (i + 1) % loadingMessages.length;
    loadingText.textContent = loadingMessages[i];
  }, 1800);
}

function showResult(url, prompt) {
  clearInterval(loadingInterval);
  loadingEl.classList.add('hidden');
  loadingEl.setAttribute('aria-hidden', 'true');

  resultImg.src = url;
  resultImg.classList.remove('hidden');

  genBtn.disabled   = false;
  dlBtn.disabled    = false;
  retryBtn.disabled = false;

  // Update meta bar
  const styleLabel = selectedStyle || 'none';
  const sizeLabel  = `${selectedWidth}×${selectedHeight}`;
  metaStyle.textContent = styleLabel;
  metaSize.textContent  = sizeLabel;
  imageMetaEl.classList.remove('hidden');
}

function showError() {
  clearInterval(loadingInterval);
  loadingEl.classList.add('hidden');
  placeholder.classList.remove('hidden');
  genBtn.disabled = false;
}

function viewInCanvas(url) {
  currentUrl = url;
  placeholder.classList.add('hidden');
  loadingEl.classList.add('hidden');
  resultImg.src = url;
  resultImg.classList.remove('hidden');
  dlBtn.disabled    = false;
  retryBtn.disabled = false;
}

//  HISTORY
function addToHistory(url, prompt) {
  sessionHistory.unshift({ url, prompt });
  if (sessionHistory.length > 6) sessionHistory.pop();
  renderHistory();
}

function renderHistory() {
  historySidebar.style.display = 'block';
  historyList.innerHTML = '';

  sessionHistory.forEach(item => {
    const div = document.createElement('div');
    div.className = 'history-item';
    div.title = item.prompt;

    const img = document.createElement('img');
    img.src = item.url;
    img.alt = item.prompt;
    img.className = 'history-thumb-tiny';
    img.loading = 'lazy';

    const label = document.createElement('span');
    label.className = 'history-item-label';
    label.textContent = item.prompt;

    div.appendChild(img);
    div.appendChild(label);

    div.addEventListener('click', () => viewInCanvas(item.url));

    historyList.appendChild(div);
  });
}

//  DOWNLOAD
function downloadImage() {
  if (!currentUrl) return;
  const a = document.createElement('a');
  a.href     = currentUrl;
  a.download = `imagine-${Date.now()}.jpg`;
  a.target   = '_blank';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

//  CLEAR SESSION
function clearSession() {
  sessionHistory = [];
  currentUrl     = '';
  isGenerating   = false;
  lastPrompt     = '';

  // Reset chat
  chatMessages.innerHTML = `
    <div class="msg msg-ai">
      <div class="msg-avatar">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5z"/>
        </svg>
      </div>
      <div class="msg-bubble">
        <p>new session started. describe what you want to see!</p>
      </div>
    </div>`;

  // Reset canvas
  resultImg.classList.add('hidden');
  resultImg.src = '';
  loadingEl.classList.add('hidden');
  placeholder.classList.remove('hidden');
  imageMetaEl.classList.add('hidden');

  // Reset buttons
  dlBtn.disabled    = true;
  retryBtn.disabled = true;
  genBtn.disabled   = false;

  // Reset history sidebar
  historySidebar.style.display = 'none';
  historyList.innerHTML = '';

  promptEl.focus();
}
