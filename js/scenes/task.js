// 課題パート：問題 / お手本（行隠し） / コード記述 | ビジュアルエリア
import { lessonHeader } from '../ui/header.js';
import { createCodeEditor } from '../editor/codeEditor.js';
import { attachLineCovers, autoHiddenLines } from '../editor/lineCovers.js';
import { createVisualPanel } from '../ui/visualPanel.js';
import { mountTutorial } from '../ui/tutorial.js';
import { buildProgram } from '../runner/template.js';
import { store } from '../core/storage.js';
import { getAttempt, saveAttempt, recordClear, isCleared, hasFixedChest } from '../core/progress.js';
import { config } from '../../content/config.js';
import { commands } from '../../content/commands.js';
import { sprites } from '../../content/sprites.js';
import { spriteImage } from '../runner/sprites.js';
import { escapeHtml } from '../core/format.js';
import { session } from '../core/session.js';
import { bus } from '../core/bus.js';
import { go } from '../router.js';

const HINT_AFTER_FRAMES = 900; // アニメーション課題で、この回数フレームが進んでもクリアしなければヒント

/**
 * 「つかう命令」メモ。命令の書き方は課題の本質ではないので、見ても宝箱は減らない。
 * refs の要素は content/commands.js の名前か、{ sig, desc } オブジェクト。
 */
function refsHtml(refs, spriteList) {
  if (!refs || !refs.length) return '';
  const items = refs.map((r) => {
    const c = typeof r === 'string' ? commands[r] : r;
    if (!c) { console.warn(`content/commands.js に命令 "${r}" がありません`); return ''; }
    // render のときは、使える画像を見本つきで並べる（画像名を覚えていなくても書けるように）
    // task.sprites があればその画像だけ、なければ登録されているすべての画像
    const names = (spriteList && spriteList.length ? spriteList : Object.keys(sprites)).filter((n) => sprites[n]);
    const gallery = r === 'render' ? `<span class="refs-sprites">${names.map((name) => `
      <span class="refs-sprite" title="${escapeHtml(sprites[name].name || name)}"><img src="${escapeHtml(spriteImage(name))}" alt=""><code>"${escapeHtml(name)}"</code><span class="refs-sprite-name">${escapeHtml(sprites[name].name || '')}</span></span>`).join('')}</span>` : '';
    return `<li><code class="refs-sig">${escapeHtml(c.sig)}</code><span class="refs-desc">${c.desc || ''}</span>${gallery}</li>`;
  }).join('');
  return `
    <aside class="problem-refs" aria-label="つかう命令">
      <div class="refs-head">📒 つかう命令 <span class="muted">（見ても宝箱は減らないぞ）</span></div>
      <ul class="refs-list">${items}</ul>
    </aside>`;
}

