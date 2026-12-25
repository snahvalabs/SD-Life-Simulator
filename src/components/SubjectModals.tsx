import { useState } from 'react';
import { BookOpen, CheckCircle2, Droplets, FlaskConical, Star, Sun, Sprout, X } from 'lucide-react';
import {
  BAHASA_QUESTIONS,
  FINAL_EXAM_QUESTIONS,
  MATH_QUESTIONS,
  MATTER_ITEMS,
  SCIENCE_QUIZ,
  type MatterState,
} from '../game/content';
import { sound } from '../game/sound';

interface MissionCompleteProps {
  score: number;
  maxScore: number;
  starsEarned: number;
  title: string;
  message: string;
  onFinish: () => void;
}

function MissionCompleteCard({
  score,
  maxScore,
  starsEarned,
  title,
  message,
  onFinish,
}: MissionCompleteProps) {
  return (
    <div className="flex flex-col items-center py-6 text-center animate-pop-in">
      <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl border-[3px] border-[#2A2135] bg-[#FACC15] shadow-[0_4px_0_#2A2135]">
        <Star className="h-9 w-9 fill-[#2A2135] text-[#2A2135]" />
      </div>
      <h3 className="font-display text-2xl font-bold text-[#2A2135]">{title}</h3>
      <p className="mt-1 max-w-sm text-sm font-semibold text-[#5C5069]">{message}</p>
      <div className="mt-4 flex items-center gap-4 rounded-2xl border-2 border-[#E6DEC8] bg-[#FAF4E6] px-6 py-3">
        <div>
          <div className="text-[11px] font-bold text-[#6E627A]">Nilai</div>
          <div className="font-mono text-2xl font-bold tabular-nums text-[#2A2135]">
            {Math.round((score / maxScore) * 100)}
          </div>
        </div>
        <div className="h-8 w-px bg-[#D9CEB4]" />
        <div>
          <div className="text-[11px] font-bold text-[#6E627A]">Hadiah</div>
          <div className="flex items-center gap-1 font-mono text-2xl font-bold tabular-nums text-[#B45309]">
            +{starsEarned}
            <Star className="h-5 w-5 fill-[#FACC15] text-[#B45309]" />
          </div>
        </div>
      </div>
      <button
        onClick={() => {
          sound.click();
          onFinish();
        }}
        className="game-btn mt-6 cursor-pointer rounded-2xl bg-[#16A34A] px-8 py-3 text-base font-bold text-white hover:bg-[#22C55E]"
      >
        Kembali ke Sekolah
      </button>
    </div>
  );
}

// ======================================================
// 1. MATEMATIKA MODAL
// ======================================================
export function MathGameModal({
  onComplete,
  onClose,
}: {
  onComplete: (score: number, stars: number) => void;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const q = MATH_QUESTIONS[idx];
  const isRight = selected === q.correctIndex;

  const choose = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.correctIndex) {
      sound.correct();
      setCorrectCount((c) => c + 1);
    } else {
      sound.wrong();
    }
  };

  const next = () => {
    sound.click();
    if (idx + 1 < MATH_QUESTIONS.length) {
      setIdx((n) => n + 1);
      setSelected(null);
    } else {
      sound.star();
      setDone(true);
    }
  };

  const starsEarned = Math.max(2, correctCount);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2135]/65 p-4">
      <div className="game-panel animate-pop-in w-full max-w-xl overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b-[3px] border-[#2A2135] bg-[#DC2626] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold sm:text-xl">
              Tugas Matematika · Bu Sari
            </h2>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="cursor-pointer rounded-lg p-1 hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {done ? (
            <MissionCompleteCard
              score={correctCount}
              maxScore={MATH_QUESTIONS.length}
              starsEarned={starsEarned}
              title="Tugas Matematika Selesai!"
              message={`Kamu menjawab benar ${correctCount} dari ${MATH_QUESTIONS.length} soal. Bu Sari bangga padamu!`}
              onFinish={() => onComplete(Math.round((correctCount / MATH_QUESTIONS.length) * 100), starsEarned)}
            />
          ) : (
            <div>
              <div className="mb-3 flex items-center justify-between text-xs font-bold text-[#6E627A]">
                <span>Soal {idx + 1} dari {MATH_QUESTIONS.length}</span>
                <span>{q.topic}</span>
              </div>

              <div className="mb-4 h-2.5 w-full overflow-hidden rounded-full bg-[#EFE6D2]">
                <div
                  className="h-full bg-[#DC2626] transition-all duration-300"
                  style={{ width: `${((idx + (selected !== null ? 1 : 0)) / MATH_QUESTIONS.length) * 100}%` }}
                />
              </div>

              <p className="font-display text-lg font-semibold leading-snug text-[#2A2135]">
                {q.prompt}
              </p>

              {/* Visual helper for kids */}
              {q.visual && (
                <div className="my-4 rounded-2xl border-2 border-[#E6DEC8] bg-[#FAF4E6] p-3 text-center">
                  {q.visual.kind === 'add' && (
                    <div className="flex flex-wrap items-center justify-center gap-2 text-2xl">
                      <span>{q.visual.emoji.repeat(q.visual.a)}</span>
                      <span className="font-display text-xl font-bold text-[#DC2626]">+</span>
                      <span>{q.visual.emoji.repeat(q.visual.b)}</span>
                    </div>
                  )}
                  {q.visual.kind === 'sub' && (
                    <div className="flex flex-wrap items-center justify-center gap-1 text-xl">
                      {Array.from({ length: q.visual.a }).map((_, k) => (
                        <span
                          key={k}
                          className={k >= q.visual!.a - q.visual!.b ? 'opacity-25 line-through' : ''}
                        >
                          {q.visual!.emoji}
                        </span>
                      ))}
                    </div>
                  )}
                  {q.visual.kind === 'mult' && (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {Array.from({ length: q.visual.a }).map((_, g) => (
                        <span
                          key={g}
                          className="rounded-xl border border-[#D9CEB4] bg-white px-2 py-1 text-lg"
                        >
                          {q.visual!.emoji.repeat(q.visual!.b)}
                        </span>
                      ))}
                    </div>
                  )}
                  {q.visual.kind === 'fraction' && (
                    <div className="flex items-center justify-center gap-1.5">
                      {Array.from({ length: q.visual.b }).map((_, slice) => (
                        <div
                          key={slice}
                          className={`flex h-12 w-12 items-center justify-center rounded-xl border-2 border-[#2A2135] text-2xl ${
                            slice < q.visual!.a ? 'bg-[#FCA5A5]' : 'bg-white'
                          }`}
                        >
                          {q.visual!.emoji}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <div className="mt-4 grid grid-cols-2 gap-3">
                {q.options.map((opt, i) => {
                  const chosen = selected === i;
                  const correctOpt = i === q.correctIndex;
                  let style = 'bg-white text-[#2A2135] hover:bg-[#FEF3C7]';
                  if (selected !== null) {
                    if (correctOpt) style = 'bg-[#16A34A] text-white';
                    else if (chosen) style = 'bg-[#EF4444] text-white';
                    else style = 'bg-[#F3EDE0] text-[#8E829A]';
                  }
                  return (
                    <button
                      key={i}
                      onClick={() => choose(i)}
                      disabled={selected !== null}
                      className={`game-btn cursor-pointer rounded-2xl py-3.5 text-lg font-bold ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selected !== null && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border-2 border-[#E6DEC8] bg-[#FAF4E6] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-bold text-[#2A2135]">
                    {isRight ? 'Benar! ' : 'Belum tepat. '}
                    <span className="font-semibold text-[#5C5069]">{q.explanation}</span>
                  </p>
                  <button
                    onClick={next}
                    className="game-btn shrink-0 cursor-pointer rounded-xl bg-[#2A2135] px-5 py-2 text-sm font-bold text-white"
                  >
                    {idx + 1 < MATH_QUESTIONS.length ? 'Lanjut' : 'Lihat Nilai'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ======================================================
// 2. SAINS / IPA MODAL (Sortir Wujud Benda + Rawat Tanaman + Kuis)
// ======================================================
export function ScienceGameModal({
  onComplete,
  onClose,
}: {
  onComplete: (score: number, stars: number) => void;
  onClose: () => void;
}) {
  const [stage, setStage] = useState<'sort' | 'plant' | 'quiz' | 'done'>('sort');
  const [sortIdx, setSortIdx] = useState(0);
  const [sortFeedback, setSortFeedback] = useState('');
  const [score, setScore] = useState(0);

  // Plant growing simulation
  const [water, setWater] = useState(30);
  const [sun, setSun] = useState(25);
  const [growth, setGrowth] = useState(0);

  // Quiz
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSel, setQuizSel] = useState<number | null>(null);

  const curItem = MATTER_ITEMS[sortIdx];

  const handleSort = (choice: MatterState) => {
    if (choice === curItem.state) {
      sound.correct();
      setScore((s) => s + 1);
      setSortFeedback(`Betul! ${curItem.name} adalah benda ${choice}.`);
      setTimeout(() => {
        setSortFeedback('');
        if (sortIdx + 1 < MATTER_ITEMS.length) {
          setSortIdx((n) => n + 1);
        } else {
          setStage('plant');
        }
      }, 650);
    } else {
      sound.wrong();
      setSortFeedback(`Coba lagi! Petunjuk: ${curItem.hint}`);
    }
  };

  const giveWater = () => {
    sound.catch();
    const nw = Math.min(100, water + 25);
    setWater(nw);
    setGrowth((g) => Math.min(100, g + (nw <= 90 ? 18 : 8)));
  };

  const giveSun = () => {
    sound.pop();
    const ns = Math.min(100, sun + 25);
    setSun(ns);
    setGrowth((g) => Math.min(100, g + (ns <= 90 ? 18 : 8)));
  };

  const maxScore = MATTER_ITEMS.length + SCIENCE_QUIZ.length + 1;
  const qItem = SCIENCE_QUIZ[quizIdx];

  const handleQuizChoose = (i: number) => {
    if (quizSel !== null) return;
    setQuizSel(i);
    if (i === qItem.correctIndex) {
      sound.correct();
      setScore((s) => s + 1);
    } else {
      sound.wrong();
    }
  };

  const nextQuiz = () => {
    sound.click();
    if (quizIdx + 1 < SCIENCE_QUIZ.length) {
      setQuizIdx((n) => n + 1);
      setQuizSel(null);
    } else {
      sound.star();
      setStage('done');
    }
  };

  const starsEarned = Math.max(3, Math.round((score / maxScore) * 5));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2135]/65 p-4">
      <div className="game-panel animate-pop-in w-full max-w-xl overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b-[3px] border-[#2A2135] bg-[#16A34A] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <FlaskConical className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold sm:text-xl">
              Praktik Sains IPA · Pak Budi
            </h2>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="cursor-pointer rounded-lg p-1 hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {stage === 'done' && (
            <MissionCompleteCard
              score={score}
              maxScore={maxScore}
              starsEarned={starsEarned}
              title="Eksperimen Sains Berhasil!"
              message="Kamu hebat memilah wujud benda, merawat tanaman, dan menjawab kuis IPA!"
              onFinish={() => onComplete(Math.min(100, Math.round((score / maxScore) * 100)), starsEarned)}
            />
          )}

          {stage === 'sort' && (
            <div className="text-center">
              <div className="mb-1 text-xs font-bold text-[#6E627A]">
                Tahap 1/3 · Sortir Wujud Benda ({sortIdx + 1}/{MATTER_ITEMS.length})
              </div>
              <h3 className="font-display text-xl font-bold text-[#2A2135]">
                Termasuk wujud apakah benda ini?
              </h3>

              <div className="my-5 inline-flex flex-col items-center rounded-3xl border-[3px] border-[#2A2135] bg-[#F0FDF4] px-10 py-6 shadow-[0_4px_0_#2A2135]">
                <span className="text-5xl">{curItem.icon}</span>
                <span className="mt-2 font-display text-xl font-bold text-[#2A2135]">
                  {curItem.name}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => handleSort('padat')}
                  className="game-btn cursor-pointer rounded-2xl bg-[#FEF3C7] py-3.5 text-base font-bold text-[#2A2135] hover:bg-[#FDE68A]"
                >
                  Padat
                </button>
                <button
                  onClick={() => handleSort('cair')}
                  className="game-btn cursor-pointer rounded-2xl bg-[#DBEAFE] py-3.5 text-base font-bold text-[#1E3A8A] hover:bg-[#BFDBFE]"
                >
                  Cair
                </button>
                <button
                  onClick={() => handleSort('gas')}
                  className="game-btn cursor-pointer rounded-2xl bg-[#F3E8FF] py-3.5 text-base font-bold text-[#581C87] hover:bg-[#E9D5FF]"
                >
                  Gas
                </button>
              </div>

              {sortFeedback && (
                <p className="mt-4 rounded-xl bg-[#FAF4E6] px-4 py-2 text-sm font-bold text-[#2A2135]">
                  {sortFeedback}
                </p>
              )}
            </div>
          )}

          {stage === 'plant' && (
            <div className="text-center">
              <div className="mb-1 text-xs font-bold text-[#6E627A]">
                Tahap 2/3 · Rawat Tanaman Ajaib
              </div>
              <h3 className="font-display text-xl font-bold text-[#2A2135]">
                Bantu bibit tumbuh jadi bunga matahari!
              </h3>

              <div className="my-4 flex flex-col items-center justify-center rounded-2xl border-2 border-[#E6DEC8] bg-gradient-to-b from-[#DBEAFE] to-[#DCFCE7] py-6">
                <div className="text-7xl transition-transform duration-300" style={{ transform: `scale(${0.85 + growth / 260})` }}>
                  {growth < 30 ? '🌱' : growth < 65 ? '🌿' : growth < 95 ? '🌼' : '🌻'}
                </div>
                <div className="mt-3 text-sm font-bold text-[#166534]">
                  Pertumbuhan: <span className="font-mono">{growth}%</span>
                </div>
                <div className="mt-2 h-3 w-56 overflow-hidden rounded-full border border-[#2A2135] bg-white">
                  <div
                    className="h-full bg-[#16A34A] transition-all duration-300"
                    style={{ width: `${growth}%` }}
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <button
                  onClick={giveWater}
                  className="game-btn flex cursor-pointer items-center gap-2 rounded-2xl bg-[#38BDF8] px-5 py-3 text-sm font-bold text-[#0C4A6E] hover:bg-[#7DD3FC]"
                >
                  <Droplets className="h-4 w-4" />
                  <span>Siram Air ({water}%)</span>
                </button>
                <button
                  onClick={giveSun}
                  className="game-btn flex cursor-pointer items-center gap-2 rounded-2xl bg-[#FACC15] px-5 py-3 text-sm font-bold text-[#2A2135] hover:bg-[#FDE047]"
                >
                  <Sun className="h-4 w-4" />
                  <span>Cahaya ({sun}%)</span>
                </button>
              </div>

              {growth >= 100 && (
                <button
                  onClick={() => {
                    sound.correct();
                    setScore((s) => s + 1);
                    setStage('quiz');
                  }}
                  className="game-btn mt-5 inline-flex cursor-pointer items-center gap-2 rounded-2xl bg-[#16A34A] px-6 py-2.5 text-sm font-bold text-white"
                >
                  <Sprout className="h-4 w-4" />
                  <span>Hore Mekar! Lanjut Kuis IPA</span>
                </button>
              )}
            </div>
          )}

          {stage === 'quiz' && (
            <div>
              <div className="mb-2 text-xs font-bold text-[#6E627A]">
                Tahap 3/3 · Kuis IPA ({quizIdx + 1}/{SCIENCE_QUIZ.length})
              </div>
              <p className="font-display text-lg font-semibold leading-snug text-[#2A2135]">
                {qItem.prompt}
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {qItem.options.map((opt, i) => {
                  const chosen = quizSel === i;
                  const right = i === qItem.correctIndex;
                  let style = 'bg-white text-[#2A2135] hover:bg-[#DCFCE7]';
                  if (quizSel !== null) {
                    if (right) style = 'bg-[#16A34A] text-white';
                    else if (chosen) style = 'bg-[#EF4444] text-white';
                    else style = 'bg-[#F3EDE0] text-[#8E829A]';
                  }
                  return (
                    <button
                      key={i}
                      onClick={() => handleQuizChoose(i)}
                      disabled={quizSel !== null}
                      className={`game-btn cursor-pointer rounded-2xl px-4 py-3 text-left text-sm font-bold ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {quizSel !== null && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border-2 border-[#E6DEC8] bg-[#FAF4E6] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-bold text-[#2A2135]">
                    {quizSel === qItem.correctIndex ? 'Benar! ' : 'Belum tepat. '}
                    <span className="font-semibold text-[#5C5069]">{qItem.explanation}</span>
                  </p>
                  <button
                    onClick={nextQuiz}
                    className="game-btn shrink-0 cursor-pointer rounded-xl bg-[#2A2135] px-5 py-2 text-sm font-bold text-white"
                  >
                    {quizIdx + 1 < SCIENCE_QUIZ.length ? 'Lanjut' : 'Selesai'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ======================================================
// 3. BAHASA INDONESIA MODAL
// ======================================================
export function BahasaGameModal({
  onComplete,
  onClose,
}: {
  onComplete: (score: number, stars: number) => void;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const q = BAHASA_QUESTIONS[idx];

  const choose = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.correctIndex) {
      sound.correct();
      setCorrect((c) => c + 1);
    } else {
      sound.wrong();
    }
  };

  const next = () => {
    sound.click();
    if (idx + 1 < BAHASA_QUESTIONS.length) {
      setIdx((n) => n + 1);
      setSelected(null);
    } else {
      sound.star();
      setDone(true);
    }
  };

  const starsEarned = Math.max(2, correct);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2135]/65 p-4">
      <div className="game-panel animate-pop-in w-full max-w-xl overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b-[3px] border-[#2A2135] bg-[#7E57C2] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            <h2 className="font-display text-lg font-bold sm:text-xl">
              Tantangan Bahasa Indonesia · Citra
            </h2>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="cursor-pointer rounded-lg p-1 hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {done ? (
            <MissionCompleteCard
              score={correct}
              maxScore={BAHASA_QUESTIONS.length}
              starsEarned={starsEarned}
              title="Keren! Bahasa Indonesia Tuntas"
              message={`Kamu menjawab benar ${correct} dari ${BAHASA_QUESTIONS.length} pertanyaan bersama Citra.`}
              onFinish={() => onComplete(Math.round((correct / BAHASA_QUESTIONS.length) * 100), starsEarned)}
            />
          ) : (
            <div>
              <div className="mb-2 text-xs font-bold text-[#6E627A]">
                Soal {idx + 1} dari {BAHASA_QUESTIONS.length} ·{' '}
                {q.kind === 'sinonim' ? 'Sinonim' : q.kind === 'antonim' ? 'Antonim' : 'Kalimat Sopan'}
              </div>
              <p className="font-display text-lg font-semibold leading-snug text-[#2A2135]">
                {q.prompt}
              </p>
              {q.target && (
                <div className="my-4 inline-block rounded-2xl border-2 border-[#2A2135] bg-[#F3E8FF] px-6 py-2 font-display text-2xl font-bold text-[#581C87]">
                  {q.target}
                </div>
              )}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {q.options.map((opt, i) => {
                  const right = i === q.correctIndex;
                  let style = 'bg-white text-[#2A2135] hover:bg-[#F3E8FF]';
                  if (selected !== null) {
                    if (right) style = 'bg-[#16A34A] text-white';
                    else if (selected === i) style = 'bg-[#EF4444] text-white';
                    else style = 'bg-[#F3EDE0] text-[#8E829A]';
                  }
                  return (
                    <button
                      key={i}
                      onClick={() => choose(i)}
                      disabled={selected !== null}
                      className={`game-btn cursor-pointer rounded-2xl px-4 py-3 text-left text-sm font-bold ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {selected !== null && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border-2 border-[#E6DEC8] bg-[#FAF4E6] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-bold text-[#2A2135]">
                    {selected === q.correctIndex ? 'Benar! ' : 'Belum tepat. '}
                    <span className="font-semibold text-[#5C5069]">{q.explanation}</span>
                  </p>
                  <button
                    onClick={next}
                    className="game-btn shrink-0 cursor-pointer rounded-xl bg-[#2A2135] px-5 py-2 text-sm font-bold text-white"
                  >
                    {idx + 1 < BAHASA_QUESTIONS.length ? 'Lanjut' : 'Selesai'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ======================================================
// 4. UJIAN AKHIR SD MODAL
// ======================================================
export function FinalExamModal({
  onComplete,
  onClose,
}: {
  onComplete: (score: number, stars: number) => void;
  onClose: () => void;
}) {
  const [idx, setIdx] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);

  const q = FINAL_EXAM_QUESTIONS[idx];

  const choose = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.correctIndex) {
      sound.correct();
      setCorrect((c) => c + 1);
    } else {
      sound.wrong();
    }
  };

  const next = () => {
    sound.click();
    if (idx + 1 < FINAL_EXAM_QUESTIONS.length) {
      setIdx((n) => n + 1);
      setSelected(null);
    } else {
      sound.fanfare();
      setDone(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2A2135]/70 p-4">
      <div className="game-panel animate-pop-in w-full max-w-xl overflow-hidden rounded-3xl">
        <div className="flex items-center justify-between border-b-[3px] border-[#2A2135] bg-[#1E4E8C] px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-[#FACC15]" />
            <h2 className="font-display text-lg font-bold sm:text-xl">
              Ujian Akhir SD Kelas 6
            </h2>
          </div>
          <button onClick={onClose} aria-label="Tutup" className="cursor-pointer rounded-lg p-1 hover:bg-white/20">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {done ? (
            <MissionCompleteCard
              score={correct}
              maxScore={FINAL_EXAM_QUESTIONS.length}
              starsEarned={5}
              title="Hore! Kamu Lulus Ujian SD!"
              message="Sekarang pergilah ke Panggung Wisuda di tengah halaman untuk menerima Ijazah SD dan bersiap ke SMP!"
              onFinish={() => onComplete(Math.max(75, Math.round((correct / FINAL_EXAM_QUESTIONS.length) * 100)), 5)}
            />
          ) : (
            <div>
              <div className="mb-2 text-xs font-bold text-[#6E627A]">
                Ujian {idx + 1} dari {FINAL_EXAM_QUESTIONS.length} · {q.subject}
              </div>
              <p className="font-display text-lg font-semibold leading-snug text-[#2A2135]">
                {q.prompt}
              </p>
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {q.options.map((opt, i) => {
                  const right = i === q.correctIndex;
                  let style = 'bg-white text-[#2A2135] hover:bg-[#DBEAFE]';
                  if (selected !== null) {
                    if (right) style = 'bg-[#16A34A] text-white';
                    else if (selected === i) style = 'bg-[#EF4444] text-white';
                    else style = 'bg-[#F3EDE0] text-[#8E829A]';
                  }
                  return (
                    <button
                      key={i}
                      onClick={() => choose(i)}
                      disabled={selected !== null}
                      className={`game-btn cursor-pointer rounded-2xl px-4 py-3 text-left text-sm font-bold ${style}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {selected !== null && (
                <div className="mt-4 flex flex-col gap-3 rounded-2xl border-2 border-[#E6DEC8] bg-[#FAF4E6] p-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-bold text-[#2A2135]">
                    {selected === q.correctIndex ? 'Benar! ' : 'Catatan: '}
                    <span className="font-semibold text-[#5C5069]">{q.explanation}</span>
                  </p>
                  <button
                    onClick={next}
                    className="game-btn shrink-0 cursor-pointer rounded-xl bg-[#1E4E8C] px-5 py-2 text-sm font-bold text-white"
                  >
                    {idx + 1 < FINAL_EXAM_QUESTIONS.length ? 'Soal Berikutnya' : 'Hasil Ujian'}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
