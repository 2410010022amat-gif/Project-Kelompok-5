#!/usr/bin/env python3
"""
SISTEM PENDETEKSI SAMPAH ORGANIK DAN ANORGANIK
Menggunakan Kecerdasan Buatan (AI Vision)
====================================================

Cara penggunaan:
    python deteksi_sampah.py <path_gambar>

Contoh:
    python deteksi_sampah.py sampah.jpg
    python deteksi_sampah.py /home/user/foto/sampah.png

Persyaratan:
    - Python 3.8+
    - Library requests (pip install requests)
    - LOVABLE_API_KEY (dapatkan dari dashboard Lovable)
"""

import sys
import os
import base64
import mimetypes
import json

# Cek apakah requests sudah terinstall
try:
    import requests
except ImportError:
    print("[ERROR] Library 'requests' belum terinstall.")
    print("Silakan install terlebih dahulu:")
    print("    pip install requests")
    sys.exit(1)

# ============================================
# KONFIGURASI
# ============================================
# Ganti dengan API key Anda dari dashboard Lovable
LOVABLE_API_KEY = os.environ.get("LOVABLE_API_KEY", "")
AI_GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions"

# ============================================
# PROMPT SISTEM
# ============================================
SYSTEM_PROMPT = """Anda adalah sistem AI pendeteksi sampah. Klasifikasikan gambar yang diberikan ke dalam salah satu kategori: "organik", "anorganik", atau "bukan_sampah" (jika gambar tidak menunjukkan sampah). 

Definisi:
- organik: sampah yang dapat terurai secara alami (sisa makanan, daun, kulit buah, kayu, kertas basah, dll.)
- anorganik: sampah yang tidak mudah terurai (plastik, kaca, logam, kaleng, styrofoam, kain sintetis, elektronik, dll.)
- bukan_sampah: jika objek bukan sampah

Berikan respons dalam bahasa Indonesia."""

# ============================================
# FUNGSI UTAMA
# ============================================

def encode_image_to_base64(image_path):
    """Encode gambar ke base64 dengan format data URL."""
    mime_type, _ = mimetypes.guess_type(image_path)
    if mime_type is None:
        mime_type = "image/jpeg"
    
    with open(image_path, "rb") as f:
        encoded = base64.b64encode(f.read()).decode("utf-8")
    
    return f"data:{mime_type};base64,{encoded}"

def classify_waste(image_path):
    """Kirim gambar ke AI Gateway untuk klasifikasi."""
    if not LOVABLE_API_KEY:
        raise ValueError("LOVABLE_API_KEY belum diatur.\n"
                         "Cara mengatur:\n"
                         "  1. export LOVABLE_API_KEY='your_api_key'  (Linux/Mac)\n"
                         "  2. set LOVABLE_API_KEY=your_api_key        (Windows CMD)\n"
                         "  3. $env:LOVABLE_API_KEY='your_api_key'    (PowerShell)")

    image_data_url = encode_image_to_base64(image_path)

    payload = {
        "model": "google/gemini-2.5-flash",
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": "Klasifikasikan sampah pada gambar ini."},
                    {"type": "image_url", "image_url": {"url": image_data_url}}
                ]
            }
        ],
        "tools": [
            {
                "type": "function",
                "function": {
                    "name": "report_waste_classification",
                    "description": "Laporkan hasil klasifikasi sampah",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "category": {
                                "type": "string",
                                "enum": ["organik", "anorganik", "bukan_sampah"],
                                "description": "Kategori sampah"
                            },
                            "item_name": {
                                "type": "string",
                                "description": "Nama objek/sampah yang terdeteksi"
                            },
                            "confidence": {
                                "type": "number",
                                "description": "Tingkat keyakinan 0..1"
                            },
                            "reason": {
                                "type": "string",
                                "description": "Penjelasan singkat mengapa diklasifikasikan demikian"
                            },
                            "disposal_tip": {
                                "type": "string",
                                "description": "Saran cara membuang/mengolah sampah ini"
                            }
                        },
                        "required": ["category", "item_name", "confidence", "reason", "disposal_tip"],
                        "additionalProperties": False
                    }
                }
            }
        ],
        "tool_choice": {"type": "function", "function": {"name": "report_waste_classification"}}
    }

    response = requests.post(
        AI_GATEWAY_URL,
        headers={
            "Authorization": f"Bearer {LOVABLE_API_KEY}",
            "Content-Type": "application/json"
        },
        json=payload,
        timeout=60
    )

    if response.status_code == 429:
        raise RuntimeError("Batas permintaan tercapai. Coba lagi sebentar.")
    if response.status_code == 402:
        raise RuntimeError("Kredit AI habis. Tambahkan kredit di dashboard Lovable.")
    if not response.ok:
        raise RuntimeError(f"Gagal memanggil AI gateway: {response.status_code} - {response.text}")

    result = response.json()
    tool_call = result.get("choices", [{}])[0].get("message", {}).get("tool_calls", [{}])[0]
    args = tool_call.get("function", {}).get("arguments")
    
    if not args:
        raise RuntimeError("AI tidak mengembalikan hasil klasifikasi")

    return json.loads(args)

def pretty_print(result):
    """Tampilkan hasil klasifikasi dengan format yang rapi."""
    category = result.get("category", "unknown")
    item = result.get("item_name", "Tidak diketahui")
    confidence = result.get("confidence", 0)
    reason = result.get("reason", "")
    tip = result.get("disposal_tip", "")

    # Warna terminal (ANSI escape codes)
    GREEN = "\033[92m"
    YELLOW = "\033[93m"
    CYAN = "\033[96m"
    RED = "\033[91m"
    RESET = "\033[0m"
    BOLD = "\033[1m"

    if category == "organik":
        cat_color = GREEN
        cat_icon = "🌿"
    elif category == "anorganik":
        cat_color = YELLOW
        cat_icon = "♻️"
    else:
        cat_color = RED
        cat_icon = "❓"

    print("\n" + "=" * 50)
    print(f"{BOLD}      HASIL KLASIFIKASI SAMPAH{RESET}")
    print("=" * 50)
    print(f"  {cat_icon} Kategori  : {cat_color}{BOLD}{category.upper()}{RESET}")
    print(f"  📦 Objek     : {CYAN}{item}{RESET}")
    print(f"  📊 Keyakinan : {confidence * 100:.1f}%")
    print(f"  💡 Alasan    : {reason}")
    print(f"  🗑️  Saran     : {tip}")
    print("=" * 50 + "\n")

# ============================================
# ENTRY POINT
# ============================================

def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)

    image_path = sys.argv[1]

    if not os.path.exists(image_path):
        print(f"[ERROR] File tidak ditemukan: {image_path}")
        sys.exit(1)

    print(f"🔍 Menganalisis gambar: {image_path} ...")
    
    try:
        result = classify_waste(image_path)
        pretty_print(result)
    except Exception as e:
        print(f"\n[ERROR] {e}\n")
        sys.exit(1)

if __name__ == "__main__":
    main()
