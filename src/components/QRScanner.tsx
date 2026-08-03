'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Html5Qrcode, Html5QrcodeCameraScanConfig } from 'html5-qrcode';
import { Camera, X, RefreshCw } from 'lucide-react';

interface QRScannerProps {
  isOpen: boolean;
  onClose: () => void;
  onScan: (decodedText: string) => void;
}

export default function QRScanner({ isOpen, onClose, onScan }: QRScannerProps) {
  const [error, setError] = useState<string>('');
  const [cameras, setCameras] = useState<{ id: string; label: string }[]>([]);
  const [selectedCamera, setSelectedCamera] = useState<string>('');
  const scannerRef = useRef<Html5Qrcode | null>(null);

  const stopScanner = useCallback(async () => {
    const scanner = scannerRef.current;
    if (scanner?.isScanning) {
      try {
        await scanner.stop();
        scanner.clear();
      } catch (err) {
        console.error('Failed to stop scanner.', err);
      }
    }
  }, []);

  // Initialize scanner when modal opens
  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;

    // Load available cameras
    Html5Qrcode.getCameras()
      .then((devices) => {
        if (!isMounted) return;
        if (devices && devices.length > 0) {
          setCameras(devices);
          const backCamera = devices.find((device) => device.label.toLowerCase().includes('back'));
          const cameraIdToUse = backCamera ? backCamera.id : devices[0].id;
          setSelectedCamera(cameraIdToUse);
        } else {
          setError('No cameras found on this device.');
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        setError('Camera permission denied or camera not available.');
        console.error(err);
      });

    return () => {
      isMounted = false;
      void stopScanner();
    };
  }, [isOpen, stopScanner]);

  // Start scanning whenever selected camera changes
  useEffect(() => {
    if (!isOpen || !selectedCamera) return;

    let isCancelled = false;

    void (async () => {
      await stopScanner();
      if (isCancelled || !isOpen || !selectedCamera) return;

      const html5QrCode = new Html5Qrcode('qr-reader');
      scannerRef.current = html5QrCode;

      const config: Html5QrcodeCameraScanConfig = {
        fps: 10,
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0,
      };

      try {
        await html5QrCode.start(
          selectedCamera,
          config,
          (decodedText) => {
            if (!isCancelled) {
              onScan(decodedText);
              onClose();
            }
          },
          () => {
            // Ignore parsing errors, happens when no QR is in frame
          }
        );
      } catch (err) {
        if (!isCancelled) {
          setError(`Failed to start camera: ${err instanceof Error ? err.message : 'Unknown error'}`);
        }
      }
    })();

    return () => {
      isCancelled = true;
      void stopScanner();
    };
  }, [isOpen, onClose, onScan, selectedCamera, stopScanner]);

  const handleClose = async () => {
    await stopScanner();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2 text-gray-900">
            <Camera size={20} />
            <h3 className="font-semibold">Scan QR Code</h3>
          </div>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-900 transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col gap-4 bg-gray-50/50">
          
          {error ? (
            <div className="text-red-500 text-sm text-center p-4 bg-red-50 rounded-lg border border-red-100">
              {error}
            </div>
          ) : (
            <>
              {cameras.length > 1 && (
                <div className="flex items-center gap-2">
                  <RefreshCw size={16} className="text-gray-400" />
                  <select 
                    value={selectedCamera}
                    onChange={(e) => setSelectedCamera(e.target.value)}
                    className="flex-1 text-sm bg-white border border-gray-200 rounded-md py-2 px-3 focus:outline-none focus:ring-2 focus:ring-black"
                  >
                    {cameras.map(camera => (
                      <option key={camera.id} value={camera.id}>{camera.label || `Camera ${camera.id}`}</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="relative w-full aspect-square bg-black rounded-xl overflow-hidden shadow-inner border border-gray-200">
                <div id="qr-reader" className="w-full h-full object-cover"></div>
              </div>
              
              <p className="text-center text-sm text-gray-500 mt-2">
                Point your camera at a QR code to extract its content.
              </p>
            </>
          )}

        </div>
      </div>
    </div>
  );
}
