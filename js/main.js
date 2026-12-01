// エントリーポイント
import { startRouter, go } from './router.js';
import { applyTheme } from './core/theme.js';
import { store } from './core/storage.js';
import { getLessons, getLesson, allowPreview, clearPreview, allCleared } from './core/progress.js';
import { config } from '../content/config.js';
import { loadSprites } from './runner/sprites.js';

document.title = config.appTitle;
loadSprites(); // render() で使う画像を先に読み込んでおく
applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

// 制作・確認用のデバッグ機能（ブラウザのコンソールから使う）
//   __app.unlockAll()  すべての修行をクリア済みにする
//   __app.reset()      進捗をすべて消す
//   __app.state()      保存内容を見る
//   __app.open(10, 'task')  指定の修行だけを開く（番号か ID。'explain' か 'task'。クリアしても進捗に記録しない）
//   __app.closePreview()    __app.open で開いた修行を、ふつうの状態にもどす
//   __app.lessons()    修行の番号と ID の一覧
//   __app.help()       使える命令の一覧（ほかの命令の説明もここにある）

// 課題画面を開いているときだけ使える命令の前置き
function needTask() {
  const t = window.__app.task;
  if (!t) console.warn('課題画面で使う命令です。__app.open(番号, "task") で課題を開いてください。');
  return t || null;
}
// 実行結果のキャンバス（解説・課題画面に1つだけある）
function runCanvas() {
  const c = document.querySelector('.vp canvas');
  if (!c) console.warn('実行結果のキャンバスが見つかりません。解説か課題の画面で使ってください。');
  return c;
}
// キャンバスにキーを送る（runtimeApi はキャンバスの keydown / keyup を見ている）
function sendKey(canvas, type, key) {
  canvas.dispatchEvent(new KeyboardEvent(type, { key, bubbles: true, cancelable: true }));
}

const HELP = [
  ['__app.help()', '命令の一覧を表示'],
  ['__app.lessons()', '修行の番号・ID・名前の一覧'],
  ['__app.open(番号, "task")', '指定の修行だけを開く（"explain" か "task"。クリアしても記録しない）'],
  ['__app.closePreview()', '__app.open で開いた修行を、ふつうの状態にもどす'],
  ['__app.go("deco")', '画面を開く："home" "deco" "cert" "epilogue" "intro"'],
  ['__app.clearUpTo(番号)', '修行0〜番号までをクリア済み、それより後を未クリアにする（アイテムも合わせる）'],
  ['__app.unlockAll()', '全修行をクリア済みにする（アイテムも入手）'],
  ['__app.reset()', '進捗をすべて消して導入部からやり直す'],
  ['__app.state()', '保存内容を表示'],
  ['__app.answer()', '【課題画面】お手本の完成コードを「あなたのコード」に入れる'],
  ['__app.check()', '【課題画面】直前の実行結果でクリア判定を試し、判定に使う中身も表示する（クリア処理はしない）'],
  ['__app.revealAll()', '【課題画面】お手本の隠しを全部はがす（解放率・宝箱の確認用）'],
  ['__app.press("1")', '【実行中】キャンバスにキーを1回押したことにする（waitKey 用）。"1" "a" " " "ArrowUp" など'],
  ['__app.hold("ArrowRight", 1000)', '【実行中】キーをミリ秒のあいだ押しっぱなしにする（keyIsDown 用）'],
  ['__app.runner.result()', '直前の実行結果（check に渡される内容）'],
];

