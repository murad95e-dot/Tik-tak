const feed = document.getElementById('feed');
const cards = Array.from(document.querySelectorAll('.video-card'));

// Yalnız görünən videonu oynat
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const video = entry.target.querySelector('.video');
      if (!video) return;
      if (entry.isIntersecting && entry.intersectionRatio >= 0.7) {
        video.play().catch(() => {});
      } else {
        video.pause();
        video.currentTime = 0;
      }
    });
  },
  { threshold: [0.7] }
);

cards.forEach((card) => observer.observe(card));

// Kart üzərindəki idarəetmələr
cards.forEach((card) => {
  const video = card.querySelector('.video');
  const actions = card.querySelector('.side-actions');

  // Səs düyməsi
  const muteBtn = document.createElement('button');
  muteBtn.className = 'action-btn mute-btn';
  muteBtn.innerHTML = '<span class="icon">🔇</span><span class="count">Səs</span>';
  muteBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    video.muted = !video.muted;
    muteBtn.querySelector('.icon').textContent = video.muted ? '🔇' : '🔊';
    if (!video.muted) video.play().catch(() => {});
  });
  actions.prepend(muteBtn);

  // Play / pause indikatoru
  const indicator = document.createElement('div');
  indicator.className = 'play-indicator';
  indicator.textContent = '⏸';
  card.appendChild(indicator);

  let tapTimer = null;
  let lastTap = 0;

  video.addEventListener('click', () => {
    const now = Date.now();
    if (now - lastTap < 300) {
      clearTimeout(tapTimer);
      const likeBtn = card.querySelector('.like');
      if (likeBtn && !likeBtn.classList.contains('active')) {
        toggleLike(likeBtn);
      }
      showHeart(card);
      lastTap = 0;
      return;
    }

    lastTap = now;
    tapTimer = setTimeout(() => {
      if (video.paused) {
        video.play().catch(() => {});
        indicator.textContent = '▶';
      } else {
        video.pause();
        indicator.textContent = '⏸';
      }
      indicator.classList.add('show');
      setTimeout(() => indicator.classList.remove('show'), 400);
    }, 300);
  });

  // Şərh və paylaş düymələri (0: mute, 1: like, 2: comment, 3: share)
  const actionBtns = card.querySelectorAll('.side-actions .action-btn');
  const commentBtn = actionBtns[2];
  const shareBtn = actionBtns[3];

  if (commentBtn) {
    commentBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const text = prompt('Şərh yaz:');
      if (!text || !text.trim()) return;
      const countEl = commentBtn.querySelector('.count');
      const current = parseInt(countEl.dataset.comments || countEl.textContent, 10);
      if (!Number.isNaN(current)) {
        const next = current + 1;
        countEl.dataset.comments = next;
        countEl.textContent = next;
      }
    });
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const shareData = {
        title: document.title,
        text: card.querySelector('.caption')?.textContent || 'Videoya bax',
        url: window.location.href
      };
      if (navigator.share) {
        try { await navigator.share(shareData); } catch (_) {}
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(window.location.href);
        alert('Link kopyalandı');
      }
    });
  }
});

// Ürək animasiyası
function showHeart(card) {
  const heart = document.createElement('div');
  heart.className = 'heart-pop';
  heart.textContent = '❤️';
  card.appendChild(heart);
  setTimeout(() => heart.remove(), 800);
}

// Bəyənmə
function toggleLike(btn) {
  const countEl = btn.querySelector('.count');
  const base = parseInt(btn.dataset.likes, 10);
  if (btn.classList.contains('active')) {
    btn.classList.remove('active');
    btn.querySelector('.icon').textContent = '🤍';
    countEl.textContent = formatCount(base);
  } else {
    btn.classList.add('active');
    btn.querySelector('.icon').textContent = '❤️';
    countEl.textContent = formatCount(base + 1);
  }
}

function formatCount(n) {
  if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
  return n.toString();
}

// Bəyənmə düymələri
document.querySelectorAll('.like').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleLike(btn);
  });
});

// İzlə düyməsi
document.querySelectorAll('.follow-btn').forEach((btn) => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    btn.classList.toggle('following');
    btn.textContent = btn.classList.contains('following') ? 'İzlənir' : 'İzlə';
  });
});
