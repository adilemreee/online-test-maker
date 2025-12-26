import React, { useState, useEffect } from 'react';
import { X, RotateCcw } from 'lucide-react';

const QuestionSizer = ({ question, onClose, onSave }) => {
    const [width, setWidth] = useState(question.displayWidth || 200);
    const [height, setHeight] = useState(question.displayHeight || 150);
    const [aspectLocked, setAspectLocked] = useState(true);
    const [aspectRatio, setAspectRatio] = useState(1);

    useEffect(() => {
        // Calculate initial aspect ratio from image
        if (question.src) {
            const img = new Image();
            img.onload = () => {
                setAspectRatio(img.width / img.height);
                if (!question.displayWidth && !question.displayHeight) {
                    // Set initial size based on image dimensions (scaled down)
                    const maxInitialWidth = 300;
                    const scale = Math.min(1, maxInitialWidth / img.width);
                    setWidth(Math.round(img.width * scale));
                    setHeight(Math.round(img.height * scale));
                }
            };
            img.src = question.src;
        }
    }, [question]);

    const handleWidthChange = (newWidth) => {
        const w = Math.max(50, Math.min(600, newWidth));
        setWidth(w);
        if (aspectLocked) {
            setHeight(Math.round(w / aspectRatio));
        }
    };

    const handleHeightChange = (newHeight) => {
        const h = Math.max(50, Math.min(800, newHeight));
        setHeight(h);
        if (aspectLocked) {
            setWidth(Math.round(h * aspectRatio));
        }
    };

    const handleReset = () => {
        setWidth(200);
        setHeight(Math.round(200 / aspectRatio));
    };

    const handleSave = () => {
        onSave(width, height);
    };

    return (
        <div className="modal-backdrop" onClick={onClose}>
            <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '600px' }}>
                <div className="modal-header">
                    <h3 style={{ margin: 0, fontSize: '16px' }}>📐 Soru Boyutlandırma</h3>
                    <button className="icon-button" onClick={onClose}>
                        <X size={20} />
                    </button>
                </div>
                <div className="modal-body">
                    {/* Preview */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        padding: '20px',
                        background: '#f8f9fa',
                        borderRadius: '8px',
                        marginBottom: '16px',
                        minHeight: '200px'
                    }}>
                        <img
                            src={question.src}
                            alt="Önizleme"
                            style={{
                                width: `${width}px`,
                                height: `${height}px`,
                                objectFit: 'contain',
                                border: '2px dashed #ff7f00',
                                borderRadius: '4px'
                            }}
                        />
                    </div>

                    {/* Size Controls */}
                    <div className="form-section">
                        <div className="form-row-2">
                            <div className="form-group">
                                <label>Genişlik (px)</label>
                                <input
                                    type="number"
                                    value={width}
                                    onChange={e => handleWidthChange(parseInt(e.target.value) || 50)}
                                    min={50}
                                    max={600}
                                />
                            </div>
                            <div className="form-group">
                                <label>Yükseklik (px)</label>
                                <input
                                    type="number"
                                    value={height}
                                    onChange={e => handleHeightChange(parseInt(e.target.value) || 50)}
                                    min={50}
                                    max={800}
                                />
                            </div>
                        </div>

                        {/* Width Slider */}
                        <div className="form-group" style={{ marginTop: '12px' }}>
                            <label>Genişlik: {width}px</label>
                            <input
                                type="range"
                                value={width}
                                onChange={e => handleWidthChange(parseInt(e.target.value))}
                                min={50}
                                max={600}
                                style={{ width: '100%' }}
                            />
                        </div>

                        {/* Height Slider */}
                        <div className="form-group">
                            <label>Yükseklik: {height}px</label>
                            <input
                                type="range"
                                value={height}
                                onChange={e => handleHeightChange(parseInt(e.target.value))}
                                min={50}
                                max={800}
                                style={{ width: '100%' }}
                            />
                        </div>

                        {/* Aspect Lock Toggle */}
                        <label className="toggle-option" style={{ marginTop: '12px' }}>
                            <input
                                type="checkbox"
                                checked={aspectLocked}
                                onChange={e => setAspectLocked(e.target.checked)}
                            />
                            <span>🔒 En-boy oranını koru</span>
                        </label>
                    </div>
                </div>
                <div className="modal-footer">
                    <button className="ghost-button" onClick={handleReset}>
                        <RotateCcw size={16} />
                        Sıfırla
                    </button>
                    <button className="ghost-button" onClick={onClose}>İptal</button>
                    <button onClick={handleSave}>Kaydet</button>
                </div>
            </div>
        </div>
    );
};

export default QuestionSizer;