window.__app = {
  help() {
    console.table(HELP.map(([命令, 内容]) => ({ 命令, 内容 })));
  },
  state: () => JSON.parse(JSON.stringify(store.get())),
  lessons() {
    console.table(getLessons().map((l, i) => ({ 番号: i, id: l.id, title: l.title })));
  },
  open(which, part = 'explain') {
    const lesson = typeof which === 'number' ? getLessons()[which] : getLesson(which);
    if (!lesson) {
      console.warn(`修行「${which}」が見つかりません。__app.lessons() で一覧を見られます。`);
      return;
    }
    if (part !== 'explain' && part !== 'task') {
      console.warn("2つ目の引数は 'explain'（解説）か 'task'（課題）です。");
      return;
    }
    allowPreview(lesson.id);
    store.update((s) => {
      s.introSeen = true;
      s.avatar = s.avatar || config.avatars[0].id;
      delete s.attempts[lesson.id]; // 行隠し・お手本実行などを最初の状態にもどす
    });
    go(`#/lesson/${lesson.id}/${part}`);
  },
  closePreview() {
    clearPreview();
    location.hash = '#/home';
    location.reload();
  },
  reset() { store.reset(); location.hash = '#/intro'; location.reload(); },
  unlockAll() {
    store.update((s) => {
      s.introSeen = true;
      s.avatar = s.avatar || config.avatars[0].id;
      for (const l of getLessons()) {
        s.progress[l.id] = { cleared: true, bestRate: 0, clearedAt: Date.now() };
        for (const it of l.items || []) s.collection[it] = s.collection[it] || Date.now();
      }
    });
    location.hash = '#/home';
    location.reload();
  },

  /** 修行0〜n までをクリア済み、それより後を未クリアにする（途中まで進んだ状態の確認用） */
  clearUpTo(n) {
    const list = getLessons();
    if (typeof n !== 'number' || n < -1 || n >= list.length) {
      console.warn(`0〜${list.length - 1} の番号を入れてください（-1 で全部未クリア）。__app.lessons() で一覧を見られます。`);
      return;
    }
    store.update((s) => {
      s.introSeen = true;
      s.avatar = s.avatar || config.avatars[0].id;
      list.forEach((l, i) => {
        if (i <= n) {
          s.progress[l.id] = s.progress[l.id] || { cleared: true, bestRate: 0, clearedAt: Date.now() };
          for (const it of l.items || []) s.collection[it] = s.collection[it] || Date.now();
        } else {
          delete s.progress[l.id];
          delete s.attempts[l.id];
          for (const it of l.items || []) delete s.collection[it];
        }
      });
      // 持っていないアイテムは、装飾部屋からも外す
      s.deco.placed = s.deco.placed.filter((p) => s.collection[p.item]);
      if (n < list.length - 1) s.certSeen = false;
    });
    location.hash = '#/home';
    location.reload();
  },

  /** 画面を開く（修行の画面は __app.open を使う） */
  go(name) {
    const names = ['home', 'deco', 'cert', 'epilogue', 'intro'];
    if (!names.includes(name)) {
      console.warn(`開ける画面：${names.join(' / ')}（修行は __app.open(番号, "task")）`);
      return;
    }
    if ((name === 'cert' || name === 'epilogue') && !allCleared()) {
      console.warn('認定証・エピローグは全修行クリア後にだけ開けます。先に __app.unlockAll() を実行してください。');
      return;
    }
    // 導入部は「まだ見ていない」状態でないと開けないので、印を外す（最後まで進めばまた付く）
    if (name === 'intro') store.update((s) => { s.introSeen = false; });
    go(`#/${name}`);
  },

  /** 課題画面：お手本の完成コードを「あなたのコード」に入れる */
  answer() {
    const t = needTask();
    if (!t) return;
    t.userEditor.setValue(t.lesson.task?.answerCode || '');
    t.userEditor.clearMarks();
    console.log('お手本のコードを入れました。▶ 実行 で動かしてください。');
  },

  /** 課題画面：直前の実行結果でクリア判定を試す（クリア処理はしない） */
  check() {
    const t = needTask();
    if (!t || !this.runner) return;
    const result = this.runner.result();
    let ok;
    try { ok = t.check(result); } catch (e) { console.error('check の中でエラーが出ました', e); return; }
    console.log(ok ? '✅ クリア判定：OK' : '❌ クリア判定：NG', `（実行の状態：${this.runner.state}）`);
    console.log('変数 vars', result.vars);
    console.log('出力 logs', result.logs);
    console.log('押したキー keys', result.keys);
    console.log('描画 drawCalls', result.drawCalls);
    return ok;
  },

  /** 課題画面：お手本の隠しを全部はがす */
  revealAll() {
    const t = needTask();
    if (!t) return;
    const covers = t.sampleEditor.overlay.querySelectorAll('.line-cover:not([disabled])');
    covers.forEach((c) => c.click());
    console.log(`${covers.length} 行の隠しをはがしました。`);
  },

  /** 実行中：キーを1回押したことにする */
  press(key) {
    const c = runCanvas();
    if (!c) return;
    sendKey(c, 'keydown', String(key));
    sendKey(c, 'keyup', String(key));
  },

  /** 実行中：キーを ms ミリ秒のあいだ押しっぱなしにする */
  hold(key, ms = 1000) {
    const c = runCanvas();
    if (!c) return Promise.resolve();
    sendKey(c, 'keydown', String(key));
    return new Promise((resolve) => setTimeout(() => { sendKey(c, 'keyup', String(key)); resolve(); }, ms));
  },
};

startRouter(document.getElementById('app'));
