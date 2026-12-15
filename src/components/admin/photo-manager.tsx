/* eslint-disable @next/next/no-img-element */
'use client';

import * as React from 'react';
import { ImagePlus, Star, Trash2, ArrowLeft, ArrowRight } from 'lucide-react';
import { backend } from '@/lib/admin/backend';
import { Spinner, cx } from './ui';

const MAX_PHOTOS = 8;
const MAX_MB = 15;

export function PhotoManager({
  productId,
  images,
  onChange,
  onError,
  error,
}: {
  productId: string;
  images: string[];
  onChange: (next: string[]) => void;
  onError: (msg: string) => void;
  error?: string;
}) {
  const [uploading, setUploading] = React.useState(0);
  const [dragOver, setDragOver] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const imagesRef = React.useRef(images);
  imagesRef.current = images;

  const addFiles = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'));
    const room = MAX_PHOTOS - imagesRef.current.length;
    if (room <= 0) return onError(`You can add up to ${MAX_PHOTOS} photos per product.`);
    for (const file of list.slice(0, room)) {
      if (file.size > MAX_MB * 1024 * 1024) {
        onError(`"${file.name}" is larger than ${MAX_MB} MB. Please choose a smaller photo.`);
        continue;
      }
      setUploading((n) => n + 1);
      try {
        const url = await backend.uploadImage(file, productId);
        onChange([...imagesRef.current, url]);
      } catch (e) {
        onError(e instanceof Error ? e.message : `Could not upload "${file.name}".`);
      } finally {
        setUploading((n) => n - 1);
      }
    }
  };

  const move = (i: number, dir: -1 | 1) => {
    const next = [...images];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {images.map((src, i) => (
          <div key={src.slice(0, 80) + i} className="group relative aspect-square overflow-hidden rounded-lg border border-[#EADFCB] bg-[#F5ECDD]">
            <img src={src} alt={`Photo ${i + 1}`} className="absolute inset-0 w-full h-full object-cover" />
            {i === 0 && (
              <span className="absolute top-1.5 left-1.5 rounded-full bg-[#5D010A] px-2 py-0.5 text-[10.5px] font-semibold text-white">Main photo</span>
            )}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/70 to-transparent p-1.5 pt-6">
              <div className="flex gap-1">
                <IconBtn label="Move left" onClick={() => move(i, -1)} disabled={i === 0}>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </IconBtn>
                <IconBtn label="Move right" onClick={() => move(i, 1)} disabled={i === images.length - 1}>
                  <ArrowRight className="w-3.5 h-3.5" />
                </IconBtn>
                {i !== 0 && (
                  <IconBtn label="Make main photo" onClick={() => onChange([src, ...images.filter((_, k) => k !== i)])}>
                    <Star className="w-3.5 h-3.5" />
                  </IconBtn>
                )}
              </div>
              <IconBtn label="Remove photo" onClick={() => onChange(images.filter((_, k) => k !== i))}>
                <Trash2 className="w-3.5 h-3.5" />
              </IconBtn>
            </div>
          </div>
        ))}

        {images.length < MAX_PHOTOS && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              addFiles(e.dataTransfer.files);
            }}
            className={cx(
              'aspect-square rounded-lg border-2 border-dashed flex flex-col items-center justify-center gap-1.5 text-[12.5px] font-medium transition-colors cursor-pointer',
              dragOver ? 'border-[#A96B0B] bg-[#FBEFD6]' : error ? 'border-[#B3261E]/50 bg-[#FBE9E7]/40' : 'border-[#D9C6A6] bg-[#FBF6EE] hover:border-[#A96B0B]',
              'text-[#8A5508]'
            )}
          >
            {uploading ? <Spinner /> : <ImagePlus className="w-6 h-6" />}
            {uploading ? 'Uploading…' : 'Add photos'}
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = '';
        }}
      />
      <p className={cx('text-[12.5px]', error ? 'text-[#B3261E]' : 'text-[#8B7D74]')}>
        {error || `Up to ${MAX_PHOTOS} photos. The first one is the main photo shown in the shop. Square photos on a plain background look best.`}
      </p>
    </div>
  );
}

function IconBtn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className="grid place-items-center w-7 h-7 rounded-md bg-white/90 text-[#2A1B17] hover:bg-white disabled:opacity-30 cursor-pointer"
    >
      {children}
    </button>
  );
}
