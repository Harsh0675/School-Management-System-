import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, Trash2 } from 'lucide-react';
import { useToast } from './ui';

const STORAGE_KEY = 'evsb2_banner';
// Put a photo at public/banner.jpg to show it to every visitor of the deployed site.
const BUNDLED = `${import.meta.env.BASE_URL}banner.jpg`;

const readStored = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

/** Scales a photo down so it fits comfortably in browser storage. */
const shrink = async (file: File) => {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / img.width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.82);
};

export const WelcomeBanner: React.FC<{ canEdit: boolean }> = ({ canEdit }) => {
  const toast = useToast();
  const [uploaded, setUploaded] = useState(readStored);
  const [bundledOk, setBundledOk] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const probe = new Image();
    probe.onload = () => setBundledOk(true);
    probe.src = BUNDLED;
  }, []);

  const photo = uploaded ?? (bundledOk ? BUNDLED : null);

  const upload = async (file: File) => {
    try {
      const data = await shrink(file);
      localStorage.setItem(STORAGE_KEY, data);
      setUploaded(data);
      toast('Banner photo updated');
    } catch {
      toast('Could not use that file. Try a smaller JPG or PNG.', 'info');
    }
  };

  const remove = () => {
    localStorage.removeItem(STORAGE_KEY);
    setUploaded(null);
    toast('Banner photo removed', 'info');
  };

  return (
    <div className="px-4 sm:px-6 pt-4 sm:pt-6 max-w-7xl mx-auto">
      <div className="relative rounded-3xl overflow-hidden border-4 border-pink-500/70 shadow-lg">
        {photo ? (
          <img src={photo} alt="Education Valley School, Bhopal welcomes you" className="block w-full max-h-[26rem] object-cover object-top" />
        ) : (
          <div className="bg-gradient-to-r from-pink-200 via-white to-pink-200 px-4 py-8 sm:py-10 text-center">
            <p className="text-2xl sm:text-4xl font-extrabold font-outfit text-indigo-800">Education Valley School, Bhopal</p>
            <p className="mt-2 text-3xl sm:text-5xl italic font-bold text-red-600" style={{ fontFamily: '"Segoe Script", "Brush Script MT", cursive' }}>
              <span aria-hidden="true">💐 </span>Welcomes You<span aria-hidden="true"> 💐</span>
            </p>
          </div>
        )}
        {canEdit && (
          <div className="absolute right-2 bottom-2 flex gap-1.5">
            <button onClick={() => fileRef.current?.click()} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 hover:bg-slate-900 text-white text-[11px] font-semibold">
              <ImagePlus className="w-3.5 h-3.5" />{uploaded ? 'Change photo' : 'Add banner photo'}
            </button>
            {uploaded && (
              <button onClick={remove} aria-label="Remove banner photo" className="px-2 rounded-lg bg-slate-900/80 hover:bg-rose-700 text-white">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ''; }} />
    </div>
  );
};
