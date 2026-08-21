import React, { useState, useMemo } from "react";

/* ============================================================
   DATA LAYER — questions, scoring rules, routine templates
   Grounded in trichology variables actually used in the field:
   curl pattern, strand diameter, density, porosity, elasticity/
   damage, scalp oil production, chemical/heat history.
   ============================================================ */

const SECTIONS = [
  { id: "hair", title: "خصائص الشعر", eyebrow: "01" },
  { id: "scalp", title: "حالة فروة الرأس", eyebrow: "02" },
  { id: "damage", title: "التلف والمعالجات", eyebrow: "03" },
  { id: "concerns", title: "الاهتمامات والهدف", eyebrow: "04" },
  { id: "habits", title: "الوقت والالتزام", eyebrow: "05" },
  { id: "redflags", title: "فحص أولي", eyebrow: "06" },
];

const QUESTIONS = {
  hair: [
    {
      key: "curl",
      q: "إذا نشّفتِ خصلة شعر بدون تصفيف، هي بتاخد شكل ايه؟",
      options: [
        { v: "straight", l: "تنزل مستقيمة تمامًا" },
        { v: "wavy", l: "بتعمل تموّج خفيف (S واسع)" },
        { v: "curly", l: "بتلف في حلقات واضحة" },
        { v: "coily", l: "بتعمل لفة ضيقة جدًا أو زجزاج حاد" },
      ],
    },
    {
      key: "diameter",
      q: "لو مسكتي شعرة واحدة بين صوابعك، إحساسك بيها ايه؟",
      options: [
        { v: "fine", l: "بالكاد تحسي بيها" },
        { v: "medium", l: "إحساس متوسط، مش رفيعة ولا سميكة" },
        { v: "coarse", l: "واضحة وسميكة الملمس" },
      ],
    },
    {
      key: "density",
      q: "لو فرقتِ شعرك من المفرق، فروة الرأس بتبان قد ايه؟",
      options: [
        { v: "low", l: "بتبان بوضوح — كثافة منخفضة" },
        { v: "medium", l: "بتبان جزئيًا" },
        { v: "high", l: "بالكاد تبان — كثافة عالية" },
      ],
    },
    {
      key: "porosity",
      q: "لما تحطي بلسم أو زيت، الشعر بيتصرف إزاي؟",
      options: [
        { v: "low", l: "بياخد وقت طويل عشان يمتص، وبيفضل لمعان زيادة على السطح" },
        { v: "medium", l: "بيمتص بشكل معقول من غير ما يتقل أو يفضل جاف" },
        { v: "high", l: "بيمتص بسرعة جدًا لكن بيرجع يجف بسرعة برضه" },
      ],
    },
  ],
  scalp: [
    {
      key: "oil",
      q: "بعد الغسيل، فروة الرأس بتبدأ تحس إنها دهنية بعد قد ايه؟",
      options: [
        { v: "fast", l: "خلال يوم أو أقل" },
        { v: "moderate", l: "بعد يومين لتلاتة" },
        { v: "slow", l: "بعد أكتر من 3 أيام" },
      ],
    },
    {
      key: "flaking",
      q: "بتلاحظي قشور أو تقشر خفيف في فروة الرأس؟",
      options: [
        { v: "none", l: "لأ، مفيش" },
        { v: "mild", l: "أحيانًا، خفيف" },
        { v: "frequent", l: "بشكل متكرر وملحوظ" },
      ],
    },
    {
      key: "sensitivity",
      q: "فروة الرأس بتحسسك بحكة خفيفة أو شد من وقت للتاني؟",
      options: [
        { v: "no", l: "نادرًا ما بيحصل" },
        { v: "occasional", l: "بيحصل بس مش مزعج" },
        { v: "yes", l: "بيحصل بشكل ملحوظ" },
      ],
    },
  ],
  damage: [
    {
      key: "chemical",
      q: "هل الشعر معالج كيميائيًا حاليًا (صبغة، فرد، بروتين، بليتش)؟",
      options: [
        { v: "none", l: "لأ، طبيعي تمامًا" },
        { v: "color", l: "صبغة فقط" },
        { v: "structural", l: "فرد أو بروتين أو بليتش" },
      ],
    },
    {
      key: "heat",
      q: "بتستخدمي حرارة (سيشوار، مكواة) قد ايه؟",
      options: [
        { v: "rare", l: "نادرًا" },
        { v: "weekly", l: "مرة أو اتنين أسبوعيًا" },
        { v: "often", l: "أكتر من كده" },
      ],
    },
    {
      key: "breakage",
      q: "لو مشطتي شعرك، بتلاقي شعر متكسر (قصير، مش من الجذر) على المشط؟",
      options: [
        { v: "low", l: "قليل جدًا" },
        { v: "moderate", l: "كمية ملحوظة" },
        { v: "high", l: "كتير وبشكل متكرر" },
      ],
    },
  ],
  concerns: [
    {
      key: "mainConcern",
      q: "لو هتختاري حاجة واحدة تحبي تتحسن الأول، هتختاري ايه؟",
      options: [
        { v: "dryness", l: "الجفاف" },
        { v: "breakage", l: "التكسر" },
        { v: "frizz", l: "الهيشان" },
        { v: "scalp", l: "صحة فروة الرأس" },
        { v: "shine", l: "اللمعان والحيوية" },
      ],
    },
    {
      key: "goal",
      q: "هدفك من الـ30 يوم القادمة إيه بالظبط؟",
      options: [
        { v: "repair", l: "استعادة قوة الشعر وتقليل التلف" },
        { v: "define", l: "إبراز شكل التموّج/الكيرلي بشكل صحي" },
        { v: "grow", l: "دعم بيئة صحية للنمو" },
        { v: "maintain", l: "الحفاظ على حالة كويسة أصلًا" },
      ],
    },
  ],
  habits: [
    {
      key: "timeWillingness",
      q: "عندك وقت واستعداد لروتين يومي قد ايه؟",
      options: [
        { v: "minimal", l: "دقايق معدودة بس، حاجة بسيطة جدًا" },
        { v: "moderate", l: "10-15 دقيقة، مقبول" },
        { v: "elaborate", l: "مستعدة لروتين مفصل لو النتيجة تستاهل" },
      ],
    },
    {
      key: "reminders",
      q: "تحبي تجيلك تذكيرات يومية بخطوات الروتين؟",
      options: [
        { v: "yes", l: "أيوه، محتاجة حد يفكّرني" },
        { v: "no", l: "لأ، أفضل أنظم نفسي بنفسي" },
      ],
    },
  ],
  redflags: [
    {
      key: "flags",
      multi: true,
      q: "قبل ما نكمل، حابين نتأكد إن روتين العناية مناسب لحالتك. اختاري أي حاجة بتحصل معاكِ فعليًا (لو مفيش، سيبيها فاضية وكمّلي):",
      options: [
        { v: "sudden_loss", l: "تساقط مفاجئ أو شديد في فترة قصيرة" },
        { v: "bald_patches", l: "ظهور فراغات أو بقع غير معتادة" },
        { v: "severe_itch", l: "حكة شديدة ومستمرة" },
        { v: "pain", l: "ألم أو حرقان في فروة الرأس" },
        { v: "redness", l: "احمرار أو تورم واضح" },
        { v: "unusual_scaling", l: "قشور سميكة غير عادية أو تغيرات جلدية غريبة" },
        { v: "wounds", l: "جروح أو إفرازات في فروة الرأس" },
      ],
    },
  ],
};

