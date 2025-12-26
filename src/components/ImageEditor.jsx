import React, { useState, useRef } from 'react';
import ReactCrop from 'react-image-crop';
import { Check, RefreshCw, X } from 'lucide-react';
import 'react-image-crop/dist/ReactCrop.css';

const ImageEditor = ({ image, onClose, onSave }) => {
  const [crop, setCrop] = useState({
    unit: '%',
    x: 10,
    y: 10,
    width: 80,
    height: 80
  });
  const imgRef = useRef(null);

  const handleReset = () => {
    setCrop({
      unit: '%',
      x: 10,
      y: 10,
      width: 80,
      height: 80
    });
  };

  const getCroppedImg = () => {
    const image = imgRef.current;
    if (!image || !crop.width || !crop.height) return null;

    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;

    const pixelCrop = {
      x: crop.x * scaleX,
      y: crop.y * scaleY,
      width: crop.width * scaleX,
      height: crop.height * scaleY
    };

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    const ctx = canvas.getContext('2d');

    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    return canvas.toDataURL('image/png', 1.0);
  };

  const handleSave = () => {
    const croppedImage = getCroppedImg();
    if (croppedImage) {
      onSave(croppedImage);
    } else {
      alert('Lütfen bir kırpma alanı seçin.');
    }
  };

  if (!image) return null;

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="modal-header">
          <div>
            <div style={{ fontWeight: 800 }}>Soru Düzenle</div>
            <small style={{ color: '#6b7280' }}>{image.name || 'Yüklenen Görsel'}</small>
          </div>
          <button className="icon-button danger" onClick={onClose} aria-label="Kapat">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="cropper-container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <ReactCrop
              crop={crop}
              onChange={(c) => setCrop(c)}
              style={{ maxHeight: '380px' }}
            >
              <img
                ref={imgRef}
                src={image.src}
                alt="Düzenlenecek görsel"
                style={{ maxHeight: '380px', maxWidth: '100%' }}
              />
            </ReactCrop>
          </div>
          <div className="control-row">
            <span style={{ fontWeight: 600, color: '#475569' }}>Kırpma alanını sürükleyerek ayarlayın</span>
            <button className="icon-button" onClick={handleReset} title="Sıfırla">
              <RefreshCw size={16} />
            </button>
          </div>
          <small style={{ color: '#94a3b8', display: 'block', marginTop: '8px' }}>
            İpucu: Dikdörtgenin köşelerinden tutarak boyutlandırın, ortasından tutarak hareket ettirin.
          </small>
        </div>

        <div className="modal-footer">
          <button className="ghost-button" onClick={onClose}>
            Vazgeç
          </button>
          <button onClick={handleSave} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Check size={18} />
            Kırp ve Kaydet
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImageEditor;
