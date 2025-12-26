import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const TestPaper = forwardRef(({ config, questions, setQuestions }, ref) => {
    const pagesRef = useRef([]);
    // Get count from config or default to 6
    const QUESTIONS_PER_PAGE = parseInt(config.questionsPerPage, 10) || 6;
    const hasQuestions = questions.length > 0;

    // Reset refs when questions or Page layout changes
    useEffect(() => {
        pagesRef.current = [];
    }, [questions.length, QUESTIONS_PER_PAGE]);

    const generatePdf = async (onProgress) => {
        const validPages = pagesRef.current.filter(p => p !== null);
        if (validPages.length === 0) {
            alert("Önce soru eklemelisiniz.");
            return;
        }

        try {
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            const totalPages = validPages.length;

            for (let i = 0; i < validPages.length; i++) {
                const pageEl = validPages[i];
                if (!pageEl) continue;

                // İlerleme bildir ve UI'ın güncellenmesi için bekle
                if (onProgress) {
                    onProgress(((i) / totalPages) * 100);
                    await new Promise(r => setTimeout(r, 50));
                }

                const canvas = await html2canvas(pageEl, {
                    scale: 5, // Ultra yüksek kalite için 5x
                    useCORS: true,
                    logging: false,
                    allowTaint: true,
                    backgroundColor: '#ffffff',
                    imageTimeout: 0,
                    windowWidth: pageEl.scrollWidth,
                    windowHeight: pageEl.scrollHeight,
                    letterRendering: true
                });

                // PNG formatı - maksimum kalite
                const imgData = canvas.toDataURL('image/png', 1.0);
                const imgHeight = (canvas.height * pdfWidth) / canvas.width;

                // Sayfa boyutuna sığdır
                const finalHeight = Math.min(imgHeight, pdfHeight);

                if (i > 0) pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, finalHeight, undefined, 'MEDIUM');

                // İlerleme bildir ve UI'ın güncellenmesi için bekle  
                if (onProgress) {
                    onProgress(((i + 1) / totalPages) * 100);
                    await new Promise(r => setTimeout(r, 50));
                }
            }

            pdf.save(`${config.testName || 'test'}.pdf`);
        } catch (error) {
            console.error("PDF Hatası:", error);
            alert("Hata: " + error.message);
        }
    };

    // Generate Answer Key PDF
    const generateAnswerKeyPdf = async () => {
        const answeredQuestions = questions.filter(q => q.answer);
        if (answeredQuestions.length === 0) {
            alert("En az bir soru için cevap işaretlemelisiniz.");
            return;
        }

        try {
            const pdf = new jsPDF('p', 'mm', 'a4');
            const pdfWidth = pdf.internal.pageSize.getWidth();

            // Title
            pdf.setFontSize(18);
            pdf.setFont(undefined, 'bold');
            pdf.text('CEVAP ANAHTARI', pdfWidth / 2, 20, { align: 'center' });

            // Test name
            pdf.setFontSize(14);
            pdf.setFont(undefined, 'normal');
            pdf.text(config.testName || 'Test', pdfWidth / 2, 30, { align: 'center' });

            // School name
            pdf.setFontSize(10);
            pdf.text(config.schoolName || '', pdfWidth / 2, 38, { align: 'center' });

            // Draw answer grid
            let y = 50;
            const colWidth = 25;
            const rowHeight = 8;
            const startX = 20;
            const cols = 5;

            pdf.setFontSize(10);

            questions.forEach((q, idx) => {
                const col = idx % cols;
                const row = Math.floor(idx / cols);
                const x = startX + (col * (colWidth + 10));
                y = 50 + (row * rowHeight);

                // Question number
                pdf.setFont(undefined, 'bold');
                pdf.text(`${idx + 1}.`, x, y);

                // Answer
                pdf.setFont(undefined, 'normal');
                const answer = q.answer || '-';
                pdf.text(answer, x + 10, y);

                // Draw box around answer
                if (q.answer) {
                    pdf.setDrawColor(255, 127, 0);
                    pdf.rect(x + 7, y - 5, 8, 6);
                }
            });

            // Footer with total
            const finalY = 50 + (Math.ceil(questions.length / cols) * rowHeight) + 20;
            pdf.setFontSize(9);
            pdf.setTextColor(100);
            pdf.text(`Toplam Soru: ${questions.length} | Cevaplanmış: ${answeredQuestions.length}`, pdfWidth / 2, finalY, { align: 'center' });

            pdf.save(`${config.testName || 'test'}_cevap_anahtari.pdf`);
        } catch (error) {
            console.error("Cevap Anahtarı PDF Hatası:", error);
            alert("Hata: " + error.message);
        }
    };

    useImperativeHandle(ref, () => ({
        generatePdf,
        generateAnswerKeyPdf
    }), [questions, config.testName, QUESTIONS_PER_PAGE]);

    // Function to chunk questions based on page breaks and limit
    const chunkedQuestions = [];
    if (!hasQuestions) {
        chunkedQuestions.push([]);
    } else {
        let currentPage = [];

        questions.forEach((q, idx) => {
            currentPage.push(q);

            // Sayfa kesimi varsa veya sayfa doluysa yeni sayfa aç
            const hasPageBreak = q.pageBreakAfter && idx < questions.length - 1;
            const pageFull = currentPage.length >= QUESTIONS_PER_PAGE;

            if (hasPageBreak || pageFull) {
                chunkedQuestions.push(currentPage);
                currentPage = [];
            }
        });

        // Kalan soruları ekle
        if (currentPage.length > 0) {
            chunkedQuestions.push(currentPage);
        }
    }

    // Styles
    const headerContainerStyle = {
        border: '1px solid #ff7f00',
        borderRadius: '8px',
        padding: '10px 15px',
        marginBottom: '10px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
    };

    const titleRowStyle = {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid #ff7f00',
        paddingBottom: '8px'
    };

    const orangeTitleBox = {
        backgroundColor: '#ff7f00',
        color: 'white',
        padding: '4px 15px',
        borderRadius: '12px',
        fontWeight: 'bold',
        fontSize: '13px',
        letterSpacing: '0.5px'
    };

    // Türkçe büyük harfe çevirme fonksiyonu
    const toTurkishUpperCase = (str) => str ? str.toLocaleUpperCase('tr-TR') : '';

    const studentInfoRowStyle = {
        display: 'flex',
        gap: '20px',
        fontSize: '12px',
        fontWeight: '600',
        color: '#333'
    };

    const teacherBox = config.options.showTeacherName ? (
        <div style={{ flex: 0.8, borderBottom: '1px solid #ccc', paddingBottom: '2px' }}>
            Öğretmen: {config.teacherName || '________________'}
        </div>
    ) : null;

    // Sabit maksimum görsel yüksekliği - spacing arttıkça küçülmez
    // Görsel doğal boyutunda kalır, sığmayan sorular bir sonraki sayfaya geçer
    const FIXED_MAX_IMG_HEIGHT = '350px';

    const spacingValue = typeof config.options.spacing === 'number' ? config.options.spacing : 24;
    const spacing = `${spacingValue}px`;
    const maxImgHeight = FIXED_MAX_IMG_HEIGHT;

    return (
        <div className="paper-container" style={{ display: 'flex', flexDirection: 'column', gap: '40px', alignItems: 'center', paddingBottom: '50px' }}>
            {chunkedQuestions.map((pageQuestions, pageIndex) => {
                // Önceki sayfaların soru sayılarını topla
                const startIndex = chunkedQuestions.slice(0, pageIndex).reduce((sum, page) => sum + page.length, 0);

                return (
                    <div
                        key={pageIndex}
                        ref={el => pagesRef.current[pageIndex] = el}
                        className="a4-page"
                        style={{
                            width: '210mm',
                            minHeight: '297mm',
                            height: '297mm',
                            background: 'white',
                            padding: '10mm',
                            paddingTop: '10mm',
                            boxSizing: 'border-box',
                            position: 'relative',
                            display: 'flex',
                            flexDirection: 'column',
                            boxShadow: '0 0 10px rgba(0,0,0,0.1)',
                            color: '#000',
                            fontFamily: "'Inter', sans-serif",
                            overflow: 'hidden' // Important for limiting overflow
                        }}
                    >
                        {/* Header - Full on Page 1, Minimal on others */}
                        {pageIndex === 0 ? (
                            <div style={headerContainerStyle}>
                                <div style={titleRowStyle}>
                                    <div style={{ fontWeight: '800', fontSize: '16px' }}>{toTurkishUpperCase(config.schoolName)}</div>
                                    <div style={orangeTitleBox}>{toTurkishUpperCase(config.testName)}</div>
                                </div>
                                <div style={studentInfoRowStyle}>
                                    <div style={{ flex: 1, borderBottom: '1px solid #ccc', paddingBottom: '2px' }}>Adı Soyadı: </div>
                                    <div style={{ flex: 0.8, borderBottom: '1px solid #ccc', paddingBottom: '2px' }}>Sınıfı / No: </div>
                                    {teacherBox}
                                    {config.group && <div style={{ flex: 0.4 }}>Grup: <span style={{ border: '1px solid #000', padding: '0 5px', borderRadius: '3px' }}>{config.group}</span></div>}
                                </div>
                                <div style={{ fontSize: '12px', fontWeight: '600', color: '#444', display: 'flex', gap: '10px' }}>
                                    <span>{config.examType}</span>
                                    <span>Toplam Soru: {questions.length}</span>
                                </div>
                            </div>
                        ) : (
                            <div style={{
                                marginBottom: '15px',
                                borderBottom: '2px dotted #ff7f00',
                                paddingBottom: '5px',
                                color: '#666',
                                fontSize: '11px',
                                display: 'flex',
                                justifyContent: 'space-between'
                            }}>
                                <b>{toTurkishUpperCase(config.testName)} (DEVAM)</b>
                                <span>{toTurkishUpperCase(config.schoolName)}</span>
                            </div>
                        )}

                        {/* Content Area - Support for fullWidth questions */}
                        <div className="questions-area" style={{
                            flex: 1,
                            position: 'relative',
                            display: 'flex',
                            flexDirection: 'column',
                            overflow: 'hidden' // Prevent overflow beyond page
                        }}>
                            {(() => {
                                // Group questions into sections: normal (2-column) and fullWidth (centered)
                                const sections = [];
                                let currentNormalGroup = [];

                                pageQuestions.forEach((q, idx) => {
                                    if (q.fullWidth) {
                                        // Push current normal group if exists
                                        if (currentNormalGroup.length > 0) {
                                            sections.push({ type: 'normal', questions: currentNormalGroup });
                                            currentNormalGroup = [];
                                        }
                                        // Add fullWidth question as separate section
                                        sections.push({ type: 'fullWidth', question: q, index: idx });
                                    } else {
                                        currentNormalGroup.push({ ...q, localIndex: idx });
                                    }
                                });

                                // Push remaining normal questions
                                if (currentNormalGroup.length > 0) {
                                    sections.push({ type: 'normal', questions: currentNormalGroup });
                                }

                                // Calculate auto-spacing if spacing is 0
                                const isAutoSpacing = config.options.spacing === 0;
                                const autoGap = isAutoSpacing
                                    ? Math.max(16, Math.floor(600 / Math.max(1, pageQuestions.length)))
                                    : parseInt(spacing);
                                const actualSpacing = isAutoSpacing ? `${autoGap}px` : spacing;

                                return sections.map((section, sectionIdx) => {
                                    if (section.type === 'fullWidth') {
                                        const q = section.question;
                                        const globalIdx = startIndex + section.index;
                                        return (
                                            <div key={`fw-${q.id}`} style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                padding: '16px 20px',
                                                marginBottom: actualSpacing,
                                                background: 'transparent'
                                            }}>
                                                <div style={{
                                                    display: 'flex',
                                                    gap: '12px',
                                                    alignItems: 'flex-start',
                                                    maxWidth: '100%'
                                                }}>
                                                    <span style={{ fontWeight: 'bold', fontSize: '16px', color: '#ff7f00' }}>
                                                        {globalIdx + 1}.
                                                    </span>
                                                    <div>
                                                        {q.type === 'text' ? (
                                                            <div style={{
                                                                padding: '12px',
                                                                background: '#f8f9fa',
                                                                borderRadius: '6px',
                                                                border: '1px solid #eee',
                                                                fontSize: '14px',
                                                                lineHeight: '1.6'
                                                            }}>
                                                                {q.text}
                                                            </div>
                                                        ) : (
                                                            <img
                                                                src={q.src}
                                                                alt="soru"
                                                                style={{
                                                                    width: q.displayWidth ? `${q.displayWidth}px` : 'auto',
                                                                    height: q.displayHeight ? `${q.displayHeight}px` : 'auto',
                                                                    maxWidth: '95%',
                                                                    maxHeight: '500px',
                                                                    objectFit: 'contain',
                                                                    display: 'block'
                                                                }}
                                                            />
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    } else {
                                        // Normal 2-column section
                                        return (
                                            <div key={`section-${sectionIdx}`} style={{
                                                columnCount: 2,
                                                columnGap: '50px',
                                                position: 'relative',
                                                flex: 1,
                                                minHeight: '100%'
                                            }}>
                                                {/* Column divider */}
                                                <div style={{
                                                    position: 'absolute',
                                                    left: '50%',
                                                    top: 0,
                                                    bottom: 0,
                                                    width: '2px',
                                                    backgroundColor: 'rgba(255, 127, 0, 0.6)',
                                                    transform: 'translateX(-50%)',
                                                    pointerEvents: 'none'
                                                }}></div>

                                                {section.questions.map((q) => {
                                                    const globalIdx = startIndex + q.localIndex;
                                                    return (
                                                        <div key={q.id} style={{
                                                            breakInside: 'avoid',
                                                            marginBottom: actualSpacing,
                                                            display: 'flex',
                                                            gap: '8px',
                                                            alignItems: 'flex-start',
                                                            cursor: config.options.editMode ? 'grab' : 'default',
                                                            padding: config.options.editMode ? '8px' : '0',
                                                            background: config.options.editMode ? 'rgba(255, 127, 0, 0.05)' : 'transparent',
                                                            borderRadius: config.options.editMode ? '8px' : '0',
                                                            border: config.options.editMode ? '1px dashed rgba(255, 127, 0, 0.3)' : 'none',
                                                            transition: 'all 0.2s ease'
                                                        }}>
                                                            <span style={{ fontWeight: 'bold', fontSize: '16px', color: '#ff7f00' }}>
                                                                {globalIdx + 1}.
                                                            </span>
                                                            <div style={{ flex: 1 }}>
                                                                {q.type === 'text' ? (
                                                                    <div style={{
                                                                        padding: '12px',
                                                                        background: '#f8f9fa',
                                                                        borderRadius: '6px',
                                                                        border: '1px solid #eee',
                                                                        fontSize: '14px',
                                                                        lineHeight: '1.6'
                                                                    }}>
                                                                        {q.text}
                                                                    </div>
                                                                ) : (
                                                                    <img
                                                                        src={q.src}
                                                                        alt="soru"
                                                                        style={{
                                                                            width: q.displayWidth ? `${q.displayWidth}px` : 'auto',
                                                                            height: q.displayHeight ? `${q.displayHeight}px` : 'auto',
                                                                            maxWidth: '100%',
                                                                            maxHeight: maxImgHeight,
                                                                            objectFit: 'contain',
                                                                            display: 'block'
                                                                        }}
                                                                    />
                                                                )}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        );
                                    }
                                });
                            })()}
                            {!hasQuestions && pageIndex === 0 && (
                                <div style={{ padding: '40px', color: '#ccc', textAlign: 'center', fontSize: '14px' }}>
                                    Sorular yüklenince burada görünecek
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div style={{ marginTop: 'auto', borderTop: '1px solid #eee', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', fontSize: '9px', color: '#999', fontFamily: 'monospace' }}>
                            <div>{config.examType}</div>
                            <div>Sayfa {pageIndex + 1} / {chunkedQuestions.length}</div>
                        </div>

                        {/* Optic Form - ONLY on the very last page */}
                        {config.options.showOptic && pageIndex === chunkedQuestions.length - 1 && (
                            <div style={{ marginTop: '10px', border: '1px solid #ff7f00', padding: '8px', borderRadius: '4px', backgroundColor: '#fff5ea' }}>
                                <p style={{ textAlign: 'center', fontSize: '10px', color: '#ff7f00', fontWeight: 'bold', margin: '0 0 5px 0', letterSpacing: '2px' }}>CEVAP FORMU</p>
                                <div style={{ display: 'flex', gap: '8px', justifyContent: 'center', flexWrap: 'wrap' }}>
                                    {[...Array(questions.length)].map((_, i) => (
                                        <div key={i} style={{ fontSize: '9px', display: 'flex', alignItems: 'center', gap: '3px', background: 'white', padding: '2px 4px', borderRadius: '2px', border: '1px solid #ddd' }}>
                                            <strong>{i + 1}</strong>
                                            <span style={{ color: '#ccc' }}>○ ○ ○ ○</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                );
            })}
        </div>
    );
});

export default TestPaper;
