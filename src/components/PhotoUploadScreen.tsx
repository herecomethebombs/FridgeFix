import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import type { PhotoItem } from '../types';
import { AppShell, BrandHeader } from './AppShell';

interface PhotoUploadScreenProps {
  photos: PhotoItem[];
  contextNote: string;
  onPhotosChange: (next: PhotoItem[]) => void;
  onContextNoteChange: (note: string) => void;
  onBack: () => void;
  onAnalyze: () => void;
  onLogoClick: () => void;
  isDark: boolean;
  onToggleTheme: () => void;
}

const BONUS_SLOTS = [
  { key: 'fridge-door', label: 'Fridge door', emoji: '🍯' },
  { key: 'pantry-shelf', label: 'Pantry shelf', emoji: '🥫' },
  { key: 'crisper', label: 'Crisper', emoji: '🥬' },
];

async function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported image format.'));
      img.onload = () => {
        const maxDim = 1280;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(reader.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

export function PhotoUploadScreen({
  photos,
  contextNote,
  onPhotosChange,
  onContextNoteChange,
  onBack,
  onAnalyze,
  onLogoClick,
  isDark,
  onToggleTheme,
}: PhotoUploadScreenProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraFallbackInputRef = useRef<HTMLInputElement>(null);
  const slotInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const [pendingSlot, setPendingSlot] = useState<{ key: string; label: string } | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, [stream]);

  useEffect(() => {
    if (cameraOpen && videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [cameraOpen, stream]);

  const handleFilesSelected = async (
    fileList: FileList | null,
    slotOverride?: { key: string; label: string }
  ) => {
    if (!fileList || fileList.length === 0) return;
    const added: PhotoItem[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      if (!file.type.startsWith('image/')) continue;
      const dataUrl = await compressImageFile(file);
      const label =
        slotOverride?.label ||
        (photos.length + added.length === 0
          ? 'Main fridge'
          : `Kitchen photo ${photos.length + added.length + 1}`);
      added.push({
        id: `photo-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        label,
        slotKey: slotOverride?.key,
        dataUrl,
      });
    }

    if (added.length > 0) {
      if (slotOverride) {
        const filtered = photos.filter((p) => p.slotKey !== slotOverride.key);
        onPhotosChange([...filtered, added[0]]);
      } else {
        onPhotosChange([...photos, ...added]);
      }
    }
  };

  const openCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      cameraFallbackInputRef.current?.click();
      return;
    }
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
        audio: false,
      });
      setStream(mediaStream);
      setCameraOpen(true);
    } catch {
      cameraFallbackInputRef.current?.click();
    }
  };

  const closeCamera = () => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
      setStream(null);
    }
    setCameraOpen(false);
    setCameraError(null);
  };

  const snapPhoto = () => {
    const video = videoRef.current;
    if (!video) return;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setCameraError('Could not capture frame.');
      return;
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    const label =
      photos.length === 0 ? 'Main fridge' : `Camera snap ${photos.length + 1}`;
    onPhotosChange([
      ...photos,
      {
        id: `cam-${Date.now()}`,
        label,
        dataUrl,
      },
    ]);
    closeCamera();
  };

  const removePhoto = (id: string) => {
    onPhotosChange(photos.filter((p) => p.id !== id));
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    void handleFilesSelected(e.dataTransfer.files);
  };

  const unslottedPhotos = photos.filter((p) => !p.slotKey);
  const photoCount = photos.length;

  return (
    <AppShell
      header={
        <BrandHeader
          rightLabel="STEP 2 OF 3"
          onLogoClick={onLogoClick}
          isDark={isDark}
          onToggleTheme={onToggleTheme}
          subBar={{
            onBack,
            backAriaLabel: 'Back to preferences',
            centerLabel: 'KITCHEN PHOTOS',
          }}
          progress={{
            total: 3,
            current: 2,
            ariaLabel: 'Progress: step 2 of 3',
          }}
          title="Snap your fridge or pantry 📸"
        />
      }
      footer={
        <footer className="mt-auto bg-light-surface-container-low dark:bg-dark-surface-container-low border-t border-light-outline-variant dark:border-dark-outline-variant px-page-margin md:px-6 lg:px-8 py-gutter-md">
          <button
            type="button"
            onClick={onAnalyze}
            className="w-full inline-flex items-center justify-center gap-gutter-sm px-gutter-lg py-gutter-md rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-lg border border-light-primary dark:border-dark-primary transition-colors hover:bg-light-primary-container dark:hover:bg-dark-primary-container whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              auto_awesome
            </span>
            <span>
              Find recipes ({photoCount} {photoCount === 1 ? 'photo' : 'photos'}) ✨
            </span>
          </button>
        </footer>
      }
    >
      {/* Hidden file inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          void handleFilesSelected(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={cameraFallbackInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          void handleFilesSelected(e.target.files);
          e.target.value = '';
        }}
      />
      <input
        ref={slotInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e: ChangeEvent<HTMLInputElement>) => {
          if (pendingSlot) {
            void handleFilesSelected(e.target.files, pendingSlot);
          }
          setPendingSlot(null);
          e.target.value = '';
        }}
      />

      <div className="flex flex-col lg:grid lg:grid-cols-12 lg:items-start gap-gutter-xl lg:gap-6">
        <div className="lg:col-span-6 flex flex-col gap-gutter-xl">
          {/* Multi-photo guidance callout */}
          <section
            aria-label="Photo guidance"
            className="rounded-lg bg-light-surface-container dark:bg-dark-surface-container border border-light-secondary/40 dark:border-dark-secondary/40 p-gutter-md flex items-start gap-gutter-md"
          >
            <span className="font-body text-headline-md shrink-0" aria-hidden="true">
              💡
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-sm text-light-secondary dark:text-dark-secondary">
                Pro tip: More angles = better recipes!
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Snap 2–3 photos (like your fridge door, crisper drawer, or spice shelf) so nothing
                tasty gets overlooked.
              </p>
            </div>
          </section>

          {/* Primary Upload Dropzone */}
          <section aria-labelledby="upload-heading" className="flex flex-col gap-gutter-sm">
            <h2 id="upload-heading" className="sr-only">
              Upload photo area
            </h2>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              role="button"
              tabIndex={0}
              className={`w-full rounded-lg border-2 border-dashed p-gutter-xl flex flex-col items-center justify-center gap-gutter-md text-center cursor-pointer transition-colors ${
                isDragging
                  ? 'bg-light-surface-container dark:bg-dark-surface-container border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container-low border-light-primary/50 dark:border-dark-primary/50 hover:bg-light-surface-container dark:hover:bg-dark-surface-container'
              }`}
            >
              <div className="w-12 h-12 rounded-full bg-light-primary/15 dark:bg-dark-primary/15 border border-light-primary/40 dark:border-dark-primary/40 flex items-center justify-center">
                <span
                  className="material-symbols-outlined text-[24px] text-light-primary dark:text-dark-primary"
                  aria-hidden="true"
                >
                  add_a_photo
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface">
                  Take or upload a photo
                </span>
                <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Messy fridges totally welcome 😄
                </span>
              </div>
              <div
                className="flex items-center gap-gutter-sm"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => void openCamera()}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-body text-label-md hover:bg-light-primary-container dark:hover:bg-dark-primary-container transition-colors whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    photo_camera
                  </span>
                  <span>Camera</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline dark:border-dark-outline bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface font-body text-label-md hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    photo_library
                  </span>
                  <span>Library</span>
                </button>
              </div>
            </div>
          </section>

          {/* Optional context note */}
          <section className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg">
            <label className="w-full flex flex-col gap-gutter-xs">
              <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface">
                Anything hidden in the back? 📝
              </span>
              <input
                type="text"
                value={contextNote}
                onChange={(e) => onContextNoteChange(e.target.value)}
                placeholder="e.g., use up the spinach first, leftover rice ✨"
                className="w-full rounded bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest border border-light-outline dark:border-dark-outline px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface dark:text-dark-on-surface placeholder:text-light-outline dark:placeholder:text-dark-outline focus:border-light-primary dark:focus:border-dark-primary focus:ring-1 focus:ring-light-primary dark:focus:ring-dark-primary focus:outline-none"
              />
            </label>
          </section>
        </div>

        {/* Added Photos + Suggested Extra Context Slots */}
        <section
          aria-labelledby="photos-list-heading"
          className="lg:col-span-6 flex flex-col gap-gutter-md"
        >
          <div className="flex items-center justify-between gap-gutter-sm">
            <h2
              id="photos-list-heading"
              className="font-headline text-headline-sm text-light-on-surface dark:text-dark-on-surface"
            >
              Your photos &amp; bonus angles
            </h2>
            <span className="font-body text-label-sm text-light-primary dark:text-dark-primary tabular-nums whitespace-nowrap">
              {photoCount} ADDED
            </span>
          </div>

          <div className="grid grid-cols-2 gap-gutter-md">
            {/* Unslotted uploaded photos */}
            {unslottedPhotos.map((photo, index) => (
              <article
                key={photo.id}
                className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary p-gutter-sm flex flex-col gap-gutter-sm"
              >
                <div className="h-28 rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant relative bg-light-surface-container dark:bg-dark-surface-container">
                  <img
                    src={photo.dataUrl || photo.assetPath}
                    alt={photo.label}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label={`Remove photo ${index + 1}`}
                    onClick={() => removePhoto(photo.id)}
                    className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-light-surface-container-low/90 dark:bg-dark-surface-container-low/90 border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:bg-light-error-container dark:hover:bg-dark-error-container transition-colors"
                  >
                    <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                      close
                    </span>
                  </button>
                </div>
                <div className="flex items-center justify-between gap-gutter-xs">
                  <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {photo.label}
                  </span>
                  <span className="font-body text-label-sm text-light-primary dark:text-dark-primary shrink-0">
                    READY
                  </span>
                </div>
              </article>
            ))}

            {/* Suggested bonus angle slots */}
            {BONUS_SLOTS.map((slot) => {
              const filledPhoto = photos.find((p) => p.slotKey === slot.key);
              if (filledPhoto) {
                return (
                  <article
                    key={slot.key}
                    className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-primary dark:border-dark-primary p-gutter-sm flex flex-col gap-gutter-sm"
                  >
                    <div className="h-28 rounded overflow-hidden border border-light-outline-variant dark:border-dark-outline-variant relative bg-light-surface-container dark:bg-dark-surface-container">
                      <img
                        src={filledPhoto.dataUrl || filledPhoto.assetPath}
                        alt={filledPhoto.label}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${slot.label} photo`}
                        onClick={() => removePhoto(filledPhoto.id)}
                        className="absolute top-1.5 right-1.5 w-7 h-7 rounded-full bg-light-surface-container-low/90 dark:bg-dark-surface-container-low/90 border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:bg-light-error-container dark:hover:bg-dark-error-container transition-colors"
                      >
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          close
                        </span>
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-gutter-xs">
                      <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {slot.label}
                      </span>
                      <span className="font-body text-label-sm text-light-primary dark:text-dark-primary shrink-0">
                        READY
                      </span>
                    </div>
                  </article>
                );
              }

              return (
                <button
                  key={slot.key}
                  type="button"
                  onClick={() => {
                    setPendingSlot({ key: slot.key, label: slot.label });
                    slotInputRef.current?.click();
                  }}
                  className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container-low border border-dashed border-light-outline dark:border-dark-outline p-gutter-sm flex flex-col gap-gutter-sm text-left hover:bg-light-surface-container dark:hover:bg-dark-surface-container transition-colors"
                >
                  <div className="h-28 w-full rounded bg-light-surface-container dark:bg-dark-surface-container flex flex-col items-center justify-center gap-gutter-xs">
                    <span className="font-body text-headline-md" aria-hidden="true">
                      {slot.emoji}
                    </span>
                    <span className="font-body text-label-sm text-light-tertiary dark:text-dark-tertiary">
                      SUGGESTED
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-gutter-xs w-full">
                    <span className="font-body text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                      {slot.label}
                    </span>
                    <span className="font-body text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0">
                      + ADD
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Live Camera Capture Modal */}
      {cameraOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Take a kitchen photo"
        >
          <div className="w-full max-w-md rounded-xl bg-dark-surface-container-low border border-dark-outline-variant overflow-hidden flex flex-col">
            <div className="px-gutter-lg py-gutter-md border-b border-dark-outline-variant flex items-center justify-between">
              <span className="font-headline text-headline-sm text-dark-on-surface">
                📸 Snap kitchen photo
              </span>
              <button
                type="button"
                onClick={closeCamera}
                aria-label="Close camera"
                className="w-9 h-9 rounded bg-dark-surface-container border border-dark-outline-variant flex items-center justify-center text-dark-on-surface"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  close
                </span>
              </button>
            </div>
            <div className="bg-black relative aspect-[4/3]">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover"
              />
            </div>
            {cameraError && (
              <p className="px-gutter-lg py-gutter-sm font-body text-body-sm text-dark-error">
                {cameraError}
              </p>
            )}
            <div className="p-gutter-lg flex items-center justify-between gap-gutter-md bg-dark-surface-container-low border-t border-dark-outline-variant">
              <button
                type="button"
                onClick={closeCamera}
                className="px-gutter-md py-gutter-sm rounded border border-dark-outline bg-dark-surface-container text-dark-on-surface font-body text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={snapPhoto}
                className="flex-1 inline-flex items-center justify-center gap-gutter-xs px-gutter-lg py-gutter-md rounded bg-dark-primary text-dark-on-primary font-body text-label-lg"
              >
                <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                  photo_camera
                </span>
                <span>Capture photo</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
