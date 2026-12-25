import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  Brain, 
  Zap, 
  Puzzle, 
  Sparkles, 
  Timer, 
  RotateCcw, 
  Award, 
  Play, 
  X, 
  CheckCircle2, 
  AlertCircle,
  HelpCircle,
  Star,
  Heart,
  Trophy,
  Lock,
  Flame,
  ArrowRight,
  Palette,
  Compass,
  Brush,
  Paintbrush,
  Activity,
  Globe2,
  Grid,
  Calculator,
  Layers,
  HelpCircle as QuestionIcon,
  Languages,
  Target,
  Search,
  BookOpen,
  Dices,
  Sparkle,
  PenTool
} from 'lucide-react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faPaintBrush, faPalette, faFutbol, faPuzzlePiece, faLeaf, faBrain,
  faCalculator, faLayerGroup, faSearch, faLanguage, faStar, faBolt,
  faGamepad, faGraduationCap, faMedal, faRobot, faAtom, faFlask,
  faBook, faMusic, faDice, faMicroscope, faGlobe, faChessKnight, faClipboardList
} from '@fortawesome/free-solid-svg-icons';
import PaintModal from './games/PaintModal';
import ColorModal from './games/ColorModal';
import FootballModal from './games/FootballModal';
import PuzzleModal from './games/PuzzleModal';
import ClimateModal from './games/ClimateModal';
import MemoryModal from './games/MemoryModal';
import NotebookModal from './games/NotebookModal';
import { api } from '../services/api';
import { getFavoritesForUser, saveFavoritesForUser } from '../utils/userStorage';

// Custom crisp Soccer Ball icon
const SoccerBallIcon = ({ className = "w-7 h-7 sm:w-10 sm:h-10" }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <polygon points="12 7 8.5 9.5 10 13.5 14 13.5 15.5 9.5" />
    <path d="M12 2v5" />
    <path d="M4.5 9.5 8.5 9.5" />
    <path d="M6 17l4-1.5" />
    <path d="M18 17l-4-1.5" />
    <path d="M19.5 9.5 15.5 9.5" />
  </svg>
);

