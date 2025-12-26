import React, { useState } from 'react';
import { Upload, Trash2, RotateCcw, Pencil, Scissors, GripVertical, Maximize2, Move } from 'lucide-react';
import {
    DndContext,
    closestCenter,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    useSortable,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import ImageEditor from './ImageEditor';
import QuestionSizer from './QuestionSizer';

// Sürüklenebilir soru öğesi
const SortableQuestion = ({ question, index, totalCount, onEdit, onRemove, onTogglePageBreak, onSetAnswer, onToggleFullWidth, onResize }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging,
    } = useSortable({ id: question.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        zIndex: isDragging ? 1000 : 'auto',
    };

    const answerOptions = ['A', 'B', 'C', 'D', 'E'];

    return (
        <div ref={setNodeRef} style={style} className={`question-row ${isDragging ? 'dragging' : ''}`}>
            <div className="question-index">
                <div {...attributes} {...listeners} className="drag-handle" title="Sürükle">
                    <GripVertical size={16} />
                </div>
                <div className="badge chip">
                    {question.type === 'text' ? '✏️' : '📷'} {index + 1}
                </div>
            </div>
            <div className="question-thumb">
                {question.type === 'text' ? (
                    <div className="text-preview">{question.text?.substring(0, 50)}...</div>
                ) : (
                    <img src={question.src} alt={`Soru ${index + 1}`} />
                )}
            </div>
            <div className="question-actions">
                {/* Answer Selector */}
                <div className="answer-selector">
                    {answerOptions.map(opt => (
                        <button
                            key={opt}
                            className={`answer-btn ${question.answer === opt ? 'selected' : ''}`}
                            onClick={() => onSetAnswer && onSetAnswer(question.id, opt)}
                            title={`Cevap: ${opt}`}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
                {question.type !== 'text' && (
                    <>
                        <button
                            className="icon-button labeled success"
                            onClick={() => onEdit(question)}
                            title="Kırp/Düzenle"
                        >
                            <Pencil size={16} />
                            <span className="btn-label">Düzenle</span>
                        </button>
                        <button
                            className="icon-button labeled"
                            onClick={() => onResize && onResize(question)}
                            title="Boyutlandır"
                        >
                            <Move size={14} />
                            <span className="btn-label">Boyut</span>
                        </button>
                    </>
                )}
                <button
                    className={`icon-button labeled ${question.fullWidth ? 'active warning' : ''}`}
                    onClick={() => onToggleFullWidth && onToggleFullWidth(question.id)}
                    title={question.fullWidth ? "Normal boyut" : "Tam genişlik"}
                >
                    <Maximize2 size={14} />
                    <span className="btn-label">{question.fullWidth ? 'Dar' : 'Geniş'}</span>
                </button>
                <button
                    className="icon-button labeled danger"
                    onClick={() => onRemove(question.id)}
                    title="Sil"
                >
                    <Trash2 size={16} />
                    <span className="btn-label">Sil</span>
                </button>
                {index < totalCount - 1 && (
                    <button
                        className={`icon-button labeled ${question.pageBreakAfter ? 'active warning' : ''}`}
                        onClick={() => onTogglePageBreak(question.id)}
                        title="Sayfa Kesimi"
                    >
                        <Scissors size={14} />
                        <span className="btn-label">{question.pageBreakAfter ? 'Kes ✓' : 'Kes'}</span>
                    </button>
                )}
            </div>
            {question.pageBreakAfter && index < totalCount - 1 && (
                <div style={{
                    marginTop: '8px',
                    padding: '4px 8px',
                    background: 'linear-gradient(90deg, #ff7f00, transparent)',
                    color: 'white',
                    fontSize: '10px',
                    fontWeight: 'bold',
                    borderRadius: '4px',
                    textAlign: 'center'
                }}>
                    ✂️ SAYFA KESİMİ
                </div>
            )}
        </div>
    );
};


const Sidebar = ({ questions, setQuestions, examMode = 'yaprak', setExamMode }) => {
    const [editingQuestion, setEditingQuestion] = useState(null);
    const [textQuestion, setTextQuestion] = useState('');

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        })
    );

    const fileToQuestion = (file) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            resolve({
                id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
                src: event.target.result,
                name: file.name,
                type: 'image'
            });
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    const handleImageUpload = async (e) => {
        if (!e.target.files || e.target.files.length === 0) return;
        try {
            const files = Array.from(e.target.files);
            const newQuestions = await Promise.all(files.map(fileToQuestion));
            setQuestions(prev => [...prev, ...newQuestions]);
        } catch (error) {
            console.error('Yükleme hatası', error);
            alert('Dosya okunamadı. Lütfen tekrar deneyin.');
        } finally {
            e.target.value = '';
        }
    };

    const handleAddTextQuestion = () => {
        if (!textQuestion.trim()) return;
        const newQ = {
            id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`,
            text: textQuestion.trim(),
            type: 'text',
            name: `Yazılı Soru ${questions.length + 1}`
        };
        setQuestions(prev => [...prev, newQ]);
        setTextQuestion('');
    };

    const handleRemoveQuestion = (id) => {
        setQuestions(prev => prev.filter(q => q.id !== id));
    };

    const handleClearQuestions = () => {
        if (questions.length === 0) return;
        if (!window.confirm('Tüm sorular silinsin mi?')) return;
        setQuestions([]);
    };

    const handleOpenEditor = (question) => {
        setEditingQuestion(question);
    };

    const handleSaveEdited = (newSrc) => {
        if (!editingQuestion) return;
        setQuestions(prev => prev.map(q => q.id === editingQuestion.id ? { ...q, src: newSrc } : q));
        setEditingQuestion(null);
    };

    const handleTogglePageBreak = (id) => {
        setQuestions(prev => prev.map(q =>
            q.id === id ? { ...q, pageBreakAfter: !q.pageBreakAfter } : q
        ));
    };

    // New handlers for missing features
    const [sizingQuestion, setSizingQuestion] = useState(null);

    const handleSetAnswer = (id, answer) => {
        setQuestions(prev => prev.map(q =>
            q.id === id ? { ...q, answer: q.answer === answer ? null : answer } : q
        ));
    };

    const handleToggleFullWidth = (id) => {
        setQuestions(prev => prev.map(q =>
            q.id === id ? { ...q, fullWidth: !q.fullWidth } : q
        ));
    };

    const handleOpenSizer = (question) => {
        setSizingQuestion(question);
    };

    const handleSaveSized = (width, height) => {
        if (!sizingQuestion) return;
        setQuestions(prev => prev.map(q =>
            q.id === sizingQuestion.id ? { ...q, displayWidth: width, displayHeight: height } : q
        ));
        setSizingQuestion(null);
    };

    const handleDragEnd = (event) => {
        const { active, over } = event;

        if (active.id !== over?.id) {
            setQuestions((items) => {
                const oldIndex = items.findIndex(item => item.id === active.id);
                const newIndex = items.findIndex(item => item.id === over.id);
                return arrayMove(items, oldIndex, newIndex);
            });
        }
    };

    return (
        <div className="sidebar">
            <div className="brand">
                <h2>Sorular</h2>
                <span className="pill">{questions.length}</span>
            </div>

            {/* Mod Seçici */}
            <div className="mode-selector-sidebar">
                <button
                    className={`mode-btn ${examMode === 'yaprak' ? 'active' : ''}`}
                    onClick={() => setExamMode && setExamMode('yaprak')}
                >
                    📋 Yaprak Test
                </button>
                <button
                    className={`mode-btn ${examMode === 'yazili' ? 'active' : ''}`}
                    onClick={() => setExamMode && setExamMode('yazili')}
                >
                    📝 Yazılı Kağıdı
                </button>
            </div>

            <div className="section">
                <label htmlFor="file-upload" className="button-label upload-area">
                    <Upload size={20} className="upload-icon" />
                    Soru Ekle (Resim)
                    <input id="file-upload" type="file" accept="image/*" style={{ display: 'none' }} multiple onChange={handleImageUpload} />
                </label>

                {/* Yazılı modda metin soru ekleme */}
                {examMode === 'yazili' && (
                    <div className="text-question-form">
                        <textarea
                            placeholder="Yazılı soru metnini buraya yazın..."
                            value={textQuestion}
                            onChange={(e) => setTextQuestion(e.target.value)}
                            rows={3}
                        />
                        <button
                            type="button"
                            className="add-text-btn"
                            onClick={handleAddTextQuestion}
                            disabled={!textQuestion.trim()}
                        >
                            ✏️ Yazılı Soru Ekle
                        </button>
                    </div>
                )}

                <div className="sidebar-actions">
                    <button
                        type="button"
                        className="ghost-button"
                        onClick={handleClearQuestions}
                        disabled={questions.length === 0}
                    >
                        <RotateCcw size={16} />
                        Temizle
                    </button>
                </div>
            </div>

            <div className="section">
                <div className="section-header">
                    <strong>Soru Listesi</strong>
                    <span className="pill">{questions.length}</span>
                </div>
                {questions.length === 0 ? (
                    <div className="empty-state">Henüz soru yüklenmedi.</div>
                ) : (
                    <DndContext
                        sensors={sensors}
                        collisionDetection={closestCenter}
                        onDragEnd={handleDragEnd}
                    >
                        <SortableContext
                            items={questions.map(q => q.id)}
                            strategy={verticalListSortingStrategy}
                        >
                            <div className="question-list">
                                {questions.map((q, idx) => (
                                    <SortableQuestion
                                        key={q.id}
                                        question={q}
                                        index={idx}
                                        totalCount={questions.length}
                                        onEdit={handleOpenEditor}
                                        onRemove={handleRemoveQuestion}
                                        onTogglePageBreak={handleTogglePageBreak}
                                        onSetAnswer={handleSetAnswer}
                                        onToggleFullWidth={handleToggleFullWidth}
                                        onResize={handleOpenSizer}
                                    />
                                ))}
                            </div>
                        </SortableContext>
                    </DndContext>
                )}
            </div>

            {editingQuestion && (
                <ImageEditor
                    image={editingQuestion}
                    onClose={() => setEditingQuestion(null)}
                    onSave={handleSaveEdited}
                />
            )}

            {sizingQuestion && (
                <QuestionSizer
                    question={sizingQuestion}
                    onClose={() => setSizingQuestion(null)}
                    onSave={handleSaveSized}
                />
            )}
        </div>
    );
};

export default Sidebar;
