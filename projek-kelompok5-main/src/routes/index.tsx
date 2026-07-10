import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useRef, useState } from "react";
import { Upload, Leaf, Recycle, Loader2, AlertCircle, Sparkles, Camera } from "lucide-react";
import { classifyWaste } from "@/lib/classify.functions";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "EcoScan — Pendeteksi Sampah Organik & Anorganik" },
      {
        name: "description",
        content:
          "Sistem AI berbasis Python & web untuk mendeteksi sampah organik dan anorganik dari foto.",
      },
    ],
  }),
  component: Index,
});

type Result = Awaited<ReturnType<typeof classifyWaste>>;

function Index() {
  const classify = useServerFn(classifyWaste);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("File harus berupa gambar");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      toast.error("Ukuran maksimal 8MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = reader.result as string;
      setImageUrl(dataUrl);
      setResult(null);
      setLoading(true);
      try {
        const res = await classify({ data: { imageDataUrl: dataUrl } });
        setResult(res);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Gagal menganalisis gambar");
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const reset = () => {
    setImageUrl(null);
    setResult(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-background">
      <Toaster richColors position="top-center" />

      {/* Hero */}
      <header
        className="relative overflow-hidden text-primary-foreground"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20">
          <div className="flex items-center gap-2 text-sm font-medium opacity-90">
            <Sparkles className="h-4 w-4" />
            <span>Kecerdasan Buatan · Python · Web</span>
          </div>
          <h1 className="mt-3 text-4xl font-bold leading-tight sm:text-5xl">
            Sistem Pendeteksi Sampah
            <br />
            Organik & Anorganik
          </h1>
          <p className="mt-4 max-w-2xl text-base opacity-90 sm:text-lg">
            Unggah foto sampah, AI akan langsung mengklasifikasikannya sebagai{" "}
            <strong>organik</strong> atau <strong>anorganik</strong>, lengkap dengan saran
            pengelolaan.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-10">
        {/* Uploader */}
        <section className="grid gap-6 md:grid-cols-2">
          <div
            className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border bg-card p-8 text-center transition hover:border-primary"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              const f = e.dataTransfer.files?.[0];
              if (f) handleFile(f);
            }}
          >
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Sampah yang diunggah"
                className="max-h-72 w-auto rounded-lg object-contain shadow-sm"
              />
            ) : (
              <>
                <div className="rounded-full bg-accent p-4">
                  <Upload className="h-8 w-8 text-accent-foreground" />
                </div>
                <p className="mt-4 font-medium">Tarik & lepas gambar di sini</p>
                <p className="text-sm text-muted-foreground">atau pilih dari perangkat</p>
              </>
            )}

            <div className="mt-5 flex flex-wrap justify-center gap-2">
              <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              />
              <Button onClick={() => inputRef.current?.click()} disabled={loading}>
                <Upload className="mr-2 h-4 w-4" /> Pilih Gambar
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  if (inputRef.current) {
                    inputRef.current.setAttribute("capture", "environment");
                    inputRef.current.click();
                  }
                }}
                disabled={loading}
              >
                <Camera className="mr-2 h-4 w-4" /> Kamera
              </Button>
              {imageUrl && (
                <Button variant="outline" onClick={reset} disabled={loading}>
                  Reset
                </Button>
              )}
            </div>
          </div>

          {/* Result */}
          <div className="rounded-xl border border-border bg-card p-6" style={{ boxShadow: "var(--shadow-soft)" }}>
            <h2 className="text-lg font-semibold">Hasil Deteksi</h2>
            <p className="text-sm text-muted-foreground">
              AI akan menampilkan kategori dan saran di sini.
            </p>

            <div className="mt-5 min-h-[220px]">
              {loading && (
                <div className="flex h-48 flex-col items-center justify-center gap-3 text-muted-foreground">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <span>Menganalisis gambar…</span>
                </div>
              )}

              {!loading && !result && !imageUrl && (
                <div className="flex h-48 items-center justify-center text-sm text-muted-foreground">
                  Belum ada gambar.
                </div>
              )}

              {!loading && result && <ResultCard result={result} />}
            </div>
          </div>
        </section>

        {/* Info */}
        <section className="mt-12 grid gap-4 sm:grid-cols-2">
          <InfoCard
            icon={<Leaf className="h-5 w-5" />}
            tone="organik"
            title="Sampah Organik"
            desc="Sisa makanan, kulit buah, daun, ranting, kertas — mudah terurai dan cocok untuk kompos."
          />
          <InfoCard
            icon={<Recycle className="h-5 w-5" />}
            tone="anorganik"
            title="Sampah Anorganik"
            desc="Plastik, kaca, logam, kaleng, styrofoam — sulit terurai, prioritaskan daur ulang."
          />
        </section>

        <footer className="mt-16 border-t border-border pt-6 text-center text-xs text-muted-foreground">
          Dibangun dengan Lovable AI · Model Vision Gemini · Hak Cipta © {new Date().getFullYear()}
        </footer>
      </main>
    </div>
  );
}

function ResultCard({ result }: { result: Result }) {
  if (result.category === "bukan_sampah") {
    return (
      <div className="rounded-lg bg-muted p-4">
        <div className="flex items-center gap-2 font-medium">
          <AlertCircle className="h-5 w-5 text-muted-foreground" />
          Bukan Sampah
        </div>
        <p className="mt-2 text-sm text-muted-foreground">{result.reason}</p>
      </div>
    );
  }

  const isOrganik = result.category === "organik";
  const bg = isOrganik ? "bg-organik" : "bg-anorganik";
  const fg = isOrganik ? "text-organik-foreground" : "text-anorganik-foreground";
  const Icon = isOrganik ? Leaf : Recycle;

  return (
    <div className="space-y-4">
      <div className={`flex items-center justify-between rounded-lg ${bg} ${fg} px-4 py-3`}>
        <div className="flex items-center gap-2">
          <Icon className="h-5 w-5" />
          <span className="text-lg font-semibold uppercase tracking-wide">
            {isOrganik ? "Organik" : "Anorganik"}
          </span>
        </div>
        <span className="text-sm opacity-90">
          {Math.round(result.confidence * 100)}% yakin
        </span>
      </div>

      <div>
        <div className="text-xs uppercase tracking-wide text-muted-foreground">Objek</div>
        <div className="font-medium">{result.item_name}</div>
      </div>

      <div>
        <div className="text-xs uppercase tracking-wide text-muted-foreground">Alasan</div>
        <p className="text-sm">{result.reason}</p>
      </div>

      <div className="rounded-lg bg-accent p-3 text-accent-foreground">
        <div className="text-xs font-semibold uppercase tracking-wide">Saran Pengelolaan</div>
        <p className="mt-1 text-sm">{result.disposal_tip}</p>
      </div>
    </div>
  );
}

function InfoCard({
  icon,
  title,
  desc,
  tone,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  tone: "organik" | "anorganik";
}) {
  const bg = tone === "organik" ? "bg-organik" : "bg-anorganik";
  const fg = tone === "organik" ? "text-organik-foreground" : "text-anorganik-foreground";
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className={`inline-flex items-center gap-2 rounded-full ${bg} ${fg} px-3 py-1 text-xs font-medium`}>
        {icon}
        {title}
      </div>
      <p className="mt-3 text-sm text-muted-foreground">{desc}</p>
    </div>
  );
}