/* ---------- Profile + Routine scoring engine (transparent, rule-based) ---------- */

const CURL_LABEL = { straight: "مستقيم", wavy: "مموج", curly: "كيرلي", coily: "كيرلي ضيق" };
const DIAM_LABEL = { fine: "رفيع", medium: "متوسط", coarse: "سميك" };
const DENSITY_LABEL = { low: "كثافة منخفضة", medium: "كثافة متوسطة", high: "كثافة عالية" };
const POROSITY_LABEL = { low: "مسامية منخفضة", medium: "مسامية متوسطة", high: "مسامية عالية" };
const SCALP_LABEL = { fast: "فروة دهنية", moderate: "فروة متوازنة", slow: "فروة جافة نسبيًا" };

function buildProfile(a) {
  if (!a.curl) return null;
  const parts = [];
  if (a.curl) parts.push(CURL_LABEL[a.curl]);
  if (a.diameter) parts.push(DIAM_LABEL[a.diameter] + " الشعرة");
  if (a.oil) parts.push(SCALP_LABEL[a.oil]);
  if (a.porosity) parts.push(POROSITY_LABEL[a.porosity]);

  const breakageLabel =
    a.breakage === "high" ? "تكسر مرتفع" : a.breakage === "moderate" ? "تكسر متوسط" : null;
  if (breakageLabel) parts.push(breakageLabel);

  // short code, e.g. C-F-O-P2-BRh
  const code = [
    a.curl ? a.curl[0].toUpperCase() : "-",
    a.diameter ? a.diameter[0].toUpperCase() : "-",
    a.oil === "fast" ? "O" : a.oil === "slow" ? "D" : "B",
    a.porosity ? "P" + (a.porosity === "low" ? 1 : a.porosity === "medium" ? 2 : 3) : "",
    a.breakage === "high" ? "BRh" : a.breakage === "moderate" ? "BRm" : "",
  ]
    .filter(Boolean)
    .join("-");

  return { code, parts };
}