export default function GamesSection({ currentUser, onUpdateUser, onAddPoints, onRecordGamePlay, externalLaunchGameId, onClearExternalLaunch, onOpenAuth }) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeGameModal, setActiveGameModal] = useState(null); // game object or null
  const [difficulty, setDifficulty] = useState('medium'); // 'easy' | 'medium' | 'hard'
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [timedOut, setTimedOut] = useState(false);
  const [parentBlockNotice, setParentBlockNotice] = useState('');

  const getTimeLimit = (diff) => (diff === 'easy' ? 20 : diff === 'medium' ? 15 : 10);

  // Countdown timer for the 5 quiz games (gk, math, pattern, odd, words)
  useEffect(() => {
    if (!activeGameModal || gameFinished || showFeedback) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimedOut(true);
          setSelectedAnswer(null);
          setShowFeedback(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [activeGameModal, gameFinished, showFeedback, questionIndex, difficulty]);

  // Dedicated Modals
  const [paintOpen, setPaintOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [footballOpen, setFootballOpen] = useState(false);
  const [puzzleOpen, setPuzzleOpen] = useState(false);
  const [climateOpen, setClimateOpen] = useState(false);
  const [memoryOpen, setMemoryOpen] = useState(false);
  const [notebookOpen, setNotebookOpen] = useState(false);

  // Favorites stored per user or guest (strictly separated)
  const [favorites, setFavorites] = useState(() => getFavoritesForUser(currentUser));

  useEffect(() => {
    setFavorites(getFavoritesForUser(currentUser));
  }, [currentUser?.id, currentUser?.student_code, currentUser?.email, currentUser?.favorite_games]);

  const toggleFavorite = (gameId, e) => {
    e.stopPropagation();
    const newFavs = favorites.includes(gameId)
      ? favorites.filter((id) => id !== gameId)
      : [...favorites, gameId];
    setFavorites(newFavs);
    saveFavoritesForUser(currentUser, newFavs);
    if (currentUser) {
      onUpdateUser?.({ ...currentUser, favorite_games: newFavs });
      if (currentUser.id) {
        api.syncFavorites(currentUser.id, newFavs);
      }
    }
  };

  const categories = [
    { id: 'all', label: 'جميع الالعاب' },
    { id: 'fav', label: 'المفضلة' },
    { id: 'creative', label: 'الرسم والتلوين' },
    { id: 'sports', label: 'كورة ورياضة' },
    { id: 'climate', label: 'ابطال المناخ' },
    { id: 'math', label: 'الحساب والرياضيات' },
    { id: 'gk', label: 'ثقافة عامة وعلوم' },
    { id: 'logic', label: 'الغاز وبازل' },
    { id: 'lang', label: 'لغات وكلمات' },
  ];

  // Games list inspired directly by "أجيال AJYAL (2).html" and screenshots
  const gamesList = [
    {
      id: 'notebook',
      title: 'دفتر الملاحظات والمهام الذكي',
      category: 'logic',
      faIcon: faClipboardList,
      accent: 'from-emerald-600 to-teal-700',
      badge: 'ملاحظات + AI',
      customModal: 'notebook'
    },
    {
      id: 'paint',
      title: 'لوحة الرسم الإبداعي',
      category: 'creative',
      faIcon: faPaintBrush,
      accent: 'from-pink-500 to-purple-600',
      badge: 'إبداع وفنون',
      customModal: 'paint'
    },
    {
      id: 'color',
      title: 'تلوين الصور التفاعلية',
      category: 'creative',
      faIcon: faPalette,
      accent: 'from-rose-500 to-amber-600',
      badge: 'تلوين وتركيز',
      customModal: 'color'
    },
    {
      id: 'football',
      title: 'ماتش كورة ضد Theador',
      category: 'sports',
      faIcon: faFutbol,
      accent: 'from-emerald-600 to-green-700',
      badge: 'تحدي رياضي',
      customModal: 'football'
    },
    {
      id: 'puzzle_sliding',
      title: 'البازل بالمربعات',
      category: 'logic',
      faIcon: faPuzzlePiece,
      accent: 'from-amber-500 to-orange-600',
      badge: 'ذكاء وانزلاق',
      customModal: 'puzzle'
    },
    {
      id: 'climate_hero',
      title: 'ابطال المناخ والبيئة',
      category: 'climate',
      faIcon: faLeaf,
      accent: 'from-teal-600 to-emerald-800',
      badge: '10 اسئلة صديق بيئة',
      customModal: 'climate'
    },
    {
      id: 'memory',
      title: 'لعبة الذاكرة',
      category: 'logic',
      faIcon: faBrain,
      accent: 'from-violet-600 to-indigo-700',
      badge: 'تطابق البطاقات',
      customModal: 'memory'
    },
    {
      id: 'gk',
      title: 'ثقافة عامة وذكاء',
      category: 'gk',
      faIcon: faGraduationCap,
      accent: 'from-blue-600 to-indigo-700',
      badge: 'ثقافة وعلوم',
      questions: {
        easy: [
          { q: 'ما هي عاصمة جمهورية مصر العربية؟', options: ['الإسكندرية', 'القاهرة', 'أسوان', 'الجيزة'], correct: 1, exp: 'القاهرة هي العاصمة الإدارية والتاريخية لمصر ' },
          { q: 'كم عدد كواكب المجموعة الشمسية؟', options: ['7', '8', '9', '10'], correct: 1, exp: 'عدد كواكب المجموعة الشمسية 8 كواكب بعد تصنيف بلوتو ككوكب قزم ' },
          { q: 'أي حيوان يُلقب بسفينة الصحراء؟', options: ['الحصان', 'الجمل', 'الفيل', 'الزرافة'], correct: 1, exp: 'الجمل لقدرته المذهلة على تحمل العطش في الصحراء ' },
          { q: 'ما لون السماء الصافية في النهار؟', options: ['أحمر', 'أخضر', 'أزرق', 'أصفر'], correct: 2, exp: 'اللون الأزرق ناتج عن تشتت ضوء الشمس في الغلاف الجوي ️' },
          { q: 'كم عدد أيام الأسبوع؟', options: ['5', '6', '7', '8'], correct: 2, exp: 'الأسبوع يتكون من 7 أيام تبدأ من السبت حتى الجمعة ' },
          { q: 'ما هو العضو المسؤول عن ضخ الدم في جسم الإنسان؟', options: ['المعدة', 'القلب', 'الرئة', 'الكبد'], correct: 1, exp: 'القلب يضخ الدم المحمل بالأكسجين لجميع خلايا الجسم ️' },
          { q: 'ما اسم أطول نهر في العالم الذي يمر بمصر؟', options: ['نهر النيل', 'نهر الأمازون', 'نهر دجلة', 'نهر الفرات'], correct: 0, exp: 'نهر النيل هو شريان الحياة في مصر ' },
          { q: 'ما الغاز الذي تتنفسه الكائنات الحية للبقاء؟', options: ['النيتروجين', 'الأكسجين', 'ثاني أكسيد الكربون', 'الهيليوم'], correct: 1, exp: 'الأكسجين ضروري لعملية التنفس وإنتاج الطاقة ' },
          { q: 'كم عدد فصول السنة؟', options: ['2', '3', '4', '5'], correct: 2, exp: 'فصول السنة الأربعة هي: الصيف، الخريف، الشتاء، والربيع ' },
          { q: 'ما أكبر محيطات كوكب الأرض؟', options: ['المحيط الأطلسي', 'المحيط الهادي', 'المحيط الهندي', 'المحيط المتجمد'], correct: 1, exp: 'المحيط الهادي هو أكبر وأعمق محيط على الأرض ' },
        ],
        medium: [
          { q: 'من هو مؤسس علم الجبر في الرياضيات؟', options: ['ابن سينا', 'الخوارزمي', 'ابن الهيثم', 'البيروني'], correct: 1, exp: 'العالم المسلم محمد بن موسى الخوارزمي ' },
          { q: 'ما هي عاصمة إيطاليا؟', options: ['ميلانو', 'روما', 'البندقية', 'فلورنسا'], correct: 1, exp: 'روما هي عاصمة إيطاليا ومركز الحضارة الرومانية القديمة ' },
          { q: 'ما هو أسرع حيوان بري على وجه الأرض؟', options: ['الفهد الصياد', 'الأسد', 'الغزال', 'الحصان'], correct: 0, exp: 'الفهد الصياد (الشيتا) تصل سرعته لأكثر من 100 كم/ساعة ' },
          { q: 'كم عدد عظام جسم الإنسان البالغ تقريباً؟', options: ['150', '206', '300', '250'], correct: 1, exp: 'يتكون الهيكل العظمي للإنسان البالغ من 206 عظمة ' },
          { q: 'ما هو المعدن السائل الوحيد في درجة حرارة الغرفة؟', options: ['الحديد', 'الزئبق', 'النحاس', 'الفضة'], correct: 1, exp: 'الزئبق معدن فلزي سائل في درجات الحرارة المعتادة ️' },
          { q: 'ما هي أكبر قارة من حيث المساحة والسكان؟', options: ['أفريقيا', 'آسيا', 'أوروبا', 'أمريكا الشمالية'], correct: 1, exp: 'قارة آسيا هي الأكبر مساحة وتضم أكثر من نصف سكان الأرض ' },
          { q: 'ما الغاز الأكثر وفرة في الغلاف الجوي للأرض؟', options: ['الأكسجين', 'النيتروجين', 'الهيدروجين', 'الكربون'], correct: 1, exp: 'غاز النيتروجين يمثل حوالي 78% من هواء الغلاف الجوي ' },
          { q: 'أين تقع أهرامات الجيزة العظيمة؟', options: ['في السودان', 'في مصر', 'في العراق', 'في اليونان'], correct: 1, exp: 'الأهرامات من عجائب الدنيا السبع في محافظة الجيزة بمصر ' },
          { q: 'ما هي وحدة قياس القوة في الفيزياء؟', options: ['الجول', 'النيوتن', 'الواط', 'الأمبير'], correct: 1, exp: 'النيوتن سميت تيمناً بالعالم إسحاق نيوتن ' },
          { q: 'ما هو الكوكب الذي يُعرف بالكوكب الأحمر؟', options: ['الزهرة', 'المريخ', 'المشتري', 'عطارد'], correct: 1, exp: 'المريخ بسبب أكسيد الحديد (الصدأ) المغطي لسطحه ' },
        ],
        hard: [
          { q: 'ما هو أصغر عنصر في الجدول الدوري من حيث الوزن الذري؟', options: ['الهيدروجين', 'الهيليوم', 'الليثيوم', 'الكربون'], correct: 0, exp: 'الهيدروجين ذرة تحتوي على بروتون وإلكترون واحد فقط ' },
          { q: 'في أي عام هبط أول إنسان على سطح القمر (أبولو 11)؟', options: ['1965', '1969', '1972', '1959'], correct: 1, exp: 'في يوليو 1969 خطى نيل أرمسترونغ أول خطوة على القمر ' },
          { q: 'ما هو الإنزيم الرئيسي المسؤول عن هضم النشويات في الفم؟', options: ['الببسين', 'الأميليز', 'الليباز', 'التربسين'], correct: 1, exp: 'اللعاب يحتوي على الأميليز الذي يحول النشويات لسكريات ' },
          { q: 'ما هي عاصمة أستراليا الفيدرالية؟', options: ['سيدني', 'كانبرا', 'ملبورن', 'بيرث'], correct: 1, exp: 'كانبرا هي العاصمة السياسية وليست سيدني ' },
          { q: 'كم تبلغ سرعة الضوء في الفراغ تقريباً؟', options: ['300,000 كم/ث', '150,000 كم/ث', '1,000,000 كم/ث', '50,000 كم/ث'], correct: 0, exp: 'الضوء يقطع حوالي 300 ألف كيلومتر في الثانية الواحدة ' },
          { q: 'من هو العالم العربي الذي يُلقب بأبي البصريات ومخترع القمرة؟', options: ['ابن الهيثم', 'ابن رشد', 'الرازي', 'جابر بن حيان'], correct: 0, exp: 'الحسن بن الهيثم وضع أسس علم البصريات والكاميرا ' },
          { q: 'ما هي الدولة التي تمتلك أكبر عدد من الأهرامات في العالم؟', options: ['مصر', 'السودان', 'المكسيك', 'بيرو'], correct: 1, exp: 'السودان بها أكثر من 200 هرم نوبي، بينما مصر بها أضخم الأهرامات حجماً ️' },
          { q: 'ما هي العملة الرسمية لدولة اليابان؟', options: ['اليوان', 'الين', 'الوون', 'الرينغيت'], correct: 1, exp: 'الين الياباني (JPY) هو العملة الرسمية ' },
          { q: 'كم عدد الصمامات الرئيسية في قلب الإنسان؟', options: ['2', '3', '4', '5'], correct: 2, exp: 'الصمامات الأربعة: التاجي، ثلاثي الشرف، الأورطي، والرئوي ️' },
          { q: 'ما هو أصلب مركب طبيعي موجود على سطح الأرض؟', options: ['الجرانيت', 'الماس', 'التيتانيوم', 'الكوارتز'], correct: 1, exp: 'الماس هو أصلب مادة طبيعية وتتكون من ذرات الكربون النقي ' },
        ]
      }
    },
    {
      id: 'math',
      title: 'الحساب السريع',
      category: 'math',
      faIcon: faCalculator,
      accent: 'from-amber-500 to-orange-600',
      badge: 'سرعة وبديهة',
      questions: {
        easy: [
          { q: 'ما حاصل جمع: 5 + 7 ؟', options: ['11', '12', '13', '14'], correct: 1, exp: '5 + 7 = 12 ' },
          { q: 'ما ناتج: 15 - 6 ؟', options: ['8', '9', '10', '11'], correct: 1, exp: '15 - 6 = 9 ' },
          { q: 'ما ناتج ضرب: 3 × 4 ؟', options: ['10', '12', '14', '16'], correct: 1, exp: '3 × 4 = 12 ' },
          { q: 'ما نصف العدد 20؟', options: ['5', '8', '10', '12'], correct: 2, exp: '20 ÷ 2 = 10 ' },
          { q: 'ما حاصل جمع: 10 + 25 ؟', options: ['30', '35', '40', '45'], correct: 1, exp: '10 + 25 = 35 ' },
          { q: 'ما ناتج: 4 × 5 ؟', options: ['15', '20', '25', '30'], correct: 1, exp: '4 × 5 = 20 ' },
          { q: 'إذا كان معك 10 جنيهات واشتريت قلماً بـ 4 جنيهات، كم يتبقى معك؟', options: ['4 جنيه', '5 جنيه', '6 جنيه', '7 جنيه'], correct: 2, exp: '10 - 4 = 6 جنيهات ' },
          { q: 'ما العدد التالي في النمط: 2، 4، 6، 8، ...؟', options: ['9', '10', '11', '12'], correct: 1, exp: 'الزيادة بمقدار 2 في كل مرة ' },
          { q: 'ما ناتج: 18 ÷ 2 ؟', options: ['7', '8', '9', '10'], correct: 2, exp: '18 ÷ 2 = 9 ' },
          { q: 'ما ضعف العدد 15؟', options: ['25', '30', '35', '40'], correct: 1, exp: '15 × 2 = 30 ' },
        ],
        medium: [
          { q: 'ما ناتج: 12 × 12 ؟', options: ['124', '144', '164', '140'], correct: 1, exp: '12 × 12 = 144 ' },
          { q: 'ما ناتج: 150 ÷ 5 ؟', options: ['25', '30', '35', '40'], correct: 1, exp: '150 ÷ 5 = 30 ' },
          { q: 'ما قيمة 25% من العدد 200؟', options: ['25', '50', '75', '100'], correct: 1, exp: 'ربع الـ 200 يساوي 50 ' },
          { q: 'حل المعادلة: س + 15 = 40، ما قيمة س؟', options: ['20', '25', '30', '35'], correct: 1, exp: 'س = 40 - 15 = 25 ' },
          { q: 'ما مساحة مستطيل طوله 8 سم وعرضه 5 سم؟', options: ['13 سم²', '26 سم²', '40 سم²', '45 سم²'], correct: 2, exp: 'المساحة = الطول × العرض = 8 × 5 = 40 سم² ' },
          { q: 'ما ناتج: 9 × 8 ؟', options: ['63', '72', '81', '74'], correct: 1, exp: '9 × 8 = 72 ' },
          { q: 'ما الجذر التربيعي للعدد 81؟', options: ['7', '8', '9', '10'], correct: 2, exp: '9 × 9 = 81 ' },
          { q: 'ما ناتج: 75 + 125 ؟', options: ['180', '190', '200', '210'], correct: 2, exp: '75 + 125 = 200 ' },
          { q: 'كم دقيقة في 3 ساعات ونصف؟', options: ['180 دقيقة', '200 دقيقة', '210 دقيقة', '240 دقيقة'], correct: 2, exp: '(3 × 60) + 30 = 180 + 30 = 210 دقيقة ⏰' },
          { q: 'ما ناتج: 14 × 5 ؟', options: ['60', '70', '80', '75'], correct: 1, exp: '14 × 5 = 70 ' },
        ],
        hard: [
          { q: 'ما ناتج: 15² (15 أس 2)؟', options: ['205', '225', '245', '215'], correct: 1, exp: '15 × 15 = 225 ' },
          { q: 'ما قيمة س في المعادلة: 3س - 7 = 20؟', options: ['7', '8', '9', '10'], correct: 2, exp: '3س = 27 ومنها س = 9 ' },
          { q: 'ما محيط دائرة نصف قطرها 7 سم (ط = 22/7)؟', options: ['22 سم', '44 سم', '88 سم', '154 سم'], correct: 1, exp: 'المحيط = 2 × ط × نق = 2 × (22/7) × 7 = 44 سم ⭕' },
          { q: 'إذا كان ثمن 4 كتب هو 120 جنيهاً، فكم ثمن 7 كتب؟', options: ['180 جنيه', '210 جنيه', '240 جنيه', '200 جنيه'], correct: 1, exp: 'ثمن الكتاب = 30 جنيه، إذاً 7 × 30 = 210 جنيهات ' },
          { q: 'ما ناتج ضرب: 25 × 24 ؟', options: ['550', '600', '650', '500'], correct: 1, exp: '25 × 24 = 600 ' },
          { q: 'ما وسيط الأعداد التالية: 3، 5، 7، 9، 11؟', options: ['5', '7', '8', '9'], correct: 1, exp: 'الوسيط هو القيمة التي تتوسط الأعداد المرتبة وهي 7 ' },
          { q: 'ما قيمة 15% من 400؟', options: ['40', '50', '60', '70'], correct: 2, exp: '400 × 0.15 = 60 ' },
          { q: 'ما ناتج: 2⁵ (2 أس 5)؟', options: ['16', '32', '64', '25'], correct: 1, exp: '2 × 2 × 2 × 2 × 2 = 32 ' },
          { q: 'ما مساحة مثلث قاعدته 10 سم وارتفاعه 6 سم؟', options: ['60 سم²', '30 سم²', '15 سم²', '20 سم²'], correct: 1, exp: 'المساحة = نصف القاعدة × الارتفاع = 0.5 × 10 × 6 = 30 سم² ' },
          { q: 'سيارة تسير بسرعة 90 كم/س، كم تقطع في ساعتين وثلث؟', options: ['180 كم', '200 كم', '210 كم', '225 كم'], correct: 2, exp: '90 × (7/3) = 210 كم ' },
        ]
      }
    },
    {
      id: 'pattern',
      title: 'أكمل النمط',
      category: 'logic',
      faIcon: faLayerGroup,
      accent: 'from-emerald-600 to-teal-700',
      badge: 'ذكاء ومنطق',
      questions: {
        easy: [
          { q: 'أكمل النمط اللوني: أحمر، أزرق، أحمر، أزرق ... ؟', options: ['أخضر', 'أحمر', 'أزرق', 'أصفر'], correct: 1, exp: 'النمط يتناوب بين الأحمر والأزرق' },
          { q: 'أكمل تسلسل الأرقام: 5، 10، 15، 20، ... ؟', options: ['22', '25', '30', '35'], correct: 1, exp: 'زيادة 5 في كل خطوة' },
          { q: 'أكمل النمط: شمس، قمر، شمس، قمر ... ؟', options: ['سحاب', 'شمس', 'قمر', 'نجمة'], correct: 1, exp: 'النمط يتكرر: شمس ثم قمر' },
          { q: 'أكمل التسلسل: 10، 20، 30، 40، ... ؟', options: ['45', '50', '60', '55'], correct: 1, exp: 'العد بالعشرات: 50' },
          { q: 'أكمل الشكل: ▲ ▼ ▲ ▼ ... ؟', options: ['◄', '▲', '▼', '►'], correct: 1, exp: 'مثلث لأعلى ثم مثلث لأسفل ▲' },
          { q: 'أكمل الحروف: أ، ب، ت، ث، ... ؟', options: ['ح', 'ج', 'خ', 'د'], correct: 1, exp: 'حرف الجيم بعد الثاء مباشرة' },
          { q: 'أكمل النمط: 1، 3، 5، 7، ... ؟', options: ['8', '9', '10', '11'], correct: 1, exp: 'تسلسل الأعداد الفردية المتتالية: 9' },
          { q: 'أكمل النمط: مربع، دائرة، مربع، دائرة ... ؟', options: ['مثلث', 'مربع', 'دائرة', 'نجمة'], correct: 1, exp: 'النمط يتكرر بين المربع والدائرة' },
          { q: 'أكمل التناقص: 10، 8، 6، 4، ... ؟', options: ['3', '2', '1', '0'], correct: 1, exp: 'طرح 2 في كل خطوة: 2' },
          { q: 'أكمل الاتجاه: أعلى، يمين، أسفل، يسار، أعلى ... ؟', options: ['أسفل', 'يمين', 'يسار', 'أعلى'], correct: 1, exp: 'دوران في اتجاه عقارب الساعة: الاتجاه التالي يمين' },
        ],
        medium: [
          { q: 'أكمل التسلسل: 2، 4، 8، 16، ... ؟', options: ['24', '32', '30', '36'], correct: 1, exp: 'مضاعفة العدد السابق (الضرب في 2): 16 × 2 = 32 ' },
          { q: 'أكمل النمط: 1، 4، 9، 16، ... ؟', options: ['20', '25', '30', '36'], correct: 1, exp: 'مربعات الأعداد (1²، 2²، 3²، 4²، 5² = 25) ' },
          { q: 'أكمل النمط: 3، 6، 12، 24، ... ؟', options: ['36', '48', '40', '50'], correct: 1, exp: 'الضرب في 2 في كل خطوة: 24 × 2 = 48 ' },
          { q: 'أكمل التسلسل: 100، 90، 81، 73، ... ؟', options: ['66', '65', '64', '63'], correct: 0, exp: 'طرح متزايد: (-10، -9، -8، -7 فتصبح 73 - 7 = 66) ' },
          { q: 'أكمل النمط: A1, B2, C3, D4, ... ؟', options: ['E6', 'E5', 'F5', 'D5'], correct: 1, exp: 'الحرف الخامس مع الرقم 5: E5 ' },
          { q: 'أكمل التسلسل: 1، 1، 2، 3، 5، 8، ... ؟', options: ['11', '13', '15', '12'], correct: 1, exp: 'متتالية فيبوناتشي: جمع كل عددين سابقين (5 + 8 = 13) ' },
          { q: 'أكمل النمط: 2، 6، 18، 54، ... ؟', options: ['108', '162', '150', '144'], correct: 1, exp: 'الضرب في 3: 54 × 3 = 162 ' },
          { q: 'أكمل النمط بالساعات: 3، 5، 7 ... ؟', options: ['9', '8', '10', '11'], correct: 0, exp: 'زيادة ساعتين في كل خطوة (الساعة التاسعة)' },
          { q: 'أكمل النمط: 50، 45، 40، 35، ... ؟', options: ['25', '30', '20', '15'], correct: 1, exp: 'طرح 5 في كل مرة: 30 ' },
          { q: 'أكمل التسلسل: 4، 9، 19، 39، ... ؟', options: ['69', '79', '89', '59'], correct: 1, exp: 'الضرب في 2 ثم إضافة 1: (39 × 2) + 1 = 78 + 1 = 79 ' },
        ],
        hard: [
          { q: 'أكمل النمط: 2، 3، 5، 7، 11، 13، ... ؟', options: ['15', '17', '19', '16'], correct: 1, exp: 'تسلسل الأعداد الأولية المتتالية: العدد التالي هو 17 ' },
          { q: 'أكمل التسلسل: 1، 8، 27، 64، ... ؟', options: ['100', '125', '150', '216'], correct: 1, exp: 'مكعبات الأعداد (1³، 2³، 3³، 4³، 5³ = 125) ' },
          { q: 'أكمل النمط: 7، 10، 8، 11، 9، 12، ... ؟', options: ['10', '13', '11', '14'], correct: 0, exp: 'نمط متداخل: (+3 ثم -2)، إذاً 12 - 2 = 10 ' },
          { q: 'أكمل النمط: 2، 6، 12، 20، 30، ... ؟', options: ['40', '42', '44', '46'], correct: 1, exp: 'حاصل ضرب عددين متتاليين (6×7 = 42) ' },
          { q: 'أكمل التسلسل: 1/2، 1/4، 1/8، 1/16، ... ؟', options: ['1/20', '1/32', '1/24', '1/64'], correct: 1, exp: 'القسمة على 2 في كل خطوة: 1/32 ' },
          { q: 'أكمل النمط: 3، 5، 9، 17، 33، ... ؟', options: ['64', '65', '66', '67'], correct: 1, exp: 'الزيادة تتضاعف (+2, +4, +8, +16, +32 فتكون 65) ' },
          { q: 'أكمل النمط: 99، 92، 86، 81، 77، ... ؟', options: ['72', '74', '75', '73'], correct: 1, exp: 'طرح متناقص: 77 - 3 = 74 ' },
          { q: 'أكمل التسلسل: 0، 3، 8، 15، 24، 35، ... ؟', options: ['46', '48', '50', '52'], correct: 1, exp: 'صيغة n² - 1: للرقم 7 تكون 48 ' },
          { q: 'أكمل النمط: 1، 2، 6، 24، 120، ... ؟', options: ['240', '720', '600', '540'], correct: 1, exp: 'مضروب الأعداد (Factorial): 120 × 6 = 720 ' },
          { q: 'أكمل النمط: 81، 27، 9، 3، ... ؟', options: ['0', '1', '2', '1/3'], correct: 1, exp: 'القسمة على 3 في كل خطوة: 3 ÷ 3 = 1 ' },
        ]
      }
    },
    {
      id: 'odd',
      title: 'الغريب بينهم',
      category: 'logic',
      faIcon: faSearch,
      accent: 'from-purple-600 to-pink-600',
      badge: 'قوة الملاحظة',
      questions: {
        easy: [
          { q: 'ما الكلمة المختلفة بين الكلمات التالية؟', options: ['تفاح', 'موز', 'خيار', 'برتقال'], correct: 2, exp: 'الخيار من الخضروات بينما الباقي فواكه ' },
          { q: 'ما الشيء المختلف بين العناصر التالية؟', options: ['سيارة', 'طائرة', 'قطار', 'عصفور'], correct: 3, exp: 'العصفور كائن حي طائر بينما الباقي وسائل مواصلات ' },
          { q: 'ما الكلمة الشاذة في المجموعة؟', options: ['مربع', 'دائرة', 'مثلث', 'كتاب'], correct: 3, exp: 'الكتاب أداة بينما البقية أشكال هندسية ' },
          { q: 'اختر الحيوان المختلف:', options: ['الأسد', 'النمر', 'الفهد', 'الأرنب'], correct: 3, exp: 'الأرنب حيوان أليف وعاشب بينما البقية مفترسات ' },
          { q: 'أي من الكلمات التالية لا ينتمي لمجموعة الألوان؟', options: ['أزرق', 'أخضر', 'سريع', 'أصفر'], correct: 2, exp: 'سريع صفة حركية وليست لوناً ' },
          { q: 'اختر العضو المختلف في حواس الإنسان:', options: ['العين', 'الأذن', 'الأنف', 'الحذاء'], correct: 3, exp: 'الحذاء جماد ليس من حواس الإنسان ' },
          { q: 'أي من الكلمات التالية تختلف في نوعها؟', options: ['شمس', 'قمر', 'نجم', 'طاولة'], correct: 3, exp: 'الطاولة أثاث منزلي بينما البقية أجرام سماوية ' },
          { q: 'ما الكلمة المختلفة؟', options: ['حليب', 'عصير', 'ماء', 'خبز'], correct: 3, exp: 'الخبز طعام صلب بينما البقية مشروبات وسوائل ' },
          { q: 'اختر وسيلة النقل المختلفة:', options: ['سفينة', 'قارب', 'غواصة', 'دراجة'], correct: 3, exp: 'الدراجة وسيلة برية بينما البقية وسائل بحرية ' },
          { q: 'أي من الأعداد التالية مختلف في نوعه؟', options: ['2', '4', '6', '7'], correct: 3, exp: 'العدد 7 فردي بينما الأعداد الأخرى زوجية ' },
        ],
        medium: [
          { q: 'ما الكلمة الشاذة جغرافياً؟', options: ['مصر', 'السودان', 'المغرب', 'فرنسا'], correct: 3, exp: 'فرنسا دولة أوروبية بينما البقية دول عربية أفريقية ' },
          { q: 'ما الكوكب المختلف في المجموعة؟', options: ['عطارد', 'الزهرة', 'الأرض', 'القمر'], correct: 3, exp: 'القمر تابع فضائي (قمر طبيعي) وليس كوكباً ' },
          { q: 'ما العنصر المختلف علمياً؟', options: ['الذهب', 'الفضة', 'النحاس', 'الخشب'], correct: 3, exp: 'الخشب مادة عازلة غير فلزية بينما الباقي معادن موصلة ' },
          { q: 'أي من الكلمات التالية ليست لغة برمجة؟', options: ['بايثون', 'جافا', 'فوتوشوب', 'C++'], correct: 2, exp: 'الفوتوشوب برنامج تصميم جرافيكي وليس لغة برمجة ' },
          { q: 'ما الكلمة المختلفة نحوياً؟', options: ['كتبَ', 'قرأَ', 'جلسَ', 'مدرسة'], correct: 3, exp: 'مدرسة اسم بينما الكلمات الأخرى أفعال ماضية ' },
          { q: 'اختر الغريب بين هذه العواصم:', options: ['القاهرة', 'الرياض', 'دبي', 'الدوحة'], correct: 2, exp: 'عاصمة الإمارات هي أبوظبي وليس دبي ️' },
          { q: 'ما الحيوان المختلف بيئياً؟', options: ['الدلفين', 'الحوت', 'القرش', 'الفقمة'], correct: 2, exp: 'القرش سمكة غضروفية بينما البقية ثدييات بحرية تتنفس بالرئات ' },
          { q: 'ما الوحدة الفيزيائية المختلفة؟', options: ['المتر', 'الكيلوجرام', 'السنتيمتر', 'الميل'], correct: 1, exp: 'الكيلوجرام وحدة كتلة بينما البقية وحدات قياس أطوال ️' },
          { q: 'أي من الآتي لا يُعتبر من مصادر الطاقة المتجددة؟', options: ['الشمسية', 'الرياح', 'الفحم الحجري', 'الكهرومائية'], correct: 2, exp: 'الفحم الحجري وقود أحفوري غير متجدد ويلوث البيئة ' },
          { q: 'ما الغاز المختلف عن البقية؟', options: ['الهيدروجين', 'الهيليوم', 'الأكسجين', 'النيتروجين'], correct: 1, exp: 'الهيليوم غاز نبيل خامل بينما البقية عناصر نشطة كيميائياً ' },
        ],
        hard: [
          { q: 'ما الدولة التي لا تطل على البحر الأبيض المتوسط؟', options: ['إسبانيا', 'إيطاليا', 'اليونان', 'البرتغال'], correct: 3, exp: 'البرتغال تطل على المحيط الأطلسي فقط ولا تطل على البحر المتوسط ' },
          { q: 'ما الفيتامين المختلف في طريقة ذوبانه في الجسم؟', options: ['فيتامين A', 'فيتامين D', 'فيتامين C', 'فيتامين K'], correct: 2, exp: 'فيتامين C يذوب في الماء بينما (A, D, E, K) تذوب في الدهون ' },
          { q: 'ما المركب المختلف كيميائياً؟', options: ['NaCl (ملح الطعام)', 'H2O (الماء)', 'CO2 (ثاني أكسيد الكربون)', 'Fe (الحديد)'], correct: 3, exp: 'الحديد Fe عنصر نقي وليس مركباً كيميائياً ' },
          { q: 'اختر الكلمة المختلفة أدبياً ولغوياً:', options: ['المتنبي', 'أحمد شوقي', 'حافظ إبراهيم', 'نجيب محفوظ'], correct: 3, exp: 'نجيب محفوظ روائي وكاتب نثري بينما البقية شعراء ' },
          { q: 'ما البروتين المختلف في مكانه الطبيعي؟', options: ['الهيموجلوبين', 'الكولاجين', 'الألبومين', 'الإنسولين'], correct: 3, exp: 'الإنسولين هرمون بروتيني يُفرز من البنكرياس للدم ' },
          { q: 'ما البحيرة التي تختلف جغرافياً؟', options: ['بحيرة ناصر', 'بحيرة قارون', 'بحيرة البرلس', 'بحيرة فيكتوريا'], correct: 3, exp: 'بحيرة فيكتوريا تقع في وسط أفريقيا بينما البقية في مصر ' },
          { q: 'ما المقياس المختلف في استخدامه؟', options: ['مقياس ريختر', 'مقياس ميركالي', 'مقياس كلفن', 'مقياس العزم الزلزالي'], correct: 2, exp: 'كلفن يقيس درجات الحرارة بينما البقية تقيس الزلازل والهزات ️' },
          { q: 'أي من الكلمات التالية تختلف في نوع الهمزة؟', options: ['إكرام', 'إحسان', 'استغفار', 'إتقان'], correct: 2, exp: 'استغفار همزة وصل (مصدر سداسي) بينما البقية همزات قطع ' },
          { q: 'ما العضو الذي لا ينتمي للجهاز الهضمي؟', options: ['المريء', 'البنكرياس', 'الحالب', 'الكبد'], correct: 2, exp: 'الحالب جزء من الجهاز البولي وليس الهضمي ' },
          { q: 'ما الإشعاع الكهرومغناطيسي المختلف؟', options: ['أشعة ألفا', 'أشعة جاما', 'الأشعة السينية', 'الضوء المرئي'], correct: 0, exp: 'أشعة ألفا جسيمات نووية وليست موجات كهرومغناطيسية ️' },
        ]
      }
    },
    {
      id: 'words',
      title: 'معجم الكلمات واللغات',
      category: 'lang',
      faIcon: faLanguage,
      accent: 'from-emerald-700 to-green-800',
      badge: 'لغات وفصاحة',
      questions: {
        easy: [
          { q: 'ما معنى كلمة "كتاب" باللغة الإنجليزية؟', options: ['Pen', 'Book', 'Door', 'Car'], correct: 1, exp: 'Book تعني كتاب ' },
          { q: 'ما مضاد كلمة "كبير"؟', options: ['طويل', 'صغير', 'سريع', 'واسع'], correct: 1, exp: 'مضاد كبير هو صغير ' },
          { q: 'ما مرادف كلمة "سعيد" في اللغة العربية؟', options: ['فرحان / مسرور', 'حزين', 'غاضب', 'تعبان'], correct: 0, exp: 'سعيد تعني فرح ومستبشر ومسرور ' },
          { q: 'ما جمع كلمة "قلم"؟', options: ['أقلام', 'قلمات', 'أقالمة', 'قلمون'], correct: 0, exp: 'جمع تكسير: أقلام ️' },
          { q: 'كيف نقول "شكراً" باللغة الإنجليزية؟', options: ['Hello', 'Thank you', 'Goodbye', 'Please'], correct: 1, exp: 'Thank you تعني شكراً لك ' },
          { q: 'ما مفرد كلمة "أشجار"؟', options: ['شجرة', 'شجيرات', 'شجر', 'شجارة'], correct: 0, exp: 'مفرد أشجار هو شجرة ' },
          { q: 'ما معنى "Bonjour" بالفرنسية؟', options: ['مساء الخير', 'صباح الخير / مرحباً', 'مع السلامة', 'تصبح على خير'], correct: 1, exp: 'Bonjour هي تحية الصباح بالفرنسية ' },
          { q: 'ما مضاد كلمة "نور"؟', options: ['شمس', 'ظلام', 'نهار', 'ضوء'], correct: 1, exp: 'مضاد النور هو الظلام ' },
          { q: 'ما هي لغة الضاد؟', options: ['اللغة الإنجليزية', 'اللغة العربية', 'اللغة الفرنسية', 'اللغة الصينية'], correct: 1, exp: 'اللغة العربية لأنها الوحيدة التي تحتوي على حرف الضاد بفصاحة ' },
          { q: 'ما مؤنث كلمة "طالب"؟', options: ['طالبات', 'طالبة', 'طبيبة', 'معلمة'], correct: 1, exp: 'طالبة بإضافة تاء التأنيث المربوطة ‍' },
        ],
        medium: [
          { q: 'ما معنى كلمة "Apple" باللغة العربية؟', options: ['برتقال', 'تفاحة', 'موز', 'عنب'], correct: 1, exp: 'Apple تعني تفاحة ' },
          { q: 'ما جمع كلمة "طريق"؟', options: ['طرقات', 'طرق', 'أطرقة', 'طوارق'], correct: 1, exp: 'جمع طريق هو طرق ️' },
          { q: 'ما مرادف كلمة "الشجاعة"؟', options: ['الخوف', 'الإقدام والجسارة', 'الهروب', 'التردد'], correct: 1, exp: 'الشجاعة تعني الجسارة والبسالة والإقدام ' },
          { q: 'ما معنى كلمة "Merci" بالفرنسية؟', options: ['أهلاً', 'شكراً', 'عفواً', 'نعم'], correct: 1, exp: 'Merci تعني شكراً باللغة الفرنسية ' },
          { q: 'ما مضاد كلمة "الأمانة"؟', options: ['الصدق', 'الخيانة', 'الكرم', 'الشجاعة'], correct: 1, exp: 'مضاد الأمانة هو الخيانة والغدر ' },
          { q: 'ما مفرد كلمة "علماء"؟', options: ['معلم', 'عالم', 'علامة', 'تعليم'], correct: 1, exp: 'مفرد علماء هو عالم ' },
          { q: 'ما معنى كلمة "Friend" بالإنجليزية؟', options: ['عدو', 'صديق', 'جار', 'معلم'], correct: 1, exp: 'Friend تعني صديق ' },
          { q: 'ما هو أصل الكلمة (الجذر اللغوي) لكلمة "مكتبة"؟', options: ['كَتَبَ', 'مَكَتَ', 'كَبَتَ', 'تَبَكَ'], correct: 0, exp: 'الجذر الثلاثي هو (ك - ت - ب) ' },
          { q: 'ما معنى "Guten Tag" بالألمانية؟', options: ['طاب يومك / مرحباً', 'مع السلامة', 'تصبح على خير', 'شكراً'], correct: 0, exp: 'تحية النهار الكلاسيكية بالألمانية ' },
          { q: 'ما جمع كلمة "قلب"؟', options: ['قلوب', 'أقلاب', 'قالبات', 'قوالب'], correct: 0, exp: 'جمع قلب هو قلوب ️' },
        ],
        hard: [
          { q: 'ما جمع كلمة "حليب" في معجم لسان العرب؟', options: ['أحلبة', 'أحلباء', 'لا جمع لها من لفظها (اسم جنس)', 'حلبان'], correct: 2, exp: 'الحليب اسم جنس إفرادي يدل على القليل والكثير ولا يجمع من لفظه ' },
          { q: 'ما مرادف كلمة "العسجد" في الشعر العربي القديم؟', options: ['الفضة', 'الذهب', 'اللؤلؤ', 'الياقوت'], correct: 1, exp: 'العسجد هو الذهب الخالص البراق ' },
          { q: 'ما مضاد كلمة "الريب" في قوله تعالى (لا ريب فيه)؟', options: ['اليقين والاطمئنان', 'الشك', 'الظن', 'الوهم'], correct: 0, exp: 'الريب هو الشك ومضاده اليقين القطعي ' },
          { q: 'ما معنى كلمة "Ephemeral" في الإنجليزية المتقدمة؟', options: ['دائم للأبد', 'سريع الزوال ومؤقت', 'ضخم جداً', 'غالي الثمن'], correct: 1, exp: 'تعني عابر أو سريع الزوال والانتهاء ' },
          { q: 'ما مفرد كلمة "أبابيل" في قوله تعالى (طيراً أبابيل)؟', options: ['إبّيل أو إبّالة (جماعات متتابعة)', 'بابل', 'طائر', 'إبل'], correct: 0, exp: 'أبابيل تعني جماعات وزمر متتابعة متفرقة ️' },
          { q: 'ما جمع كلمة "امرأة" من غير لفظها؟', options: ['نساء', 'امرآت', 'مروءات', 'إناث'], correct: 0, exp: 'تجمع على (نساء) من غير لفظها ' },
          { q: 'ما معنى كلمة "السؤدد" في معاجم اللغة؟', options: ['السيادة والشرف والمجد', 'السواد الشديد', 'الحزن', 'الضعف'], correct: 0, exp: 'السؤدد هو المجد والشرف والمكانة الرفيعة ' },
          { q: 'ما هي أطول كلمة في القرآن الكريم رسماً ولفظاً؟', options: ['فأسقيناكموه', 'أنلزمكموها', 'فسيكفيكهم', 'والمستغفرين'], correct: 0, exp: '"فَأَسْقَيْنَاكُمُوهُ" في سورة الحجر وتتكون من 11 حرفاً ' },
          { q: 'ما مرادف كلمة "الفريد"؟', options: ['النادر الذي لا مثيل له', 'المتواضع', 'السريع', 'القريب'], correct: 0, exp: 'الفريد هو النادر المتفرد الذي لا نظير له ' },
          { q: 'ما هو مثنى كلمة "عصا"؟', options: ['عصوان', 'عصيان', 'عصاتان', 'عصاوات'], correct: 0, exp: 'تقلب الألف واواً لأن أصلها واو: عصوان ' },
        ]
      }
    }
  ];

  // Filtered games
  const filteredGames = gamesList.filter(g => {
    if (selectedCategory === 'all') return true;
    if (selectedCategory === 'fav') return favorites.includes(g.id);
    return g.category === selectedCategory;
  });

  // Launch handler
  const handleLaunchGame = (game) => {
    if (currentUser?.role === 'parent') {
      setParentBlockNotice('قسم الألعاب والتحديات مخصص للطلاب فقط. يمكنك متابعة ألعاب ابنك المفضلة ونشاطاته من بوابة ولي الأمر.');
      setTimeout(() => setParentBlockNotice(''), 5000);
      return;
    }
    if (game.customModal === 'paint') {
      setPaintOpen(true);
      return;
    }
    if (game.customModal === 'color') {
      setColorOpen(true);
      return;
    }
    if (game.customModal === 'football') {
      setFootballOpen(true);
      return;
    }
    if (game.customModal === 'puzzle') {
      setPuzzleOpen(true);
      return;
    }
    if (game.customModal === 'climate') {
      setClimateOpen(true);
      return;
    }
    if (game.customModal === 'memory') {
      setMemoryOpen(true);
      return;
    }
    if (game.customModal === 'notebook') {
      setNotebookOpen(true);
      return;
    }

    setActiveGameModal(game);
    setQuestionIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setGameFinished(false);
    setTimedOut(false);
    setTimeLeft(getTimeLimit(difficulty));
  };

  // Allow launching a game directly from Student Dashboard Favorites
  useEffect(() => {
    if (!externalLaunchGameId) return;
    const targetGame = gamesList.find((g) => g.id === externalLaunchGameId);
    if (targetGame) {
      handleLaunchGame(targetGame);
    }
    if (onClearExternalLaunch) {
      onClearExternalLaunch();
    }
  }, [externalLaunchGameId]);

  const handleSelectDifficulty = (newDiff) => {
    setDifficulty(newDiff);
    setQuestionIndex(0);
    setScore(0);
    setSelectedAnswer(null);
    setShowFeedback(false);
    setTimedOut(false);
    setTimeLeft(getTimeLimit(newDiff));
  };

  const handleSelectOption = (idx) => {
    if (showFeedback || gameFinished) return;
    setSelectedAnswer(idx);
    setTimedOut(false);
    setShowFeedback(true);

    const currentQuestions = activeGameModal.questions[difficulty] || activeGameModal.questions.easy;
    const isCorrect = idx === currentQuestions[questionIndex].correct;

    if (isCorrect) {
      setScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    const currentQuestions = activeGameModal.questions[difficulty] || activeGameModal.questions.easy;
    if (questionIndex + 1 < currentQuestions.length) {
      setQuestionIndex(prev => prev + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setTimedOut(false);
      setTimeLeft(getTimeLimit(difficulty));
    } else {
      setGameFinished(true);
      const finalScore = score;
      const pointsEarned = finalScore * 5;
      if (onAddPoints) {
        onAddPoints(pointsEarned, { title: `لعبة: ${activeGameModal.title}`, activityType: 'game' });
      }
      if (onRecordGamePlay) {
        onRecordGamePlay({
          gameId: activeGameModal.id,
          gameTitle: activeGameModal.title,
          difficulty,
          score: finalScore,
          total: currentQuestions.length,
          date: new Date().toISOString()
        });
      }
    }
  };

  return (
    <section id="games" className="py-14 sm:py-20 bg-slate-100/70 relative overflow-hidden">
      
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-8 sm:mb-12 space-y-3">
          {parentBlockNotice && (
            <div className="mb-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm font-bold shadow-sm">
              {parentBlockNotice}
            </div>
          )}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
            <Gamepad2 className="w-4 h-4 text-emerald-700" />
            <span>ركن الألعاب التعليمية والذكاء</span>
          </div>

          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-900 tracking-tight">
            العب، تنافس، وطور قدراتك العقلية 
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-normal">
            ألعاب حقيقية تفاعلية: لوحة الرسم، تلوين الصور، ماتش الكورة ضد Theador، البازل المنزلق بالمربعات، وتحدي أبطال المناخ والذكاء العام.
          </p>

          {/* Categories Filter Pills - ONLY visible on Desktop/Tablet, Hidden on Mobile */}
          <div className="hidden md:flex flex-wrap items-center justify-center gap-2 pt-3">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 sm:px-4 py-1.5 rounded-xl text-xs font-bold transition ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white hover:bg-emerald-50 text-slate-700 border border-slate-200'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* GAMES GRID: In Mobile, STRICTLY 2 cards per row (grid-cols-2) */}
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
          {filteredGames.map((game) => {
            const isFav = favorites.includes(game.id);

            return (
              <div
                key={game.id}
                onClick={() => handleLaunchGame(game)}
                className="group relative bg-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 border border-slate-200 shadow-xs hover:shadow-lg hover:border-emerald-400 transition-all cursor-pointer flex flex-col justify-between"
              >
                {/* Favorite Toggle Button */}
                <button
                  onClick={(e) => toggleFavorite(game.id, e)}
                  title={isFav ? "إزالة من المفضلة" : "إضافة للمفضلة"}
                  className={`absolute top-2.5 left-2.5 sm:top-3 sm:left-3 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition ${
                    isFav 
                      ? 'bg-rose-50 text-rose-500 border border-rose-200' 
                      : 'bg-slate-100/80 hover:bg-white text-slate-400 hover:text-rose-500'
                  }`}
                >
                  <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isFav ? 'fill-rose-500' : ''}`} />
                </button>

                {/* Game Icon Box with Distinct Visual Style */}
                <div className="flex flex-col items-center text-center">
                  <div className={`relative w-14 h-14 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br ${game.accent} text-white flex items-center justify-center shadow-md group-hover:scale-105 group-hover:shadow-lg transition-all duration-300 mb-2 sm:mb-3 ring-4 ring-white/80`}>
                    {game.faIcon ? (
                      <FontAwesomeIcon icon={game.faIcon} className="text-2xl sm:text-4xl transition-transform group-hover:rotate-6" />
                    ) : (
                      <Gamepad2 className="w-7 h-7 sm:w-10 sm:h-10" />
                    )}
                    {/* Small inner indicator dot */}
                    <span className="absolute bottom-1.5 right-1.5 w-2 h-2 rounded-full bg-white/70 shadow-xs" />
                  </div>

                  {/* Badge for Tablet / Desktop */}
                  <span className="hidden sm:inline-block text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md mb-1.5 border border-emerald-100">
                    {game.badge}
                  </span>

                  {/* Game Title - Prominent on both Mobile and Desktop */}
                  <h3 className="text-xs sm:text-base font-bold text-slate-800 group-hover:text-emerald-700 transition line-clamp-1">
                    {game.title}
                  </h3>

                  {/* Desktop Short Info */}
                  <p className="hidden sm:block text-xs text-slate-500 line-clamp-2 mt-1">
                    {game.customModal ? 'لعبة تفاعلية حية وممتعة مع نقاط تميز ' : '10 أسئلة ممتعة مع 3 مستويات صعوبة وجوائز نقاط '}
                  </p>
                </div>

                {/* Mobile / Desktop Action Trigger */}
                <div className="mt-2.5 sm:mt-4 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] sm:text-xs">
                  <span className="text-amber-700 font-bold flex items-center gap-0.5">
                    <Star className="w-3 h-3 fill-amber-400" />
                    <span>نقاط </span>
                  </span>
                  
                  <span className="text-emerald-700 font-bold group-hover:translate-x-[-2px] transition-transform inline-flex items-center gap-0.5">
                    <span>العب</span>
                    <Play className="w-2.5 h-2.5 fill-emerald-600" />
                  </span>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* DEDICATED REAL GAME MODALS */}
      <PaintModal
        isOpen={paintOpen}
        onClose={() => setPaintOpen(false)}
        onAddPoints={onAddPoints}
      />

      <ColorModal
        isOpen={colorOpen}
        onClose={() => setColorOpen(false)}
        onAddPoints={onAddPoints}
      />

      <FootballModal
        isOpen={footballOpen}
        onClose={() => setFootballOpen(false)}
        onAddPoints={onAddPoints}
      />

      <PuzzleModal
        isOpen={puzzleOpen}
        onClose={() => setPuzzleOpen(false)}
        onAddPoints={onAddPoints}
      />

      <ClimateModal
        isOpen={climateOpen}
        onClose={() => setClimateOpen(false)}
        onAddPoints={onAddPoints}
      />

      <MemoryModal
        isOpen={memoryOpen}
        onClose={() => setMemoryOpen(false)}
        onAddPoints={onAddPoints}
      />

      <NotebookModal
        isOpen={notebookOpen}
        onClose={() => setNotebookOpen(false)}
        currentUser={currentUser}
        onOpenAuth={onOpenAuth}
      />

      {/* QUIZ GAME MODAL (10 Questions + 3 Levels) */}
      {activeGameModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto">
          <div className="relative w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden flex flex-col max-h-[90vh]">
            
            <div className={`p-4 sm:p-5 bg-gradient-to-r ${activeGameModal.accent} text-white flex items-center justify-between shadow-xs`}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center text-white flex-shrink-0">
                  {activeGameModal.faIcon ? (
                    <FontAwesomeIcon icon={activeGameModal.faIcon} className="text-xl" />
                  ) : (
                    <Gamepad2 className="w-6 h-6" />
                  )}
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold">{activeGameModal.title}</h3>
                  <div className="flex items-center gap-2 text-xs text-white/90">
                    <span>10 أسئلة</span>
                    <span>•</span>
                    <span>المستوى: {difficulty === 'easy' ? 'سهل' : difficulty === 'medium' ? 'متوسط' : 'صعب'}</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setActiveGameModal(null)}
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 sm:p-6 overflow-y-auto flex-1">
              {!gameFinished ? (
                <>
                  <div className="mb-4 p-2 bg-slate-100 rounded-xl flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-600 px-2">اختر الصعوبة:</span>
                    <div className="flex gap-1">
                      <button
                        onClick={() => handleSelectDifficulty('easy')}
                        className={`px-2.5 sm:px-3 py-1 rounded-lg transition ${difficulty === 'easy' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:bg-white'}`}
                      >
                        سهل (20ث)
                      </button>
                      <button
                        onClick={() => handleSelectDifficulty('medium')}
                        className={`px-2.5 sm:px-3 py-1 rounded-lg transition ${difficulty === 'medium' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:bg-white'}`}
                      >
                        متوسط (15ث)
                      </button>
                      <button
                        onClick={() => handleSelectDifficulty('hard')}
                        className={`px-2.5 sm:px-3 py-1 rounded-lg transition ${difficulty === 'hard' ? 'bg-rose-600 text-white shadow-xs' : 'text-slate-600 hover:bg-white'}`}
                      >
                        صعب (10ث)
                      </button>
                    </div>
                  </div>

                  {/* Challenge Countdown Timer Bar */}
                  {(() => {
                    const maxTime = getTimeLimit(difficulty);
                    const pct = Math.max(0, Math.min(100, (timeLeft / maxTime) * 100));
                    const isUrgent = timeLeft <= 5 && !showFeedback;
                    const barColor =
                      pct > 50 ? 'bg-emerald-500' : pct > 25 ? 'bg-amber-500' : 'bg-rose-600';

                    return (
                      <div className={`mb-4 p-3 rounded-xl border ${isUrgent ? 'bg-rose-50 border-rose-300' : 'bg-slate-50 border-slate-200'}`}>
                        <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                          <span className={`inline-flex items-center gap-1.5 ${isUrgent ? 'text-rose-600 animate-pulse' : 'text-slate-700'}`}>
                            <Timer className="w-4 h-4" />
                            <span>الوقت المتبقي للتحدي</span>
                          </span>
                          <span className={`px-2 py-0.5 rounded-md font-black ${isUrgent ? 'bg-rose-600 text-white animate-pulse' : 'bg-white text-slate-800 border border-slate-200'}`}>
                            {timeLeft} ثانية
                          </span>
                        </div>
                        <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-1000 linear ${barColor}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })()}

                  <div className="mb-4">
                    <div className="flex justify-between items-center text-xs font-bold text-slate-500 mb-1.5">
                      <span>السؤال {questionIndex + 1} من 10</span>
                      <span className="text-emerald-700">النقاط: {score * 5} </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-emerald-600 h-full rounded-full transition-all duration-300"
                        style={{ width: `${((questionIndex + 1) / 10) * 100}%` }}
                      ></div>
                    </div>
                  </div>

                  {(() => {
                    const currentQuestions = activeGameModal.questions[difficulty] || activeGameModal.questions.easy;
                    const curQ = currentQuestions[questionIndex] || currentQuestions[0];

                    return (
                      <div className="space-y-4">
                        <div className="p-4 bg-emerald-50/60 rounded-2xl border border-emerald-100 text-right">
                          <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                            {curQ.q}
                          </h4>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {curQ.options.map((opt, i) => {
                            let btnStyle = 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800';

                            if (showFeedback) {
                              if (i === curQ.correct) {
                                btnStyle = 'bg-emerald-100 border-emerald-500 text-emerald-900 font-bold';
                              } else if (i === selectedAnswer) {
                                btnStyle = 'bg-rose-100 border-rose-500 text-rose-900 font-bold';
                              } else {
                                btnStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                              }
                            }

                            return (
                              <button
                                key={i}
                                disabled={showFeedback}
                                onClick={() => handleSelectOption(i)}
                                className={`p-3 rounded-xl border text-xs sm:text-sm text-right transition flex items-center justify-between shadow-2xs ${btnStyle}`}
                              >
                                <span>{opt}</span>
                                {showFeedback && i === curQ.correct && (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {showFeedback && (
                          <div className="mt-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                            {timedOut && (
                              <div className="p-2 rounded-lg bg-rose-100 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-1.5">
                                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                                <span>انتهى الوقت المحدد للسؤال! تم إظهار الإجابة الصحيحة.</span>
                              </div>
                            )}
                            <p className="text-xs text-slate-700 leading-relaxed font-medium">
                               <strong>التوضيح:</strong> {curQ.exp}
                            </p>

                            <button
                              onClick={handleNextQuestion}
                              className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-1.5"
                            >
                              <span>{questionIndex + 1 === 10 ? 'عرض النتيجة النهائية ' : 'السؤال التالي'}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })()}
                </>
              ) : (
                <div className="text-center py-6 space-y-5">
                  <div className="w-20 h-20 mx-auto rounded-3xl bg-amber-100 border-2 border-amber-300 text-amber-600 flex items-center justify-center text-4xl shadow-md">
                    <Trophy className="w-10 h-10 text-amber-600" />
                  </div>

                  <div className="space-y-1">
                    <h3 className="text-xl font-black text-slate-900">
                      أحسنت يا بطل! أنهيت التحدي بنجاح 
                    </h3>
                    <p className="text-xs text-slate-500">
                      لعبة: {activeGameModal.title} (مستوى {difficulty === 'easy' ? 'سهل' : difficulty === 'medium' ? 'متوسط' : 'صعب'})
                    </p>
                  </div>

                  <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 inline-block min-w-[240px]">
                    <div className="text-2xl font-black text-emerald-700 mb-1">
                      {score} من 10
                    </div>
                    <div className="text-xs font-bold text-emerald-900">
                      تمت إضافة +{score * 5} نقطة إلى رصيدك!
                    </div>
                  </div>

                  <div className="flex gap-3 justify-center pt-2">
                    <button
                      onClick={() => handleLaunchGame(activeGameModal)}
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
                    >
                      العب مرة أخرى 
                    </button>
                    <button
                      onClick={() => setActiveGameModal(null)}
                      className="px-5 py-2.5 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 font-bold text-xs rounded-xl transition"
                    >
                      إغلاق
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      )}

    </section>
  );
}
