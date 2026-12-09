/* Study Go — Go模試（本番形式の5教科模試）の一覧
   国語 → 英語 → 数学 → 理科 → 社会 の順に、1教科45分ずつ続けて受ける。1回だけ受けられる（見直しはあとでできる）。
   各教科の問題は js/data/go12-*.js（12月）・go01-*.js（1月）。それぞれ SG.GO_EXAMS に入る。
   open：端末の日付がこの日（年, 月-1, 日）になったら、入試タブに出す（なしは、いつでも出す） */
(function (SG) {
  'use strict';
  SG.GO_MOSHI = [
    { id: 'go12', title: 'Go模試（12月）', open: null },
    { id: 'go01', title: 'Go模試（1月）', open: [2027, 0, 1] }
  ];
  SG.GO_EXAMS = SG.GO_EXAMS || [];
})(window.SG);
