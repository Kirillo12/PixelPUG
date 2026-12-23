import React, { useEffect, useRef, useState } from 'react';
import {
  detectLiveUrlKind,
  getBuiltinWallpaperById,
  isSafeHttpOrRelativeUrl,
  WallpaperSettings,
} from '../core/wallpaperConfig';
import { loadMediaBlob } from '../core/wallpaperStorage';

interface WallpaperLayerProps {
  wallpaper: WallpaperSettings;
  mediaRevision: number;
}

export const WallpaperLayer: React.FC<WallpaperLayerProps> = ({ wallpaper, mediaRevision }) => {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [blobMime, setBlobMime] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    let active = true;
    let created: string | null = null;

    const load = async () => {
      if (wallpaper.source === 'custom_image') {
        const b = await loadMediaBlob('custom_image');
        if (!active) return;
        if (b) {
          created = URL.createObjectURL(b);
          setBlobMime(b.type || 'image/png');
          setBlobUrl(created);
        } else {
          setBlobUrl(null);
        }
        return;
      }
      if (wallpaper.source === 'custom_video') {
        const b = await loadMediaBlob('custom_video');
        if (!active) return;
        if (b) {
          created = URL.createObjectURL(b);
          setBlobMime(b.type || 'video/mp4');
          setBlobUrl(created);
        } else {
          setBlobUrl(null);
        }
        return;
      }
      if (wallpaper.source === 'wallpaper_engine') {
        const b = await loadMediaBlob('we_preview');
        if (!active) return;
        if (b) {
          created = URL.createObjectURL(b);
          setBlobMime(b.type || '');
          setBlobUrl(created);
        } else {
          setBlobUrl(null);
        }
        return;
      }
      setBlobUrl(null);
      setBlobMime('');
    };

    load();
    return () => {
      active = false;
      if (created) URL.revokeObjectURL(created);
    };
  }, [wallpaper.source, mediaRevision]);

  // Keep video playback rate, mute, and tab-visibility pause in sync
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.playbackRate = wallpaper.playbackRate;
    v.muted = wallpaper.muted;
  }, [wallpaper.playbackRate, wallpaper.muted, wallpaper.source, wallpaper.url, blobUrl]);

  useEffect(() => {
    if (!wallpaper.pauseWhenHidden) return;
    const onVis = () => {
      const v = videoRef.current;
      if (!v) return;
      if (document.hidden) v.pause();
      else v.play().catch(() => {});
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [wallpaper.pauseWhenHidden]);

  if (wallpaper.source === 'none') return null;

  const fitClass = wallpaper.fit === 'contain' ? 'object-contain' : 'object-cover';
  const filterStyle: React.CSSProperties = {
    filter: wallpaper.blurPx > 0 ? `blur(${wallpaper.blurPx}px)` : undefined,
    transform: wallpaper.blurPx > 0 ? 'scale(1.06)' : undefined,
  };

  let mediaEl: React.ReactNode = null;

  if (wallpaper.source === 'builtin') {
    const wp = getBuiltinWallpaperById(wallpaper.builtinId);
    mediaEl = (
      <img
        src={wp.src}
        alt=""
        className={`h-full w-full ${fitClass}`}
        style={filterStyle}
      />
    );
  } else if (wallpaper.source === 'custom_image' && blobUrl) {
    mediaEl = (
      <img
        src={blobUrl}
        alt=""
        className={`h-full w-full ${fitClass}`}
        style={filterStyle}
      />
    );
  } else if (wallpaper.source === 'custom_video' && blobUrl) {
    mediaEl = (
      <video
        ref={videoRef}
        src={blobUrl}
        autoPlay
        loop
        muted={wallpaper.muted}
        playsInline
        className={`h-full w-full ${fitClass}`}
        style={filterStyle}
      />
    );
  } else if (wallpaper.source === 'url_live' && isSafeHttpOrRelativeUrl(wallpaper.url)) {
    const kind = detectLiveUrlKind(wallpaper.url, wallpaper.urlKind);
    if (kind === 'video') {
      mediaEl = (
        <video
          ref={videoRef}
          src={wallpaper.url}
          autoPlay
          loop
          muted={wallpaper.muted}
          playsInline
          className={`h-full w-full ${fitClass}`}
          style={filterStyle}
        />
      );
    } else if (kind === 'image') {
      mediaEl = (
        <img
          src={wallpaper.url}
          alt=""
          className={`h-full w-full ${fitClass}`}
          style={filterStyle}
        />
      );
    } else {
      mediaEl = (
        <iframe
          src={wallpaper.url}
          title="Живые обои"
          sandbox="allow-scripts allow-same-origin"
          referrerPolicy="no-referrer"
          className="h-full w-full border-0"
          style={filterStyle}
        />
      );
    }
  } else if (wallpaper.source === 'wallpaper_engine') {
    if (blobUrl && blobMime.startsWith('video/')) {
      mediaEl = (
        <video
          ref={videoRef}
          src={blobUrl}
          autoPlay
          loop
          muted={wallpaper.muted}
          playsInline
          className={`h-full w-full ${fitClass}`}
          style={filterStyle}
        />
      );
    } else if (blobUrl) {
      mediaEl = (
        <img
          src={blobUrl}
          alt=""
          className={`h-full w-full ${fitClass}`}
          style={filterStyle}
        />
      );
    } else if (
      wallpaper.wallpaperEngine.previewSrc &&
      isSafeHttpOrRelativeUrl(wallpaper.wallpaperEngine.previewSrc)
    ) {
      mediaEl = (
        <img
          src={wallpaper.wallpaperEngine.previewSrc}
          alt=""
          className={`h-full w-full ${fitClass}`}
          style={filterStyle}
        />
      );
    }
  }

  if (!mediaEl) return null;

  return (
    <div
      data-testid="wallpaper-layer"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0E0F12]"
    >
      {mediaEl}
      <div
        className="absolute inset-0 transition-opacity duration-200"
        style={{
          backgroundColor: `rgba(10, 12, 16, ${Math.min(0.88, Math.max(0, wallpaper.dimPct / 100))})`,
        }}
      />
    </div>
  );
};
