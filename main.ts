import "./style.css";
import {
  items,
  scenarios,
  listeningPrimer,
  rate,
  choices,
  shuffle,
  type Card,
  type RecordItem,
} from "./logic";
const root = document.querySelector("#app")!,
  audio = document.querySelector("audio")!,
  key = "tingke1";
const date = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toDateString();
};
const db: { cards: Record<string, RecordItem>; days: Record<string, number> } =
  JSON.parse(localStorage.getItem(key) || '{"cards":{},"days":{}}');
const cards = db.cards,
  mastered = (c: Card) => cards[c.id]?.n >= 3;
function save(c: Card, g: number) {
  cards[c.id] = rate(cards[c.id], g);
  db.days[date()] = (db.days[date()] || 0) + 1;
  localStorage.setItem(key, JSON.stringify(db));
}
const tabs = ["科学训练", "日常场景", "听音测验", "磨耳朵", "入耳指南"];
let tab = 0,
  filter = "",
  stage = 0,
  speed = 1,
  loop = false,
  mask = true,
  track = "",
  queue: Card[] = [],
  index = 0,
  answers: string[] = [],
  opts: string[] = [],
  phase = 0,
  reps = 2,
  gap = 2.5,
  waiting = false,
  running = false,
  timer = 0;
const nameOf = (c: Card) => scenarios.find((s) => s.id === c.scenarioId)!.title;
const list = () =>
  items.filter(
    (c) =>
      !filter ||
      filter === c.scenarioId ||
      (filter === "weak" &&
        cards[c.id] &&
        (cards[c.id].grade <= 2 || cards[c.id].due <= Date.now())),
  );
let active: Card | undefined;
const daily = () =>
  list()
    .filter((c) => !cards[c.id] || cards[c.id].due <= Date.now())
    .sort(
      (a, b) =>
        (cards[a.id]?.due ?? Infinity) - (cards[b.id]?.due ?? Infinity) ||
        a.difficulty - b.difficulty,
    );
function stop() {
  clearTimeout(timer);
  waiting = running = false;
  audio.onended = null;
  audio.loop = false;
  audio.pause();
  track = "";
}
function play(c: Card, end?: () => void) {
  track = c.id;
  audio.src = "./" + c.audioFile;
  audio.playbackRate = speed;
  audio.loop = tab === 0 && loop;
  audio.onended = end || null;
  resume();
}
function resume() {
  audio.play().catch((e) => {
    if (e.name !== "AbortError") {
      running = false;
      render();
      document.querySelector("#msg")!.textContent = "未能播放，请点播放重试。";
    }
  });
}
function sync() {
  document.querySelectorAll<HTMLElement>("[data-track]").forEach((el) => {
    const on = el.dataset.track === track && !audio.paused;
    el.classList.toggle("playing", on);
    el.textContent = on ? "Ⅱ" : "▶";
  });
  const bar = document.querySelector<HTMLProgressElement>("progress");
  if (bar) bar.value = audio.currentTime / audio.duration || 0;
}
audio.ontimeupdate = audio.onplay = audio.onpause = sync;
const btn = (a: string, t: string, cl = "") =>
  `<button data-a="${a}" class="${cl}">${t}</button>`;
const toggle = (c: Card) =>
  `<button aria-label="播放或暂停" class="play" data-a="play:${c.id}" data-track="${c.id}">▶</button>`;
const speeds = () =>
  `<div class="row speeds">${[0.75, 0.9, 1, 1.15].map((v) => btn("speed:" + v, (v === 1 ? "1.0" : v) + "×", speed === v ? "selected" : "")).join("")}</div>`;
const select = (id: string, arr: (string | number)[][], v: string | number) =>
  `<select aria-label="${id === "filter" ? "选择场景" : id === "gap" ? "跟读停顿" : "盲听次数"}" id="${id}">${arr.map(([k, t]) => `<option value="${k}" ${k === v ? "selected" : ""}>${t}</option>`).join("")}</select>`;