function buildRoutine(a) {
  const reasons = [];
  // Wash frequency logic
  let washFreq, washWhy;
  if (a.oil === "fast" && (a.curl === "straight" || a.curl === "wavy")) {
    washFreq = "كل يوم لغاية يوم بالنص";
    washWhy = "فروة دهنية + شعر مستقيم/مموج بينقل الزيت للأطوال بسرعة أكبر من الشعر الكيرلي";
  } else if (a.oil === "fast") {
    washFreq = "كل يومين تقريبًا";
    washWhy = "فروة دهنية، لكن تركيب الشعر الكيرلي بيبطّئ وصول الزيت للأطراف";
  } else if (a.oil === "slow" || a.curl === "coily") {
    washFreq = "مرة أو مرتين أسبوعيًا";
    washWhy = "فروة جافة نسبيًا أو تركيب شعر بيحتفظ بالرطوبة أطول، فالغسيل الزيادة بيجفف أكتر";
  } else {
    washFreq = "كل يومين لتلاتة";
    washWhy = "فروة متوازنة، الغسيل المعتدل بيحافظ على التوازن من غير إفراط";
  }
  reasons.push({ t: "عدد مرات الغسيل", v: washFreq, why: washWhy });

  // Moisture vs protein balance
  let balance, balanceWhy;
  const highPorosityOrDamage = a.porosity === "high" || a.breakage === "high" || a.chemical === "structural";
  const lowPorosity = a.porosity === "low";
  if (highPorosityOrDamage) {
    balance = "التركيز على البروتين الخفيف + الترطيب المغلّف (sealing)";
    balanceWhy =
      "المسامية العالية أو التلف الهيكلي بيعني الشعرة بتفقد رطوبة بسرعة، فمحتاجة تدعيم بروتيني خفيف بعدين حجز الرطوبة جوا";
  } else if (lowPorosity) {
    balance = "ترطيب بمكونات خفيفة وحرارة معتدلة عشان تساعد الامتصاص";
    balanceWhy = "المسامية المنخفضة معناها الرطوبة بتتراكم على السطح من غير ما تدخل، فمحتاجة مساعدة في الامتصاص";
  } else {
    balance = "توازن عادي بين الترطيب والبروتين كل فترة";
    balanceWhy = "مفيش مؤشر على خلل واضح في الاحتفاظ بالرطوبة، فالتوازن المعتدل كافي";
  }
  reasons.push({ t: "التوازن (بروتين/ترطيب)", v: balance, why: balanceWhy });

  // Heat protection
  if (a.heat === "weekly" || a.heat === "often") {
    reasons.push({
      t: "حماية حرارية",
      v: "خطوة حماية حرارية إلزامية قبل أي أداة حرارة",
      why: "الاستخدام المتكرر للحرارة بيرفع احتمال التكسر لو من غير حماية",
    });
  }

  // Ends care based on breakage/dryness
  if (a.breakage === "high" || a.mainConcern === "dryness") {
    reasons.push({
      t: "العناية بالأطراف",
      v: "زيت ختامي على الأطراف بس (مش على الفروة) بعد كل غسلة",
      why: "الأطراف أقدم جزء في الشعرة وأكتر عرضة للجفاف والتكسر",
    });
  }

  // Scalp-specific
  if (a.flaking === "frequent") {
    reasons.push({
      t: "فروة الرأس",
      v: "شامبو بيحتوي مكون مضاد للتقشر مرة أسبوعيًا، مع تجنب الحك القوي",
      why: "التقشر المتكرر (من غير احمرار أو حكة شديدة) غالبًا مرتبط بتوازن الفروة، مش بالضرورة حالة طبية",
    });
  }

  // Weekly structure (30-day)
  const weeks = [
    {
      w: "الأسبوع 1",
      focus: "خط الأساس",
      detail: "تثبيت جدول الغسيل الصح وتوثيق حالة الشعر الحالية (صورة اختيارية)",
    },
    {
      w: "الأسبوع 2",
      focus:
        a.mainConcern === "dryness" || highPorosityOrDamage ? "الترطيب المكثف" : "بناء العادة",
      detail:
        a.mainConcern === "dryness" || highPorosityOrDamage
          ? "إضافة ماسك ترطيب أسبوعي والتركيز على ختم الرطوبة"
          : "التأكد من الالتزام بالخطوات الأساسية قبل إضافة أي جديد",
    },
    {
      w: "الأسبوع 3",
      focus: a.breakage !== "low" ? "تقليل التكسر" : "الحفاظ والتحسين",
      detail:
        a.breakage !== "low"
          ? "تقليل تمشيط الشعر وهو ناشف، واستخدام تقنية فك التشابك بالبلسم"
          : "تعديل دقيق حسب استجابة الشعر خلال الأسبوعين الأولين",
    },
    {
      w: "الأسبوع 4",
      focus: "تثبيت وتقييم",
      detail: "مراجعة الالتزام، وتجهيز إعادة التقييم في نهاية الشهر لمقارنة الحالة قبل/بعد",
    },
  ];

  return { reasons, weeks };
}

