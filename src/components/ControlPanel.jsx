import React, { useState } from 'react';
import { FileDown, ChevronRight, ChevronLeft, Settings, FileText, Key } from 'lucide-react';

const ControlPanel = ({ config, setConfig, onGeneratePdf, onGenerateAnswerKeyPdf, isGeneratingPdf, questionCount, isOpen, onToggle }) => {
  const [activeSection, setActiveSection] = useState('info');
  const QUESTIONS_PER_PAGE = parseInt(config.questionsPerPage, 10) || 6;
  const totalPages = Math.max(1, Math.ceil(Math.max(1, questionCount) / QUESTIONS_PER_PAGE));
  const isPdfDisabled = questionCount === 0 || isGeneratingPdf;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (type === 'checkbox') {
      setConfig(prev => ({
        ...prev,
        options: { ...prev.options, [name]: checked }
      }));
    } else if (name === 'questionsPerPage') {
      setConfig(prev => ({ ...prev, [name]: parseInt(value, 10) || prev.questionsPerPage }));
    } else if (name === 'spacing') {
      setConfig(prev => ({ ...prev, options: { ...prev.options, spacing: parseInt(value, 10) || 0 } }));
    } else if (['testName', 'schoolName', 'examType', 'group', 'teacherName'].includes(name)) {
      setConfig(prev => ({ ...prev, [name]: value }));
    }
  };

  return (
    <>
      {/* Sidebar kapalıyken görünen aç butonu */}
      {!isOpen && (
        <button
          className="sidebar-open-btn"
          onClick={onToggle}
          title="Ayarlar Panelini Aç"
        >
          <ChevronLeft size={18} />
        </button>
      )}

      <div className={`control-sidebar ${isOpen ? 'open' : 'closed'}`}>
        {/* Header - Ayarlar ve Toggle Butonu */}
        <div className="brand">
          <h2>Ayarlar</h2>
          <div className="brand-actions">
            <span className="pill">{totalPages} sayfa</span>
            <button
              className="collapse-btn"
              onClick={onToggle}
              title="Paneli Gizle"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* PDF Buttons */}
        <div className="section">
          <div className="pdf-buttons-group">
            <button
              onClick={onGeneratePdf}
              disabled={isPdfDisabled}
              className="pdf-button"
            >
              <FileDown size={18} />
              {isGeneratingPdf ? 'Oluşturuluyor...' : 'PDF Oluştur'}
            </button>
            <button
              onClick={onGenerateAnswerKeyPdf}
              disabled={isPdfDisabled}
              className="pdf-button answer-key-btn"
              title="Cevap Anahtarı PDF'i Oluştur"
            >
              <Key size={18} />
              Cevap Anahtarı
            </button>
          </div>
          <div className="stats-row">
            <div className="stat-item">
              <span className="stat-value">{questionCount}</span>
              <span className="stat-label">Soru</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{totalPages}</span>
              <span className="stat-label">Sayfa</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{QUESTIONS_PER_PAGE}</span>
              <span className="stat-label">S/Sayfa</span>
            </div>
          </div>
        </div>

        {/* Tab Butonları */}
        <div className="section-tabs">
          <button
            className={`section-tab ${activeSection === 'info' ? 'active' : ''}`}
            onClick={() => setActiveSection('info')}
          >
            <FileText size={14} />
            Bilgiler
          </button>
          <button
            className={`section-tab ${activeSection === 'options' ? 'active' : ''}`}
            onClick={() => setActiveSection('options')}
          >
            <Settings size={14} />
            Ayarlar
          </button>
        </div>

        {/* İçerik Alanı */}
        <div className="section content-area">
          {activeSection === 'info' && (
            <div className="form-section">
              <div className="form-group">
                <label>Okul Adı</label>
                <input
                  type="text"
                  name="schoolName"
                  value={config.schoolName}
                  onChange={handleChange}
                  placeholder="Limit Albayrak"
                />
              </div>
              <div className="form-group">
                <label>Test Adı</label>
                <input
                  type="text"
                  name="testName"
                  value={config.testName}
                  onChange={handleChange}
                  placeholder="Matematik Testi"
                />
              </div>
              <div className="form-group">
                <label>Sınav Türü</label>
                <select name="examType" value={config.examType} onChange={handleChange}>
                  <option>Geliştirme Testi</option>
                  <option>Özel Sorular</option>
                  <option>Zor Sorular Testi</option>
                  <option>Pekiştirme Testi</option>
                  <option>Deneme Sınavı</option>
                </select>
              </div>
              <div className="form-row-2">
                <div className="form-group">
                  <label>Grup</label>
                  <select name="group" value={config.group} onChange={handleChange}>
                    <option value="">Yok</option>
                    <option value="A">A</option>
                    <option value="B">B</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Soru/Sayfa</label>
                  <select name="questionsPerPage" value={config.questionsPerPage || 6} onChange={handleChange}>
                    <option value="2">2</option>
                    <option value="4">4</option>
                    <option value="6">6</option>
                    <option value="8">8</option>
                    <option value="10">10</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeSection === 'options' && (
            <div className="form-section">
              <div className="form-group">
                <label>Satır Aralığı: {config.options.spacing || 0}px</label>
                <input
                  type="range"
                  name="spacing"
                  min="0"
                  max="300"
                  step="10"
                  value={config.options.spacing || 0}
                  onChange={handleChange}
                />
              </div>

              <label className="toggle-option">
                <input
                  type="checkbox"
                  name="showTeacherName"
                  checked={config.options.showTeacherName}
                  onChange={handleChange}
                />
                <span>Öğretmen İsmi Göster</span>
              </label>

              {config.options.showTeacherName && (
                <div className="form-group">
                  <label>Öğretmen Adı</label>
                  <input
                    type="text"
                    name="teacherName"
                    value={config.teacherName}
                    onChange={handleChange}
                    placeholder="Ayça Tuna"
                  />
                </div>
              )}

              <label className="toggle-option">
                <input
                  type="checkbox"
                  name="showOptic"
                  checked={config.options.showOptic}
                  onChange={handleChange}
                />
                <span>Optik Form Ekle</span>
              </label>

              <label className="toggle-option" style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--border-color)' }}>
                <input
                  type="checkbox"
                  name="editMode"
                  checked={config.options.editMode || false}
                  onChange={handleChange}
                />
                <span>🖐️ Düzenleme Modu (Sürükle-Bırak)</span>
              </label>
              {config.options.editMode && (
                <small style={{ color: '#6b7280', display: 'block', marginTop: '4px' }}>
                  Soruları önizlemede sürükleyerek yerini değiştirebilirsiniz.
                </small>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default ControlPanel;

