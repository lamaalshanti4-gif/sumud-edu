import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AppStateProvider } from './lib/AppState'
import Home from './screens/Home'
import Welcome from './screens/Welcome'
import Diagnostic from './screens/Diagnostic'
import JourneyMap from './screens/JourneyMap'
import LetterLesson from './screens/LetterLesson'
import LettersIndex from './screens/LettersIndex'
import Review from './screens/Review'
import Reading from './screens/Reading'
import Writing from './screens/Writing'
import Dictation from './screens/Dictation'
import Games from './screens/Games'
import Feelings from './screens/Feelings'
import Progress from './screens/Progress'
import Offline from './screens/Offline'
import About from './screens/About'
import AudioReview from './screens/AudioReview'
import Researcher from './screens/Researcher'
import Platform from './screens/Platform'
import Journey from './screens/Journey'
import Practice from './screens/Practice'
import LessonRa from './screens/LessonRa'
import AudioStatus from './screens/AudioStatus'
import LessonAudio from './screens/LessonAudio'
import LessonPage from './screens/LessonPage'
import Library from './screens/Library'

/** HashRouter: يعمل من أي مسار استضافة (Netlify، GitHub Pages، ملف محلي) ودون إعداد خادم */
export default function App() {
  return (
    <AppStateProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Home />} />                       {/* 1 الرئيسية */}
          <Route path="/welcome" element={<Welcome />} />             {/* 2 الترحيب */}
          <Route path="/diagnostic" element={<Diagnostic />} />       {/* 3 التشخيص */}
          <Route path="/map" element={<JourneyMap />} />              {/* 4 شجرة الزيتون */}
          <Route path="/letters" element={<LettersIndex />} />        {/* 5 الحروف والحركات والمدود */}
          <Route path="/letters/:id" element={<LetterLesson />} />
          <Route path="/review/:g" element={<Review />} />
          <Route path="/reading" element={<Reading />} />             {/* 6 القراءة والتركيب */}
          <Route path="/writing" element={<Writing />} />             {/* 7 الكتابة بالإصبع */}
          <Route path="/dictation" element={<Dictation />} />         {/* 8 الإملاء المسموع */}
          <Route path="/games" element={<Games />} />                 {/* 9 الألعاب */}
          <Route path="/feelings" element={<Feelings />} />           {/* 10 كيف أشعر اليوم */}
          <Route path="/progress" element={<Progress />} />           {/* 11 التقدّم */}
          <Route path="/offline" element={<Offline />} />             {/* 12 الطوارئ ودون اتصال */}
          <Route path="/about" element={<About />} />                 {/* 13 عن المشروع */}
          <Route path="/journey" element={<Journey />} />             {/* المرحلة 4: لوحة الطالب «رحلتي في التعلم» */}
          <Route path="/practice" element={<Practice />} />           {/* المرحلة 4: تدريبات قصيرة واختبارات فورية */}
          <Route path="/lesson/ra" element={<LessonRa />} />          {/* المرحلة 5: الدرس التفاعلي الأول المتكامل (حرف الراء) */}
          <Route path="/lesson/:id" element={<LessonPage />} />       {/* المرحلة 6: صفحة مستقلة لكل درس */}
          <Route path="/library" element={<Library />} />             {/* المرحلة 6: مكتبة الدروس */}
          <Route path="/lesson-audio" element={<LessonAudio />} />     {/* المرحلة 5: تجهيز أصوات الدرس ومراجعتها */}
          <Route path="/platform" element={<Platform />} />           {/* المرحلة 3: عن منصة صمود EDU */}
          <Route path="/researcher" element={<Researcher />} />       {/* عن الباحثة ومطوّرة المشروع */}
          <Route path="/audio-status" element={<AudioStatus />} />     {/* نظام الأصوات: لوحة متابعة التسجيلات */}
          <Route path="/audio-review" element={<AudioReview />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </AppStateProvider>
  )
}
