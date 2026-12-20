import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Binoculars, Loader2, ShieldAlert, Sparkles, Upload, X } from 'lucide-react';

interface IdentifyResult {
  speciesName: string;
  scientificName: string;
  category: string;
  confidence: string;
  foundInJawai: string;
  summary: string;
  funFact: string;
  viewingTip: string;
  safetyNote: string;
}

async function compressImageToJpegBase64(
  file: File
): Promise<{ base64: string; mimeType: 'image/jpeg'; previewUrl: string }> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxDim = 1024;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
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
        if (!ctx) throw new Error('Canvas unavailable');
        ctx.drawImage(img, 0, 0, width, height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
        const base64 = dataUrl.split(',')[1] || '';
        URL.revokeObjectURL(objectUrl);
        resolve({ base64, mimeType: 'image/jpeg', previewUrl: dataUrl });
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Could not decode selected image.'));
    };
    img.src = objectUrl;
  });
}

export function WildlifePhotoIdentifier() {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<IdentifyResult | null>(null);
  const [dailyRemaining, setDailyRemaining] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/identify-wildlife')
      .then((res) => res.json())
      .then((data) => {
        if (active && typeof data?.dailyRemaining === 'number') {
          setDailyRemaining(data.dailyRemaining);
        }
      })
      .catch(() => {
        // Silent status check failure
      });
    return () => {
      active = false;
    };
  }, []);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      setError('Please select a JPG, PNG, or WebP photograph.');
      return;
    }
    setError(null);
    setResult(null);
    try {
      const compressed = await compressImageToJpegBase64(file);
      setPreviewUrl(compressed.previewUrl);
      setImageBase64(compressed.base64);
      setMimeType(compressed.mimeType);
    } catch {
      setError('Could not prepare this photo. Please try a different image file.');
    }
  };

  const handleClear = () => {
    setPreviewUrl(null);
    setImageBase64(null);
    setResult(null);
    setError(null);
    setNote('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleIdentify = async () => {
    if (!imageBase64) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch('/api/identify-wildlife', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          userNote: note.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || 'Could not identify this photo right now.');
        return;
      }
      setResult(data.result as IdentifyResult);
      if (typeof data.dailyRemaining === 'number') {
        setDailyRemaining(data.dailyRemaining);
      }
    } catch {
      setError('Network issue while connecting to the naturalist service. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div className="space-y-1 max-w-2xl">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>AI Wildlife Naturalist · Protected Free-Tier Mode</span>
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
            Identify a Jawai Bird, Mammal, Reptile or Track
          </h2>
          <p className="text-sm text-[#4C524E] leading-relaxed">
            Upload a safari photo to identify the species, check whether it lives around Bera &amp;
            Jawai Dam, and get ethical viewing tips. Photos are compressed privately in your browser
            before analysis and never saved.
          </p>
        </div>
        {dailyRemaining !== null && (
          <p className="font-mono text-xs text-[#4C524E] tabular-nums whitespace-nowrap">
            Free checks left today: <strong className="text-[#1C3B2E]">{dailyRemaining}</strong>
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Upload Column */}
        <div className="lg:col-span-5 rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-5 sm:p-6 space-y-4">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />

          {!previewUrl ? (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFile(e.dataTransfer.files?.[0]);
              }}
              className="w-full min-h-[240px] rounded-xl border-2 border-dashed border-[#C9C1B2] hover:border-[#1C3B2E] bg-[#F7F4EE]/70 hover:bg-[#E8EFEA]/50 transition-colors p-6 flex flex-col items-center justify-center text-center gap-3 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-[#EFEAE0] text-[#1C3B2E] inline-flex items-center justify-center">
                <Upload className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#1A1D1B]">
                  Drop a safari photo here or tap to upload
                </p>
                <p className="text-xs text-[#4C524E]">
                  JPG, PNG, or WebP · auto-resized for instant mobile speed
                </p>
              </div>
            </button>
          ) : (
            <div className="relative rounded-xl overflow-hidden border border-[#DDD6C9] bg-[#1A1D1B]">
              <img
                src={previewUrl}
                alt="Selected wildlife photograph for identification"
                className="w-full max-h-[300px] object-cover"
              />
              <button
                type="button"
                onClick={handleClear}
                aria-label="Remove selected photo"
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-[#1A1D1B]/75 hover:bg-[#1A1D1B] text-[#FDFCF9] inline-flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#1A1D1B]">
              Optional hint (e.g. seen near Jawai Dam water)
            </span>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              maxLength={160}
              placeholder="Where or when did you spot it?"
              className="w-full h-10 px-3 rounded-lg border border-[#DDD6C9] bg-[#F7F4EE] text-sm text-[#1A1D1B] placeholder:text-[#4C524E]/75 focus:outline-none focus:border-[#1C3B2E]"
            />
          </label>

          <button
            type="button"
            disabled={!imageBase64 || loading}
            onClick={handleIdentify}
            className="jc-btn-hover w-full h-11 rounded-lg bg-[#1C3B2E] text-[#FDFCF9] text-sm font-medium hover:bg-[#274E3E] disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>Analyzing photo…</span>
              </>
            ) : (
              <>
                <Binoculars className="w-4 h-4" aria-hidden="true" />
                <span>Identify Species</span>
              </>
            )}
          </button>

          {error && (
            <div className="rounded-lg border border-[#7A3E2D]/35 bg-[#FBF2EF] p-3 text-xs text-[#7A3E2D] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Result Column */}
        <div className="lg:col-span-7 rounded-2xl border border-[#DDD6C9] bg-[#FDFCF9] p-6 sm:p-7 flex flex-col justify-center">
          {!result && !loading && (
            <div className="py-12 text-center space-y-2.5 max-w-md mx-auto">
              <Binoculars className="w-8 h-8 text-[#1C3B2E]/50 mx-auto" aria-hidden="true" />
              <p className="font-serif text-xl text-[#1A1D1B]">Ready to inspect your photo</p>
              <p className="text-sm text-[#4C524E] leading-relaxed">
                Works great for Jawai’s Indian leopards, mugger crocodiles, flamingos, demoiselle
                cranes, owls, raptors, desert foxes, and granite boulder tracks.
              </p>
            </div>
          )}

          {loading && (
            <div className="py-14 text-center space-y-3">
              <Loader2 className="w-7 h-7 text-[#1C3B2E] animate-spin mx-auto" aria-hidden="true" />
              <p className="text-sm font-medium text-[#1A1D1B]">
                Consulting naturalist database…
              </p>
            </div>
          )}

          {result && (
            <div className="jc-tab-panel-enter space-y-5">
              <div className="border-b border-[#EFEAE0] pb-4 space-y-1">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#1C3B2E]">
                  {result.category} · Confidence: {result.confidence} · {result.foundInJawai}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#1A1D1B]">
                  {result.speciesName}
                </h3>
                {result.scientificName && (
                  <p className="font-serif italic text-sm text-[#4C524E]">
                    {result.scientificName}
                  </p>
                )}
              </div>

              <p className="text-sm sm:text-[15px] text-[#1A1D1B] leading-relaxed">
                {result.summary}
              </p>

              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#EFEAE0] text-sm">
                <div className="space-y-1">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
                    Field Fact
                  </dt>
                  <dd className="text-[#4C524E] leading-relaxed">{result.funFact}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-[11px] font-semibold uppercase tracking-wider text-[#1C3B2E]">
                    Where &amp; When in Jawai
                  </dt>
                  <dd className="text-[#4C524E] leading-relaxed">{result.viewingTip}</dd>
                </div>
              </dl>

              <div className="rounded-xl bg-[#EFEAE0]/70 p-4 flex items-start gap-2.5 text-xs sm:text-sm text-[#1A1D1B]">
                <ShieldAlert className="w-4 h-4 text-[#1C3B2E] shrink-0 mt-0.5" aria-hidden="true" />
                <p className="leading-relaxed">
                  <strong>Ethical Viewing: </strong>
                  {result.safetyNote}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