const filters = () =>
  select(
    "filter",
    [
      ["", "全部日常"],
      ...(tab === 3 ? [["weak", "薄弱与待复习"]] : []),
      ...scenarios.map((s) => [s.id, s.title]),
    ],
    filter,
  );
const detail = (c: Card, full = true) =>
  `<h2>${c.hakkaText}</h2><em>${c.pinyin}</em>${full ? `<h3>${c.mandarin}</h3>` : ""}${c.keywords.map((k) => `<small>${k.hakka} · ${k.pinyin} · ${k.mandarin}</small>`).join("")}<p>${c.listeningTip}</p>`;
const row = (c: Card, hide = false) =>
  `<article class="row ${c.speaker || ""}">${toggle(c)}<div>${c.speaker ? "<b>对话 " + c.speaker + "</b>" : ""}${hide ? "盲听 · " + c.id.slice(-2) : detail(c)}</div></article>`;
function training() {
  const q = daily(),
    c = (active ??= q[0]);
  let streak = db.days[date()] ? 0 : 1;
  while (db.days[date(-streak)]) streak++;
  if (!db.days[date()]) streak--;
  const info = `<div class="row spread">${filters()}<span>待复习 ${q.filter((x) => cards[x.id]).length}　·　新句词 ${q.filter((x) => !cards[x.id]).length}</span></div>`;
  return (
    info +
    (c
      ? `<article class="center hero"><div class="row spread"><b>${stage === 0 ? "01　盲听" : stage === 1 ? "02　客语提示" : "03　释义核对"}</b><span>${nameOf(c)}　·　${["", "入门", "进阶", "实战"][c.difficulty]}</span></div>
 ${stage ? detail(c, stage === 2) : "<h1>先听听，说了什么？</h1><p>不看文字，试着抓住句子里的关键词</p>"}
 <div class="player">${toggle(c)}</div><progress max="1" value="0"></progress>
 <div class="row controls">${btn("replay", "↺ 重听")}${speeds()}${btn("loop", "↻ 循环听", loop ? "selected" : "")}</div>
 ${stage < 2 ? btn("reveal", stage ? "核对普通话释义 →" : "查看客语提示 →", "primary") : '<div class="row ratings">' + ["没听懂", "模糊", "听懂了", "秒懂"].map((v, i) => btn("rate:" + (i + 1), v)).join("") + "</div>"}</article>
 <p class="keys">空格 播放 / 暂停　 ·　 R 重听　 ·　 S / Enter 揭示　 ·　 1 – 4 评分</p>`
      : "<article>本轮已完成，下次到期再来。" +
        btn("tab:1", "浏览场景") +
        "</article>") +
    `<article class="stats">${[
      ["连续天数", streak],
      ["今日练习", db.days[date()] || 0],
      ["已练习", Object.keys(cards).length],
      ["已掌握", items.filter(mastered).length],
    ]
      .map(([t, n]) => `<div>${t}<strong>${n}</strong></div>`)
      .join("")}</article>`
  );
}
function browse() {
  if (!filter)
    return (
      '<div class="grid">' +
      scenarios
        .map((s) => {
          const a = items.filter((c) => c.scenarioId === s.id),
            n = a.filter((c) => cards[c.id]).length;
          return btn(
            "open:" + s.id,
            `<b>${s.id.slice(1)}</b><h3>${s.title}</h3>练习 ${n}/${a.length}　掌握 ${a.filter(mastered).length}<div class="meter"><i style="width:${(100 * n) / a.length}%"></i></div>`,
          );
        })
        .join("") +
      "</div>"
    );
  return (
    `<div class="row">${btn("open", "← 场景")}${filters()}${btn("mask", "盲听遮罩 " + (mask ? "开" : "关"))}${speeds()}${btn("chain", running ? "停止连播" : "按顺序连播本场景", "primary")}</div>` +
    list()
      .map(
        (c) =>
          (c.speaker === "A" ? btn("pair", "对话 A → B 连播") : "") +
          row(c, mask),
      )
      .join("")
  );
}
function chain(a: Card[], i = 0) {
  running = i < a.length;
  render();
  if (running) play(a[i], () => chain(a, i + 1));
}
function question() {
  opts = choices(queue[index]);
  render();
  play(queue[index]);
}
function quiz() {
  if (!queue.length)
    return `<article class="center"><h2>听声音，选出正确的意思</h2><p>每轮最多 10 题，答错的句词将在 10 分钟后复习。</p>${filters()} ${btn("start", "开始测验", "primary")}</article>`;
  const missed = queue.filter((c, i) => answers[i] !== c.mandarin),
    c = queue[index];
  if (!c)
    return (
      `<article>正确率 ${Math.round(100 * (1 - missed.length / queue.length))}%　错题 ${missed.length} ${btn("reset", "再来一轮")}</article>` +
      missed.map((x) => row(x)).join("")
    );
  const a = answers[index];
  return `<article class="center">${index + 1} / ${queue.length}<div class="player">${toggle(c)}</div>${btn("replay", "↺ 重听")}<div class="grid">${opts.map((v, i) => btn("answer:" + i, v, !a ? "" : v === c.mandarin ? "selected" : v === a ? "wrong" : "")).join("")}</div>${a ? (a === c.mandarin ? "答对了" : "已加入复习") + detail(c) + btn("next", index === queue.length - 1 ? "查看成绩" : "下一题", "primary") : ""}</article>`;
}
function cycle() {
  const a = list(),
    c = a[index];
  if (!c) return;
  running = true;
  waiting = phase === reps;
  render();
  if (waiting)
    timer = window.setTimeout(() => {
      phase++;
      cycle();
    }, gap * 1000);
  else
    play(c, () => {
      if (++phase > reps + 1) {
        phase = 0;
        index = (index + 1) % a.length;
      }
      cycle();
    });
}
function soak() {
  const a = list(),
    c = a[index];
  return `<div class="row">${filters()}${select(
    "reps",
    [1, 2, 3].map((n) => [n, "盲听 " + n + " 遍"]),
    reps,
  )}${select(
    "gap",
    [1, 2.5, 5].map((n) => [n, "跟读 " + n + " 秒"]),
    gap,
  )}</div><article class="center hero">${c ? `<b>${index + 1} / ${a.length}　${nameOf(c)}</b>${phase > reps ? detail(c) : "<h1>" + (phase === reps ? "停下来，试着跟读" : "盲听第 " + (phase + 1) + " 遍") + "</h1><p>盲听 → 跟读 → 对照再听一遍</p>"}<div class="row controls">${btn("prev", "上一句")}${btn("run", running ? "暂停" : "播放", "primary")}${btn("skip", "下一句")}</div>${speeds()}` : "暂无薄弱或到期内容"}</article>`;
}
function primer() {
  const examples = [
    "10_01 10_03",
    "10_01 10_05",
    "10_02 10_12",
    "10_11 08_06",
    "10_13 02_01",
    "10_18 04_08",
    "10_09 09_03",
    "09_00 09_01",
  ];
  return (
    listeningPrimer
      .map(
        (t, i) =>
          `<article><b>0${i + 1}</b><p>${t}</p>${examples[i]
            .split(" ")
            .map((id) => {
              const c = items.find((x) => x.id === "s" + id)!;
              return btn(
                "play:" + c.id,
                "▶ " + c.hakkaText + " · " + c.mandarin,
              );
            })
            .join("")}</article>`,
      )
      .join("") +
    `<article><h2>四县腔拼音与声调速查</h2><p>ˊ 阴平 24　ˇ 阳平 11　ˋ 上声 31　无标记 去声 55</p><p>b、d、g 结尾短收，ˋ 阴入 2，无标记阳入 5。标注为本调，连读时会变调。</p><p>练习记录只保存在本浏览器。连续三次通过即计为掌握。</p>${btn("export", "导出进度")}${btn("clear", "重置进度")}</article>`
  );
}
function render() {
  root.innerHTML = `<header><div class="row spread"><strong>◖ 听客</strong><nav>${tabs.map((t, i) => btn("tab:" + i, t, i === tab ? "active" : "")).join("")}</nav><b>四县腔</b></div></header><main><div class="banner"><div>台 湾 客 语　 /　 0${tab + 1}</div><h1>${tabs[tab]}</h1></div><div id="msg" role="status"></div>${[training, browse, quiz, soak, primer][tab]()}</main><footer>客家委員會・哈客網路學院，115 年度客語能力認證基礎級暨初級詞彙音檔（四縣腔）。本教材节选完整词句，调整响度并转码，另配普通话释义与听力提示。 <a href="https://elearning.hakka.gov.tw/hakka/download-files">原始资料</a> · <a href="https://github.com/wongtttads/hakka-listening/blob/main/AUDIO_AUDIT.md">录音说明</a></footer>`;
  sync();
}
function reset() {
  active = undefined;
  stop();
  index = phase = stage = 0;
  queue = [];
  answers = [];
  render();
}
function act(command: string) {
  const [a, v = ""] = command.split(":"),
    n = Number(v);
  const c = tab === 0 ? active : queue[index];
  switch (a) {
    case "tab":
      tab = n;
      filter = "";
      reset();
      window.scrollTo(0, 0);
      return;
    case "open":
      filter = v;
      reset();
      return;
    case "reset":
      reset();
      return;
    case "speed":
      audio.playbackRate = speed = n;
      break;
    case "loop":
      audio.loop = loop = !loop;
      break;
    case "play":
      if (track === v) {
        if (audio.paused) resume();
        else audio.pause();
        return;
      }
      stop();
      play(items.find((x) => x.id === v)!);
      break;
    case "replay":
      if (c) play(c);
      return;
    case "reveal":
      stage = Math.min(stage + 1, 2);
      break;
    case "rate":
      if (c && stage === 2) {
        save(c, n);
        reset();
      }
      return;
    case "mask":
      mask = !mask;
      break;
    case "pair":
      stop();
      chain(list().filter((x) => x.dialogueGroupId));
      return;
    case "chain":
      if (running) reset();
      else chain(list());
      return;
    case "start":
      queue = shuffle(list()).slice(0, 10);
      question();
      return;
    case "answer":
      if (answers[index]) return;
      answers.push(opts[n]);
      if (c && opts[n] !== c.mandarin) save(c, 1);
      break;
    case "next":
      stop();
      if (++index < queue.length) {
        question();
        return;
      }
      break;
    case "run":
      if (running) {
        running = false;
        clearTimeout(timer);
        audio.pause();
      } else if (
        phase !== reps &&
        track === list()[index]?.id &&
        !audio.ended
      ) {
        running = true;
        resume();
      } else {
        cycle();
        return;
      }
      break;
    case "prev":
    case "skip":
      stop();
      phase = 0;
      index = (index + list().length + (a === "prev" ? -1 : 1)) % list().length;
      cycle();
      return;
    case "export": {
      const el = document.createElement("a");
      el.href =
        "data:application/json;charset=utf-8," +
        encodeURIComponent(JSON.stringify(db));
      el.download = "tingke.json";
      el.click();
      return;
    }
    case "clear":
      if (confirm("确定删除本机全部听力进度？")) {
        localStorage.removeItem(key);
        location.reload();
      }
      return;
  }
  render();
}
root.addEventListener("click", (e) => {
  const a = (e.target as Element).closest("button")?.dataset.a;
  if (a) act(a);
});
root.addEventListener("change", (e) => {
  const el = e.target as HTMLSelectElement;
  if (el.id === "filter") filter = el.value;
  else if (el.id === "gap") gap = +el.value;
  else reps = +el.value;
  reset();
});
document.onkeydown = (e) => {
  if (
    tab ||
    e.repeat ||
    e.ctrlKey ||
    e.metaKey ||
    e.altKey ||
    e.target instanceof HTMLSelectElement ||
    !active
  )
    return;
  const k = e.key.toLowerCase(),
    a =
      (
        {
          " ": "play:" + active.id,
          r: "replay",
          s: "reveal",
          enter: "reveal",
        } as Record<string, string>
      )[k] || (/^[1-4]$/.test(k) ? "rate:" + k : "");
  if (a) {
    e.preventDefault();
    act(a);
  }
};
render();
