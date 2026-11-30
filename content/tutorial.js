// 練習部（修行0：修行の掟）の手順。上から順に進みます。
//
//  scene   : 'explain'（解説パート） | 'task'（課題パート）
//  target  : 光らせる要素（data-tut 属性の値）。null なら画面中央に吹き出しだけ
//  text    : 師匠（ゾルク）の台詞
//  advance : 'next' … 吹き出しの ▶ で進む
//            'event:<名前>' … その操作をしたら進む
//              run:start  … 「実行」を押した
//              step:start … 「ゆっくり実行」か「1行すすめる」を押した
//              nav:task   … 課題パートへ移動した
//              reveal     … 行隠しをはがした
//              clear      … 課題をクリアした
//            （一度その操作をして先へ進んだあとは、◀ でもどっても ▶ で通れる）
//  ◀ でいつでも1つ前の手順にもどれる。解説と課題をまたぐときは画面も移動する
//  block   : false にすると、光らせた場所以外も操作できる（初期値 true）
//  touch   : false にすると、光らせた場所もクリックできない（見せるだけ。初期値 true）
//  figure  : 台詞の下に出す図（HTML）。省略可。部品のクラス（tf-○○）は css/components.css にある
//
// 使える target：explain-text, sample-code, lesson-info, stage, controls, btn-run,
//   btn-step-auto, btn-step-one, status, speed, side, btn-go-task,
//   rate, tab-explain,
//   problem, task-sample, user-code, btn-sample-run

export const tutorialSteps = [
  // ---- 解説パート ----
  { scene: 'explain', target: null, advance: 'next',
    text: 'よく来たな、レン。ここが修行の場だぞよ。まずは画面の見方を教えよう。' },
  { scene: 'explain', target: 'explain-text', advance: 'next',
    text: '左は「解説」。わしが書いた魔法の教えだ。修行の前に読むのだぞよ。' },
  { scene: 'explain', target: 'sample-code', advance: 'next',
    text: 'まんなかは「お手本コード」。自由に書きかえてよいぞよ。下の「リセット」で元にもどせる。' },
  { scene: 'explain', target: 'btn-run', advance: 'event:run:start',
    text: '「▶ 実行」を押すと、お手本コードが動く。押してみるのだぞよ。' },
  { scene: 'explain', target: 'stage', advance: 'next',
    text: '結果はこのキャンバスに出る。print の文字は、その下の出力に出るぞよ。' },
  { scene: 'explain', target: 'btn-step-auto', advance: 'event:step:start',
    text: '次は「🐢 ゆっくり実行」だ。コードが1行ずつ順番に動くようすを見られるぞよ。押してみよ。' },
  { scene: 'explain', target: 'side', advance: 'next',
    text: 'ゆっくり実行している間は、ここに変数の中身が出る。実行中の行は、お手本コードに色がつくぞよ。' },
  // ※ 'controls' は「課題へ」ボタンもふくむので、ここでは光らせない（どちらを押すか迷うため）
  { scene: 'explain', target: 'btn-step-one', advance: 'next',
    text: '「⏭ 1行すすめる」は、押すたびに1行だけ進む。じっくり見たいときに使うのだぞよ。' },
  { scene: 'explain', target: 'status', advance: 'next',
    text: 'ここには今の状態（待機中・実行中など）が出るぞよ。読めたら、吹き出しの ▶ で先へ進むのだ。' },
  { scene: 'explain', target: null, advance: 'next',
    text: 'まちがえるとエラーが出るが、こわがることはない。エラーは「ここがおかしい」と教えてくれる手紙だぞよ。' },
  { scene: 'explain', target: 'btn-go-task', advance: 'event:nav:task',
    text: 'わかったら「課題へ」進むのだぞよ。' },

  // ---- 課題パート ----
  { scene: 'task', target: 'problem', advance: 'next',
    text: '上には課題が書いてある。右には、使う命令の書き方メモもあるぞよ。' },
  { scene: 'task', target: 'task-sample', advance: 'event:reveal',
    text: '左下は課題のお手本だが、隠されておる。クリックするとはがせるぞよ。ためしに1枚はがしてみよ。' },
  // 解放率と宝箱の説明は、図つきで3つに分けて見せる
  // ※ 図の区切り（33%・67%）と宝箱の数は config.js の chestRule・explainPenalty に合わせて書いている。ルールを変えたら図も直す
  { scene: 'task', target: 'rate', advance: 'next',
    text: 'はがした割合を「解放率」というぞよ。隠れていた行のうち、何行はがしたかが、ここに出る。',
    figure: `
    <div class="tf-row">
      <div class="tf-lines">
        <div class="tf-line is-open">render(200, 200, "ren");</div>
        <div class="tf-line">？</div>
        <div class="tf-line">？</div>
      </div>
      <span class="tf-arrow">➜</span>
      <div class="tf-rate">
        <span class="tf-cap">解放率</span>
        <span class="tf-bar"><span style="width:33%"></span></span>
        <strong>1/3（33%）</strong>
      </div>
    </div>
    <div class="tf-note">はがした行 ÷ 隠れていた行</div>` },
  { scene: 'task', target: 'rate', advance: 'next',
    text: '次の修行からは、解放率が低いほど、クリアしたときの宝箱が多くなる。なるべく自分の力で書くのだぞよ。',
    figure: `
    <div class="tf-scale">
      <div class="tf-zone"><div class="tf-chests"><img class="tf-chest" src="assets/sprites/chest.png" alt=""><img class="tf-chest" src="assets/sprites/chest.png" alt=""><img class="tf-chest" src="assets/sprites/chest.png" alt=""></div><span class="tf-zone-bar"></span><span class="tf-cap">〜33%</span></div>
      <div class="tf-zone"><div class="tf-chests"><img class="tf-chest" src="assets/sprites/chest.png" alt=""><img class="tf-chest" src="assets/sprites/chest.png" alt=""></div><span class="tf-zone-bar"></span><span class="tf-cap">〜67%</span></div>
      <div class="tf-zone"><div class="tf-chests"><img class="tf-chest" src="assets/sprites/chest.png" alt=""></div><span class="tf-zone-bar"></span><span class="tf-cap">〜100%</span></div>
    </div>
    <div class="tf-long-arrow"><span>はがすほど</span><span class="tf-arrow">➜</span><span>宝箱がへる</span></div>` },
  { scene: 'task', target: 'tab-explain', advance: 'next', touch: false,
    text: '課題の途中でこの「解説」にもどると、宝箱が1つ減るぞよ。気をつけるのだ。この修行の宝箱は、いつも1つだがな。',
    figure: `
    <div class="tf-row">
      <span class="tf-tab">解説</span>
      <span class="tf-arrow">➜</span>
      <div class="tf-chests"><img class="tf-chest" src="assets/sprites/chest.png" alt=""><span class="tf-lost"><img class="tf-chest" src="assets/sprites/chest.png" alt=""><span class="tf-x">×</span></span></div>
      <strong class="tf-minus">−1</strong>
    </div>` },
  { scene: 'task', target: 'btn-sample-run', advance: 'next',
    text: '「お手本実行」を押すと、完成したときの動きを一度だけ見られるぞよ。' },
  { scene: 'task', target: 'user-code', advance: 'next', block: false,
    text: '右下が、おぬしがコードを書く場所だ。課題のとおりに書いてみるのだぞよ。' },
  { scene: 'task', target: 'btn-run', advance: 'event:clear', block: false,
    text: '書けたら「▶ 実行」。正しければクリアだぞよ！' },
];
