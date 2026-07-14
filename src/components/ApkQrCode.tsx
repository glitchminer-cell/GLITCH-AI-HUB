/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Loader2 } from "lucide-react";

interface ApkQrCodeProps {
  apkId: string;
  size?: number;
}

export default function ApkQrCode({ apkId, size = 180 }: ApkQrCodeProps) {
  const [qrSrc, setQrSrc] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const generateQr = async () => {
      setLoading(true);
      setError(null);
      try {
        const downloadUrl = `${window.location.origin}/api/apks/download/${apkId}`;
        // Generate high quality QR code data URL
        const dataUrl = await QRCode.toDataURL(downloadUrl, {
          width: size,
          margin: 1,
          color: {
            dark: "#0f172a",  // slate-900 for solid readability
            light: "#ffffff", // clean white background
          },
        });
        if (active) {
          setQrSrc(dataUrl);
        }
      } catch (err: any) {
        console.error("QR Code generation failed:", err);
        if (active) {
          setError("Failed to render QR Code");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    generateQr();
    return () => {
      active = false;
    };
  }, [apkId, size]);

  if (loading) {
    return (
      <div 
        style={{ width: size + 24, height: size + 24 }} 
        className="flex items-center justify-center bg-slate-900 border border-slate-800 rounded-2xl geom-corners"
      >
        <Loader2 className="w-5 h-5 animate-spin text-cyan-400" />
      </div>
    );
  }

  if (error) {
    return (
      <div 
        style={{ width: size + 24, height: size + 24 }} 
        className="flex items-center justify-center bg-slate-900 border border-slate-800 rounded-2xl geom-corners text-red-400 text-xs text-center p-4"
      >
        {error}
      </div>
    );
  }

  return (
    <div className="relative p-3 bg-white border border-slate-200 rounded-2xl inline-block shadow-lg group geom-corners">
      <img
        src={qrSrc}
        alt="APK Download QR Code"
        className="block rounded-lg"
        style={{ width: size, height: size }}
        referrerPolicy="no-referrer"
      />
    </div>
  );
}
