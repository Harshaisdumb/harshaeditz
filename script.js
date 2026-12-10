/* ==========================================================================
   MINIMAL PORTFOLIO - JAVASCRIPT CONTROLLERS
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initNavigation();
  initFilters();
  initKeyboardListeners();
});

// Mobile Navigation Toggle
function initNavigation() {
  const toggleBtn = document.getElementById('mobileToggle');
  const navLinks = document.querySelector('.nav-links');

  if (toggleBtn && navLinks) {
    toggleBtn.addEventListener('click', () => {
      navLinks.classList.toggle('open');
    });

    // Close mobile menu on clicking any navigation link
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
      });
    });
  }
}

// Category Filter Handling for Videos & Thumbnails
function initFilters() {
  // Video Filters
  const videoFilterBtns = document.querySelectorAll('#videoFilters .filter-btn');
  const videoCards = document.querySelectorAll('#videoGrid .project-card');

  videoFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      videoFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      videoCards.forEach(card => {
        if (filter === 'all' || card.getAttribute('data-category') === filter) {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.4s ease forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });

  // Thumbnail Filters
  const thumbFilterBtns = document.querySelectorAll('#thumbFilters .filter-btn');
  const thumbCards = document.querySelectorAll('#thumbGrid .thumb-card');

  thumbFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      thumbFilterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');
      thumbCards.forEach(card => {
        if (filter === 'all' || card.getAttribute('data-category') === filter) {
          card.style.display = 'block';
          card.style.animation = 'fadeIn 0.4s ease forwards';
        } else {
          card.style.display = 'none';
        }
      });
    });
  });
}

// Convert standard YouTube / Shorts / Vimeo / Google Drive links to embed URLs
function resolveVideoSource(rawUrl) {
  if (!rawUrl) return { type: 'iframe', url: '' };
  const url = rawUrl.trim();

  // Local or direct video file (.mp4, .webm, .mov, .m4v)
  if (/\.(mp4|webm|mov|m4v)(\?.*)?$/i.test(url)) {
    return { type: 'video', url };
  }

  // YouTube (watch?v=, youtu.be/, shorts/, embed/)
  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) {
    return {
      type: 'iframe',
      url: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?autoplay=1&rel=0`
    };
  }

  // Google Drive share link
  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch) {
    return {
      type: 'iframe',
      url: `https://drive.google.com/file/d/${driveMatch[1]}/preview`
    };
  }

  // Vimeo link
  const vimeoMatch = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch) {
    return {
      type: 'iframe',
      url: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`
    };
  }

  return { type: 'iframe', url };
}

// Video Modal Handlers
function openVideoModal(videoUrl) {
  const modal = document.getElementById('videoModal');
  const iframe = document.getElementById('videoIframe');
  const video = document.getElementById('videoPlayer');
  const source = resolveVideoSource(videoUrl);

  if (modal && iframe && video) {
    if (source.type === 'video') {
      iframe.style.display = 'none';
      iframe.src = '';
      video.style.display = 'block';
      video.src = source.url;
      video.play().catch(() => {});
    } else {
      video.pause();
      video.style.display = 'none';
      video.removeAttribute('src');
      iframe.style.display = 'block';
      iframe.src = source.url;
    }

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  }
}

function closeVideoModal() {
  const modal = document.getElementById('videoModal');
  const iframe = document.getElementById('videoIframe');
  const video = document.getElementById('videoPlayer');

  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    if (iframe) {
      iframe.src = ''; // Stop iframe playback immediately
      iframe.style.display = 'none';
    }
    if (video) {
      video.pause();
      video.removeAttribute('src');
      video.load();
      video.style.display = 'none';
    }
    document.body.style.overflow = '';
  }
}

// Thumbnail Lightbox Handlers
function openLightbox(imageUrl, title, subtitle) {
  const modal = document.getElementById('imageLightbox');
  const img = document.getElementById('lightboxImg');
  const titleEl = document.getElementById('lightboxTitle');
  const subtitleEl = document.getElementById('lightboxSubtitle');

  if (modal && img) {
    img.src = imageUrl;
    if (titleEl) titleEl.textContent = title || '';
    if (subtitleEl) subtitleEl.textContent = subtitle || '';

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }
}

function closeLightbox() {
  const modal = document.getElementById('imageLightbox');
  const img = document.getElementById('lightboxImg');

  if (modal) {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    if (img) img.src = '';
    document.body.style.overflow = '';
  }
}

// Global Keyboard Shortcut (ESC to close any active modal)
function initKeyboardListeners() {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeVideoModal();
      closeLightbox();
    }
  });
}

// Contact Form Handler (Supports Cloudflare Edge, Vercel Serverless, Web3Forms Email)
async function handleFormSubmit(e) {
  e.preventDefault();
  const form = document.getElementById('contactForm');
  const status = document.getElementById('formStatus');
  const submitBtn = form.querySelector('.submit-btn');

  // Visual submission feedback
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending inquiry...';

  const name = document.getElementById('name').value;
  const email = document.getElementById('email').value;
  const service = document.getElementById('service').value;
  const message = document.getElementById('message').value;

  try {
    // 1. Submit to Cloudflare Pages & Vercel native edge API (/api/inquiry)
    fetch('/api/inquiry', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, service, message })
    }).catch(() => {});

    // 2. Web3Forms Email Delivery
    const accessKeyInput = document.getElementById('web3formsKey');
    const accessKey = accessKeyInput ? accessKeyInput.value : '';

    if (accessKey && accessKey !== 'YOUR_ACCESS_KEY_HERE') {
      const formData = new FormData(form);
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        body: formData
      });
      const result = await res.json();
      if (!result.success) throw new Error(result.message || 'Submission error');
    }

    status.className = 'form-status success';
    status.textContent = '✓ Thank you! Your inquiry has been sent. I will get back to you within 24 hours.';
    form.reset();
  } catch (err) {
    status.className = 'form-status';
    status.style.color = '#ef4444';
    status.textContent = 'Notice: ' + err.message;
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Send Project Inquiry';
  }
}
