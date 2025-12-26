import { useRef, useState } from 'react'
import './App.css'
import Sidebar from './components/Sidebar'
import TestPaper from './components/TestPaper'
import ControlPanel from './components/ControlPanel'

function App() {
  const [examMode, setExamMode] = useState('yaprak'); // 'yazili', 'yaprak', 'deneme'

  const [testConfig, setTestConfig] = useState({
    testName: 'Matematik Testi',
    schoolName: 'Limit Albayrak',
    examType: '1. Dönem 1. Yazılı',
    group: 'A',
    teacherName: '',
    questionsPerPage: 6,
    options: {
      spacing: 18,
      showTeacherName: false,
      showOptic: false,
      editMode: false
    }
  });

  const [questions, setQuestions] = useState([]);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [pdfProgress, setPdfProgress] = useState(0);
  const [isPanelOpen, setIsPanelOpen] = useState(true);
  const testPaperRef = useRef(null);

  const handleGeneratePdf = async () => {
    if (!testPaperRef.current || questions.length === 0) return;
    setIsGeneratingPdf(true);
    setPdfProgress(0);
    try {
      await testPaperRef.current.generatePdf((progress) => {
        setPdfProgress(progress);
      });
    } finally {
      setIsGeneratingPdf(false);
      setPdfProgress(0);
    }
  };

  const handleGenerateAnswerKeyPdf = async () => {
    if (!testPaperRef.current) return;
    try {
      await testPaperRef.current.generateAnswerKeyPdf();
    } catch (error) {
      console.error('Answer Key PDF Error:', error);
    }
  };

  return (
    <div className="app-container">

      {/* PDF Loading Overlay */}
      {isGeneratingPdf && (
        <div className="pdf-loading-overlay">
          <div className="pdf-loading-content">
            <div className="pdf-loading-spinner"></div>
            <h3>PDF Oluşturuluyor...</h3>
            <div className="pdf-progress-bar">
              <div
                className="pdf-progress-fill"
                style={{ width: `${pdfProgress}%` }}
              ></div>
            </div>
            <span className="pdf-progress-text">%{Math.round(pdfProgress)}</span>
          </div>
        </div>
      )}

      <Sidebar
        questions={questions}
        setQuestions={setQuestions}
        examMode={examMode}
        setExamMode={setExamMode}
      />
      <div className="main-content">
        <div className="canvas-shell">
          <TestPaper
            ref={testPaperRef}
            config={testConfig}
            questions={questions}
            setQuestions={setQuestions}
            examMode={examMode}
          />
        </div>
      </div>
      <ControlPanel
        config={testConfig}
        setConfig={setTestConfig}
        onGeneratePdf={handleGeneratePdf}
        onGenerateAnswerKeyPdf={handleGenerateAnswerKeyPdf}
        isGeneratingPdf={isGeneratingPdf}
        questionCount={questions.length}
        isOpen={isPanelOpen}
        onToggle={() => setIsPanelOpen(prev => !prev)}
        examMode={examMode}
      />
    </div>
  )
}

export default App