const RED_FLAG_LABELS = {
  sudden_loss: "تساقط مفاجئ أو شديد",
  bald_patches: "فراغات أو بقع غير معتادة",
  severe_itch: "حكة شديدة ومستمرة",
  pain: "ألم أو حرقان في فروة الرأس",
  redness: "احمرار أو تورم واضح",
  unusual_scaling: "قشور سميكة غير عادية",
  wounds: "جروح أو إفرازات",
};

/* ============================================================
   UI COMPONENTS
   ============================================================ */

function ProgressRail({ sectionIndex, done }) {
  return (
    <div className="progress-rail">
      {SECTIONS.map((s, i) => (
        <div key={s.id} className={`rail-step ${i < sectionIndex ? "done" : ""} ${i === sectionIndex ? "active" : ""}`}>
          <span className="rail-eyebrow">{s.eyebrow}</span>
          <span className="rail-title">{s.title}</span>
        </div>
      ))}
    </div>
  );
}

function LiveProfileCard({ answers, sectionIndex }) {
  const profile = buildProfile(answers);
  return (
    <aside className="profile-card">
      <div className="profile-card-head">
        <span className="profile-tag">وثيقة حية</span>
        <h3>ملف شعرك</h3>
      </div>
      <div className="profile-card-body">
        {!profile && <p className="profile-empty">هيتبني الملف تدريجيًا كل ما تجاوبي على الأسئلة…</p>}
        {profile && (
          <>
            <div className="profile-code">{profile.code}</div>
            <ul className="profile-list">
              {profile.parts.map((p, i) => (
                <li key={i} style={{ animationDelay: `${i * 90}ms` }}>
                  {p}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <div className="profile-card-foot">
        {answers.mainConcern && (
          <div className="foot-row">
            <span>الأولوية</span>
            <strong>
              {
                { dryness: "الجفاف", breakage: "التكسر", frizz: "الهيشان", scalp: "فروة الرأس", shine: "اللمعان" }[
                  answers.mainConcern
                ]
              }
            </strong>
          </div>
        )}
      </div>
    </aside>
  );
}

function QuestionBlock({ question, value, onAnswer }) {
  const isMulti = !!question.multi;
  const selected = isMulti ? value || [] : value;

  function toggle(v) {
    if (isMulti) {
      const set = new Set(selected);
      set.has(v) ? set.delete(v) : set.add(v);
      onAnswer(question.key, Array.from(set));
    } else {
      onAnswer(question.key, v);
    }
  }

  return (
    <div className="question-block">
      <p className="question-text">{question.q}</p>
      <div className="options-grid">
        {question.options.map((o) => {
          const active = isMulti ? selected.includes(o.v) : selected === o.v;
          return (
            <button key={o.v} className={`option-btn ${active ? "active" : ""}`} onClick={() => toggle(o.v)}>
              {o.l}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState("intro"); // intro | assessment | redflag-stop | result
  const [sectionIndex, setSectionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [acknowledgedRisk, setAcknowledgedRisk] = useState(false);

  const currentSection = SECTIONS[sectionIndex];
  const currentQuestions = QUESTIONS[currentSection?.id] || [];

  function setAnswer(key, val) {
    setAnswers((prev) => ({ ...prev, [key]: val }));
  }

  const sectionAnswered = useMemo(() => {
    return currentQuestions.every((q) => {
      const v = answers[q.key];
      if (q.multi) return true; // optional
      return !!v;
    });
  }, [answers, currentQuestions]);

  function next() {
    if (currentSection.id === "redflags") {
      const flags = answers.flags || [];
      if (flags.length > 0 && !acknowledgedRisk) {
        setScreen("redflag-stop");
        return;
      }
      setScreen("result");
      return;
    }
    if (sectionIndex < SECTIONS.length - 1) {
      setSectionIndex(sectionIndex + 1);
    }
  }

  function back() {
    if (sectionIndex > 0) setSectionIndex(sectionIndex - 1);
  }

  const routine = useMemo(() => (screen === "result" ? buildRoutine(answers) : null), [screen, answers]);
  const profile = useMemo(() => buildProfile(answers), [answers]);

  return (
    <div className="app" dir="rtl">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=Tajawal:wght@400;500;700&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap');

        :root{
          --ink:#12181A;
          --paper:#F1F2EE;
          --paper-2:#E7E8E1;
          --pine:#1F5C4E;
          --pine-soft:#DCE9E4;
          --clay:#B5642B;
          --clay-soft:#F3E2D3;
          --line:#D4D0C2;
          --muted:#67665D;
        }
        *{box-sizing:border-box;}
        .app{
          font-family:'Tajawal',sans-serif;
          background:var(--paper);
          color:var(--ink);
          min-height:100vh;
          width:100%;
        }
        h1,h2,h3,.display{font-family:'Cairo',sans-serif;}

        /* ---------- Intro ---------- */
        .intro-wrap{
          max-width:920px;margin:0 auto;padding:56px 24px 80px;
        }
        .intro-eyebrow{
          font-family:'IBM Plex Sans Arabic',sans-serif;
          font-size:13px;letter-spacing:.04em;color:var(--pine);
          border-bottom:1px solid var(--pine);display:inline-block;padding-bottom:4px;margin-bottom:20px;
        }
        .intro-title{font-size:clamp(32px,5vw,52px);font-weight:800;line-height:1.15;margin:0 0 20px;}
        .intro-sub{font-size:17px;color:var(--muted);max-width:560px;line-height:1.8;margin-bottom:36px;}
        .intro-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--line);border:1px solid var(--line);margin-bottom:40px;}
        .intro-cell{background:var(--paper);padding:20px;}
        .intro-cell .num{font-family:'IBM Plex Sans Arabic';font-size:12px;color:var(--pine);display:block;margin-bottom:8px;}
        .intro-cell p{margin:0;font-size:14.5px;line-height:1.6;}
        .cta-btn{
          background:var(--ink);color:var(--paper);border:none;padding:16px 32px;
          font-family:'Cairo';font-weight:700;font-size:16px;cursor:pointer;
          transition:background .2s ease, transform .15s ease;
        }
        .cta-btn:hover{background:var(--pine);}
        .cta-btn:active{transform:scale(0.98);}
        .disclaimer-note{margin-top:20px;font-size:13px;color:var(--muted);max-width:520px;line-height:1.7;}

        /* ---------- Assessment layout ---------- */
        .assess-shell{
          display:grid;grid-template-columns:220px 1fr 300px;gap:0;
          min-height:100vh;
        }
        @media (max-width:900px){
          .assess-shell{grid-template-columns:1fr;}
          .progress-rail{display:none;}
        }
        .progress-rail{
          background:var(--paper-2);border-left:1px solid var(--line);
          padding:32px 20px;position:sticky;top:0;height:100vh;
        }
        .rail-step{padding:10px 0;opacity:.4;border-bottom:1px solid transparent;}
        .rail-step.active{opacity:1;}
        .rail-step.done{opacity:.75;}
        .rail-eyebrow{font-family:'IBM Plex Sans Arabic';font-size:11px;color:var(--pine);display:block;}
        .rail-title{font-size:14px;font-weight:500;display:block;margin-top:2px;}

        .assess-main{padding:48px 32px;max-width:640px;}
        .section-head{margin-bottom:32px;}
        .section-eyebrow{font-family:'IBM Plex Sans Arabic';font-size:12px;color:var(--pine);}
        .section-title{font-size:26px;font-weight:800;margin:6px 0 0;}

        .question-block{margin-bottom:36px;}
        .question-text{font-size:16.5px;font-weight:500;margin-bottom:14px;line-height:1.6;}
        .options-grid{display:flex;flex-direction:column;gap:8px;}
        .option-btn{
          text-align:right;padding:14px 16px;background:var(--paper);
          border:1px solid var(--line);font-family:'Tajawal';font-size:14.5px;
          cursor:pointer;transition:all .15s ease;color:var(--ink);
        }
        .option-btn:hover{border-color:var(--pine);}
        .option-btn.active{background:var(--pine);border-color:var(--pine);color:#fff;}

        .nav-row{display:flex;gap:12px;margin-top:12px;}
        .nav-btn{
          font-family:'Cairo';font-weight:700;padding:13px 26px;border:none;cursor:pointer;font-size:14.5px;
        }
        .nav-btn.primary{background:var(--ink);color:var(--paper);}
        .nav-btn.primary:disabled{background:var(--line);color:var(--muted);cursor:not-allowed;}
        .nav-btn.ghost{background:transparent;color:var(--muted);border:1px solid var(--line);}

        /* ---------- Live profile card ---------- */
        .profile-card{
          background:var(--ink);color:var(--paper);padding:28px 22px;
          position:sticky;top:0;height:100vh;overflow-y:auto;
        }
        @media (max-width:900px){.profile-card{height:auto;position:static;}}
        .profile-card-head{margin-bottom:20px;}
        .profile-tag{font-family:'IBM Plex Sans Arabic';font-size:11px;color:var(--pine-soft);opacity:.8;}
        .profile-card h3{font-size:19px;margin:6px 0 0;}
        .profile-empty{font-size:13.5px;color:#9AA39E;line-height:1.7;}
        .profile-code{
          font-family:'IBM Plex Sans Arabic';font-size:15px;letter-spacing:.03em;
          background:rgba(255,255,255,0.08);padding:8px 12px;display:inline-block;margin-bottom:16px;
        }
        .profile-list{list-style:none;padding:0;margin:0;display:flex;flex-direction:column;gap:8px;}
        .profile-list li{
          font-size:14px;border-bottom:1px solid rgba(255,255,255,0.12);padding-bottom:8px;
          animation:fadeIn .4s ease both;
        }
        @keyframes fadeIn{from{opacity:0;transform:translateY(4px);}to{opacity:1;transform:translateY(0);}}
        .profile-card-foot{margin-top:24px;}
        .foot-row{display:flex;justify-content:space-between;font-size:13px;color:#C8CDC5;}

        /* ---------- Red flag stop screen ---------- */
        .stop-wrap{max-width:640px;margin:60px auto;padding:0 24px;}
        .stop-badge{
          display:inline-block;font-family:'IBM Plex Sans Arabic';font-size:12px;
          background:var(--clay-soft);color:var(--clay);padding:6px 14px;margin-bottom:20px;
        }
        .stop-title{font-size:28px;font-weight:800;margin:0 0 16px;}
        .stop-text{font-size:15.5px;line-height:1.9;color:var(--ink);margin-bottom:18px;}
        .stop-flags{list-style:none;padding:0;margin:0 0 28px;border-top:1px solid var(--line);}
        .stop-flags li{padding:12px 0;border-bottom:1px solid var(--line);font-size:14.5px;}
        .stop-actions{display:flex;gap:12px;flex-wrap:wrap;}

        /* ---------- Result screen ---------- */
        .result-wrap{max-width:820px;margin:0 auto;padding:56px 24px 100px;}
        .result-head{margin-bottom:36px;}
        .result-eyebrow{font-family:'IBM Plex Sans Arabic';font-size:12px;color:var(--pine);}
        .result-title{font-size:32px;font-weight:800;margin:8px 0 0;}
        .result-code{font-family:'IBM Plex Sans Arabic';font-size:14px;color:var(--muted);margin-top:6px;}

        .reason-card{
          border:1px solid var(--line);padding:20px 22px;margin-bottom:12px;background:var(--paper);
        }
        .reason-top{display:flex;justify-content:space-between;align-items:baseline;gap:12px;margin-bottom:6px;flex-wrap:wrap;}
        .reason-t{font-family:'Cairo';font-weight:700;font-size:14.5px;color:var(--pine);}
        .reason-v{font-size:15.5px;font-weight:500;}
        .reason-why{font-size:13.5px;color:var(--muted);line-height:1.7;margin-top:6px;}

        .weeks-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:1px;background:var(--line);border:1px solid var(--line);margin-top:16px;}
        @media (max-width:640px){.weeks-grid{grid-template-columns:1fr;}}
        .week-cell{background:var(--paper);padding:20px;}
        .week-cell .w-label{font-family:'IBM Plex Sans Arabic';font-size:11px;color:var(--pine);}
        .week-cell .w-focus{font-family:'Cairo';font-weight:700;font-size:16px;margin:6px 0;}
        .week-cell .w-detail{font-size:13.5px;color:var(--muted);line-height:1.7;}

        .section-divider{margin:44px 0 20px;border:none;border-top:1px solid var(--line);}
        .section-label{font-family:'Cairo';font-weight:700;font-size:18px;margin-bottom:16px;}
        .next-phase-note{
          margin-top:40px;padding:20px 22px;background:var(--pine-soft);font-size:13.5px;line-height:1.8;color:var(--ink);
        }
      `}</style>

      {screen === "intro" && (
        <div className="intro-wrap">
          <span className="intro-eyebrow">تقييم علمي · ٦ دقائق</span>
          <h1 className="intro-title">اعرفي شعرك فعليًا، قبل ما تختاري أي روتين</h1>
          <p className="intro-sub">
            مش هتقولي "شعرك جاف ولا دهني" وبس. هنقيس الشكل، والقطر، والمسامية، وحالة الفروة، ونبني ملف كامل
            بيتولد قدامك أول بأول — وبعده روتين ١٠ يوم بكل خطوة فيه وليه.
          </p>
          <div className="intro-grid">
            <div className="intro-cell">
              <span className="num">٠١</span>
              <p>أسئلة مبنية على متغيرات فعلية من علم الشعر (curl pattern, porosity, density) مش "دهني/جاف" بس</p>
            </div>
            <div className="intro-cell">
              <span className="num">٠٢</span>
              <p>فحص أولي بسيط قبل أي روتين، للتأكد إن الحالة مناسبة للعناية التجميلية مش محتاجة طبيب الأول</p>
            </div>
            <div className="intro-cell">
              <span className="num">٠٣</span>
              <p>كل توصية بيتقالك ليه، مش بس "استخدمي كذا" — عشان تفهمي شعرك مش بس تتبعي تعليمات</p>
            </div>
          </div>
          <button className="cta-btn" onClick={() => setScreen("assessment")}>
            ابدأ التقييم
          </button>
          <p className="disclaimer-note">
            التقييم ده أداة تعليمية للعناية بالشعر وليس أداة تشخيص طبي، ولا بديلًا عن استشارة طبيب جلدية.
          </p>
        </div>
      )}

      {screen === "assessment" && (
        <div className="assess-shell">
          <ProgressRail sectionIndex={sectionIndex} />
          <main className="assess-main">
            <div className="section-head">
              <span className="section-eyebrow">{currentSection.eyebrow} / 06</span>
              <h2 className="section-title">{currentSection.title}</h2>
            </div>
            {currentQuestions.map((q) => (
              <QuestionBlock key={q.key} question={q} value={answers[q.key]} onAnswer={setAnswer} />
            ))}
            <div className="nav-row">
              {sectionIndex > 0 && (
                <button className="nav-btn ghost" onClick={back}>
                  رجوع
                </button>
              )}
              <button className="nav-btn primary" disabled={!sectionAnswered} onClick={next}>
                {currentSection.id === "redflags" ? "عرض النتيجة" : "التالي"}
              </button>
            </div>
          </main>
          <LiveProfileCard answers={answers} sectionIndex={sectionIndex} />
        </div>
      )}

      {screen === "redflag-stop" && (
        <div className="stop-wrap">
          <span className="stop-badge">توقف قبل البدء</span>
          <h2 className="stop-title">إجاباتك فيها مؤشرات محتاجة تقييم طبي الأول</h2>
          <p className="stop-text">
            المنصة دي مش بتشخّص حالات، لكن بعض الأعراض مش من الصح نتعامل معاها بروتين تجميلي بس. اخترتِ:
          </p>
          <ul className="stop-flags">
            {(answers.flags || []).map((f) => (
              <li key={f}>{RED_FLAG_LABELS[f]}</li>
            ))}
          </ul>
          <p className="stop-text">
            الخطوة الأنسب دلوقتي هي مراجعة طبيب جلدية للاطمئنان الأول. تقدري ترجعي تكملي رحلتك في أي وقت بعد كده.
          </p>
          <div className="stop-actions">
            <button className="nav-btn ghost" onClick={() => setScreen("intro")}>
              توقف هنا
            </button>
            <button
              className="nav-btn primary"
              onClick={() => {
                setAcknowledgedRisk(true);
                setScreen("result");
              }}
            >
              أفهم، وأريد المتابعة على مسؤوليتي
            </button>
          </div>
        </div>
      )}

      {screen === "result" && profile && routine && (
        <div className="result-wrap">
          <div className="result-head">
            <span className="result-eyebrow">ملفك الكامل</span>
            <h2 className="result-title">
              {profile.parts.slice(0, 2).join(" · ")}
              {profile.parts.length > 2 ? " + " + (profile.parts.length - 2) + " مؤشرات أخرى" : ""}
            </h2>
            <div className="result-code">كود الملف: {profile.code}</div>
          </div>

          <hr className="section-divider" />
          <div className="section-label">روتينك المخصص — ولية</div>
          {routine.reasons.map((r, i) => (
            <div className="reason-card" key={i}>
              <div className="reason-top">
                <span className="reason-t">{r.t}</span>
              </div>
              <div className="reason-v">{r.v}</div>
              <div className="reason-why">ليه: {r.why}</div>
            </div>
          ))}

          <hr className="section-divider" />
          <div className="section-label">رحلة الـ30 يوم</div>
          <div className="weeks-grid">
            {routine.weeks.map((w, i) => (
              <div className="week-cell" key={i}>
                <span className="w-label">{w.w}</span>
                <div className="w-focus">{w.focus}</div>
                <div className="w-detail">{w.detail}</div>
              </div>
            ))}
          </div>

          <div className="next-phase-note">
            هنا بينتهي الـMVP الحالي: تقييم → ملف → روتين مبرر علميًا. المتابعة اليومية، رفع صور قبل/بعد،
            وإعادة التقييم بعد 30 يوم هتتضاف في المرحلة اللي بعد كده، بعد ما نتأكد إن الجزء ده مقنع فعليًا للمستخدمين.
          </div>
        </div>
      )}
    </div>
  );
}
