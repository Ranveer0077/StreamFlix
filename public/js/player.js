/**
 * StreamFlix - Video Player Subsystem (player.js)
 * System Design Architecture: Media Playback Controller, Subscription Gate & Modal Manager
 */

(function () {
  const PlayerEngine = {
    init: function () {
      // Event delegation for Watch Now / Play buttons
      document.addEventListener('click', (e) => {
        const btn = e.target.closest('.btn-play-trigger');
        if (btn) {
          e.preventDefault();
          const itemId = btn.getAttribute('data-id');
          const videoUrl = btn.getAttribute('data-video');
          const title = btn.getAttribute('data-title');
          this.handlePlayRequest(itemId, videoUrl, title);
        }
      });

      // Listen for ESC key to close modal
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
          this.closePlayer();
        }
      });
    },

    /**
     * Validate subscription eligibility before playing premium content
     */
    handlePlayRequest: function (itemId, videoUrl, title) {
      const Storage = window.StreamFlix.Storage;
      const Subscription = window.StreamFlix.Subscription;

      if (itemId && Storage && Subscription) {
        const item = Storage.getCatalogItemById(itemId);
        if (item) {
          const access = Subscription.canWatchItem(item);
          if (!access.allowed) {
            this.openSubscriptionGate(item, access);
            return;
          }
          this.openPlayer(item.videoUrl || videoUrl, item.title || title);
          return;
        }
      }

      this.openPlayer(videoUrl, title);
    },

    ensureModalShell: function () {
      let modalBackdrop = document.getElementById('video-modal-backdrop');
      if (!modalBackdrop) {
        const modalHtml = window.StreamFlix.Components.renderModal();
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        modalBackdrop = document.getElementById('video-modal-backdrop');

        const closeBtn = document.getElementById('modal-close-btn');
        if (closeBtn) {
          closeBtn.addEventListener('click', () => this.closePlayer());
        }

        modalBackdrop.addEventListener('click', (evt) => {
          if (evt.target === modalBackdrop) {
            this.closePlayer();
          }
        });
      }
      return modalBackdrop;
    },

    /**
     * Open Subscription Required Gate Modal
     */
    openSubscriptionGate: function (item, accessResult) {
      const modalBackdrop = this.ensureModalShell();
      const videoBox = document.getElementById('modal-video-box');
      videoBox.style.aspectRatio = 'auto';
      videoBox.style.background = 'var(--bg-card)';
      videoBox.innerHTML = window.StreamFlix.Components.renderSubscriptionGateModal(item, accessResult);

      const dismissBtn = document.getElementById('gate-modal-dismiss');
      if (dismissBtn) {
        dismissBtn.addEventListener('click', () => this.closePlayer());
      }

      modalBackdrop.classList.add('active');
      document.body.style.overflow = 'hidden';
    },

    /**
     * Open Video Player Modal with iframe embed
     */
    openPlayer: function (videoUrl, title = 'StreamFlix Player') {
      const modalBackdrop = this.ensureModalShell();
      const videoBox = document.getElementById('modal-video-box');
      videoBox.style.aspectRatio = '16 / 9';
      videoBox.style.background = '#000';

      let embedSrc = videoUrl || '';
      if (embedSrc.includes('youtube.com') && !embedSrc.includes('autoplay=1')) {
        embedSrc += (embedSrc.includes('?') ? '&' : '?') + 'autoplay=1';
      }

      videoBox.innerHTML = `
        <iframe
          src="${embedSrc}"
          title="${title}"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowfullscreen>
        </iframe>
      `;

      modalBackdrop.classList.add('active');
      document.body.style.overflow = 'hidden';
    },

    /**
     * Close player modal & destroy iframe to stop video playback audio
     */
    closePlayer: function () {
      const modalBackdrop = document.getElementById('video-modal-backdrop');
      const videoBox = document.getElementById('modal-video-box');

      if (modalBackdrop && modalBackdrop.classList.contains('active')) {
        modalBackdrop.classList.remove('active');
        if (videoBox) {
          videoBox.innerHTML = '';
        }
        document.body.style.overflow = '';
      }
    }
  };

  window.StreamFlix = window.StreamFlix || {};
  window.StreamFlix.Player = PlayerEngine;
})();
