import React, { useState, useRef, useEffect, useCallback } from 'react';
// Removed react-pdf imports to resolve compilation errors
// import { Document, Page, pdfjs } from 'react-pdf';
// import 'react-pdf/dist/Page/AnnotationLayer.css';
// import 'react-pdf/dist/Page/TextLayer.css';

import {
  Upload, FileText, MessageSquare, Search, Download, X, Plus, Eye, Star,
  BookOpen, Brain, Zap, Filter, Tag, Clock, TrendingUp, BarChart3,
  FileCheck, Layers, ArrowRight, ChevronDown, ChevronRight, Copy,
  Share2, Settings, Moon, Sun, Maximize2, Archive, Trash2, Edit3,
  Quote, Link, ExternalLink, FileImage, Hash, Calendar, User, Image,
  Table, Bot, Scan, Grid3X3, Camera, BarChart, PieChart, Microscope,
  MousePointer, Type, Square, Circle, ArrowUp, Pen, Highlighter,
  Save, RotateCcw, ZoomIn, ZoomOut, Move, Trash, Edit, Database,
  TableProperties, Columns, Rows, Grid, Import, Export, FilePlus
} from 'lucide-react';

// Removed react-pdf worker configuration
// pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const ResearchAssistant = () => {
  const [documents, setDocuments] = useState([]);
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('upload');
  const [searchQuery, setSearchQuery] = useState('');
  const [researchNotes, setResearchNotes] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('recent');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [showAdvancedSearch, setShowAdvancedSearch] = useState(false);
  const [citationStyle, setCitationStyle] = useState('numbered');
  const [projectName, setProjectName] = useState('Constitutional AI Research');
  const [extractedFigures, setExtractedFigures] = useState([]);
  const [extractedTables, setExtractedTables] = useState([]);
  const [isExtractingContent, setIsExtractingContent] = useState(false);
  const [figureAgent, setFigureAgent] = useState({ status: 'ready', processing: false });
  const [tableAgent, setTableAgent] = useState({ status: 'ready', processing: false });
  const [contentViewMode, setContentViewMode] = useState('figures');
  
  // New states for enhanced features
  const [researchTables, setResearchTables] = useState([]);
  const [activeResearchTable, setActiveResearchTable] = useState(null);
  const [isCreatingTable, setIsCreatingTable] = useState(false);
  const [annotationMode, setAnnotationMode] = useState(null); // Not used directly in new code, but kept from original
  const [selectedFigure, setSelectedFigure] = useState(null);
  const [figureAnnotations, setFigureAnnotations] = useState({});
  const [annotationTools, setAnnotationTools] = useState({
    tool: 'pointer', // pointer, text, arrow, highlight, shape, circle
    color: '#3b82f6',
    size: 2
  });
  
  // State for LLM-powered features
  const [showExpandedNoteModal, setShowExpandedNoteModal] = useState(false);
  const [expandedNoteContent, setExpandedNoteContent] = useState('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [isExpandingNote, setIsExpandingNote] = useState(false);

  // State for simulated PDF viewer navigation
  const [simulatedPdfView, setSimulatedPdfView] = useState({
    documentName: null,
    page: null,
    quote: null,
    active: false
  });

  const pdfViewerRef = useRef(null); // Ref for the PDF viewer container to get width (still used for width calculation in placeholder)

  const fileInputRef = useRef(null);
  const canvasRef = useRef(null); // Used for figure annotation
  const imageRef = useRef(null); // Reference to the image element for dimensions

  // Global variables for Firebase/API keys (MANDATORY for Canvas environment)
  const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
  const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};
  const initialAuthToken = typeof __initial_auth_token !== 'undefined' ? __initial_auth_token : null;

  // Enhanced sample documents with more metadata
  const sampleDocuments = [
    {
      id: 1,
      name: "Constitutional AI: Harmlessness from AI Feedback.pdf",
      type: "pdf",
      size: "2.1 MB",
      uploadedAt: "2024-01-15",
      lastViewed: "2024-01-20",
      content: "Constitutional AI research paper by Anthropic exploring methods for training harmless AI assistants. This paper introduces a novel approach to training helpful and harmless AI assistants through self-critique and a set of constitutional principles, rather than relying solely on human feedback. It details a two-phase process: a supervised phase where the model learns to follow a set of principles, and a reinforcement learning phase where the model is trained to critique and revise its own responses based on these principles. The results demonstrate significant improvements in harmlessness while maintaining helpfulness, offering a scalable alternative to traditional RLHF.",
      pages: 16,
      tags: ["AI Safety", "Constitutional AI", "RLHF", "Anthropic"],
      author: "Yuntao Bai, Andy Jones, Kamal Ndousse",
      year: "2022",
      citations: 847,
      status: "reviewed",
      highlights: 12,
      notes: 5,
      readProgress: 85,
      figures: 8,
      tables: 3,
      extractionStatus: "completed",
      file: null // Set to null to avoid potential loading issues in the current environment
    },
    {
      id: 2,
      name: "Attention Is All You Need.pdf",
      type: "pdf",
      size: "1.9 MB",
      uploadedAt: "2024-01-14",
      lastViewed: "2024-01-19",
      content: "Seminal paper introducing the Transformer architecture. This paper proposes the Transformer, a novel neural network architecture based solely on attention mechanisms, eschewing recurrence and convolutions entirely. The Transformer achieves state-of-the-art results on several machine translation tasks while being more parallelizable and requiring significantly less training time than previous models. The core idea is the 'multi-head attention' mechanism, which allows the model to jointly attend to information from different representation subspaces at different positions.",
      pages: 15,
      tags: ["Transformers", "Attention", "NLP", "Deep Learning"],
      author: "Vaswani et al.",
      year: "2017",
      citations: 21943,
      status: "starred",
      highlights: 8,
      notes: 3,
      readProgress: 100,
      figures: 6,
      tables: 4,
      extractionStatus: "completed",
      file: null // Set to null to avoid potential loading issues in the current environment
    },
    {
      id: 3,
      name: "GPT-4 Technical Report.pdf",
      type: "pdf",
      size: "3.2 MB",
      uploadedAt: "2024-01-13",
      lastViewed: "2024-01-18",
      content: "Technical report on GPT-4 capabilities and limitations. GPT-4 is a large multimodal model, capable of accepting image and text inputs and emitting text outputs. While less capable than humans in many real-world scenarios, GPT-4 exhibits human-level performance on various professional and academic benchmarks, including passing the bar exam with a score around the top 10% of test takers. The report discusses the model's capabilities, limitations, and safety aspects, including its reduced hallucination rate and improved steerability compared to previous models.",
      pages: 100,
      tags: ["GPT-4", "LLM", "OpenAI", "Multimodal"],
      author: "OpenAI",
      year: "2023",
      citations: 2156,
      status: "in-progress",
      highlights: 15,
      notes: 8,
      readProgress: 45,
      figures: 24,
      tables: 12,
      extractionStatus: "in-progress",
      file: null // Set to null to avoid potential loading issues in the current environment
    }
  ];

  // Sample extracted figures
  const sampleFigures = [
    {
      id: 1,
      documentId: 1,
      documentName: "Constitutional AI: Harmlessness from AI Feedback.pdf",
      title: "Constitutional AI Training Pipeline",
      description: "Overview of the two-phase Constitutional AI training process showing supervised learning and reinforcement learning stages",
      pageNumber: 3,
      type: "diagram",
      confidence: 0.94,
      extractedAt: "2024-01-20T10:30:00Z",
      dimensions: { width: 800, height: 400 },
      caption: "Figure 1: Constitutional AI consists of both a supervised learning (SL) and a reinforcement learning (RL) phase.",
      keywords: ["training pipeline", "constitutional AI", "RLHF", "self-critique"],
      imageUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23f8fafc'/%3E%3Crect x='20' y='50' width='160' height='100' fill='%23dbeafe' stroke='%232563eb' stroke-width='2' rx='8'/%3E%3Ctext x='100' y='105' text-anchor='middle' fill='%232563eb' font-family='Arial' font-size='14' font-weight='bold'%3ESL Phase%3C/text%3E%3Crect x='220' y='50' width='160' height='100' fill='%23dcfce7' stroke='%2316a34a' stroke-width='2' rx='8'/%3E%3Ctext x='300' y='105' text-anchor='middle' fill='%2316a34a' font-family='Arial' font-size='14' font-weight='bold'%3ERL Phase%3C/text%3E%3Cpath d='M180 100 L220 100' stroke='%23374151' stroke-width='2' marker-end='url(%23arrowhead)'/%3E%3Cdefs%3E%3Cmarker id='arrowhead' markerWidth='10' markerHeight='7' refX='9' refY='3.5' orient='auto'%3E%3Cpolygon points='0 0, 10 3.5, 0 7' fill='%23374151'/%3E%3C/marker%3E%3C/defs%3E%3C/svg%3E"
    },
    {
      id: 2,
      documentId: 2,
      documentName: "Attention Is All You Need.pdf",
      title: "Multi-Head Attention Architecture",
      description: "Detailed diagram showing the multi-head attention mechanism with query, key, and value projections",
      pageNumber: 5,
      type: "architecture",
      confidence: 0.92,
      extractedAt: "2024-01-19T14:15:00Z",
      dimensions: { width: 600, height: 500 },
      caption: "Figure 2: Multi-head attention allows the model to jointly attend to information from different representation subspaces.",
      keywords: ["attention", "transformer", "multi-head", "query", "key", "value"],
      imageUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23f8fafc'/%3E%3Crect x='50' y='50' width='80' height='40' fill='%23fef3c7' stroke='%23f59e0b' stroke-width='2' rx='4'/%3E%3Ctext x='90' y='75' text-anchor='middle' fill='%23f59e0b' font-family='Arial' font-size='12' font-weight='bold'%3EQuery%3C/text%3E%3Crect x='160' y='50' width='80' height='40' fill='%23dcfce7' stroke='%2316a34a' stroke-width='2' rx='4'/%3E%3Ctext x='200' y='75' text-anchor='middle' fill='%2316a34a' font-family='Arial' font-size='12' font-weight='bold'%3EKey%3C/text%3E%3Crect x='270' y='50' width='80' height='40' fill='%23dbeafe' stroke='%232563eb' stroke-width='2' rx='4'/%3E%3Ctext x='310' y='75' text-anchor='middle' fill='%232563eb' font-family='Arial' font-size='12' font-weight='bold'%3EValue%3C/text%3E%3Cpath d='M90 90 L180 150' stroke='%23374151' stroke-width='2' marker-end='url(%23arrowhead)'/%3E%3Cpath d='M200 90 L200 150' stroke='%23374151' stroke-width='2' marker-end='url(%23arrowhead)'/%3E%3Cpath d='M310 90 L220 150' stroke='%23374151' stroke-width='2' marker-end='url(%23arrowhead)'/%3E%3Cdefs%3E%3Cmarker id='arrowhead' markerWidth='10' markerHeight='7' refX='9' refY='3.5' orient='auto'%3E%3Cpolygon points='0 0, 10 3.5, 0 7' fill='%23374151'/%3E%3C/marker%3E%3C/defs%3E%3C/svg%3E"
    }
  ];

  // Sample extracted tables
  const sampleTables = [
    {
      id: 1,
      documentId: 1,
      documentName: "Constitutional AI: Harmlessness from AI Feedback.pdf",
      title: "Harmlessness Evaluation Results",
      description: "Comparison of harmlessness scores between Constitutional AI and baseline models across different evaluation metrics",
      pageNumber: 8,
      confidence: 0.96,
      extractedAt: "2024-01-20T11:15:00Z",
      caption: "Table 1: Constitutional AI shows consistent improvements in harmlessness across all evaluation metrics.",
      keywords: ["harmlessness", "evaluation", "constitutional AI", "baseline"],
      rowCount: 6,
      columnCount: 4,
      data: {
        headers: ["Method", "Harmful Response Rate (%)", "Helpfulness Score", "Overall Rating"],
        rows: [
          ["Baseline RLHF", "12.3", "7.2", "6.8"],
          ["Constitutional AI (SL)", "8.1", "7.4", "7.1"],
          ["Constitutional AI (RL)", "4.2", "7.6", "7.9"],
          ["Constitutional AI (Full)", "2.8", "7.8", "8.2"],
          ["Human Baseline", "1.2", "8.1", "8.5"]
        ]
      }
    }
  ];

  // Sample research tables
  const sampleResearchTables = [
    {
      id: 1,
      name: "AI Safety Comparison",
      description: "Systematic comparison of AI safety methods",
      createdAt: "2024-01-20",
      columns: [
        { id: 'study', name: 'Study', type: 'study' },
        { id: 'method', name: 'Method Used', type: 'citation' },
        { id: 'results', name: 'Key Results', type: 'citation' },
        { id: 'limitations', name: 'Limitations', type: 'citation' }
      ],
      rows: [
        {
          id: '1',
          study: 'Constitutional AI (Anthropic, 2022)',
          method: {
            text: 'Two-phase training with constitutional principles',
            citation: {
              document: 'Constitutional AI: Harmlessness from AI Feedback.pdf',
              page: 3,
              quote: 'Constitutional AI consists of both a supervised learning (SL) and a reinforcement learning (RL) phase.'
            }
          },
          results: {
            text: 'Reduced harmful responses by 77%',
            citation: {
              document: 'Constitutional AI: Harmlessness from AI Feedback.pdf',
              page: 8,
              quote: 'Constitutional AI (Full) achieved 2.8% harmful response rate compared to 12.3% baseline'
            }
          },
          limitations: {
            text: 'Requires predefined constitutional principles',
            citation: {
              document: 'Constitutional AI: Harmlessness from AI Feedback.pdf',
              page: 12,
              quote: 'The method depends on the quality and comprehensiveness of the constitutional principles'
            }
          }
        }
      ]
    }
  ];

  // Enhanced chat history with richer citations
  const sampleChatHistory = [
    {
      id: 1,
      type: 'user',
      content: 'What is Constitutional AI and how does it differ from traditional RLHF?',
      timestamp: '10:30 AM',
      date: '2024-01-20'
    },
    {
      id: 2,
      type: 'assistant',
      content: 'Constitutional AI (CAI) is a novel approach to training harmless AI assistants that reduces reliance on human feedback for identifying harmful content. Unlike traditional Reinforcement Learning from Human Feedback (RLHF), Constitutional AI uses a two-phase process that incorporates self-critique and constitutional principles.\n\nThe key differences from traditional RLHF include:\n\n1. **Reduced Human Supervision**: CAI minimizes the need for human labels identifying harmful outputs, instead relying on a predefined set of constitutional principles.\n\n2. **Self-Improvement Mechanism**: The model generates its own critiques and revisions based on constitutional rules.\n\n3. **Two-Phase Training**: Combines supervised learning with RL from AI Feedback (RLAIF) rather than purely human feedback.',
      citations: [
        {
          id: 1,
          text: 'We experiment with methods for training a harmless AI assistant through self-improvement, without any human labels identifying harmful outputs. The only human oversight is provided through a list of rules or principles, and so we refer to the method as \'Constitutional AI\'.',
          document: 'Constitutional AI: Harmlessness from AI Feedback.pdf',
          pages: '1-2', // This will be used for simulated PDF navigation
          highlighted: true,
          confidence: 0.95,
          type: 'definition',
          section: 'Introduction'
        },
        {
          id: 2,
          text: 'The process involves two main phases: a supervised learning phase and a reinforcement learning phase.',
          document: 'Constitutional AI: Harmlessness from AI Feedback.pdf',
          pages: '3', // Another example page
          highlighted: true,
          confidence: 0.90,
          type: 'methodology',
          section: 'Methodology'
        }
      ],
      timestamp: '10:31 AM',
      date: '2024-01-20',
      relevanceScore: 0.94,
      processingTime: '2.3s'
    }
  ];

  const availableTags = ["AI Safety", "Constitutional AI", "RLHF", "Transformers", "Attention", "NLP", "Deep Learning", "GPT-4", "LLM", "OpenAI", "Multimodal", "Methodology", "Research"];

  useEffect(() => {
    setDocuments(sampleDocuments);
    setChatHistory(sampleChatHistory);
    setExtractedFigures(sampleFigures);
    setExtractedTables(sampleTables);
    setResearchTables(sampleResearchTables);
  }, []);

  // Research Table Functions
  const createNewResearchTable = () => {
    const newTable = {
      id: Date.now(),
      name: `Research Table ${researchTables.length + 1}`,
      description: 'New research comparison table',
      createdAt: new Date().toISOString().split('T')[0],
      columns: [
        { id: 'study', name: 'Study', type: 'study' },
        { id: 'column1', name: 'New Column', type: 'citation' }
      ],
      rows: []
    };
    setResearchTables([...researchTables, newTable]);
    setActiveResearchTable(newTable);
    setIsCreatingTable(false);
  };

  const addColumnToTable = (tableId) => {
    setResearchTables(prev => prev.map(table =>
      table.id === tableId
        ? {
            ...table,
            columns: [...table.columns, {
              id: `column_${Date.now()}`,
              name: `Column ${table.columns.length}`,
              type: 'citation'
            }]
          }
        : table
    ));
  };

  const addRowToTable = (tableId) => {
    setResearchTables(prev => prev.map(table =>
      table.id === tableId
        ? {
            ...table,
            rows: [...table.rows, {
              id: `row_${Date.now()}`,
              study: `Study ${table.rows.length + 1}`,
              ...Object.fromEntries(
                table.columns.filter(col => col.id !== 'study').map(col => [
                  col.id,
                  { text: '', citation: null }
                ])
              )
            }]
          }
        : table
    ));
  };

  const updateTableCell = (tableId, rowId, columnId, value) => {
    setResearchTables(prev => prev.map(table =>
      table.id === tableId
        ? {
            ...table,
            rows: table.rows.map(row =>
              row.id === rowId
                ? { ...row, [columnId]: value }
                : row
            )
          }
        : table
    ));
  };

  const exportResearchTable = (table, format) => {
    if (format === 'csv') {
      const headers = table.columns.map(col => col.name);
      const rows = table.rows.map(row =>
        table.columns.map(col => {
          const cellValue = row[col.id];
          if (typeof cellValue === 'object' && cellValue.text) {
            return cellValue.text;
          }
          return cellValue || '';
        })
      );
      
      const csvContent = [headers, ...rows]
        .map(row => row.map(cell => `"${cell}"`).join(','))
        .join('\n');
      
      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${table.name}.csv`;
      a.click();
    }
  };

  // Figure Annotation Functions
  const [annotationHistory, setAnnotationHistory] = useState({});
  const [historyIndex, setHistoryIndex] = useState({});
  const [selectedAnnotationId, setSelectedAnnotationId] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

  const updateFigureAnnotations = useCallback((figureId, newAnnotations) => {
    setFigureAnnotations(prev => {
      const currentHistory = annotationHistory[figureId] || [[]];
      const currentIndex = historyIndex[figureId] !== undefined ? historyIndex[figureId] : 0;

      // Slice history to current index + 1 to discard future states on new action
      const newHistory = currentHistory.slice(0, currentIndex + 1);
      newHistory.push(newAnnotations);

      setAnnotationHistory(prevHistory => ({
        ...prevHistory,
        [figureId]: newHistory
      }));
      setHistoryIndex(prevIndex => ({
        ...prevIndex,
        [figureId]: newHistory.length - 1
      }));
      return {
        ...prev,
        [figureId]: newAnnotations
      };
    });
  }, [annotationHistory, historyIndex]);

  const addAnnotationToFigure = useCallback((figureId, annotation) => {
    setFigureAnnotations(prev => {
      const currentAnnotations = prev[figureId] || [];
      const newAnnotations = [...currentAnnotations, {
        id: Date.now() + Math.random(), // More robust unique ID
        ...annotation,
        createdAt: new Date().toISOString()
      }];
      updateFigureAnnotations(figureId, newAnnotations);
      return {
        ...prev,
        [figureId]: newAnnotations
      };
    });
  }, [updateFigureAnnotations]);

  const removeAnnotationFromFigure = useCallback((figureId, annotationId) => {
    setFigureAnnotations(prev => {
      const currentAnnotations = prev[figureId] || [];
      const newAnnotations = currentAnnotations.filter(ann => ann.id !== annotationId);
      updateFigureAnnotations(figureId, newAnnotations);
      return {
        ...prev,
        [figureId]: newAnnotations
      };
    });
  }, [updateFigureAnnotations]);

  const undoAnnotation = useCallback((figureId) => {
    setHistoryIndex(prevIndex => {
      const currentIdx = prevIndex[figureId] !== undefined ? prevIndex[figureId] : 0;
      const newIdx = Math.max(0, currentIdx - 1);
      const history = annotationHistory[figure.id] || [[]];
      setFigureAnnotations(prev => ({
        ...prev,
        [figure.id]: history[newIdx] || []
      }));
      return {
        ...prevIndex,
        [figure.id]: newIdx
      };
    });
  }, [annotationHistory]);

  const redoAnnotation = useCallback((figureId) => {
    setHistoryIndex(prevIndex => {
      const currentIdx = prevIndex[figure.id] !== undefined ? prevIndex[figure.id] : 0;
      const history = annotationHistory[figure.id] || [[]];
      const newIdx = Math.min(history.length - 1, currentIdx + 1);
      setFigureAnnotations(prev => ({
        ...prev,
        [figure.id]: history[newIdx] || []
      }));
      return {
        ...prevIndex,
        [figure.id]: newIdx
      };
    });
  }, [annotationHistory]);


  // Original functions (keeping existing functionality)
  const startFigureExtraction = async (documentId) => {
    setFigureAgent({ status: 'processing', processing: true });
    setIsExtractingContent(true);

    await new Promise(resolve => setTimeout(resolve, 2000));

    const newFigures = [
      {
        id: Math.random().toString(36).substr(2, 9),
        documentId: documentId,
        documentName: selectedDocument.name,
        title: "Newly Extracted Figure",
        description: "Recently identified visual content from the document analysis",
        pageNumber: Math.floor(Math.random() * 10) + 1,
        type: "diagram",
        confidence: 0.87 + Math.random() * 0.1,
        extractedAt: new Date().toISOString(),
        dimensions: { width: 600, height: 400 },
        caption: "Figure extracted using AI-powered content analysis",
        keywords: ["extracted", "analysis", "visual"],
        imageUrl: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='200' viewBox='0 0 400 200'%3E%3Crect width='400' height='200' fill='%23f1f5f9'/%3E%3Ccircle cx='200' cy='100' r='50' fill='%233b82f6'/%3E%3Ctext x='200' y='105' text-anchor='middle' fill='white' font-family='Arial' font-size='14'%3EExtracted%3C/text%3E%3C/svg%3E"
      }
    ];

    setExtractedFigures(prev => [...prev, ...newFigures]);
    setFigureAgent({ status: 'completed', processing: false });
    setIsExtractingContent(false);

    setDocuments(prev => prev.map(doc =>
      doc.id === documentId
        ? { ...doc, extractionStatus: 'completed', figures: (doc.figures || 0) + newFigures.length }
        : doc
    ));
  };

  const startTableExtraction = async (documentId) => {
    setTableAgent({ status: 'processing', processing: true });
    setIsExtractingContent(true);

    await new Promise(resolve => setTimeout(resolve, 2000));

    const newTables = [
      {
        id: Math.random().toString(36).substr(2, 9),
        documentId: documentId,
        documentName: selectedDocument.name,
        title: "Newly Extracted Data Table",
        description: "Recently identified tabular data from the document analysis",
        pageNumber: Math.floor(Math.random() * 10) + 1,
        confidence: 0.91 + Math.random() * 0.08,
        extractedAt: new Date().toISOString(),
        caption: "Table extracted using AI-powered content analysis",
        keywords: ["extracted", "data", "analysis"],
        rowCount: 4,
        columnCount: 3,
        data: {
          headers: ["Method", "Accuracy (%)", "Processing Time"],
          rows: [
            ["Baseline", "78.2", "1.2s"],
            ["Enhanced", "84.7", "1.8s"],
            ["Optimized", "91.3", "0.9s"]
          ]
        }
      }
    ];

    setExtractedTables(prev => [...prev, ...newTables]);
    setTableAgent({ status: 'completed', processing: false });
    setIsExtractingContent(false);

    setDocuments(prev => prev.map(doc =>
      doc.id === documentId
        ? { ...doc, extractionStatus: 'completed', tables: (doc.tables || 0) + newTables.length }
        : doc
    ));
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    const newDocuments = files.map((file, index) => ({
      id: documents.length + index + 1,
      name: file.name,
      type: file.type.includes('pdf') ? 'pdf' : 'text',
      size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
      uploadedAt: new Date().toISOString().split('T')[0],
      lastViewed: new Date().toISOString().split('T')[0],
      content: `Content of ${file.name}...`, // Placeholder content
      file: null, // Set to null as react-pdf is removed and external URLs are problematic
      tags: [],
      status: 'new',
      highlights: 0,
      notes: 0,
      readProgress: 0,
      figures: 0,
      tables: 0,
      extractionStatus: 'ready'
    }));
    setDocuments([...documents, ...newDocuments]);
  };

  const handleQuestionSubmit = async () => {
    if (!currentQuestion.trim()) return;

    const userMessage = {
      id: chatHistory.length + 1,
      type: 'user',
      content: currentQuestion,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toLocaleDateString()
    };

    setChatHistory([...chatHistory, userMessage]);
    setCurrentQuestion('');
    setIsLoading(true);

    try {
      let chatHistoryForApi = [];
      chatHistoryForApi.push({ role: "user", parts: [{ text: currentQuestion }] });
      const payload = { contents: chatHistoryForApi };
      const apiKey = ""; // Canvas will provide this key at runtime
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

      const startTime = performance.now();
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      const endTime = performance.now();
      const processingTime = ((endTime - startTime) / 1000).toFixed(1) + 's';

      let assistantContent = "I couldn't find a relevant answer in the documents.";
      if (result.candidates && result.candidates.length > 0 &&
          result.candidates[0].content && result.candidates[0].content.parts &&
          result.candidates[0].content.parts.length > 0) {
        assistantContent = result.candidates[0].content.parts[0].text;
      }

      // Keep sample citations for now, as per user's request not to mess with Anthropic Citations API
      const assistantMessage = {
        id: chatHistory.length + 2,
        type: 'assistant',
        content: assistantContent,
        citations: [
          {
            id: Math.random(),
            text: 'This methodology represents a significant advancement in the field, providing both theoretical foundations and practical implementation guidelines.',
            document: selectedDocument?.name || 'Constitutional AI: Harmlessness from AI Feedback.pdf',
            pages: '5-7', // Example page range for simulation
            highlighted: true,
            confidence: 0.88,
            type: 'evidence',
            section: 'Results'
          }
        ],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toLocaleDateString(),
        relevanceScore: 0.87, // Placeholder score
        processingTime: processingTime
      };
      setChatHistory(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error("Error fetching AI response:", error);
      const errorMessage = {
        id: chatHistory.length + 2,
        type: 'assistant',
        content: "I apologize, but I encountered an error while processing your request. Please try again.",
        citations: [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toLocaleDateString(),
        relevanceScore: 0,
        processingTime: 'N/A'
      };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const addToResearchNotes = (content, citations) => {
    const note = {
      id: researchNotes.length + 1,
      content,
      citations,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      date: new Date().toLocaleDateString(),
      tags: [],
      category: 'insight'
    };
    setResearchNotes([...researchNotes, note]);
  };

  const filteredDocuments = documents.filter(doc => {
    const matchesSearch = doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doc.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          doc.author?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesTags = selectedTags.length === 0 || selectedTags.some(tag => doc.tags.includes(tag));
    return matchesSearch && matchesTags;
  });

  const sortedDocuments = [...filteredDocuments].sort((a, b) => {
    switch (sortBy) {
      case 'recent': return new Date(b.lastViewed) - new Date(a.lastViewed);
      case 'name': return a.name.localeCompare(b.name);
      case 'size': return parseFloat(b.size) - parseFloat(a.size);
      case 'citations': return (b.citations || 0) - (a.citations || 0);
      default: return 0;
    }
  });

  // LLM Feature: Summarize Document
  const summarizeDocument = async (documentContent, documentName) => {
    setIsGeneratingSummary(true);
    try {
      const prompt = `Summarize the following document content concisely and extract key takeaways:\n\n${documentContent}`;
      let chatHistoryForApi = [];
      chatHistoryForApi.push({ role: "user", parts: [{ text: prompt }] });
      const payload = { contents: chatHistoryForApi };
      const apiKey = ""; // Canvas will provide this key at runtime
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

      const startTime = performance.now();
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      const endTime = performance.now();
      const processingTime = ((endTime - startTime) / 1000).toFixed(1) + 's';

      let summaryContent = "Could not generate summary.";
      if (result.candidates && result.candidates.length > 0 &&
          result.candidates[0].content && result.candidates[0].content.parts &&
          result.candidates[0].content.parts.length > 0) {
        summaryContent = result.candidates[0].content.parts[0].text;
      }

      const summaryMessage = {
        id: Date.now(),
        type: 'assistant',
        content: `✨ Document Summary for "${documentName}":\n\n${summaryContent}`,
        citations: [], // Summaries typically don't have inline citations in this format
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toLocaleDateString(),
        relevanceScore: 1.0,
        processingTime: processingTime
      };
      setChatHistory(prev => [...prev, summaryMessage]);

    } catch (error) {
      console.error("Error generating summary:", error);
      const errorMessage = {
        id: Date.now(),
        type: 'assistant',
        content: "I apologize, but I encountered an error while generating the document summary. Please try again.",
        citations: [],
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        date: new Date().toLocaleDateString(),
        relevanceScore: 0,
        processingTime: 'N/A'
      };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  // LLM Feature: Expand Research Note
  const expandResearchNote = async (noteContent) => {
    setIsExpandingNote(true);
    setExpandedNoteContent(''); // Clear previous content
    setShowExpandedNoteModal(true); // Show modal immediately

    try {
      const prompt = `Expand on the following research note, providing more detail, context, or related ideas:\n\n"${noteContent}"`;
      let chatHistoryForApi = [];
      chatHistoryForApi.push({ role: "user", parts: [{ text: prompt }] });
      const payload = { contents: chatHistoryForApi };
      const apiKey = ""; // Canvas will provide this key at runtime
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const result = await response.json();

      let expandedText = "Could not expand note.";
      if (result.candidates && result.candidates.length > 0 &&
          result.candidates[0].content && result.candidates[0].content.parts &&
          result.candidates[0].content.parts.length > 0) {
        expandedText = result.candidates[0].content.parts[0].text;
      }
      setExpandedNoteContent(expandedText);

    } catch (error) {
      console.error("Error expanding note:", error);
      setExpandedNoteContent("Failed to expand note due to an error.");
    } finally {
      setIsExpandingNote(false);
    }
  };

  // Enhanced Components

  const InteractiveResearchTable = ({ table, onUpdate }) => (
    <div className={`rounded-xl border p-6 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            {table.name}
          </h3>
          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {table.description}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => addColumnToTable(table.id)}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Column
          </button>
          <button
            onClick={() => addRowToTable(table.id)}
            className="flex items-center gap-2 px-3 py-1.5 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Row
          </button>
          <button
            onClick={() => exportResearchTable(table, 'csv')}
            className="flex items-center gap-2 px-3 py-1.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className={isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}>
              {table.columns.map((column) => (
                <th key={column.id} className={`border p-3 text-left font-medium ${
                  isDarkMode ? 'border-gray-600 text-gray-200' : 'border-gray-200 text-gray-700'
                }`}>
                  <input
                    type="text"
                    value={column.name}
                    onChange={(e) => {
                      const updatedTable = {
                        ...table,
                        columns: table.columns.map(col =>
                          col.id === column.id ? { ...col, name: e.target.value } : col
                        )
                      };
                      onUpdate(updatedTable);
                    }}
                    className={`w-full bg-transparent border-none outline-none font-medium ${
                      isDarkMode ? 'text-gray-200' : 'text-gray-700'
                    }`}
                  />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={row.id} className={rowIndex % 2 === 0 ? (isDarkMode ? 'bg-gray-800' : 'bg-white') : (isDarkMode ? 'bg-gray-750' : 'bg-gray-50')}>
                {table.columns.map((column) => (
                  <td key={column.id} className={`border p-3 ${
                    isDarkMode ? 'border-gray-600' : 'border-gray-200'
                  }`}>
                    {column.type === 'study' ? (
                      <input
                        type="text"
                        value={row[column.id] || ''}
                        onChange={(e) => updateTableCell(table.id, row.id, column.id, e.target.value)}
                        className={`w-full p-2 border rounded ${
                          isDarkMode
                            ? 'bg-gray-700 border-gray-600 text-white'
                            : 'bg-white border-gray-300 text-gray-900'
                        }`}
                        placeholder="Study name..."
                      />
                    ) : (
                      <div className="space-y-2">
                        <textarea
                          value={row[column.id]?.text || ''}
                          onChange={(e) => updateTableCell(table.id, row.id, column.id, {
                            ...row[column.id],
                            text: e.target.value
                          })}
                          className={`w-full p-2 border rounded resize-none ${
                            isDarkMode
                              ? 'bg-gray-700 border-gray-600 text-white'
                              : 'bg-white border-gray-300 text-gray-900'
                          }`}
                          rows="2"
                          placeholder="Add citation text..."
                        />
                        {row[column.id]?.citation && (
                          <div className="text-xs p-2 rounded bg-blue-50 border border-blue-200">
                            <div className="font-medium text-blue-900">
                              {row[column.id].citation.document}
                            </div>
                            <div className="text-blue-700 italic mt-1">
                              "{row[column.id].citation.quote}"
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const FigureAnnotationTool = ({ figure }) => {
    const annotations = figureAnnotations[figure.id] || [];
    const [isDrawing, setIsDrawing] = useState(false);
    const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
    const [selectedAnnotationForMove, setSelectedAnnotationForMove] = useState(null);
    const [moveStartPoint, setMoveStartPoint] = useState({ x: 0, y: 0 });

    const draw = useCallback((ctx, currentAnnotations) => {
      ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height); // Clear canvas

      // Draw the image
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, ctx.canvas.width, ctx.canvas.height);

        // Draw existing annotations
        currentAnnotations.forEach(annotation => {
          ctx.strokeStyle = annotation.color;
          ctx.fillStyle = annotation.color;
          ctx.lineWidth = annotation.size;

          switch (annotation.type) {
            case 'text':
              ctx.font = `${annotation.size * 5}px Arial`;
              ctx.fillText(annotation.content, annotation.x, annotation.y);
              break;
            case 'arrow':
              // Simple arrow (line with a triangle at the end)
              ctx.beginPath();
              ctx.moveTo(annotation.x, annotation.y);
              ctx.lineTo(annotation.endX, annotation.endY);
              ctx.stroke();

              // Draw arrowhead
              const angle = Math.atan2(annotation.endY - annotation.y, annotation.endX - annotation.x);
              ctx.beginPath();
              ctx.moveTo(annotation.endX, annotation.endY);
              ctx.lineTo(annotation.endX - 10 * Math.cos(angle - Math.PI / 6), annotation.endY - 10 * Math.sin(angle - Math.PI / 6));
              ctx.lineTo(annotation.endX - 10 * Math.cos(angle + Math.PI / 6), annotation.endY - 10 * Math.sin(angle + Math.PI / 6));
              ctx.closePath();
              ctx.fill();
              break;
            case 'highlight':
              ctx.globalAlpha = 0.5; // Semi-transparent
              ctx.fillRect(annotation.x, annotation.y, annotation.width, annotation.height);
              ctx.globalAlpha = 1.0; // Reset alpha
              break;
            case 'shape': // Currently only draws rectangles
              ctx.strokeRect(annotation.x, annotation.y, annotation.width, annotation.height);
              break;
            case 'circle':
              ctx.beginPath();
              ctx.arc(annotation.x, annotation.y, annotation.radius, 0, 2 * Math.PI);
              ctx.stroke();
              break;
            default:
              break;
          }
        });
      };
      img.src = figure.imageUrl;
    }, [figure.imageUrl]);

    useEffect(() => {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      draw(ctx, annotations);
    }, [figure.imageUrl, annotations, draw]);

    const getRelativeCoordinates = (event) => {
      const canvas = canvasRef.current;
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      return {
        x: (event.clientX - rect.left) * scaleX,
        y: (event.clientY - rect.top) * scaleY
      };
    };

    const hitTest = (pointX, pointY, annotation) => {
      const tolerance = 5; // Pixels for click detection
      switch (annotation.type) {
        case 'text':
          // Simple bounding box for text (needs improvement for accurate text hit-testing)
          const textWidth = annotation.content.length * annotation.size * 3; // Approximation
          const textHeight = annotation.size * 5;
          return pointX >= annotation.x - tolerance && pointX <= annotation.x + textWidth + tolerance &&
                 pointY >= annotation.y - textHeight - tolerance && pointY <= annotation.y + tolerance;
        case 'arrow':
          // Check if point is near the line segment
          const dx = annotation.endX - annotation.x;
          const dy = annotation.endY - annotation.y;
          const lenSq = dx * dx + dy * dy;
          if (lenSq === 0) return false; // Zero length line
          const t = ((pointX - annotation.x) * dx + (pointY - annotation.y) * dy) / lenSq;
          const closestX = annotation.x + t * dx;
          const closestY = annotation.y + t * dy;
          const distSq = (pointX - closestX) * (pointX - closestX) + (pointY - closestY) * (pointY - closestY);
          return distSq <= tolerance * tolerance && t >= 0 && t <= 1;
        case 'highlight':
        case 'shape':
          return pointX >= annotation.x - tolerance && pointX <= annotation.x + annotation.width + tolerance &&
                 pointY >= annotation.y - tolerance && pointY <= annotation.y + annotation.height + tolerance;
        case 'circle':
          const distance = Math.sqrt(Math.pow(pointX - annotation.x, 2) + Math.pow(pointY - annotation.y, 2));
          return Math.abs(distance - annotation.radius) <= tolerance;
        default:
          return false;
      }
    };

    const handleMouseDown = (e) => {
      const { x, y } = getRelativeCoordinates(e);

      if (annotationTools.tool === 'pointer') {
        // Check if an existing annotation is clicked
        const clickedAnnotation = annotations.find(ann => hitTest(x, y, ann));
        if (clickedAnnotation) {
          setSelectedAnnotationForMove(clickedAnnotation);
          setMoveStartPoint({ x: x - clickedAnnotation.x, y: y - clickedAnnotation.y });
        }
      } else {
        setIsDrawing(true);
        setStartPoint({ x, y });
      }
    };

    const handleMouseMove = (e) => {
      const { x, y } = getRelativeCoordinates(e);
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');

      if (selectedAnnotationForMove) {
        const newAnnotations = annotations.map(ann => {
          if (ann.id === selectedAnnotationForMove.id) {
            const newX = x - moveStartPoint.x;
            const newY = y - moveStartPoint.y;
            if (ann.type === 'arrow') {
              const dx = ann.endX - ann.x;
              const dy = ann.endY - ann.y;
              return { ...ann, x: newX, y: newY, endX: newX + dx, endY: newY + dy };
            }
            return { ...ann, x: newX, y: newY };
          }
          return ann;
        });
        draw(ctx, newAnnotations);
        return;
      }

      if (!isDrawing) return;

      // Redraw everything to simulate real-time drawing
      const tempAnnotations = [...annotations];
      if (annotationTools.tool === 'arrow') {
        const existingArrowIndex = tempAnnotations.findIndex(ann => ann.id === 'temp-annotation');
        if (existingArrowIndex !== -1) {
          tempAnnotations[existingArrowIndex] = {
            ...tempAnnotations[existingArrowIndex],
            endX: x,
            endY: y
          };
        } else {
          tempAnnotations.push({
            id: 'temp-annotation', // Temporary ID for drawing
            type: 'arrow',
            x: startPoint.x,
            y: startPoint.y,
            endX: x,
            endY: y,
            color: annotationTools.color,
            size: annotationTools.size
          });
        }
      } else if (annotationTools.tool === 'highlight' || annotationTools.tool === 'shape') {
        const existingShapeIndex = tempAnnotations.findIndex(ann => ann.id === 'temp-annotation');
        const width = x - startPoint.x;
        const height = y - startPoint.y;
        if (existingShapeIndex !== -1) {
          tempAnnotations[existingShapeIndex] = {
            ...tempAnnotations[existingShapeIndex],
            width: width,
            height: height
          };
        } else {
          tempAnnotations.push({
            id: 'temp-annotation', // Temporary ID for drawing
            type: annotationTools.tool,
            x: startPoint.x,
            y: startPoint.y,
            width: width,
            height: height,
            color: annotationTools.color,
            size: annotationTools.size
          });
        }
      } else if (annotationTools.tool === 'circle') {
        const existingCircleIndex = tempAnnotations.findIndex(ann => ann.id === 'temp-annotation');
        const radius = Math.sqrt(Math.pow(x - startPoint.x, 2) + Math.pow(y - startPoint.y, 2));
        if (existingCircleIndex !== -1) {
          tempAnnotations[existingCircleIndex] = {
            ...tempAnnotations[existingCircleIndex],
            radius: radius
          };
        } else {
          tempAnnotations.push({
            id: 'temp-annotation', // Temporary ID for drawing
            type: 'circle',
            x: startPoint.x,
            y: startPoint.y,
            radius: radius,
            color: annotationTools.color,
            size: annotationTools.size
          });
        }
      }
      draw(ctx, tempAnnotations);
    };

    const handleMouseUp = (e) => {
      const { x, y } = getRelativeCoordinates(e);

      if (selectedAnnotationForMove) {
        // Finalize move
        const newAnnotations = annotations.map(ann => {
          if (ann.id === selectedAnnotationForMove.id) {
            const newX = x - moveStartPoint.x;
            const newY = y - moveStartPoint.y;
            if (ann.type === 'arrow') {
              const dx = ann.endX - ann.x;
              const dy = ann.endY - ann.y;
              return { ...ann, x: newX, y: newY, endX: newX + dx, endY: newY + dy };
            }
            return { ...ann, x: newX, y: newY };
          }
          return ann;
        });
        updateFigureAnnotations(figure.id, newAnnotations);
        setSelectedAnnotationForMove(null);
        setMoveStartPoint({ x: 0, y: 0 });
        return;
      }

      if (!isDrawing) return;
      setIsDrawing(false);
      const endPoint = { x, y };

      let newAnnotation = null;
      if (annotationTools.tool === 'text') {
        const textContent = prompt("Enter annotation text:");
        if (textContent) {
          newAnnotation = {
            type: 'text',
            content: textContent,
            x: endPoint.x,
            y: endPoint.y,
            color: annotationTools.color,
            size: annotationTools.size
          };
        }
      } else if (annotationTools.tool === 'arrow') {
        newAnnotation = {
          type: 'arrow',
          x: startPoint.x,
          y: startPoint.y,
          endX: endPoint.x,
          endY: endPoint.y,
          color: annotationTools.color,
          size: annotationTools.size
        };
      } else if (annotationTools.tool === 'highlight' || annotationTools.tool === 'shape') {
        const width = endPoint.x - startPoint.x;
        const height = endPoint.y - startPoint.y;
        newAnnotation = {
          type: annotationTools.tool,
          x: startPoint.x,
          y: startPoint.y,
          width: width,
          height: height,
          color: annotationTools.color,
          size: annotationTools.size
        };
      } else if (annotationTools.tool === 'circle') {
        const radius = Math.sqrt(Math.pow(endPoint.x - startPoint.x, 2) + Math.pow(endPoint.y - startPoint.y, 2));
        newAnnotation = {
          type: 'circle',
          x: startPoint.x,
          y: startPoint.y,
          radius: radius,
          color: annotationTools.color,
          size: annotationTools.size
        };
      }

      if (newAnnotation) {
        addAnnotationToFigure(figure.id, newAnnotation);
      }

      // Remove temporary annotations after drawing is complete
      setFigureAnnotations(prev => ({
        ...prev,
        [figure.id]: (prev[figure.id] || []).filter(ann => ann.id !== 'temp-annotation')
      }));
    };
    
    // Adjust canvas size to fit image and container
    const handleImageLoad = (e) => {
      const img = e.target;
      if (canvasRef.current && img) {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const aspectRatio = img.naturalWidth / img.naturalHeight;
        const containerWidth = img.parentElement.offsetWidth;
        const containerHeight = containerWidth / aspectRatio;

        canvas.width = img.naturalWidth; // Set canvas resolution to natural image resolution
        canvas.height = img.naturalHeight;

        canvas.style.width = `${containerWidth}px`; // Scale canvas display size
        canvas.style.height = `${containerHeight}px`;

        draw(ctx, annotations); // Redraw content after resizing
      }
    };

    const canUndo = (historyIndex[figure.id] || 0) > 0;
    const canRedo = (historyIndex[figure.id] || 0) < ((annotationHistory[figure.id]?.length || 1) - 1);

    return (
      <div className={`rounded-xl border p-6 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            {figure.title}
          </h3>
          <button
            onClick={() => setSelectedFigure(null)}
            className={`p-1 rounded ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Annotation Tools */}
        <div className="flex items-center gap-2 mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-1">
            {[
              { tool: 'pointer', icon: MousePointer, label: 'Select/Move' },
              { tool: 'text', icon: Type, label: 'Text' },
              { tool: 'arrow', icon: ArrowUp, label: 'Arrow' },
              { tool: 'highlight', icon: Highlighter, label: 'Highlight' },
              { tool: 'shape', icon: Square, label: 'Rectangle' },
              { tool: 'circle', icon: Circle, label: 'Circle' }
            ].map(({ tool, icon: Icon, label }) => (
              <button
                key={tool}
                onClick={() => setAnnotationTools({ ...annotationTools, tool })}
                className={`p-2 rounded ${
                  annotationTools.tool === tool
                    ? 'bg-blue-500 text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-100'
                }`}
                title={label}
              >
                <Icon className="w-4 h-4" />
              </button>
            ))}
          </div>
          
          <div className="flex items-center gap-2 ml-4">
            <input
              type="color"
              value={annotationTools.color}
              onChange={(e) => setAnnotationTools({ ...annotationTools, color: e.target.value })}
              className="w-8 h-8 border border-gray-300 rounded"
            />
            <input
              type="range"
              min="1"
              max="5"
              value={annotationTools.size}
              onChange={(e) => setAnnotationTools({ ...annotationTools, size: parseInt(e.target.value) })}
              className="w-16"
            />
          </div>
          <button
            onClick={() => undoAnnotation(figure.id)}
            disabled={!canUndo}
            className={`p-2 rounded ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} ${!canUndo ? 'opacity-50 cursor-not-allowed' : ''}`}
            title="Undo"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={() => redoAnnotation(figure.id)}
            disabled={!canRedo}
            className={`p-2 rounded ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} ${!canRedo ? 'opacity-50 cursor-not-allowed' : ''}`}
            title="Redo"
          >
            <ArrowRight className="w-4 h-4 rotate-180" /> {/* Reusing ArrowRight for redo */}
          </button>
        </div>

        {/* Figure Display with Annotations */}
        <div className="relative border border-gray-200 rounded-lg overflow-hidden mb-4">
          {/* Hidden image to get natural dimensions */}
          <img
            ref={imageRef}
            src={figure.imageUrl}
            alt={figure.title}
            className="absolute top-0 left-0 w-full h-full opacity-0 pointer-events-none"
            onLoad={handleImageLoad}
          />
          <canvas
            ref={canvasRef}
            className="w-full h-auto"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => { if (isDrawing) setIsDrawing(false); if (selectedAnnotationForMove) setSelectedAnnotationForMove(null); }} // End drawing/moving if mouse leaves canvas
          ></canvas>
        </div>

        {/* Annotations List */}
        <div className="space-y-2">
          <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            Annotations ({annotations.length})
          </h4>
          {annotations.map((annotation) => (
            <div key={annotation.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
              <span className="text-sm">{annotation.content || `${annotation.type} annotation`}</span>
              <button
                onClick={() => removeAnnotationFromFigure(figure.id, annotation.id)}
                className="text-red-500 hover:text-red-700"
              >
                <Trash className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const CitationBadge = ({ citation, index }) => {
    const handleCitationClick = () => {
      // Simulate PDF navigation
      if (citation.document && citation.pages) {
        setSelectedDocument(documents.find(doc => doc.name === citation.document) || null);
        setContentViewMode('content'); // Switch to content view
        setSimulatedPdfView({
          documentName: citation.document,
          page: citation.pages,
          quote: citation.text,
          active: true
        });
      }
    };

    return (
      <div
        className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 mt-3 hover:shadow-md transition-all duration-200 cursor-pointer"
        onClick={handleCitationClick}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <span className="bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-xs px-2.5 py-1 rounded-full font-medium">
                [{index + 1}]
              </span>
              <span className="font-semibold text-sm text-blue-900">{citation.document}</span>
              {citation.pages && (
                <span className="text-xs text-blue-600 bg-blue-100 px-2 py-0.5 rounded">
                  Pages {citation.pages}
                </span>
              )}
            </div>
            
            <div className="bg-white/70 rounded-lg p-3 border border-blue-100">
              <Quote className="w-4 h-4 text-blue-400 mb-2" />
              <p className="text-sm text-gray-700 italic leading-relaxed">"{citation.text}"</p>
            </div>
          </div>
          
          <div className="ml-3 flex flex-col gap-1">
            <button
              onClick={(e) => { e.stopPropagation(); addToResearchNotes(citation.text, [citation]); }}
              className="p-2 text-blue-500 hover:bg-blue-100 rounded-lg transition-colors"
              title="Add to research notes"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  const DocumentCard = ({ doc, isSelected }) => (
    <div
      className={`group cursor-pointer transition-all duration-200 ${
        viewMode === 'grid'
          ? `p-4 rounded-xl border-2 hover:shadow-lg ${
              isSelected
                ? 'border-blue-500 bg-blue-50 shadow-md'
                : 'border-gray-200 hover:border-gray-300 bg-white'
            }`
          : `p-3 rounded-lg border hover:bg-gray-50 ${
              isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
            }`
      }`}
      onClick={() => setSelectedDocument(doc)}
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          {doc.type === 'pdf' ? (
            <div className="relative">
              <FileText className="w-8 h-8 text-red-500" />
              {doc.highlights > 0 && (
                <div className="absolute -top-1 -right-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center">
                  <span className="text-xs font-bold text-yellow-900">{doc.highlights}</span>
                </div>
              )}
            </div>
          ) : (
            <FileText className="w-8 h-8 text-blue-500" />
          )}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <p className="font-semibold text-sm text-gray-900 truncate group-hover:text-blue-600 transition-colors">
                {doc.name}
              </p>
              {doc.author && (
                <p className="text-xs text-gray-600 mt-1">{doc.author} • {doc.year}</p>
              )}
            </div>
            
            <div className="flex items-center gap-1 ml-2">
              {doc.status === 'starred' && <Star className="w-4 h-4 text-yellow-500 fill-current" />}
              {doc.status === 'in-progress' && <Clock className="w-4 h-4 text-orange-500" />}
              {doc.status === 'reviewed' && <FileCheck className="w-4 h-4 text-green-500" />}
            </div>
          </div>
          
          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
            <span>{doc.size}</span>
            {doc.pages && <span>{doc.pages} pages</span>}
            {doc.citations && <span>{doc.citations.toLocaleString()} citations</span>}
          </div>
          
          {doc.tags && doc.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {doc.tags.slice(0, viewMode === 'grid' ? 3 : 2).map(tag => (
                <span key={tag} className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  const FigureCard = ({ figure, isDarkMode }) => (
    <div className={`rounded-xl border p-4 hover:shadow-md transition-all duration-200 ${
      isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'
    }`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <div className="w-16 h-16 rounded-lg overflow-hidden border border-gray-200">
            <img
              src={figure.imageUrl}
              alt={figure.title}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <h4 className={`font-semibold text-sm leading-tight ${
              isDarkMode ? 'text-white' : 'text-gray-900'
            }`}>
              {figure.title}
            </h4>
            <div className="flex items-center gap-1 ml-2">
              <span className={`text-xs px-2 py-0.5 rounded-full ${
                figure.type === 'diagram' ? 'bg-blue-100 text-blue-700' :
                figure.type === 'chart' ? 'bg-green-100 text-green-700' :
                'bg-gray-100 text-gray-700'
              }`}>
                {figure.type}
              </span>
            </div>
          </div>
          
          <p className={`text-xs leading-relaxed mb-3 ${
            isDarkMode ? 'text-gray-300' : 'text-gray-600'
          }`}>
            {figure.description}
          </p>
          
          <div className="flex items-center justify-between text-xs">
            <span className={`flex items-center gap-1 ${
              isDarkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              <Hash className="w-3 h-3" />
              Page {figure.pageNumber}
            </span>
            
            <div className="flex items-center gap-1">
              <button
                onClick={() => setSelectedFigure(figure)}
                className={`p-1 rounded hover:bg-gray-200 ${
                  isDarkMode ? 'text-gray-400 hover:bg-gray-600' : 'text-gray-400'
                }`}
                title="Annotate figure"
              >
                <Edit3 className="w-3 h-3" />
              </button>
              <button className={`p-1 rounded hover:bg-gray-200 ${
                isDarkMode ? 'text-gray-400 hover:bg-gray-600' : 'text-gray-400'
              }`}>
                <Eye className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const TableCard = ({ table, isDarkMode }) => (
    <div className={`rounded-xl border p-4 hover:shadow-md transition-all duration-200 ${
      isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'
    }`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h4 className={`font-semibold text-sm leading-tight mb-2 ${
            isDarkMode ? 'text-white' : 'text-gray-900'
          }`}>
            {table.title}
          </h4>
          <p className={`text-xs leading-relaxed ${
            isDarkMode ? 'text-gray-300' : 'text-gray-600'
          }`}>
            {table.description}
          </p>
        </div>
        
        <div className="flex items-center gap-1 ml-3">
          <span className="text-xs px-2 py-0.5 bg-green-100 text-green-700 rounded-full">
            table
          </span>
        </div>
      </div>
      
      {/* Table Preview */}
      <div className={`rounded-lg border overflow-hidden mb-3 ${
        isDarkMode ? 'border-gray-600' : 'border-gray-200'
      }`}>
        <div className={`max-h-32 overflow-auto ${
          isDarkMode ? 'bg-gray-800' : 'bg-gray-50'
        }`}>
          <table className="w-full text-xs">
            <thead className={`sticky top-0 ${
              isDarkMode ? 'bg-gray-700' : 'bg-gray-100'
            }`}>
              <tr>
                {table.data.headers.map((header, index) => (
                  <th
                    key={index}
                    className={`px-2 py-1 text-left font-medium ${
                      isDarkMode ? 'text-gray-200' : 'text-gray-700'
                    }`}
                  >
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {table.data.rows.map((row, rowIndex) => (
                <tr key={rowIndex} className={`border-t ${
                  isDarkMode ? 'border-gray-600' : 'border-gray-200'
                }`}>
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className={`px-2 py-1 ${
                        isDarkMode ? 'text-gray-300' : 'text-gray-600'
                      }`}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="flex items-center justify-between text-xs">
        <span className={`flex items-center gap-1 ${
          isDarkMode ? 'text-gray-400' : 'text-gray-500'
        }`}>
          <Hash className="w-3 h-3" />
          Page {table.pageNumber}
        </span>
        
        <div className="flex items-center gap-1">
          <button className={`p-1 rounded hover:bg-gray-200 ${
            isDarkMode ? 'text-gray-400 hover:bg-gray-600' : 'text-gray-400'
          }`}>
            <Eye className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className={`min-h-screen transition-colors duration-200 ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      {/* Expanded Note Modal */}
      {showExpandedNoteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`rounded-xl p-6 shadow-2xl max-w-2xl w-full ${isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'}`}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Expanded Note ✨</h3>
              <button onClick={() => setShowExpandedNoteModal(false)} className={`p-1 rounded ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}>
                <X className="w-5 h-5" />
              </button>
            </div>
            {isExpandingNote ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                <p className={`ml-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Expanding note...</p>
              </div>
            ) : (
              <div className={`prose prose-sm max-w-none ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                {expandedNoteContent.split('\n\n').map((paragraph, index) => (
                  <p key={index} className="mb-2 leading-relaxed">{paragraph}</p>
                ))}
              </div>
            )}
            <div className="mt-6 text-right">
              <button
                onClick={() => setShowExpandedNoteModal(false)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Enhanced Header */}
      <div className={`border-b px-6 py-4 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
                <Brain className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Research Assistant Pro
                </h1>
                <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {projectName}
                </p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-lg transition-colors ${
                isDarkMode ? 'hover:bg-gray-700 text-gray-400' : 'hover:bg-gray-100 text-gray-600'
              }`}
            >
              {isDarkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
            
            <button className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white px-4 py-2 rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 shadow-lg hover:shadow-xl">
              <Download className="w-4 h-4" />
              Export Research
            </button>
          </div>
        </div>
      </div>

      <div className="flex h-[calc(100vh-80px)]">
        {/* Enhanced Sidebar */}
        <div className={`w-96 border-r flex flex-col ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
          {/* Tab Navigation */}
          <div className={`flex border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            {[
              { id: 'upload', label: 'Documents', icon: FileText },
              { id: 'tables', label: 'Tables', icon: Database },
              { id: 'notes', label: 'Notes', icon: BookOpen },
              { id: 'analytics', label: 'Analytics', icon: BarChart3 }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex-1 flex items-center justify-center gap-2 px-3 py-3 text-xs font-medium transition-colors ${
                  activeTab === id
                    ? `border-b-2 border-blue-500 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`
                    : `${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>

          {activeTab === 'upload' && (
            <div className="flex-1 flex flex-col">
              {/* Upload Area */}
              <div className="p-4 border-b border-gray-200">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className={`w-full flex items-center justify-center gap-3 border-2 border-dashed rounded-xl py-6 transition-all duration-200 ${
                    isDarkMode
                      ? 'border-gray-600 hover:border-gray-500 hover:bg-gray-700 text-gray-400'
                      : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50 text-gray-600'
                  }`}
                >
                  <Upload className="w-6 h-6" />
                  <div className="text-center">
                    <span className="font-medium">Upload Documents</span>
                    <p className="text-xs mt-1 opacity-75">PDF, TXT, DOC, DOCX</p>
                  </div>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept=".pdf,.txt,.doc,.docx"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </div>

              {/* Search and Filters */}
              <div className={`p-4 border-b space-y-3 ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className="relative">
                  <Search className={`w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 ${isDarkMode ? 'text-gray-500' : 'text-gray-400'}`} />
                  <input
                    type="text"
                    placeholder="Search documents..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      isDarkMode
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  />
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`p-1.5 rounded ${viewMode === 'grid' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      <Layers className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`p-1.5 rounded ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                      <FileText className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Document List */}
              <div className="flex-1 overflow-y-auto p-2">
                <div className={`space-y-2 ${viewMode === 'grid' ? 'grid grid-cols-1 gap-2' : ''}`}>
                  {sortedDocuments.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      doc={doc}
                      isSelected={selectedDocument?.id === doc.id}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'tables' && (
            <div className="flex-1 flex flex-col">
              <div className="p-4 border-b border-gray-200">
                <button
                  onClick={() => setIsCreatingTable(true)}
                  className="w-full flex items-center justify-center gap-3 border-2 border-dashed rounded-xl py-6 transition-all duration-200 border-gray-300 hover:border-blue-400 hover:bg-blue-50 text-gray-600"
                >
                  <Plus className="w-6 h-6" />
                  <div className="text-center">
                    <span className="font-medium">Create Research Table</span>
                    <p className="text-xs mt-1 opacity-75">Interactive comparison tables</p>
                  </div>
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4">
                {isCreatingTable && (
                  <div className="mb-4 p-4 border rounded-lg bg-blue-50 border-blue-200">
                    <button
                      onClick={createNewResearchTable}
                      className="w-full py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      Create New Table
                    </button>
                  </div>
                )}
                
                <div className="space-y-4">
                  {researchTables.map((table) => (
                    <div
                      key={table.id}
                      onClick={() => setActiveResearchTable(table)}
                      className={`p-4 border rounded-xl cursor-pointer transition-all ${
                        activeResearchTable?.id === table.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <h3 className="font-semibold text-gray-900">{table.name}</h3>
                      <p className="text-sm text-gray-600 mt-1">{table.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>{table.rows.length} studies</span>
                        <span>{table.columns.length} columns</span>
                        <span>Created {table.createdAt}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notes' && (
            <div className="flex-1 overflow-y-auto p-4">
              {researchNotes.length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className={`w-16 h-16 mx-auto mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`} />
                  <h3 className={`text-lg font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    No Research Notes
                  </h3>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                    Save important findings from citations
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {researchNotes.map((note) => (
                    <div key={note.id} className={`rounded-xl p-4 border ${
                      isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200'
                    }`}>
                      <p className={`text-sm leading-relaxed ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        {note.content}
                      </p>
                      <div className="flex justify-end mt-3">
                        <button
                          onClick={() => expandResearchNote(note.content)}
                          disabled={isExpandingNote}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            isExpandingNote
                              ? 'bg-purple-100 text-purple-600 cursor-not-allowed'
                              : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
                          }`}
                        >
                          {isExpandingNote ? (
                            <>
                              <div className="w-3 h-3 border-2 border-purple-300 border-t-purple-600 rounded-full animate-spin"></div>
                              Expanding...
                            </>
                          ) : (
                            <>
                              <Zap className="w-3 h-3" />
                              Expand Note ✨
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'analytics' && (
            <div className="flex-1 overflow-y-auto p-4">
              <div className="space-y-6">
                <div className={`rounded-xl p-4 ${isDarkMode ? 'bg-gray-700' : 'bg-gradient-to-br from-blue-50 to-indigo-50'}`}>
                  <h3 className={`font-semibold mb-3 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Research Progress</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Documents Read</span>
                      <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>3 of 3</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Research Tables</span>
                      <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{researchTables.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Extracted Figures</span>
                      <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{extractedFigures.length}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>Extracted Tables</span>
                      <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{extractedTables.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Main Content Area */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Research Table View */}
            {activeResearchTable && (
              <div className="mb-6">
                <InteractiveResearchTable
                  table={activeResearchTable}
                  onUpdate={(updatedTable) => {
                    setResearchTables(prev => prev.map(t =>
                      t.id === updatedTable.id ? updatedTable : t
                    ));
                    setActiveResearchTable(updatedTable);
                  }}
                />
              </div>
            )}

            {/* Figure Annotation View */}
            {selectedFigure && (
              <div className="mb-6">
                <FigureAnnotationTool figure={selectedFigure} />
              </div>
            )}

            {/* Chat Area */}
            {chatHistory.length === 0 && !activeResearchTable && !selectedFigure ? (
              <div className="text-center py-16">
                <div className="max-w-2xl mx-auto">
                  <div className="mb-8">
                    <div className="w-20 h-20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl mx-auto mb-6 flex items-center justify-center">
                      <MessageSquare className="w-10 h-10 text-white" />
                    </div>
                    <h3 className={`text-2xl font-bold mb-4 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Welcome to Research Assistant Pro
                    </h3>
                    <p className={`text-lg mb-6 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      Upload documents and ask questions to get precise, cited answers powered by AI
                    </p>
                    
                    {/* Feature Highlights */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
                      <div className={`p-6 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                        <Database className="w-8 h-8 text-blue-500 mx-auto mb-3" />
                        <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          Interactive Tables
                        </h4>
                        <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Create research comparison tables with drag-and-drop citations
                        </p>
                      </div>
                      
                      <div className={`p-6 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                        <Edit3 className="w-8 h-8 text-green-500 mx-auto mb-3" />
                        <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          Figure Annotation
                        </h4>
                        <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Add annotations, highlights, and markup to extracted figures
                        </p>
                      </div>
                      
                      <div className={`p-6 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'} border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                        <Brain className="w-8 h-8 text-purple-500 mx-auto mb-3" />
                        <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          AI Chat
                        </h4>
                        <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Ask questions and get cited answers from your documents
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : !activeResearchTable && !selectedFigure ? (
              <div className="max-w-5xl mx-auto space-y-8">
                {chatHistory.map((message) => (
                  <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-4xl ${
                      message.type === 'user'
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                        : isDarkMode
                          ? 'bg-gray-800 border border-gray-700'
                          : 'bg-white border border-gray-200 shadow-sm'
                    } rounded-2xl p-6`}>
                      
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                            message.type === 'user'
                              ? 'bg-white/20'
                              : 'bg-gradient-to-r from-blue-600 to-indigo-600'
                          }`}>
                            {message.type === 'user' ? (
                              <User className="w-4 h-4" />
                            ) : (
                              <Brain className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <div>
                            <span className={`text-sm font-medium ${
                              message.type === 'user'
                                ? 'text-white/90'
                                : isDarkMode
                                  ? 'text-gray-300'
                                  : 'text-gray-600'
                            }`}>
                              {message.type === 'user' ? 'You' : 'Research Assistant'}
                            </span>
                            <div className={`text-xs ${
                              message.type === 'user'
                                ? 'text-white/70'
                                : isDarkMode
                                  ? 'text-gray-500'
                                  : 'text-gray-400'
                            }`}>
                              {message.date} at {message.timestamp}
                              {message.processingTime && ` • ${message.processingTime}`}
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="prose prose-sm max-w-none">
                        {message.content.split('\n\n').map((paragraph, index) => (
                          <p key={index} className={`mb-4 leading-relaxed ${
                            message.type === 'user'
                              ? 'text-white'
                              : isDarkMode
                                ? 'text-gray-300'
                                : 'text-gray-700'
                          }`}>
                            {paragraph}
                          </p>
                        ))}
                      </div>
                      
                      {message.citations && message.citations.length > 0 && (
                        <div className="mt-6">
                          <div className="flex items-center gap-2 mb-4">
                            <Quote className={`w-5 h-5 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`} />
                            <h4 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                              Citations ({message.citations.length})
                            </h4>
                          </div>
                          <div className="space-y-3">
                            {message.citations.map((citation, index) => (
                              <CitationBadge key={citation.id} citation={citation} index={index} />
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                {isLoading && (
                  <div className="flex justify-start">
                    <div className={`rounded-2xl p-6 max-w-md ${
                      isDarkMode ? 'bg-gray-800 border border-gray-700' : 'bg-white border border-gray-200'
                    }`}>
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="w-8 h-8 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                        </div>
                        <div>
                          <div className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            Analyzing documents...
                          </div>
                          <div className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                            Searching through {documents.length} documents for relevant citations
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ) : null}
          </div>

          {/* Enhanced Question Input */}
          {!activeResearchTable && !selectedFigure && (
            <div className={`border-t p-6 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
              <div className="max-w-5xl mx-auto">
                <div className="flex gap-4">
                  <div className="flex-1 relative">
                    <textarea
                      value={currentQuestion}
                      onChange={(e) => setCurrentQuestion(e.target.value)}
                      placeholder="Ask a question about your research documents..."
                      className={`w-full p-4 pr-12 border rounded-xl resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all duration-200 ${
                        isDarkMode
                          ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                          : 'bg-gray-50 border-gray-300 text-gray-900 focus:bg-white'
                      }`}
                      rows="3"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
                          e.preventDefault();
                          handleQuestionSubmit();
                        }
                      }}
                    />
                    <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                      ⌘+Enter to send
                    </div>
                  </div>
                  <button
                    onClick={handleQuestionSubmit}
                    disabled={!currentQuestion.trim() || isLoading}
                    className="px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-lg hover:shadow-xl disabled:shadow-none"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Enhanced PDF Viewer with Extraction */}
        {selectedDocument && selectedDocument.type === 'pdf' && (
          <div className={`w-96 border-l flex flex-col ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
            <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex items-center justify-between mb-3">
                <h3 className={`font-semibold truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {selectedDocument.name}
                </h3>
                <button
                  onClick={() => {
                    setSelectedDocument(null);
                    setSimulatedPdfView({ documentName: null, page: null, quote: null, active: false }); // Reset simulated view
                  }}
                  className={`p-1.5 rounded-lg transition-colors ${
                    isDarkMode ? 'text-gray-400 hover:bg-gray-700' : 'text-gray-400 hover:bg-gray-100'
                  }`}
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="flex items-center justify-between text-sm mb-3">
                <div className={isDarkMode ? 'text-gray-400' : 'text-gray-600'}>
                  {/* Removed dynamic page info */}
                  {selectedDocument.pages} pages • {selectedDocument.highlights} highlights
                </div>
              </div>

              {/* Extraction Controls */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Content Extraction
                  </span>
                  <div className="flex items-center gap-1">
                    <div className={`w-2 h-2 rounded-full ${
                      selectedDocument.extractionStatus === 'completed' ? 'bg-green-400' :
                      selectedDocument.extractionStatus === 'in-progress' ? 'bg-yellow-400' :
                      'bg-gray-400'
                    }`}></div>
                    <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                      {selectedDocument.extractionStatus === 'completed' ? 'Complete' :
                       selectedDocument.extractionStatus === 'in-progress' ? 'In Progress' :
                       'Ready'}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => startFigureExtraction(selectedDocument.id)}
                    disabled={figureAgent.processing}
                    className={`flex items-center gap-2 p-2 rounded-lg text-xs transition-colors ${
                      figureAgent.processing
                        ? 'bg-blue-100 text-blue-600 cursor-not-allowed'
                        : isDarkMode
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {figureAgent.processing ? (
                      <>
                        <div className="w-3 h-3 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin"></div>
                        Extracting...
                      </>
                    ) : (
                      <>
                        <Image className="w-3 h-3" />
                        Extract Figures
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => startTableExtraction(selectedDocument.id)}
                    disabled={tableAgent.processing}
                    className={`flex items-center gap-2 p-2 rounded-lg text-xs transition-colors ${
                      tableAgent.processing
                        ? 'bg-green-100 text-green-600 cursor-not-allowed'
                        : isDarkMode
                          ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {tableAgent.processing ? (
                      <>
                        <div className="w-3 h-3 border-2 border-green-300 border-t-green-600 rounded-full animate-spin"></div>
                        Extracting...
                      </>
                    ) : (
                      <>
                        <Table className="w-3 h-3" />
                        Extract Tables
                      </>
                    )}
                  </button>
                </div>

                {/* Quick Stats */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-3">
                    <span className={`flex items-center gap-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      <Image className="w-3 h-3" />
                      {selectedDocument.figures || 0} figures
                    </span>
                    <span className={`flex items-center gap-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      <Table className="w-3 h-3" />
                      {selectedDocument.tables || 0} tables
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Content View Tabs */}
            <div className={`border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <div className="flex">
                {[
                  { id: 'figures', label: 'Figures', icon: Image, count: extractedFigures.filter(f => f.documentId === selectedDocument.id).length },
                  { id: 'tables', label: 'Tables', icon: Table, count: extractedTables.filter(t => t.documentId === selectedDocument.id).length },
                  { id: 'content', label: 'Content', icon: FileText, count: 0 }
                ].map(({ id, label, icon: Icon, count }) => (
                  <button
                    key={id}
                    onClick={() => setContentViewMode(id)}
                    className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium transition-colors ${
                      contentViewMode === id
                        ? `border-b-2 border-blue-500 ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`
                        : `${isDarkMode ? 'text-gray-400 hover:text-gray-300' : 'text-gray-500 hover:text-gray-700'}`
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                    {label}
                    {count > 0 && (
                      <span className={`px-1.5 py-0.5 rounded-full text-xs ${
                        contentViewMode === id
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {count}
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>
            
            {/* Content Display */}
            <div className="flex-1 overflow-y-auto">
              {contentViewMode === 'figures' && (
                <div className="p-4 space-y-4">
                  {extractedFigures
                    .filter(figure => figure.documentId === selectedDocument.id)
                    .map((figure) => (
                      <FigureCard key={figure.id} figure={figure} isDarkMode={isDarkMode} />
                    ))}
                  
                  {extractedFigures.filter(f => f.documentId === selectedDocument.id).length === 0 && (
                    <div className="text-center py-8">
                      <Image className={`w-12 h-12 mx-auto mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`} />
                      <h4 className={`font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        No Figures Extracted
                      </h4>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                        Click "Extract Figures" to analyze this document
                      </p>
                    </div>
                  )}
                </div>
              )}

              {contentViewMode === 'tables' && (
                <div className="p-4 space-y-4">
                  {extractedTables
                    .filter(table => table.documentId === selectedDocument.id)
                    .map((table) => (
                      <TableCard key={table.id} table={table} isDarkMode={isDarkMode} />
                    ))}
                  
                  {extractedTables.filter(t => t.documentId === selectedDocument.id).length === 0 && (
                    <div className="text-center py-8">
                      <Table className={`w-12 h-12 mx-auto mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`} />
                      <h4 className={`font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        No Tables Extracted
                      </h4>
                      <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                        Click "Extract Tables" to analyze this document
                      </p>
                    </div>
                  )}
                </div>
              )}

              {contentViewMode === 'content' && (
                <div ref={pdfViewerRef} className={`p-4 h-full flex flex-col items-center justify-center ${isDarkMode ? 'bg-gray-900' : 'bg-gray-100'}`}>
                  {/* LLM Feature: Summarize Document Button */}
                  <div className="mb-4">
                    <button
                      onClick={() => selectedDocument?.content && summarizeDocument(selectedDocument.content, selectedDocument.name)}
                      disabled={!selectedDocument || isGeneratingSummary}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                        isGeneratingSummary
                          ? 'bg-blue-100 text-blue-600 cursor-not-allowed'
                          : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                      }`}
                    >
                      {isGeneratingSummary ? (
                        <>
                          <div className="w-4 h-4 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin"></div>
                          Summarizing...
                        </>
                      ) : (
                        <>
                          <Brain className="w-4 h-4" />
                          Summarize Document ✨
                        </>
                      )}
                    </button>
                  </div>

                  {/* Simulated PDF Viewer */}
                  <div className={`h-full w-full rounded-xl border-2 border-dashed flex flex-col items-center justify-center p-4 text-center ${
                    isDarkMode ? 'border-gray-600 bg-gray-800' : 'border-gray-300 bg-white'
                  }`}>
                    <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-orange-500 rounded-xl mx-auto mb-6 flex items-center justify-center">
                      <FileText className="w-8 h-8 text-white" />
                    </div>
                    <h4 className={`font-semibold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      PDF Viewer (Simulated)
                    </h4>
                    {simulatedPdfView.active ? (
                      <>
                        <p className={`text-sm mb-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Currently viewing: <span className="font-medium">{simulatedPdfView.documentName}</span>
                        </p>
                        <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                          Navigated to page(s): <span className="font-medium text-blue-500">{simulatedPdfView.page}</span>
                        </p>
                        {simulatedPdfView.quote && (
                          <div className={`p-3 rounded-lg border ${isDarkMode ? 'border-gray-700 bg-gray-700' : 'border-gray-200 bg-gray-50'} text-xs italic ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                            "{simulatedPdfView.quote}" (This text would be highlighted)
                          </div>
                        )}
                        <p className={`text-xs mt-3 ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                          Full PDF viewing and highlighting requires a backend service.
                        </p>
                      </>
                    ) : (
                      <p className={`text-sm mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Click a citation in the chat to simulate navigating to its source.
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResearchAssistant;