export function mount(root, { lesson }) {
  const tk = lesson.task || {};
  const attempt = getAttempt(lesson.id);
  const firstTry = !isCleared(lesson.id);
  // 課題を始めた印（これ以降に解説を見ると宝箱が減る）
  if (firstTry && !attempt.taskStarted) saveAttempt(lesson.id, { taskStarted: true });
  // 宝箱の数が決まっている修行（修行の掟など）では、解説を見ても宝箱は減らない
  const explainPenalty = (config.explainPenalty ?? 1) > 0 && !hasFixedChest(lesson.id);
  root.appendChild(lessonHeader(lesson, 'task', { explainWarn: firstTry && explainPenalty && !attempt.explainViewed }));
  const main = document.createElement('main');
  main.className = 'layout-task';
  main.innerHTML = `
    <div class="task-left">
      <section class="pane pane-problem card" data-tut="problem">
        <div class="pane-head">課題</div>
        <div class="problem-body">
          <article class="prose">${tk.problemHtml || ''}</article>
          ${refsHtml(tk.refs, tk.sprites)}
        </div>
      </section>
      <div class="task-codes">
        <section class="pane pane-code card" data-tut="task-sample">
          <div class="pane-head">お手本 <span class="muted pane-note">隠しをクリックではがせる${config.allowSampleCopy ? '' : '・コピー不可'}</span></div>
          <div class="pane-editor sample-editor"></div>
        </section>
        <section class="pane pane-code card pane-user" data-tut="user-code">
          <div class="pane-head">あなたのコード <span class="muted pane-note">Tab でインデント</span></div>
          <div class="pane-editor user-editor"></div>
          <div class="pane-foot">
            <button type="button" class="btn btn-sm" data-act="reset-user" title="最初の状態にもどす">↺ 最初から</button>
          </div>
        </section>
      </div>
    </div>
    <section class="pane pane-visual"></section>`;
  root.appendChild(main);

  // ---- お手本（行隠し） ----
  const answer = tk.answerCode || '';
  const sampleEditor = createCodeEditor(main.querySelector('.sample-editor'), {
    value: '',
    readOnly: true,
    label: 'お手本',
    noCopy: !config.allowSampleCopy,
    // panel は後で作られるが、コピー操作は画面表示後にしか起きないので参照できる
    onCopyBlocked: () => panel.master.say('お手本は写せぬわ。自分の手で打つから身につくのだぞよ。'),
  });
  const hidden = tk.hiddenLines || autoHiddenLines(answer);

  // ---- 学習者のコード ----
  const starter = tk.starterCode ?? '';
  const draft = store.get().drafts[lesson.id];
  const userEditor = createCodeEditor(main.querySelector('.user-editor'), {
    value: draft ?? starter,
    lineIcons: tk.lineIcons || {},
    label: 'あなたのコード',
  });
  let saveTimer = null;
  userEditor.onChange((v) => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => store.update((s) => { s.drafts[lesson.id] = v; }), 300);
    bus.emit('editor:change');
  });
  main.querySelector('[data-act="reset-user"]').addEventListener('click', () => {
    userEditor.setValue(starter);
    userEditor.clearMarks();
  });

  // ---- ビジュアルエリア ----
  let cleared = false;
  let hinted = false;
  let lastResult = null; // 最後に check した実行結果（失敗したときのヒント選びに使う）
  // 失敗したときに師匠が言うこと。task.failHint がよくある誤りを見分けたら、そちらを優先する
  const failText = () => {
    let hint = null;
    try { hint = lastResult ? tk.failHint?.(lastResult) : null; } catch (e) { hint = null; }
    return hint || tk.failMessage || 'まだクリアではないようだわ。課題をもう一度読んでみるのだぞよ。';
  };
  const panel = createVisualPanel(main.querySelector('.pane-visual'), {
    lesson,
    kind: 'task',
    masterLines: tk.master || ['課題をよく読んで、右下にコードを書くのだぞよ。'],
    sampleRunUsed: attempt.sampleRunUsed,
    getTarget: () => ({ program: buildProgram(lesson.template, userEditor.getValue()), editor: userEditor }),
    getSampleTarget: () => ({ program: buildProgram(lesson.template, answer) }),
    onSampleRunUsed: () => saveAttempt(lesson.id, { sampleRunUsed: true }),
    onCheckpoint: (result, runner, isSample) => {
      if (isSample || cleared) return;
      let ok = false;
      // 書いたコードそのものも判定に使えるよう result.code として渡す
      lastResult = { ...result, code: userEditor.getValue() };
      try { ok = !!lesson.check?.(lastResult); } catch (e) { ok = false; }
      if (ok) {
        cleared = true;
        onClear(runner);
      } else if (result.frames >= HINT_AFTER_FRAMES && !hinted) {
        hinted = true;
        panel.master.say(failText());
      }
    },
    onState: (state, mode, isSample) => {
      if (state === 'done' && !isSample && !cleared) {
        panel.master.say(failText());
      }
    },
  });

  const covers = attachLineCovers(sampleEditor, answer, hidden, attempt.opened, (opened) => {
    saveAttempt(lesson.id, { opened });
    panel.setRevealRate(covers.openedCount, covers.total);
    bus.emit('reveal', { opened });
  });
  panel.setRevealRate(covers.openedCount, covers.total);
  if (firstTry && explainPenalty && attempt.explainViewed) panel.setExplainViewed(true);

  let leaveTimer = null;
  function onClear(runner) {
    runner.stop();
    const rate = covers.rate;
    session.lastClear = recordClear(lesson.id, rate);
    panel.flashClear('クリア！');
    bus.emit('clear', { lessonId: lesson.id });
    leaveTimer = setTimeout(() => go(`#/clear/${lesson.id}`), 1300);
  }

  const endTutorial = mountTutorial({ lesson, scene: 'task' });

  // 制作・確認用：コンソールの __app.answer() / __app.check() などから課題画面を操作できるようにする
  if (window.__app) {
    window.__app.task = {
      lesson,
      userEditor,
      sampleEditor,
      /** 直前の実行結果で、この修行の check を呼ぶ（クリア処理はしない） */
      check(result) { return !!lesson.check?.({ ...result, code: userEditor.getValue() }); },
    };
  }

  return () => {
    if (window.__app?.task?.lesson === lesson) delete window.__app.task;
    clearTimeout(leaveTimer);
    clearTimeout(saveTimer);
    store.update((s) => { s.drafts[lesson.id] = userEditor.getValue(); });
    endTutorial();
    panel.destroy();
    sampleEditor.destroy();
    userEditor.destroy();
  };
}
