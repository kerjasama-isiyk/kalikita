import base from './daily-metadata.json';
import academic from './academic-runtime.json';
import type {Competency,Fact,GradeRule} from './dailyEngine';
type DailyMetadata={version:string;policyVersion:string;gradeRules:Record<string,GradeRule>;competencies:Competency[];facts:Fact[];recallByQuestion:Record<string,string|null>;lessons:Record<string,{name:string;explanation:string;example:string;strategy:string}>};
export const dailyMetadata:DailyMetadata={...base,gradeRules:{...base.gradeRules,...academic.gradeRules},competencies:[...base.competencies,...academic.competencies],lessons:{
  ...base.lessons,
  ...academic.lessons,
  'G1-C09': {
    ...base.lessons['G1-C09'],
    explanation: 'Satu wadah berarti satu kelompok. Tulis jumlah wadah dulu, lalu kalikan dengan isi tiap wadah.',
    example: '2 keranjang isi 4 apel. Kita tulis 2 × 4, dibaca dua kali empat. Jadi, 4 + 4 = 8 apel.',
    strategy: 'Hitung keranjang, kotak, atau kantongnya. Lalu hitung benda di satu wadah. Isinya harus sama banyak.'
  }
}};
