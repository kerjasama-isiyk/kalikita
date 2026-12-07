export interface DemoResult { attempts: number; hintsViewed: number; solved: boolean; }
export function feedbackKind(result: DemoResult): 'pending'|'retry'|'correct' {
 return result.solved?'correct':result.attempts>0?'retry':'pending';
}
export function nextHintLevel(current: number, total: number): number {
 return Math.min(Math.max(0,total),Math.max(0,current)+1);
}
export function resultMessage(result: DemoResult): string {
 return result.hintsViewed>0?'Kamu berhasil dengan berlatih dan menggunakan bantuan.':result.attempts>1?'Kamu berhasil setelah mencoba lagi.':'Kamu berhasil menyelesaikan contoh ini.';
}
