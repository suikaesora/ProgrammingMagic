// 修行5: ループ魔法（while 文）

export default {
  id: 'l05',
  title: 'ループ魔法の修行',
  summary: '条件が true の間、同じことをくりかえそう。無限ループにも気をつけよう。',
  difficulty: 2,
  items: ['candle', 'owl', 'key'],
  template: `/*@USER@*/`,

  explain: {
    html: `
      <h2>ループ魔法：〜の間くりかえす</h2>
      <p><code>while</code> は、<strong>条件が true の間、{ } の中を何度もくりかえす</strong>魔法だ。</p>
      <pre><code>while (条件) {
  // 条件が true の間、ここをくりかえす
}</code></pre>

      <h3>1単語ずつ読んでみよう</h3>
      <pre><code>while (coin &lt; 3) {
  coin = coin + 1;
}</code></pre>
      <p>まず1行目の <code>while (coin &lt; 3) {</code>。形は分岐魔法の <code>if</code> とそっくりだ。</p>
      <table>
        <tr><th>部品</th><th>意味</th></tr>
        <tr><td><code>while</code></td><td>「〜の<strong>間</strong>くりかえす」という合図の言葉</td></tr>
        <tr><td><code>( )</code></td><td>この中に<strong>条件</strong>を書く。かっこは必ずつける</td></tr>
        <tr><td><code>coin &lt; 3</code></td><td>条件。「coin の中身が 3 より小さい」</td></tr>
        <tr><td><code>{</code></td><td>くりかえす中身の<strong>始まり</strong></td></tr>
        <tr><td><code>}</code></td><td>くりかえす中身の<strong>おわり</strong>。ここまで来たら、<strong>条件の行にもどる</strong></td></tr>
      </table>
      <p>つなげて読むと「<strong>coin が 3 より小さい間、{ } の中をくりかえす</strong>」となる。</p>
      <p class="note"><code>if</code> とのちがいは <code>}</code> のあと。<code>if</code> は1回やったら次の行へ進むが、<code>while</code> は<strong>条件の行にもどって、もう一度調べる</strong>。false になったときだけ <code>}</code> の次へ進む。</p>

      <p>次に中身の <code>coin = coin + 1;</code>。くりかえしではよく使う形だ。</p>
      <table>
        <tr><th>部品</th><th>意味</th></tr>
        <tr><td><code>coin</code>（左）</td><td>値を<strong>入れる先</strong>の箱</td></tr>
        <tr><td><code>=</code></td><td>右の値を、左の箱に<strong>入れる</strong>（「等しい」ではない）</td></tr>
        <tr><td><code>coin + 1</code>（右）</td><td>いまの coin の中身に 1 をたした値</td></tr>
        <tr><td><code>;</code></td><td>命令のおわり</td></tr>
      </table>
      <p>つなげて読むと「<strong>いまの coin に 1 をたして、coin に入れなおす</strong>」となる。coin が 0 なら 1 に、1 なら 2 に増える。<br>
      右側を先に計算してから、左の箱に入れる、という順番がポイントだ。</p>

      <h3>動きを追ってみる</h3>
      <pre><code>let coin = 0;
while (coin &lt; 3) {
  coin = coin + 1;
  print(coin);
}</code></pre>
      <table>
        <tr><th>回</th><th>条件 <code>coin &lt; 3</code></th><th>したこと</th></tr>
        <tr><td>1回目</td><td>0 &lt; 3 → true</td><td>coin が 1 になり、1 と出す</td></tr>
        <tr><td>2回目</td><td>1 &lt; 3 → true</td><td>coin が 2 になり、2 と出す</td></tr>
        <tr><td>3回目</td><td>2 &lt; 3 → true</td><td>coin が 3 になり、3 と出す</td></tr>
        <tr><td>—</td><td>3 &lt; 3 → <strong>false</strong></td><td>くりかえしを終わって、次の行へ</td></tr>
      </table>
      <p>「ゆっくり実行」で、条件の行と中身の行を行ったり来たりするようすを見てみよう。</p>

      <h3>無限ループに気をつけろ</h3>
      <p>条件がいつまでも false にならないと、くりかえしが<strong>永遠に終わらない</strong>。これを<strong>無限ループ</strong>という。</p>
      <pre><code>let coin = 0;
while (coin &lt; 3) {
  print(coin);   // coin を増やし忘れている！ ずっと 0 &lt; 3 のまま…
}</code></pre>
      <p>本物のゲームなら画面が固まってしまう。この道場では、長すぎると「処理が長すぎるため止めました」というエラーで止めてくれる。<strong>中身の中で、条件に使う変数がちゃんと変わっているか</strong>を確かめること。</p>

      <details class="tips">
        <summary>💡 もっと知りたい人へ（TIPS）</summary>
        <p><code>break;</code> と書くと、その場でくりかえしを終わらせられる。</p>
        <p>くりかえしの中に <code>waitKey()</code> を入れると、キーが押されるたびに1周する。<code>while (true) { … }</code> のように条件がずっと true でも、キーを待つ間は止まっているので固まらない。ゲームの「ターン」を作るときに役立つ技だ。</p>
      </details>
    `,
    sampleCode: `let coin = 0;
while (coin < 3) {
  coin = coin + 1;
  print(coin);
}
print("くりかえしが終わった");`,
    master: ['while は「〜の間くりかえす」魔法だぞよ。', '条件がいつか false になるようにするのだぞよ。'],
  },

  task: {
    problemHtml: `
      <h3>課題：たおれるまで、こうげき！</h3>
      <p>スライムの HP は <strong>20</strong>。レンのこうげきは1回で <strong>6</strong> ダメージ。</p>
      <ol>
        <li><code>while</code> を使って、<strong>HP が 0 より大きい間</strong>、こうげきをくりかえそう</li>
        <li>1回こうげきするたびに、HP を 6 へらして、<code>print("のこりHP " + hp);</code> と出そう</li>
        <li>くりかえしが終わったら、<strong>スライムをたおした！</strong> と出そう</li>
      </ol>
    `,
    answerCode: `let hp = 20;
render(200, 200, "slime");
while (hp > 0) {
  hp = hp - 6;
  print("のこりHP " + hp);
}
print("スライムをたおした！");`,
    hiddenLines: [3, 4, 5, 6, 7],
    starterCode: `let hp = 20;
render(200, 200, "slime");
`,
    refs: ['print'],
    master: ['HP をへらし忘れると、無限ループになるぞよ。'],
    failMessage: 'のこりHP が 14 → 8 → 2 → -4 と出て、最後に「たおした」と出ているかをたしかめるのだぞよ。',
  },

  check(result) {
    // 「のこりHP」の行から数を取り出して、14, 8, 2, -4 の順になっているか
    const hps = result.logs.filter((l) => l.includes('HP')).map((l) => Number((l.match(/-?\d+/) || [])[0]));
    const ok = JSON.stringify(hps) === JSON.stringify([14, 8, 2, -4]);
    return ok && result.vars.hp === -4 && result.logs.some((l) => l.includes('たおした'));
  },
};
