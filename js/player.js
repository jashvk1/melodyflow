/**
 * MelodyFlow — Web Audio Synth & Music Player Engine
 * Pure Vanilla JavaScript — Zero External Libraries
 */

(function () {
  // Sample Tracks Catalog
  const TRACKS = [
    {
      id: 1,
      title: 'Midnight Rain',
      artist: 'The Night Owls',
      cover: 'assets/images/midnight_rain.svg',
      duration: '3:42',
      durationSec: 222,
      bpm: 84,
      chordProg: [220, 261.63, 329.63, 196] // A minor vibe
    },
    {
      id: 2,
      title: 'Synthetic Beats',
      artist: 'Neon Genesis',
      cover: 'assets/images/synthetic_beats.svg',
      duration: '4:15',
      durationSec: 255,
      bpm: 110,
      chordProg: [293.66, 349.23, 440, 261.63] // D minor synthwave
    },
    {
      id: 3,
      title: 'Classical Focus',
      artist: 'Maestro Classics',
      cover: 'assets/images/classical_focus.svg',
      duration: '2:50',
      durationSec: 170,
      bpm: 72,
      chordProg: [261.63, 329.63, 392, 493.88] // C major ambient
    },
    {
      id: 4,
      title: 'Indie Anthems',
      artist: 'Various Artists',
      cover: 'assets/images/indie_anthems.svg',
      duration: '3:15',
      durationSec: 195,
      bpm: 96,
      chordProg: [196, 246.94, 293.66, 392] // G major rock
    },
    {
      id: 5,
      title: 'Neon Lights',
      artist: 'Synthwave Collective',
      cover: 'assets/images/electronic.svg',
      duration: '3:42',
      durationSec: 222,
      bpm: 105,
      chordProg: [220, 329.63, 261.63, 392]
    },
    {
      id: 6,
      title: 'Velocity',
      artist: 'The Midnight Riders',
      cover: 'assets/images/midnight_drive.svg',
      duration: '4:15',
      durationSec: 255,
      bpm: 120,
      chordProg: [293.66, 440, 349.23, 523.25]
    },
    {
      id: 7,
      title: 'After Hours',
      artist: 'Lazerhawk',
      cover: 'assets/images/pop.svg',
      duration: '5:01',
      durationSec: 301,
      bpm: 88,
      chordProg: [174.61, 220, 261.63, 329.63]
    }
  ];

  let currentTrackIndex = 0;
  let isPlaying = false;
  let currentTimeSec = 83; // 1:23 as shown in design
  let volume = 0.75;
  let progressTimer = null;

  // Web Audio Context for real audio synthesis
  let audioCtx = null;
  let synthInterval = null;

  function initAudioContext() {
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        audioCtx = new AudioContext();
      }
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
  }

  function playSynthChord(freq) {
    if (!audioCtx) return;
    try {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
      
      // Warm filter
      const filter = audioCtx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(800, audioCtx.currentTime);

      gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.12 * volume, audioCtx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + 1.2);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      osc.stop(audioCtx.currentTime + 1.3);
    } catch (e) {
      console.warn('Synth playback note:', e);
    }
  }

  function startSynthLoop(track) {
    stopSynthLoop();
    let noteIdx = 0;
    const intervalMs = Math.round((60 / track.bpm) * 1000);
    synthInterval = setInterval(() => {
      if (!isPlaying) return;
      const freq = track.chordProg[noteIdx % track.chordProg.length];
      playSynthChord(freq);
      noteIdx++;
    }, intervalMs);
  }

  function stopSynthLoop() {
    if (synthInterval) {
      clearInterval(synthInterval);
      synthInterval = null;
    }
  }

  function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  }

  function updatePlayerUI() {
    const track = TRACKS[currentTrackIndex];
    if (!track) return;

    // Track details in bottom player
    const titleEl = document.getElementById('playerTrackTitle');
    const artistEl = document.getElementById('playerTrackArtist');
    const coverEl = document.getElementById('playerTrackCover');
    const curTimeEl = document.getElementById('playerCurrentTime');
    const durTimeEl = document.getElementById('playerDuration');
    const fillEl = document.getElementById('playerScrubberFill');
    const thumbEl = document.getElementById('playerScrubberThumb');
    const playBtn = document.getElementById('playerPlayBtn');

    if (titleEl) titleEl.textContent = track.title;
    if (artistEl) artistEl.textContent = track.artist;
    if (coverEl) coverEl.src = track.cover;
    if (durTimeEl) durTimeEl.textContent = track.duration;
    if (curTimeEl) curTimeEl.textContent = formatTime(currentTimeSec);

    const percent = Math.min(100, (currentTimeSec / track.durationSec) * 100);
    if (fillEl) fillEl.style.width = percent + '%';
    if (thumbEl) thumbEl.style.left = percent + '%';

    // Play/Pause icon
    if (playBtn) {
      if (isPlaying) {
        playBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>`;
      } else {
        playBtn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`;
      }
    }
  }

  function togglePlay() {
    initAudioContext();
    isPlaying = !isPlaying;
    const track = TRACKS[currentTrackIndex];

    if (isPlaying) {
      startSynthLoop(track);
      progressTimer = setInterval(() => {
        currentTimeSec++;
        if (currentTimeSec >= track.durationSec) {
          nextTrack();
        }
        updatePlayerUI();
      }, 1000);
      if (window.showToast) {
        window.showToast(`Playing: ${track.title}`);
      }
    } else {
      stopSynthLoop();
      if (progressTimer) {
        clearInterval(progressTimer);
        progressTimer = null;
      }
    }
    updatePlayerUI();
  }

  function playTrack(index) {
    if (index >= 0 && index < TRACKS.length) {
      currentTrackIndex = index;
      currentTimeSec = 0;
      isPlaying = false;
      togglePlay();
    }
  }

  function nextTrack() {
    currentTrackIndex = (currentTrackIndex + 1) % TRACKS.length;
    currentTimeSec = 0;
    if (isPlaying) {
      startSynthLoop(TRACKS[currentTrackIndex]);
    }
    updatePlayerUI();
  }

  function prevTrack() {
    currentTrackIndex = (currentTrackIndex - 1 + TRACKS.length) % TRACKS.length;
    currentTimeSec = 0;
    if (isPlaying) {
      startSynthLoop(TRACKS[currentTrackIndex]);
    }
    updatePlayerUI();
  }

  function seekTo(percent) {
    const track = TRACKS[currentTrackIndex];
    currentTimeSec = Math.floor((percent / 100) * track.durationSec);
    updatePlayerUI();
  }

  function setVolume(val) {
    volume = Math.max(0, Math.min(1, val));
    const volumeFill = document.getElementById('volumeFill');
    if (volumeFill) {
      volumeFill.style.width = (volume * 100) + '%';
    }
  }

  // Bind controls on DOM ready
  document.addEventListener('DOMContentLoaded', () => {
    updatePlayerUI();

    const playBtn = document.getElementById('playerPlayBtn');
    if (playBtn) {
      playBtn.addEventListener('click', togglePlay);
    }

    const nextBtn = document.getElementById('playerNextBtn');
    if (nextBtn) {
      nextBtn.addEventListener('click', nextTrack);
    }

    const prevBtn = document.getElementById('playerPrevBtn');
    if (prevBtn) {
      prevBtn.addEventListener('click', prevTrack);
    }

    const scrubberTrack = document.getElementById('playerScrubberTrack');
    if (scrubberTrack) {
      scrubberTrack.addEventListener('click', (e) => {
        const rect = scrubberTrack.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const percent = Math.max(0, Math.min(100, (clickX / rect.width) * 100));
        seekTo(percent);
      });
    }

    const volumeSlider = document.getElementById('playerVolumeTrack');
    if (volumeSlider) {
      volumeSlider.addEventListener('click', (e) => {
        const rect = volumeSlider.getBoundingClientRect();
        const clickX = e.clientX - rect.left;
        const val = clickX / rect.width;
        setVolume(val);
      });
    }

    // Expose functions globally
    window.MelodyPlayer = {
      togglePlay,
      playTrack,
      nextTrack,
      prevTrack,
      seekTo,
      setVolume,
      tracks: TRACKS
    };
  });
})();
