import React from 'react';
import { usePlayer } from '../context/PlayerContext.jsx';

export default function VideoModal() {
  const { isOpen, videoUrl, title, closePlayer } = usePlayer();

  if (!isOpen) return null;

  const handleBackdropClick = (e) => {
    if (e.target.id === 'video-modal-backdrop') {
      closePlayer();
    }
  };

  return (
    <div
      className="modal-backdrop active"
      id="video-modal-backdrop"
      onClick={handleBackdropClick}
    >
      <div className="modal-container">
        <button
          className="modal-close-btn"
          id="modal-close-btn"
          aria-label="Close modal"
          onClick={closePlayer}
        >
          &times;
        </button>
        <div className="video-player-box" id="modal-video-box">
          {videoUrl && (
            <iframe
              src={videoUrl}
              title={title || 'StreamFlix Video Player'}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          )}
        </div>
      </div>
    </div>
  );
}
