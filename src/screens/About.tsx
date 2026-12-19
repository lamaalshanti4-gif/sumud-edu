import { Link } from 'react-router-dom'
import { Logo } from '../brand/Logo'
import { Zaytouna } from '../brand/Zaytouna'
import { Screen } from '../components/Layout'
import { Card } from '../components/ui'
import { NOT_IN_PART_ONE, SONGS } from '../content/curriculum'

export default function About() {
  return (
    <Screen title="عن المشروع">
      <div className="space-y-5">
        <Card className="flex flex-wrap items-center justify-between gap-4">
          <Logo size={80} tagline />
          <Zaytouna mood="happy" size={90} />
        </Card>
        <Card>
          <h2 className="text-xl font-bold text-olive-700">الفكرة</h2>
          <p>منصّة رقمية لتأسيس مهارات القراءة والكتابة لطلبة الصف الأول الأساسي في فلسطين في حالات الطوارئ (غزة)، تعمل دون إنترنت، وتتبع تسلسل كتاب «لغتنا الجميلة» – الجزء الأول، وتقدّم دروسًا قصيرة وتغذية راجعة إيجابية وركنًا للتعلّم الاجتماعي-العاطفي.</p>
        </Card>
        <Card>
          <h2 className="text-xl font-bold text-olive-700">الفريق الأكاديمي</h2>
          <dl className="grid gap-2 sm:grid-cols-[auto_1fr]">
            <dt className="font-bold">إعداد الباحثة:</dt><dd>لمى نشأت الشنطي</dd>
            <dt className="font-bold">إشراف:</dt><dd>الأستاذ الدكتور مجدي سعيد عقل</dd>
            <dt className="font-bold">المساق:</dt><dd>تصميم المحتوى الرقمي</dd>
          </dl>
          <Link to="/researcher" className="tap mt-3 inline-flex items-center rounded-2xl bg-olive-100 px-5 font-bold text-olive-900">عن الباحثة ومطوّرة المشروع</Link>
        </Card>
        <Card>
          <h2 className="text-xl font-bold text-olive-700">المصدر والأمانة العلمية</h2>
          <p>المحتوى التعليمي (ترتيب الحروف، الكلمات، الجمل، الحركات والمدود، المراجعات) مأخوذ من: كتاب «لغتنا الجميلة»، الصف الأول الأساسي، الجزء الأول، مركز المناهج – فلسطين، ط4 2020، مع أرقام الصفحات.</p>
          <p className="mt-2">العناصر الموسومة بـ <b>«إضافة تصميمية»</b> (الاختبار التشخيصي، الإملاء المسموع، الألعاب، ركن المشاعر) من تصميم الباحثة ولا تُنسب إلى المنهاج. الرسوم أصلية ولا تستخدم صور الكتاب.</p>
          <p className="mt-2 text-sm text-ink-soft">مهارات غير مقرّرة في الجزء الأول ولا تُدرَّس هنا: {NOT_IN_PART_ONE.join('، ')}.</p>
          <p className="mt-2 text-sm text-ink-soft">أناشيد الكتاب (تُغنّى مع المعلّم): {SONGS.map((s) => `${s.title} (ص ${s.page})`).join('، ')}.</p>
        </Card>
        <Card>
          <h2 className="text-xl font-bold text-olive-700">الأسس التربوية والتصميمية</h2>
          <ul className="list-inside list-disc space-y-1">
            <li><b>ADDIE</b>: تحليل الكتاب والفئة ← تصميم الأهداف ← تطوير النموذج ← تجريب ← تقويم.</li>
            <li><b>ماير</b>: تجزئة الدرس، الإشارة البصرية للحرف داخل الكلمة، تجاور النص والصوت، حذف الزخارف غير الضرورية.</li>
            <li><b>الجشطالت</b>: تجميع الحروف في مجموعات الكتاب الثلاثية، تشابه الألوان لكل وظيفة، مساحات بيضاء واضحة.</li>
            <li><b>UDL</b>: تمثيل متعدد (نص + صوت معتمد + شكل)، تعبير متعدد (لمس، نقر، إشارة للميسّر)، مشاركة عبر الاختيار والألعاب الهادئة.</li>
            <li><b>WCAG 2.2 AA</b>: تباين ≥ 4.5:1، أهداف لمس ≥ 56px، تركيز مرئي، بديل للسحب، احترام «تقليل الحركة».</li>
          </ul>
        </Card>
        <Card>
          <h2 className="text-xl font-bold text-olive-700">الصوت</h2>
          <p>صوت «زيتونة» عيّنة مولَّدة عبر ElevenLabs بصوت معلمة بالفصحى. لا يُشغَّل أي تسجيل في الدروس قبل مراجعته واعتماده بشريًا. لا تستخدم المنصّة النطق الآلي للمتصفح.</p>
        </Card>
      </div>
    </Screen>
  )
}
