import {expect, it} from 'vitest';
import {getQuestion, questions, shuffledOptions, pickPractice} from './learningEngine';
import {numberRange} from './numberRange';
import bank from './learning-bank.json';
import {practiceVariants} from './practiceVariants';
import {lessonsForGrade} from './lessonRegistry';

it('retains the keys of all 238 shortened prompts and resolves equivalent options', () => {
  const long = bank.questions.filter(q => q.grade === 1 && q.question.split(/\s+/).length >= 14);
  expect(long).toHaveLength(238);
  for (const original of long) {
    const q = getQuestion(original.id);
    expect(q.question.length).toBeLessThan(original.question.length);
    expect(q.accepted_answers).toEqual(original.accepted_answers);
    if (q.visual?.type !== 'group_array' || !q.options ||
        !['G1-C08', 'G1-C09'].includes(q.competency_id)) continue;
    const total = q.visual.groups * q.visual.members_per_group;
    const matching = q.options.filter(o => {
      const numbers = o.text.split(/ [×+] /).map(Number);
      return (o.text.includes('×') ? numbers[0]*numbers[1] : numbers.reduce((a,b)=>a+b)) === total;
    });
    expect(matching.map(o=>o.value)).toEqual(q.accepted_answers);
  }
});

it('preserves the historic choice on a submitted item only', () => {
  const q = getQuestion('DG1-019');
  expect(q.question).toBe('2 kantong isi 4 stiker. Pilih perkaliannya!');
  expect(shuffledOptions(q,'s').map(o=>o.value)).not.toContain('4 × 2');
  expect(shuffledOptions(q,'s','4 × 2').map(o=>o.value)).toContain('4 × 2');
});

it('checks every grid against its start and destination', () => {
  const grids = questions.filter(q => q.visual?.type === 'coordinate_grid');
  expect(grids).toHaveLength(23);
  const steps:Record<string,number> = {satu:1,dua:2,tiga:3};
  for (const q of grids) {
    if (q.visual?.type !== 'coordinate_grid') throw Error(q.id);
    const {start,columns,rows} = q.visual;
    expect([columns,rows]).toEqual([8,8]);
    if (q.id !== 'AP-G5-C13-V01') expect(q.question).toContain(start);
    let x = start.charCodeAt(0), y = Number(start[1]);
    for (const [,count,dir] of q.question.matchAll(/(satu|dua|tiga) (?:petak )?ke (kanan|kiri|atas|bawah)/gi)) {
      const n = steps[count.toLowerCase()];
      if (dir === 'kanan') x += n;
      if (dir === 'kiri') x -= n;
      if (dir === 'atas') y -= n;
      if (dir === 'bawah') y += n;
    }
    expect(q.accepted_answers,q.id).toEqual([String.fromCharCode(x)+y]);
  }
});

it('starts skip counting within 20 and explains descending sequences in both directions', () => {
  expect(numberRange(pickPractice(1,'G1-C07',2,[],[]))).toBe(0);
  for(const suffix of [3,4,5]){
    const q = getQuestion('G1-C03-M111-UR'+suffix);
    expect(JSON.stringify(q.hints)).not.toContain('-1');
    expect(q.hints[2].text).toContain(suffix===5?'Tambahkan':'Kurangi');
  }
});

it('keeps 50 lessons linked and resolves every template field', () => {
  const lessons = ([1,2,4,5] as const).flatMap(g=>lessonsForGrade(g));
  expect(lessons).toHaveLength(50);
  for (const lesson of lessons) {
    expect(lesson.concept_explanation && lesson.example && lesson.strategy).toBeTruthy();
    expect(lesson.practice_question_ids.every(id=>getQuestion(id).competency_id===lesson.competency_id)).toBe(true);
  }
  expect(practiceVariants.every(q=>!/[{}]/.test(q.question))).toBe(true);
  expect(practiceVariants.filter(q=>q.sourceId==='TPL-01' && q.question.includes('kotak'))).toHaveLength(5);
});

it('matches container prompts to all 51 expression choices and 12 numeric inputs', () => {
  const items = questions.filter(q=>q.competency_id==='G1-C09' &&
    (typeof q.accepted_answers[0]==='string' || !q.options));
  expect(items).toHaveLength(63);
  expect(items.filter(q=>q.options)).toHaveLength(51);
  for(const q of items){
    const v=q.visual;
    if(v?.type!=='group_array') throw Error(q.id);
    expect(q.question).toMatch(new RegExp(`^${v.groups} (keranjang|piring|kotak|kantong|kartu) isi ${v.members_per_group} ${v.object}\\. `));
    expect(q.question.endsWith(q.options?'Pilih perkaliannya!':'Berapa semuanya?')).toBe(true);
    expect(q.accepted_answers).toEqual([q.options ? `${v.groups} × ${v.members_per_group}` : v.groups*v.members_per_group]);
    expect(JSON.stringify(q.hints)).not.toMatch(/bilangan pertama|di depan|menempatkan/);
    if(q.options) expect(new Set(q.options.map(o=>o.value)).size).toBe(q.options.length);
  }
  expect(getQuestion('G1-C09-003').question).toBe('2 kantong isi 3 kelereng. Pilih perkaliannya!');
});

it('connects containers to groups in the lesson and spoken introduction', () => {
  const lesson=lessonsForGrade(1).find(l=>l.competency_id==='G1-C09')!;
  expect(lesson.concept_explanation).toContain('Satu wadah berarti satu kelompok');
  expect(lesson.spoken_intro).toBe(lesson.concept_explanation);
  expect(lesson.example).toContain('2 × 4');
});
