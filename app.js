"use strict";
const $ = (s) => document.querySelector(s),
  modal = $("dialog"),
  key = "ascend.v1",
  names = ["Health", "Wealth", "Faith"],
  tints = ["#ff8498", "#ffca59", "#c4a5ff"],
  money = (c) =>
    (c / 100).toLocaleString("en-US", { style: "currency", currency: "USD" }),
  sum = (a) => a.reduce((x, y) => x + y, 0),
  esc = (s) =>
    String(s)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
function day(offset = 0) {
  let d = new Date();
  d.setDate(d.getDate() + offset);
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, "0"),
    String(d.getDate()).padStart(2, "0"),
  ].join("-");
}
let today = day(),
  page = 0,
  S = JSON.parse(localStorage.getItem(key) || "null") || {
    version: 1,
    days: {},
    logs: [],
    accounts: [],
    miss: [],
    name: "",
    goals: [],
    sound: false,
  },
  timer,
  toast;
const paths = [
  "M3 10 12 3 21 10V21H15V14H9V21H3Z",
  "M3 5 9 3 15 5 21 3V19L15 21 9 19 3 21ZM9 3V19M15 5V21",
  "M4 19V12M12 19V5M20 19V9",
  "M4 6H20M4 12H20M4 18H20M8 4V8M16 10V14M10 16V20",
  "M6 6L18 18M6 18L18 6",
  "M5 12L10 17 20 6",
  "M10 6L16 12 10 18",
  "M13 2C14 9 7 8 8 14Q5 13 6 9C0 17 8 22 12 22S24 17 18 9Q18 13 15 13Q18 6 13 2Z",
];
const ico = (i) =>
  '<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24"><path d="' +
  paths[i] +
  '"/></svg>';
const btn = (label, fn, cls = "full") =>
    '<button class="' + cls + '" onclick="' + fn + '">' + label + "</button>",
  bar = (v, m) =>
    '<div class="meter"><div style="width:' +
    Math.max(0, Math.min(100, (100 * v) / m)) +
    '%"></div></div>',
  badge = (i) =>
    '<div class="icon" style="color:' +
    tints[i] +
    '">' +
    sprite(i, 46) +
    "</div>";
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(S));
  } catch {
    alert("Storage unavailable. Export a backup now from Settings.");
  }
}
function pop(title, body) {
  clearInterval(timer);
  modal.innerHTML =
    '<div class="line"><h2>' +
    title +
    '</h2><button aria-label="Close" class="bare" onclick="modal.close()">' +
    ico(4) +
    "</button></div>" +
    body;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
modal.onclose = () => clearInterval(timer);
function flash(msg, reward = false) {
  clearTimeout(toast);
  $("aside").textContent = msg;
  toast = setTimeout(() => ($("aside").textContent = ""), 2800);
  if (!reward) return;
  for (let j = 0; j < 44; j++) {
    let a = document.createElement("i");
    a.className = "spark";
    a.style.cssText =
      "left:50%;top:54%;background:" +
      tints[j % 3] +
      ";--x:" +
      (Math.random() - 0.5) * 460 +
      "px;--y:" +
      (Math.random() - 0.61) * 580 +
      "px";
    document.body.append(a);
    setTimeout(() => a.remove(), 1100);
  }
  if (S.sound)
    try {
      let c = new AudioContext();
      [440, 554, 659, 880].forEach((f, i) => {
        let o = c.createOscillator(),
          g = c.createGain(),
          t = c.currentTime + i * 0.08;
        o.frequency.value = f;
        o.connect(g).connect(c.destination);
        g.gain.setValueAtTime(0.055, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        o.start(t);
        o.stop(t + 0.31);
      });
      setTimeout(() => c.close(), 900);
    } catch {}
}
const walks = [
  "Walk for five minutes|Shoes on. Walk to the end of the block and back at your own pace.",
  "Take a lunch break outside|Spend five minutes walking away from your desk.",
  "Move to one song|Put on a favorite song and walk around the house.",
  "Take a walk together|Invite someone for a short walk after dinner.",
  "Try a court warmup|Walk to a hoop or spend a few minutes moving comfortably indoors.",
  "Explore a different street|Find a quiet stretch and walk for five minutes.",
  "Take an easy recovery break|Spend a few minutes doing comfortable, gentle movement.",
];
const meals = [
  "Add fruit to breakfast",
  "Put a vegetable on your lunch plate",
  "Try beans with dinner",
  "Pack a snack for tomorrow",
  "Swap one sugary drink for water",
  "Make a meal at home",
  "Try a whole grain today",
  "Put fruit where you can see it",
  "Add greens to a sandwich",
];
const finance = [
  "Check one balance",
  "Review yesterday’s purchases",
  "Check the next payment due date",
  "Find one recurring charge",
  "Plan tomorrow’s lunch cost",
  "Review a recent statement",
  "Check one card’s interest charge",
  "Pick a free weekend activity",
  "Write down one purchase you can delay",
];
const scripture = [
  "Luke 10:25–37|Who needs a neighbor?|Think of someone you tend to walk past. What could you do for them today?",
  "Matthew 6:5–13|Pray the Our Father|Say it slowly. Pause at the line about forgiveness. Who comes to mind?",
  "Mark 10:46–52|Ask Jesus directly|In one sentence, tell Christ what you need most today.",
  "John 13:1–15|Serve quietly|Choose a chore you can take off someone’s plate.",
  "Luke 15:11–32|Think about mercy|Which brother do you relate to today? Why?",
  "Matthew 5:1–12|Choose a Beatitude|What would being a peacemaker look like at work?",
  "John 15:1–11|Make time for silence|Sit quietly with Jesus for one minute.",
  "Luke 1:26–38|Reflect on Mary’s yes|What is one small thing you can say yes to today?",
  "James 2:14–17|Put faith into action|Name a practical need you can help meet.",
  "Luke 24:13–35|Recognize Christ|Recall a time someone helped you notice God.",
  "Matthew 25:31–46|Remember the overlooked|Think of a person who might welcome a call.",
  "John 20:19–23|Pray for peace|Bring a specific conflict to Christ in prayer.",
  "Mark 12:28–34|Love your neighbor|Choose one way to show love at home.",
  "Luke 18:9–14|Practice humility|Ask God for mercy without comparing yourself to anyone.",
];
const quiz = [
  "Which policy spreads new sessions across hosts?|Breadth-first|Depth-first|Drain mode|Breadth-first distributes sessions. Depth-first fills hosts toward a limit.",
  "What lets existing users stay while blocking new users on a host?|Drain mode|Restart|Deallocation|Drain a host before maintenance. Allow existing users to finish.",
  "What stores a roaming FSLogix profile?|A virtual disk on shared storage|A workspace|A host pool tag|The profile container attaches when the user signs in.",
  "What connects two Azure virtual networks privately?|VNet peering|An app group|A workspace|Peering provides connectivity. Check DNS separately.",
  "What publishes individual apps in AVD?|RemoteApp application group|Desktop application group|Availability set|Assign users to the app group and register it with a workspace.",
  "Which transport can RDP Shortpath use?|UDP|SMTP|ICMP|Shortpath establishes a UDP transport for the remote session.",
  "Where would you enforce MFA based on sign-in conditions?|Conditional Access|Azure Files|Image Builder|Conditional Access evaluates signals and applies access controls.",
  "Which mechanism grants scoped Azure resource permissions?|Azure RBAC|FSLogix|DNS|A role assignment links a principal, role and scope.",
  "Where can you version and share VM images?|Azure Compute Gallery|Log Analytics|Azure DNS|A gallery organizes definitions and versions of images.",
  "What resolves a domain controller’s service records?|DNS|DHCP lease duration|An NSG|Check DNS configuration when domain discovery fails.",
  "What is Bicep used for?|Declaring Azure infrastructure|Mounting profiles|Routing RDP traffic|Bicep describes resources in declarative templates.",
  "Which AVD feature adjusts host availability on a schedule?|Scaling plan|App masking|User profile disk|Scaling plans define phases such as ramp-up and ramp-down.",
  "Which tool uses KQL for querying Azure Monitor logs?|Log Analytics|Azure Files|Compute Gallery|Query collected logs in a Log Analytics workspace.",
  "Where should a computer GPO be linked to target session hosts directly?|The OU containing the computer accounts|Only the users’ OU|An Azure resource group|Computer settings follow the computer object’s scope. Check filtering too.",
  "Which file access checks matter for Azure Files over SMB with identity-based access?|Share and file permissions|Only DNS|Only share permissions|Both share-level access and directory or file ACLs matter.",
  "Which host pool gives users dedicated session hosts?|Personal|Pooled|RemoteApp|Personal pools assign individual hosts to users.",
];
const bonuses = [
  "Text someone who could use encouragement",
  "Offer one specific prayer for your parish",
  "Thank someone for a small kindness",
  "Do one household task quietly",
  "Call a relative you miss",
  "Pray for someone who frustrates you",
  "Ask someone how you can help",
];
const rewards = [
  "Ember compass",
  "Silver pine",
  "Sunstone",
  "Pilgrim’s lantern",
  "Copper summit",
  "Midnight star",
  "Golden wing",
  "Alpine bloom",
  "Dawn crystal",
  "Trail crown",
  "Moonlit shield",
  "Horizon key",
];
function D() {
  return (S.days[today] ??= {
    done: [],
    n: Object.values(S.days).filter((d) => d.done.length).length,
    swap: [0, 0, 0],
    q: S.miss[0] ?? (S.nextQuiz || 0) % quiz.length,
  });
}
const days = () => Object.values(S.days),
  xp = (d) => sum(d.done.map((i) => (i < 3 ? 30 : 15))) + (d.chest ? 40 : 0),
  total = () => sum(days().map(xp)) + 75 * Object.keys(S.trophies).length,
  count = (d) => d.done.filter((i) => i < 3).length,
  streak = () => {
    let i = D().done.length ? 0 : 1,
      j = i;
    while (S.days[day(-j)]?.done.length) j++;
    return j - i;
  },
  level = () => 1 + Math.floor(total() / 200);
function quests() {
  let { n, swap: s, q } = D(),
    [w, desc] = walks[(n + s[0]) % walks.length].split("|"),
    [ref, f, prayer] = scripture[(n + s[2]) % scripture.length].split("|"),
    food = meals[n % meals.length],
    cash = finance[n % finance.length],
    it = [
      "Answer one AZ-140 question",
      "Give it a shot from memory.",
      1,
      "AZ-140",
      1,
    ],
    fund = [
      cash,
      "Open your account or statement privately. Record the result in Paths if you want to track it.",
      1,
      "Money",
      2,
    ],
    move = [w, desc, 0, "Movement", 5],
    meal = [
      food,
      "Pick one meal and make this change. Check it off when you’ve eaten.",
      0,
      "Nutrition",
      2,
    ],
    faith = [
      f,
      prayer +
        '<br><br><a target="_blank" rel="noopener noreferrer" href="https://bible.usccb.org/bible/' +
        ref.split(" ")[0].toLowerCase() +
        "/" +
        ref.split(" ")[1].split(":")[0] +
        '">Read ' +
        ref +
        " ↗</a>",
      2,
      ref,
      2,
    ],
    serve = [
      bonuses[n % 7],
      "Choose one person and follow through today.",
      2,
      "Service",
      2,
    ];
  let simple = [
    [
      "Move for one minute",
      "Take a short movement break at your own pace.",
      0,
      "Movement",
      1,
    ],
    [
      "Name one expense",
      "Think of one thing you paid for today. Was it worth it?",
      1,
      "Money",
      1,
    ],
    [
      "Say a short prayer",
      "Jesus, thank you for today. Help me notice who needs me. Amen.",
      2,
      "Prayer",
      1,
    ],
  ];
  let a = s[0] % 3 === 2 ? simple[0] : move,
    b = (n + s[1]) % 2 ? fund : it,
    c = s[2] % 3 === 2 ? simple[2] : faith;
  if (s[1] % 3 === 2) b = simple[1];
  if ((S.goals[0] || 0) > 0 && s[0] === 0)
    a = [
      "Start your planned workout",
      "Get your shoes on and begin the easy warmup from your plan. On a recovery day, swap this quest for a lighter option.",
      0,
      "Movement",
      5,
    ];
  if ((S.goals[3] || 0) > 0 && b === it && !D().locked)
    b = [
      "Build your IT portfolio",
      "Spend five minutes writing down a troubleshooting decision, what you checked and how you verified the fix. Leave out client details.",
      1,
      "IT practice",
      5,
    ];
  if (D().locked)
    b =
      D().locked === 1
        ? it
        : D().locked === 3
          ? simple[1]
          : D().locked === 4
            ? [
                "Build your IT portfolio",
                "Write down a troubleshooting decision and how you verified the fix. Leave out client details.",
                1,
                "IT practice",
                5,
              ]
            : fund;
  if ((idx() >= 7 || idx() < 0) && s[0] === 0)
    a = [
      "Check your training plan",
      "Review your week or start date in Road to Boston. Take a recovery day while waiting.",
      0,
      "Recovery",
      1,
    ];
  if (s[0] % 3 === 0 && !tr().complete && idx() >= 0 && idx() < 7) {
    let x = session();
    a = [
      D().rest ? "Recovery day" : x.label,
      x.detail,
      0,
      "Week " + tr().week,
      x.mi ? null : Math.ceil(x.mins) || 1,
    ];
  }
  if (payday()) {
    fund[0] = "Payday · check upcoming bills";
    fund[1] =
      "Confirm the next due dates and what you can afford after essentials. Open Wealth to reconcile statements.";
    if (!s[1] && !D().locked && !D().done.includes(1)) b = fund;
  }
  if (s[2] % 3 === 0 && D().study < 365) {
    let [t, desc] = lesson(D().study);
    c = [t, desc, 2, "Formation " + (D().study + 1), 5];
  }
  return [a, b, c, meal, b === it ? fund : it, serve];
}
function tile(i) {
  let [t, , p, k, m] = quests()[i],
    done = D().done.includes(i);
  return btn(
    badge(p) +
      '<div class="grow"><em style="color:' +
      tints[p] +
      '">' +
      names[p] +
      "</em><strong>" +
      t +
      "</strong><small>" +
      k +
      (m ? " · " + m + " min" : " · distance") +
      '</small></div><span class="xp">' +
      (done ? ico(5) : "+" + (i < 3 ? 30 : 15) + " XP") +
      "</span>",
    "quest(" + i + ")",
    "tile" + (done ? " done" : ""),
  );
}
function home() {
  let d = D(),
    n = count(d),
    next = [0, 1, 2].find((i) => !d.done.includes(i)),
    lv = level();
  return (
    '<div class="hero"><canvas id="scene"></canvas><div class="front"><em>Level ' +
    String(lv).padStart(2, "0") +
    "</em><h1>" +
    [
      "Trailhead",
      "Wayfinder",
      "Explorer",
      "Pathfinder",
      "Climber",
      "Summiteer",
    ][Math.min(5, Math.floor((lv - 1) / 3))] +
    "</h1><small>" +
    (n === 3 ? "All three complete" : n + " of 3 quests complete") +
    '</small><div class="grow"></div>' +
    btn(
      n < 3
        ? (n ? "Next quest" : "Start quest") + " &nbsp; ▶︎"
        : d.chest
          ? "View collection"
          : "Open chest",
      n < 3 ? "quest(" + next + ")" : d.chest ? "go(2)" : "chest()",
      "primary",
    ) +
    '<div class="line full"><em>' +
    (total() % 200) +
    " / 200 XP</em><small>Lv. " +
    (lv + 1) +
    "</small></div>" +
    bar(total() % 200, 200) +
    "</div></div>" +
    returnQuest() +
    trainingCard() +
    '<div class="line"><h2>Daily quests</h2>' +
    btn("Short on time?", "quick()", "bare active") +
    "</div>" +
    [0, 1, 2].map(tile).join("") +
    btn(
      sprite(3, 52) +
        '<div class="grow"><strong>Daily chest</strong><small>' +
        (d.chest
          ? "Collected"
          : n === 3
            ? "Tap to open"
            : "Finish all three quests") +
        '</small></div><span class="xp">' +
        (d.chest ? ico(5) : "+40 XP") +
        "</span>",
      "chest()",
      "tile loot",
    ) +
    "<h2>Bonus quests</h2>" +
    [3, 4, 5].map(tile).join("") +
    boss()
  );
}
function quick() {
  pop(
    "One minute each",
    "<p>Quick quests keep your streak. They do not count as training sessions or formation lessons.</p><p>Switch unfinished daily quests to a movement break, one expense check and a short prayer. Same XP.</p>" +
      btn("Switch to quick quests", "shorten()", "full primary"),
  );
}
function shorten() {
  for (let i = 0; i < 3; i++)
    if (!D().done.includes(i) && !(i === 1 && D().locked)) D().swap[i] = 2;
  modal.close();
  render();
}
function quest(i) {
  let d = D(),
    [title, body, p, k, m] = quests()[i],
    done = d.done.includes(i);
  if (!done && i === 0 && k.startsWith("Week")) {
    if (logged(idx())) return finish(0);
    return sessionDetails();
  }
  if (!done && i === 2 && k.startsWith("Formation"))
    return pop(
      title,
      "<em>" +
        k +
        "</em><p>" +
        body +
        "</p>" +
        btn("Finish lesson · +30 XP", "faithDone()", "full primary") +
        btn("Short prayer instead", "D().swap[2]=2;render();quest(2)"),
    );
  let track = k === "AZ-140" ? 3 : p;
  let html =
    "<small>Goal · " +
    (stages[track][S.goals[track] || 0] || "Path complete") +
    "</small><br><br><em>" +
    names[p] +
    " · " +
    k +
    "</em><p>" +
    body +
    "</p>";
  if (done) {
    pop(
      title,
      html +
        "<p>✓ Completed today</p>" +
        (!d.chest || i >= 3 ? btn("Undo completion", "undo(" + i + ")") : ""),
    );
    return;
  }
  if (k === "AZ-140") {
    let q = quiz[d.q].split("|");
    html +=
      "<h3>" +
      q[0] +
      '</h3><div id="answers">' +
      [0, 1, 2]
        .map((j) => (j + d.n + d.q + 1) % 3)
        .map((j) => btn(q[j + 1], "answer(" + j + "," + i + ")"))
        .join("") +
      "</div>";
  } else
    html +=
      btn(
        "Complete  +" + (i < 3 ? 30 : 15) + " XP",
        "finish(" + i + ")",
        "full primary",
      ) + btn("Start " + m + " min timer", "startTimer(this," + m + ")");
  if (i < 3 && !(i === 1 && d.done.includes(4)))
    html += btn("↻  Swap quest", "swap(" + i + ")", "full bare");
  pop(title, html);
}
function startTimer(el, m) {
  let end = Date.now() + 60000 * m;
  el.disabled = true;
  function tick() {
    let s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
    el.textContent = s
      ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0")
      : "Time’s up!";
    if (!s) clearInterval(timer);
  }
  tick();
  timer = setInterval(tick, 300);
}
function answer(j, i) {
  let q = D().q,
    t = quiz[q].split("|");
  scoreCard(q, !j);
  S.miss = S.miss.filter((a) => a !== q);
  if (j) S.miss.push(q);
  else S.nextQuiz = (q + 1) % quiz.length;
  save();
  $("#answers").innerHTML =
    "<p><b>" +
    (j ? "Review tomorrow · " + t[1] : "Correct!") +
    "</b><br>" +
    t[4] +
    "</p>" +
    btn(
      "Finish review  +" + (i < 3 ? 30 : 15) + " XP",
      "finish(" + i + ")",
      "full primary",
    );
}
function swap(i) {
  D().swap[i]++;
  render();
  quest(i);
}
function undo(i) {
  if (i === 2 && D().study + 1 === S.faith && D().swap[2] % 3 === 0) {
    S.faith--;
    let j = S.logs.findIndex(
      (a) =>
        a.k === 6 &&
        a.date === today &&
        a.text.startsWith("Day " + (S.faith + 1) + " ·"),
    );
    if (j >= 0) S.logs.splice(j, 1);
  }

  if (i === 4) D().locked = 0;
  D().done = D().done.filter((j) => j !== i);
  modal.close();
  render();
}
function finish(i) {
  if (day() !== today) {
    roll();
    return;
  }
  let d = D(),
    lv = level();
  if (d.done.includes(i)) return;
  if (quests()[i][3] === "AZ-140") d.reviewed = true;
  if (i === 4)
    d.locked =
      quests()[1][3] === "AZ-140"
        ? 1
        : quests()[1][3] === "IT practice"
          ? 4
          : d.swap[1] % 3 === 2
            ? 3
            : 2;
  d.done.push(i);
  modal.close();
  render();
  flash(
    level() > lv
      ? "Level " + level() + " unlocked!"
      : count(d) === 3 && !d.chest
        ? "Your chest is ready!"
        : "+" + (i < 3 ? 30 : 15) + " XP · " + xp(d) + " today",
    true,
  );
}
function chest() {
  let d = D();
  if (d.chest) {
    go(2);
    return;
  }
  if (count(d) < 3) {
    pop(
      "Daily chest",
      "<p>Complete one daily quest in each path for 40 extra XP and a collectible. Bonus quests are optional.</p>" +
        btn(
          "Continue",
          "quest(" + [0, 1, 2].find((i) => !d.done.includes(i)) + ")",
          "full primary",
        ),
    );
    return;
  }
  d.chest = days().filter((a) => a.chest).length + 1;
  render();
  pop(
    "Treasure found",
    '<div class="center">' +
      sprite(3, 108) +
      "<h2>" +
      rewards[(d.chest - 1) % 12] +
      "</h2><p>+40 XP · Collection " +
      Math.ceil(d.chest / 12) +
      "</p>" +
      btn("See progress", "go(2)", "full primary") +
      "</div>",
  );
  flash("", true);
}
const stages = [
  [
    "Get moving regularly",
    "Build a walk/run habit",
    "Finish a 5K",
    "Finish a 10K",
    "Finish a half marathon",
    "Complete a marathon",
    "Boston 2028 · charity entry",
  ],
  [
    "Check balances and due dates",
    "Clear the first account",
    "Pay off credit cards",
    "Clear the auto loan",
    "Build savings",
  ],
  [
    "Practice daily prayer",
    "Read a Gospel",
    "Study the Catechism",
    "Talk to a parish mentor",
    "Volunteer at the parish",
    "Discern a ministry",
  ],
  [
    "AZ-140 review",
    "Complete an AVD lab",
    "Pass AZ-140",
    "Document a project",
    "Practice an interview",
    "Evaluate a higher-paying role",
  ],
];
const categories = [
    "Movement",
    "Meal",
    "Weight",
    "Bloodwork",
    "Budget",
    "IT practice",
    "Reflection",
    "Parish service",
  ],
  groups = [
    [0, 1, 2, 3],
    [4, 5],
    [6, 7],
  ],
  fields = [
    "Minutes",
    "Meal",
    "Weight (lb)",
    "Test name",
    "Expense or plan",
    "Skill or project",
    "Prayer or thought",
    "Service",
  ];
function stage(i) {
  let j = S.goals[i] || 0;
  return btn(
    '<div class="grow"><em>' +
      ["Boston 2028", "Debt freedom", "Catholic life", "IT career"][i] +
      "</em><strong>" +
      (stages[i][j] || "Path complete") +
      "</strong>" +
      bar(j, stages[i].length) +
      "</div>" +
      ico(6),
    "choose(" + i + ")",
    "tile",
  );
}
function choose(i) {
  pop(
    "Choose your current goal",
    "<p>Move at your own pace. Change this anytime.</p>" +
      [...stages[i], "Path complete"]
        .map((t, j) =>
          btn(
            ((S.goals[i] || 0) === j ? "✓ " : "") + t,
            "S.goals[" + i + "]=" + j + ";go(1)",
          ),
        )
        .join(""),
  );
}
const debt = () => sum(S.accounts.map((a) => a.balance)),
  base = () => sum(S.accounts.map((a) => a.start));
function wallet() {
  return (
    '<section><em>Outstanding debt</em><div class="big">' +
    (S.accounts.length ? money(debt()) : "Set up balances") +
    "</div>" +
    (S.accounts.length
      ? bar(base() - debt(), base() || 1) +
        "<p>" +
        money(Math.abs(base() - debt())) +
        (debt() > base() ? " above" : " below") +
        " starting balance of " +
        money(base()) +
        "</p>" +
        S.accounts
          .map((a, i) =>
            btn(
              '<span class="grow">' +
                esc(a.name) +
                "</span><b>" +
                money(a.balance) +
                "</b>" +
                ico(6),
              "account(" + i + ")",
              "tile",
            ),
          )
          .join("")
      : "<p>Import your private starting file from Files or enter balances here.</p>" +
        btn("Import private balances", "pick(true)", "full primary")) +
    btn("+ Add account", "account(-1)") +
    "</section>"
  );
}
function account(i) {
  let a = S.accounts[i];
  pop(
    a ? "Update balance" : "Add account",
    '<form onsubmit="updateAccount(event,' +
      i +
      ')"><label>Account<input required maxlength=45 name=label value="' +
      esc(a?.name || "") +
      '"></label>' +
      (a
        ? "<p>Current balance " +
          money(a.balance) +
          '</p><select name=mode><option value="pay">Subtract a payment</option><option value="set">Set statement balance</option></select>'
        : "") +
      '<label>Amount ($)<input name=amount required type=number min=0 max=99999999 step=.01 inputmode=decimal></label><button class="full primary">Save</button></form>' +
      (a ? btn("Remove account", "removeAccount(" + i + ")") : ""),
  );
}
function removeAccount(i) {
  if (confirm("Remove this account and its starting amount?")) {
    S.accounts.splice(i, 1);
    go(1);
  }
}
function updateAccount(e, i) {
  e.preventDefault();
  let f = e.target.elements,
    a = S.accounts[i],
    v = Math.round(+f.amount.value * 100),
    name = f.label.value.trim();
  if (!name) return;
  if (a) {
    let b = f.mode.value === "pay" ? a.balance - v : v;
    if (b < 0) return alert("Payment exceeds the recorded balance.");
    S.logs.unshift({
      date: today,
      k: 4,
      text: name + " · " + money(a.balance) + " → " + money(b),
    });
    Object.assign(a, { balance: b, name });
  } else S.accounts.push({ balance: v, start: v, name });
  go(1);
  flash(
    a && a.balance === 0 ? "Account cleared!" : "Balance saved",
    a && a.balance === 0,
  );
}
function journal(k) {
  pop(
    categories[k],
    '<form onsubmit="logIt(event,' +
      k +
      ')"><label>Date<input required type=date name=date max="' +
      today +
      '" value="' +
      today +
      '"></label><label>' +
      fields[k] +
      "<input required name=entry maxlength=110 " +
      ([0, 2].includes(k)
        ? "type=number min=.1 step=.1 max=1440 inputmode=decimal"
        : "") +
      "></label>" +
      (k === 3
        ? '<label>Result and units<input required name=result maxlength=60 placeholder="Value and unit from your report"></label>'
        : k === 0
          ? "<label>Distance in miles (optional)<input name=miles type=number min=0 step=.01 inputmode=decimal></label>"
          : "") +
      '<label>Notes<textarea name=notes maxlength=1200 rows=3></textarea></label><button class="primary full">Save entry</button></form>',
  );
}
function logIt(e, k) {
  e.preventDefault();
  let f = e.target.elements;
  S.logs.unshift({
    date: f.date.value,
    k,
    text:
      f.entry.value +
      (k === 0
        ? " min"
        : k === 2
          ? " lb"
          : k === 3
            ? " · " + f.result.value
            : "") +
      (f.miles?.value ? " · " + f.miles.value + " mi" : "") +
      (f.notes.value ? " — " + f.notes.value : ""),
    minutes: k === 0 ? +f.entry.value : 0,
    miles: +f.miles?.value || 0,
  });
  modal.close();
  render();
  flash("Entry saved");
}
let tab = 0,
  filter = -1;
function entries(all = false) {
  let list = S.logs
    .map((a, i) => ({ ...a, i }))
    .filter((a) => filter < 0 || a.k === filter)
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    list
      .slice(0, all ? Infinity : 4)
      .map(
        (a) =>
          '<section><div class="line"><em>' +
          categories[a.k] +
          " · " +
          a.date +
          "</em>" +
          btn("×", "del(" + a.i + ")", "bare") +
          "</div><p>" +
          esc(a.text) +
          "</p></section>",
      )
      .join("") || "<p>Your journal entries will appear here.</p>"
  );
}
function del(i) {
  if (confirm("Delete this journal entry? Account balances stay unchanged.")) {
    S.logs.splice(i, 1);
    render();
  }
}
function pathsView() {
  return (
    '<h1>Paths</h1><p>Choose a milestone and log the work behind it.</p><div class="grid">' +
    names
      .map((a, i) =>
        btn(a, "tab=" + i + ";render()", tab === i ? "primary" : ""),
      )
      .join("") +
    "</div>" +
    (tab === 0
      ? trainingCard() +
        btn("Open 52-week plan", "roadmap()") +
        btn("Start date & safety", "setupRun()")
      : tab === 1
        ? academy()
        : formation()) +
    stage(tab) +
    (tab === 1
      ? stage(3) + wallet() + financeView()
      : tab === 0
        ? '<section class="line"><div><em>Logged workouts</em><h2>' +
          sum(S.logs.map((a) => a.minutes || 0)).toFixed(0) +
          " min · " +
          sum(S.logs.map((a) => a.miles || 0)).toFixed(2) +
          " mi</h2></div>" +
          sprite(0, 53) +
          "</section>"
        : "<section><h3>Today’s reading</h3><p>" +
          scripture[D().n % scripture.length].split("|").join(" · ") +
          '</p><a href="https://bible.usccb.org/daily-bible-reading" target="_blank" rel="noreferrer">USCCB daily readings ↗</a></section>') +
    '<h2>Add a log</h2><div class="grid" style="grid-template-columns:1fr 1fr">' +
    groups[tab]
      .map((k) => btn("+ " + categories[k], "journal(" + k + ")"))
      .join("") +
    "</div><h2>Recent entries</h2>" +
    (tab === 0 ? trends() : "") +
    entries() +
    btn("Full journal", "go(2)")
  );
}
function progress() {
  let n = days().filter((a) => a.chest).length;
  return (
    "<h1>Progress</h1>" +
    heroStats() +
    '<div class="grid">' +
    [
      [total(), "Total XP"],
      [sum(days().map((d) => d.done.length)), "Quests"],
      [n, "Chests"],
    ]
      .map(
        ([x, y]) =>
          "<section><b>" + x + "</b><small>" + y + "</small></section>",
      )
      .join("") +
    '</div><h2>Last seven days</h2><div class="grid week">' +
    Array.from({ length: 7 }, (_, j) => {
      let d = S.days[day(j - 6)];
      return (
        '<div class="' +
        (d?.done.length ? "lit" : "") +
        '"><small>' +
        new Date(day(j - 6) + "T12:00").toLocaleDateString("en-US", {
          weekday: "short",
        }) +
        "</small><br>" +
        (d?.chest ? "★" : d?.done.length || "–") +
        "</div>"
      );
    }).join("") +
    "</div><p>Any quest keeps your streak going. Stars mark opened chests. Each 200 XP earns a level.</p>" +
    names
      .map((a, i) => {
        let x = sum(
          days().map((d) => d.done.filter((j) => j % 3 === i).length),
        );
        return (
          '<section class="row">' +
          badge(i) +
          '<div class="grow">' +
          a +
          bar(x % 10, 10) +
          "</div><small>" +
          x +
          " quests</small></section>"
        );
      })
      .join("") +
    "<small>Each bar fills every 10 quests.</small><h2>Treasure collection · " +
    Math.min(12, n) +
    '/12</h2><div class="grid">' +
    rewards
      .map(
        (a, i) =>
          "<section>" +
          (i < n ? sprite(i % 5, 40) : "<b>?</b>") +
          "<br><small>" +
          (i < n ? a + " ×" + Math.ceil((n - i) / 12) : "Locked") +
          "</small></section>",
      )
      .join("") +
    '</div><h2>Journal</h2><select aria-label="Journal filter" onchange="filter=+this.value;render()">' +
    ["All entries", ...categories]
      .map(
        (a, i) =>
          '<option value="' +
          (i - 1) +
          '" ' +
          (i - 1 === filter ? "selected" : "") +
          ">" +
          a +
          "</option>",
      )
      .join("") +
    "</select>" +
    entries(true)
  );
}
function settings() {
  return (
    '<h1>Settings</h1><section><label>What should we call you?<input maxlength=24 value="' +
    esc(S.name) +
    '" onchange="S.name=this.value;save()"></label>' +
    btn(
      "Reward sounds · " + (S.sound ? "On" : "Off"),
      "S.sound=!S.sound;render()",
    ) +
    '</section><section><h3>Make it easy to start</h3><p>Add a daily calendar event with a link back here. Pick a time when you usually have a minute to spare.</p><input aria-label="Reminder time" type=time id=time value="07:00">' +
    btn("Download calendar reminder", "remind()", "full primary") +
    "<p>Open the file in a calendar app that supports .ics and accept the event. Check that alerts are enabled.</p></section><section><h3>Private data</h3><p>Saved only in this browser or installed app. Clearing its storage can erase your progress. Backups are plain text. Keep them private.</p>" +
    btn(
      "Export backup",
      "download('Ascend-backup-'+today+'.json',JSON.stringify(S),'application/json')",
    ) +
    btn("Restore backup", "pick(false)") +
    btn("Import starting balances", "pick(true)") +
    "</section>"
  );
}
function download(name, body, type) {
  let a = document.createElement("a");
  a.download = name;
  a.href = URL.createObjectURL(new Blob([body], { type }));
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
}
function remind() {
  if (!$("#time").value) return;
  let url = location.href.split("#")[0],
    start =
      day(1).replaceAll("-", "") +
      "T" +
      $("#time").value.replace(":", "") +
      "00";
  download(
    "Ascend.ics",
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Ascend//Daily//EN",
      "BEGIN:VEVENT",
      "UID:ascend-" + Date.now() + "@local",
      "DTSTAMP:" +
        new Date().toISOString().replace(/[-:]/g, "").slice(0, 15) +
        "Z",
      "DTSTART:" + start,
      "DURATION:PT5M",
      "RRULE:FREQ=DAILY",
      "SUMMARY:Got a minute? Pick one quest",
      "URL:" + url,
      "DESCRIPTION:" + url,
      "BEGIN:VALARM",
      "TRIGGER:PT0S",
      "ACTION:DISPLAY",
      "DESCRIPTION:Open Ascend",
      "END:VALARM",
      "END:VEVENT",
      "END:VCALENDAR",
      "",
    ].join("\r\n"),
    "text/calendar",
  );
}
const valid = (a) => Number.isSafeInteger(a) && a >= 0;
function pick(seed) {
  let input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.onchange = async () => {
    try {
      let x = JSON.parse(await input.files[0].text());
      if (
        !Array.isArray(x.accounts) ||
        !x.accounts.every(
          (a) =>
            typeof a.name === "string" && valid(a.start) && valid(a.balance),
        )
      )
        throw Error();
      if (seed) {
        if (x.type !== "ascend-start") throw Error();
        if (
          !S.accounts.length ||
          confirm("Replace all current account balances?")
        )
          S.accounts = x.accounts;
      } else {
        if (
          !verify2(x) ||
          !valid(x.nextQuiz ?? 0) ||
          x.version !== 1 ||
          typeof x.days !== "object" ||
          Array.isArray(x.days) ||
          !Object.values(x.days).every(
            (d) =>
              Array.isArray(d.done) &&
              d.done.every((i) => valid(i) && i < 6) &&
              valid(d.n) &&
              Array.isArray(d.swap) &&
              d.swap.length === 3 &&
              d.swap.every(valid) &&
              valid(d.q) &&
              d.q < quiz.length &&
              (!d.chest || valid(d.chest)),
          ) ||
          !Array.isArray(x.logs) ||
          !x.logs.every(
            (a) =>
              typeof a.date === "string" &&
              typeof a.text === "string" &&
              valid(a.k) &&
              a.k < 8 &&
              (!a.minutes || typeof a.minutes === "number") &&
              (!a.miles || typeof a.miles === "number"),
          ) ||
          !Array.isArray(x.goals) ||
          !x.goals.every((v) => v === null || valid(v)) ||
          !Array.isArray(x.miss) ||
          !x.miss.every((v) => valid(v) && v < quiz.length)
        )
          throw Error();
        if (!confirm("Replace your progress with this backup?")) return;
        S = x;
      }
      go(1);
      flash("Data loaded");
    } catch {
      alert(
        "Check the file. Choose an Ascend " +
          (seed ? "starting balances" : "backup") +
          " JSON file.",
      );
    }
  };
  input.click();
}
function go(i) {
  modal.close();
  page = i;
  filter = -1;
  render();
  window.scrollTo(0, 0);
}
function render() {
  init2();
  let d = D();
  if (d.study == null) {
    d.study = S.faith;
    if (!d.reviewed) d.q = nextCard();
  }
  save();
  $("main").innerHTML =
    "<header><strong>" +
    sprite(4, 38) +
    ' ASCEND <em>2.0</em></strong><div class="pill">' +
    ico(7) +
    " " +
    streak() +
    " day" +
    (streak() === 1 ? "" : "s") +
    "</div></header>" +
    (S.name && page === 0
      ? '<p style="margin:0 0 10px">Welcome back, ' + esc(S.name) + ".</p>"
      : "") +
    [home, pathsView, progress, settings][page]();
  $("nav").innerHTML = ["Today", "Paths", "Progress", "Settings"]
    .map((t, i) => btn(ico(i) + t, "go(" + i + ")", page === i ? "active" : ""))
    .join("");
  if (page === 0) {
    colors[5][3] =
      level() >= 10
        ? "#ffd559"
        : level() >= 6
          ? "#73e7d4"
          : level() >= 3
            ? "#b69bff"
            : "#f24839";
    landscape(level());
  }
}
function roll() {
  if (today !== day()) {
    today = day();
    go(0);
  }
}
// Training weeks advance only after attendance and a recovery check.
const addDate = (date, n) =>
  new Date(Date.parse(date + "T12:00:00Z") + 86400000 * n)
    .toISOString()
    .slice(0, 10);
const gap = (a, b) => Math.round((Date.parse(a) - Date.parse(b)) / 86400000);
const seq = (n) => Array.from({ length: n }, (_, i) => i);
const card = (title, body) =>
  "<section><h3>" + title + "</h3>" + body + "</section>";
const link = (t, u) =>
  '<a target="_blank" rel="noopener noreferrer" href="' +
  u +
  '">' +
  t +
  " ↗</a>";
const field = (t, k, v = "", extra = "") =>
  "<label>" +
  t +
  '<input name="' +
  k +
  '" value="' +
  esc(v) +
  '" ' +
  extra +
  "></label>";
const numberField = (t, k, v = "", extra = "") =>
  field(t, k, v, "type=number min=0 step=.01 inputmode=decimal " + extra);
const form = (fn, html, label) =>
  '<form onsubmit="event.preventDefault();' +
  fn +
  '">' +
  html +
  '<button class="primary full">' +
  label +
  "</button></form>";
const dateValid = (x) =>
  typeof x === "string" &&
  /^\d{4}-\d\d-\d\d$/.test(x) &&
  Number.isFinite(Date.parse(x));
function init2() {
  S.train ??= { week: 1, start: today, history: [], attempt: 1 };
  S.faith ??= 0;
  S.cards ??= {};
  S.trophies ??= {};
  S.mass ??= [];
  S.skills ??= [];
  S.reviews ??= {};
}
const phases = [
  "Walking base",
  "Run / walk",
  "5K base",
  "Build to 10K",
  "Half marathon",
  "Endurance base",
  "Marathon build",
  "Taper",
];
const phase = (w) => [3, 12, 16, 24, 32, 34, 49, 52].findIndex((x) => w <= x);
const longs = [
  3.1, 3.3, 3.6, 3, 4, 4.5, 5, 4, 5.5, 6, 5, 6.2, 7, 8, 6, 9, 10, 8, 11, 13.1,
  6, 8, 9, 10, 8, 11, 12, 9, 13, 14, 10, 15, 16, 12, 17, 14, 19, 12, 8, 26.2,
];
function workout(w, i) {
  let label = "",
    detail = "",
    mins = 0,
    mi = 0,
    parts = [],
    keyDay = [0, 2, 5].includes(i),
    run = w > 3 && keyDay;
  let add = (t, s) => parts.push([t, s]);
  if (keyDay && w <= 3) {
    mins = [10, 15, 20][w - 1] + (i === 5 ? 5 : 0);
    label = "Walk " + mins + " minutes";
    detail =
      "Choose a flat route. Start and finish slowly. Keep a pace that lets you talk.";
    add("Easy walk", mins * 60);
  } else if (run && w <= 12) {
    let [r, b, n] = [
      [30, 90, 6],
      [60, 90, 7],
      [90, 90, 7],
      [120, 90, 6],
      [180, 120, 5],
      [240, 120, 4],
      [360, 120, 3],
      [480, 120, 3],
      [600, 120, 3],
    ][w - 4];
    if (i === 2 && n >= 5) n--;
    add("Warm up · walk", 300);
    for (let j = 0; j < n; j++) {
      add("Jog easily", r);
      add("Walk", b);
    }
    add("Cool down · walk", 300);
    label = "Jog / walk × " + n;
    detail =
      "Walk 5 min. Repeat " +
      n +
      " times at talking pace — jog " +
      clock(r) +
      ", walk " +
      clock(b) +
      ". Finish with a 5 min walk.";
  } else if (run) {
    let base = Math.min(5, 2 + Math.floor((w - 13) / 6) * 0.5);
    mi =
      i === 5
        ? longs[w - 13]
        : w >= 50
          ? [3, 2, 1.5][w - 50]
          : i === 0
            ? base
            : base + (w >= 35 ? 1.5 : 0.5);
    label =
      (i === 5
        ? w === 52
          ? "Marathon day"
          : w === 32
            ? "Half marathon"
            : w === 24
              ? "10K checkpoint"
              : w === 13
                ? "5K checkpoint"
                : "Long run"
        : "Easy run") +
      " · " +
      mi +
      " mi";
    detail =
      "Walk 5 min, then cover the distance at conversational effort using walk breaks as needed. Walk 5 min to cool down. Use a measured route or watch. Distance is manual.";
    if (w === 52 && i === 5)
      detail =
        "Race only if prepared, healthy and registered. Otherwise defer. Follow your event plan and use your practiced pacing and fueling.";
  } else if (i === 3 && w >= 25 && w < 51) {
    mi = w < 35 || w === 50 ? 1.5 : w < 41 ? 2 : 3;
    label = "Recovery jog · " + mi + " mi";
    detail =
      "Optional easy jog or walk. Rest if you are still tired from yesterday.";
  } else if ((i === 1 || i === 4) && w < 50) {
    label = "Strength · " + (i === 1 ? "legs & core" : "upper body");
    detail =
      "If comfortable, do " +
      (w < 5 ? "one round" : "up to two rounds") +
      " of " +
      (i === 1
        ? "6 chair stands, 8 supported heel raises and 5 bird dogs per side."
        : "6 wall pushups, 8 shoulder blade squeezes and 5 standing knee lifts per side.") +
      " Rest between moves. Skip if sore.";
    add("Easy strength", w < 5 ? 300 : 600);
  } else {
    label = "Recovery day";
    detail =
      "Rest today. Check for lingering pain or fatigue. Prepare your shoes for the next session.";
  }
  mins = sum(parts.map((p) => p[1])) / 60;
  return { label, detail, mi, mins, parts, keyDay, run };
}
const clock = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
const tr = () => S.train,
  idx = () => gap(today, tr().start),
  session = (i = idx()) => workout(tr().week, i),
  aid = (i = idx()) => tr().attempt + "-" + i;
const logged = (i) => S.logs.some((l) => l.training === aid(i)),
  earned = () => [0, 2, 5].filter(logged).length;
function headline() {
  let t = tr(),
    i = idx();
  return t.complete
    ? "Finish recorded"
    : i >= 7
      ? earned() < 3
        ? "Repeat week " + t.week
        : "Weekly check-in"
      : i < 0
        ? "Starts " + t.start
        : logged(i)
          ? "Session recorded"
          : session().label;
}
function trainingCard() {
  let w = tr().week;
  return btn(
    '<div class="grow"><em>Road to Boston · Week ' +
      w +
      "/52</em><strong>" +
      headline() +
      "</strong>" +
      bar(earned(), 3) +
      "</div>" +
      ico(6),
    "plan()",
    "tile trail",
  );
}
function plan(w = tr().week) {
  let here = w === tr().week,
    i = idx(),
    t = tr();
  let list = seq(7)
    .map((j) => {
      let a = workout(w, j);
      return btn(
        "<small>" +
          (here ? addDate(t.start, j).slice(5) : "Day " + (j + 1)) +
          '</small><span class="grow">' +
          a.label +
          (a.keyDay ? " <b>◆</b>" : "") +
          "</span>" +
          (here && logged(j) ? "✓" : ico(6)),
        "sessionDetails(" + w + "," + j + ")",
        "tile compact " + (here && i === j ? "trail" : ""),
      );
    })
    .join("");
  pop(
    "Week " + w + " of 52",
    '<div class="line">' +
      btn("‹", w > 1 ? "plan(" + (w - 1) + ")" : "plan()", "arrow") +
      "<b>" +
      phases[phase(w)] +
      "</b>" +
      btn("›", w < 52 ? "plan(" + (w + 1) + ")" : "plan()", "arrow") +
      "</div>" +
      bar(w, 52) +
      (here
        ? "<p>" +
          earned() +
          "/3 key sessions ◆ · " +
          (t.complete
            ? "Complete"
            : i >= 7
              ? "Week ended"
              : i < 0
                ? "Upcoming"
                : "Day " + (i + 1)) +
          "</p>" +
          (!t.complete && i >= 7
            ? btn(
                earned() < 3 ? "Repeat this week" : "Review readiness",
                "gate()",
                "full primary",
              )
            : "")
        : btn("Back to current week", "plan()")) +
      list +
      "<p>Each block begins on your chosen start day. Check in after day 7. Miss a key session and this week repeats. Never stack missed runs. A week is a minimum, not a deadline.</p>" +
      btn("52-week overview", "roadmap()") +
      btn("Training settings & safety", "setupRun()"),
  );
}
function roadmap() {
  pop(
    "Training roadmap",
    "<p>Projected finish if every week passes on time · " +
      addDate(tr().start, (52 - tr().week) * 7 + 5) +
      ". Boston 2028 is a separate goal. Entry and readiness are not guaranteed.</p>" +
      seq(52)
        .map((j) =>
          btn(
            "W" +
              (j + 1) +
              " · " +
              phases[phase(j + 1)] +
              " · " +
              workout(j + 1, 5).label,
            "plan(" + (j + 1) + ")",
          ),
        )
        .join(""),
  );
}
const caution =
  "If you have had unexplained chest pressure, get medical clearance before starting. Stop for chest pain, dizziness or unusual breathlessness. Call 911 for possible heart attack symptoms. Do not train through pain.";
function setupRun() {
  pop(
    "Training settings",
    "<p>" +
      caution +
      "</p><p>New start dates begin a fresh attempt at your current week. Earlier logs stay in your journal. After a long break, step back and reassess.</p>" +
      form(
        "restart(this)",
        "<label>Week<select name=w>" +
          seq(tr().week)
            .map(
              (j) =>
                "<option " +
                (tr().week === j + 1 ? "selected" : "") +
                ">" +
                (j + 1) +
                "</option>",
            )
            .join("") +
          "</select></label>" +
          field(
            "Start date",
            "start",
            today,
            'required type=date min="' + today + '"',
          ),
        "Set start date",
      ) +
      "<p>" +
      link(
        "Beginner running guidance",
        "https://www.nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan/",
      ) +
      "</p>",
  );
}
function restart(f) {
  if (confirm("Start a new attempt? Your journal will remain."))
    advance(+f.elements.w.value, f.elements.start.value);
}
function advance(w, start = today) {
  let t = tr();
  t.history.push({
    week: t.week,
    earned: earned(),
    start: t.start,
    end: today,
    passed: w > t.week,
  });
  t.attempt++;
  t.start = start;
  t.week = Math.min(w, 52);
  t.complete = w === 53;
  delete S.running;
  render();
  plan();
}
function gate() {
  let w = tr().week;
  if (idx() < 7 || tr().complete) return plan();
  let pass = earned() === 3 && idx() < 14;
  pop(
    "Week " + w + " review",
    "<p>" +
      earned() +
      " of 3 key sessions recorded. " +
      (pass
        ? "Did you finish the full sessions comfortably and recover without unusual pain or fatigue?"
        : "Repeat before increasing the load. Missed days stay missed. No catch-up runs.") +
      "</p>" +
      (pass
        ? "<p>" +
          (w === 3
            ? "Begin jogging only if you can walk comfortably for 25 minutes and have addressed any medical concerns."
            : w === 12
              ? "Move on only if a 5K walk/run feels manageable."
              : w === 34
                ? "Begin marathon training only with a consistent running base, comfortable long runs and adequate recovery."
                : w === 51
                  ? "Race only if healthy, prepared and registered."
                  : "If unsure, repeat or step back.") +
          "</p>" +
          btn(
            w === 52
              ? "I finished the marathon"
              : "Yes, advance to week " + (w + 1),
            "advance(" + (w + 1) + ")",
            "full primary",
          )
        : "") +
      btn("Repeat week " + w, "advance(" + w + ")") +
      btn("Pause or step back", "setupRun()"),
  );
}
function sessionDetails(w = tr().week, j = idx()) {
  if (j < 0 || j > 6 || (tr().complete && w === tr().week)) return plan();
  let a = workout(w, j),
    live = w === tr().week && j === idx() && !logged(j),
    r = S.running?.id === aid();
  pop(
    a.label,
    "<em>Week " +
      w +
      " · Day " +
      (j + 1) +
      "</em><p>" +
      a.detail +
      "</p>" +
      (live
        ? (a.parts.length
            ? btn(
                r ? "Resume timer" : "Start guided timer",
                "startRun()",
                "full primary",
              )
            : "") +
          btn(
            "Record session",
            "recordRun()",
            a.parts.length ? "full" : "full primary",
          ) +
          btn("Take a recovery day", "restToday()") +
          btn("One-minute quest instead", "D().swap[0]=2;render();quest(0)")
        : "") +
      btn("Week overview", "plan(" + w + ")") +
      "<p>" +
      caution +
      "</p><small>Keep this screen open for interval cues. The timer tracks elapsed time while locked. No GPS or background alerts.</small>",
  );
}
function restToday() {
  delete S.running;
  D().rest = true;
  if (!D().done.includes(0)) finish(0);
  else go(0);
}
function startRun() {
  if (S.running?.id !== aid())
    S.running = { id: aid(), at: Date.now(), elapsed: 0 };
  let r = S.running;
  save();
  pop(
    "Session timer",
    '<div id="live" class="center"></div>' +
      btn(r.at ? "Pause" : "Resume", "toggleRun()") +
      btn("Review & log", "recordRun()") +
      btn("Restart timer", "delete S.running;startRun()"),
  );
  let old = -1;
  function tick() {
    let parts = session().parts,
      left = Math.floor((r.elapsed + (r.at ? Date.now() - r.at : 0)) / 1000),
      i = 0;
    while (i < parts.length && left >= parts[i][1]) left -= parts[i++][1];
    if (i !== old && old !== -1 && S.sound && window.speechSynthesis)
      speechSynthesis.speak(
        new SpeechSynthesisUtterance(parts[i]?.[0] || "Finish"),
      );
    old = i;
    $("#live").innerHTML =
      i === parts.length
        ? "<h2>Time complete</h2><p>Log what you actually did.</p>"
        : "<h2>" +
          parts[i][0] +
          '</h2><div class="digits">' +
          clock(parts[i][1] - left) +
          "</div>" +
          bar(left, parts[i][1]) +
          "<p>Step " +
          (i + 1) +
          " / " +
          parts.length +
          " · " +
          (parts[i + 1]?.[0] || "Finish") +
          " next</p>";
  }
  tick();
  timer = setInterval(tick, 350);
}
function toggleRun() {
  let r = S.running;
  if (r.at) {
    r.elapsed += Date.now() - r.at;
    r.at = 0;
  } else r.at = Date.now();
  startRun();
}
function recordRun() {
  let a = session();
  pop(
    "Workout log",
    "<p>" +
      a.label +
      " · Enter actual results. Partial efforts stay in your journal.</p>" +
      form(
        "storeRun(this)",
        numberField("Minutes", "mins", "", "required max=1440") +
          numberField(
            "Miles",
            "mi",
            "",
            "max=200 " + (a.mi ? "required" : ""),
          ) +
          '<label>Result<select name=out><option value="full">Finished as planned</option><option value="part">Partial or stopped early</option></select></label>' +
          field("How did it feel?", "feel", "", "maxlength=180"),
        "Save workout",
      ),
  );
}
function storeRun(f) {
  let a = session(),
    e = f.elements,
    m = +e.mins.value,
    mi = +e.mi.value,
    full = e.out.value === "full";
  if (logged(idx())) return;
  if (full && (m < a.mins || mi < a.mi || (a.mi && !m)))
    return alert(
      "Below the planned session. Save as partial or correct your numbers.",
    );
  S.logs.unshift({
    k: 0,
    date: today,
    minutes: m,
    miles: mi,
    training: full ? aid() : null,
    text:
      "W" +
      tr().week +
      " · " +
      a.label +
      " · " +
      (full ? "Complete" : "Partial") +
      " · " +
      m +
      " min · " +
      mi +
      " mi · " +
      e.feel.value,
  });
  delete S.running;
  if (!D().done.includes(0)) {
    D().swap[0] = 0;
    finish(0);
  } else go(0);
}
function trends() {
  let ordered = S.logs.slice().sort((a, b) => a.date.localeCompare(b.date)),
    weights = ordered.filter((l) => l.k === 2),
    labs = ordered.filter((l) => l.k === 3),
    best = Math.max(0, ...ordered.map((l) => l.miles || 0)),
    weeks = seq(6).map((j) =>
      sum(
        ordered
          .filter(
            (l) =>
              gap(today, l.date) >= 7 * (5 - j) &&
              gap(today, l.date) < 7 * (6 - j),
          )
          .map((l) => l.miles || 0),
      ),
    );
  return (
    card(
      "Distance · last six weeks",
      '<div class="chart">' +
        weeks
          .map(
            (n) =>
              "<div>" +
              n.toFixed(1) +
              '<i style="height:' +
              Math.round((70 * n) / Math.max(...weeks, 1) + 2) +
              'px"></i></div>',
          )
          .join("") +
        "</div><p>Seven-day totals in miles, newest at right. Longest logged outing · " +
        best.toFixed(2) +
        " mi</p>",
    ) +
    card(
      "Weight · target 175–180 lb",
      weights
        .slice(-5)
        .map((l) => "<p>" + esc(l.date) + " · " + esc(l.text) + "</p>")
        .join("") + btn("Log weight", "journal(2)"),
    ) +
    card(
      "Bloodwork history",
      "<p>Use consistent test names and units for comparisons. Review results with your clinician.</p>" +
        [...new Set(labs.map((l) => l.text.split(" · ")[0].toLowerCase()))]
          .map(
            (k) =>
              "<h3>" +
              esc(k) +
              "</h3>" +
              labs
                .filter((l) => l.text.split(" · ")[0].toLowerCase() === k)
                .slice(-4)
                .map((l) => "<p>" + esc(l.date + " · " + l.text) + "</p>")
                .join(""),
          )
          .join("") +
        btn("Log test result", "journal(3)"),
    )
  );
}

// Financial projections use integer cents and fixed monthly budgets.
function terms() {
  pop(
    "Payoff settings",
    "<p>Enter APRs and required monthly payments from your statements. Enter 0 for a confirmed zero rate. No banking connection.</p>" +
      form(
        "saveTerms(this)",
        S.accounts
          .map((a, i) =>
            a.balance
              ? "<h3>" +
                esc(a.name) +
                "</h3>" +
                numberField("APR %", "r" + i, a.apr ?? "", "required max=100") +
                numberField(
                  "Monthly minimum ($)",
                  "p" + i,
                  a.min == null ? "" : a.min / 100,
                  "required max=9999999",
                )
              : "",
          )
          .join("") +
          numberField(
            "Extra per month ($)",
            "extra",
            (S.extra || 0) / 100,
            "required max=999999",
          ) +
          field("Next payday", "pay", S.pay || "", "type=date") +
          "<label>Pay cycle<select name=cycle>" +
          [7, 14, 28]
            .map(
              (n) =>
                '<option value="' +
                n +
                '" ' +
                (S.cycle === n ? "selected" : "") +
                ">Every " +
                n +
                " days</option>",
            )
            .join("") +
          "</select></label>",
        "Compare strategies",
      ),
  );
}
function saveTerms(f) {
  let e = f.elements;
  S.accounts.forEach((a, i) => {
    if (a.balance) {
      a.apr = +e["r" + i].value;
      a.min = Math.round(+e["p" + i].value * 100);
    }
  });
  S.extra = Math.round(+e.extra.value * 100);
  S.pay = e.pay.value;
  S.cycle = +e.cycle.value;
  go(1);
}
function simulate(snow = false) {
  let a = S.accounts.filter((x) => x.balance).map((x) => ({ ...x })),
    budget = sum(a.map((x) => x.min)) + (S.extra || 0),
    interest = 0,
    order = [];
  let rank = (x, y) =>
    snow ? x.balance - y.balance : y.apr - x.apr || x.balance - y.balance;
  let first = a.sort(rank)[0]?.name;
  for (let month = 1; month <= 600; month++) {
    let cash = budget;
    for (let x of a) {
      let fee = Math.round((x.balance * x.apr) / 1200);
      interest += fee;
      x.balance += fee;
      let pay = Math.min(x.min, x.balance);
      x.balance -= pay;
      cash -= pay;
    }
    for (let x of a.sort(rank)) {
      let pay = Math.min(x.balance, cash);
      x.balance -= pay;
      cash -= pay;
      if (!x.balance) order.push([x.name, month]);
    }
    a = a.filter((x) => x.balance);
    if (!a.length) return { month, interest, first, budget, order };
  }
  return { first, budget };
}
function payday() {
  return S.pay && gap(today, S.pay) >= 0 && gap(today, S.pay) % S.cycle === 0;
}
function financeView() {
  if (!debt()) return "";
  if (S.accounts.some((a) => a.balance && (a.apr == null || a.min == null)))
    return card(
      "Payoff simulator",
      "<p>Add your actual rates and minimums to see both projections.</p>" +
        btn("Enter APRs and payments", "terms()", "full primary"),
    );
  return card(
    "Payoff simulator",
    [false, true]
      .map((v) => {
        let r = simulate(v);
        return (
          "<h2>" +
          (v ? "Smallest balance" : "Highest APR") +
          "</h2><p>First focus · " +
          esc(r.first) +
          "<br>" +
          money(r.budget) +
          " / month</p>" +
          (r.month
            ? "<b>" +
              r.month +
              " months · " +
              money(r.interest) +
              " interest</b><details><summary>Estimated payoff order</summary>" +
              r.order
                .map(([n, m]) => "<p>" + esc(n) + " · Month " + m + "</p>")
                .join("") +
              "</details>"
            : "<p>No payoff in 50 years under these assumptions.</p>")
        );
      })
      .join("") +
      "<p>Illustration only. Assumes monthly APR/12 interest, fixed rates, constant total budget, minimums first and no new charges or fees. Actual interest, minimums and loan rules can differ. Verify with each lender.</p>" +
      btn("Edit payoff & payday", "terms()"),
  );
}
const units = [
  "Capacity|A pooled host has 12 slots and 10 active sessions. How many slots are free?|2|10|12|Subtract the occupied slots from the limit.",
  "Storage|A user signs in on another host and needs their settings. What should follow them?|FSLogix profile container|The first VM’s OS disk|A scaling schedule|The user profile is attached at sign-in.",
  "Identity|Which account should receive access to published apps?|The intended user or group|Only the host VM|The storage service|Assign users or groups to the application group.",
  "Networking|An AD-joined host cannot find a domain controller by name. Which check comes first?|DNS resolution|Image version|Host pool limits|Test name resolution and verify the DNS server can resolve AD records.",
  "Deployment|Which object groups session hosts for user connections?|Host pool|Workspace|File share|The pool provides the machines that serve sessions.",
  "Publishing|A user has an app assignment. Where should the app group be registered for discovery?|Workspace|Storage account|Route table|The workspace organizes application groups for the client feed.",
  "Monitoring|Which data helps investigate intermittent sign-in failures?|Connection diagnostics|VM wallpaper|Disk label|Look at connection events and correlate timestamps.",
  "Operations|Which action is appropriate before restarting a busy host?|Drain and wait for sessions to end|Delete its profile share|Recreate the workspace|Allow users to finish and verify session count before maintenance.",
  "Security|Which approach limits administrator access?|Narrowly scoped roles|Subscription Owner for all|Shared admin credentials|Grant only necessary actions at the smallest practical scope.",
  "Resilience|What should be verified after restoring a profile backup?|A test user can access expected settings|The VM has a new name|A dashboard exists|Validate recovery against user outcomes.",
  "Automation|What helps make repeated deployments consistent?|Version-controlled templates|Manually repeated clicks|Renaming every VM after deployment|Review and reuse declared infrastructure.",
  "Troubleshooting|Which metric helps distinguish a saturated CPU from a network issue?|Processor utilization|Workspace name|Region label|Compare CPU usage with session count and connection quality.",
];
quiz.push(...units.map((a) => a.slice(a.indexOf("|") + 1)));
const skillTasks = [
  [
    "Networking",
    "Sketch a user connection from the client to an AVD session host. Mark DNS and the authentication step.",
  ],
  [
    "Identity",
    "Explain how a user can authenticate but still see an empty feed. List two checks.",
  ],
  [
    "Profiles",
    "Diagram a profile mount. Label the share and directory permissions.",
  ],
  [
    "Operations",
    "Write a host maintenance checklist including drain, session verification, patch and rollback.",
  ],
  [
    "Azure automation",
    "Draft a reusable Bicep parameter list for a session host deployment.",
  ],
  [
    "Monitoring",
    "Create a lab dashboard outline for session counts, failures and latency.",
  ],
  [
    "Defensive security",
    "Review a test account creation event in your lab. Identify actor, target and timestamp.",
  ],
  [
    "Incident response",
    "Write a short incident timeline and an escalation note for a simulated device alert.",
  ],
  [
    "Portfolio",
    "Turn one anonymized support win into a problem, action and measured result.",
  ],
  [
    "Interview",
    "Record a two-minute explanation of a troubleshooting decision. Note one way to improve.",
  ],
];
function skillTree() {
  return card(
    "Career skill tree",
    bar(S.skills.length, skillTasks.length) +
      skillTasks
        .map(([t], i) =>
          btn(
            (i < S.skills.length ? "✓ " : i === S.skills.length ? "▶ " : "◇ ") +
              t,
            "skill(" + i + ")",
            "full " + (i === S.skills.length ? "primary" : ""),
          ),
        )
        .join(""),
  );
}
function skill(i) {
  pop(
    skillTasks[i][0],
    "<p>" +
      skillTasks[i][1] +
      "</p>" +
      (i < S.skills.length
        ? "<p>" + esc(S.skills[i]) + "</p>"
        : i > S.skills.length
          ? "<p>Finish the earlier skills first.</p>"
          : form(
              "saveSkill(this)",
              "<label>Proof of practice · omit client details<textarea name=proof required minlength=10 maxlength=800></textarea></label>",
              "Unlock next skill",
            )),
  );
}
function saveSkill(f) {
  let t = f.elements.proof.value.trim();
  if (t.length < 10) return;
  S.skills.push(t);
  S.logs.unshift({ k: 5, date: today, text: t });
  go(1);
  flash("Skill unlocked!", true);
}
const dueCards = () =>
  seq(quiz.length)
    .filter((i) => S.cards[i]?.due <= today)
    .sort((a, b) => S.cards[a].due.localeCompare(S.cards[b].due));
const nextCard = () =>
  dueCards()[0] ??
  S.miss[0] ??
  seq(quiz.length).find((i) => !S.cards[i]) ??
  D().q;
function scoreCard(q, ok) {
  let n = ok ? Math.min(5, (S.cards[q]?.n || 0) + 1) : 0;
  S.cards[q] = { n, due: addDate(today, [1, 2, 4, 8, 16, 30][n]) };
  S.miss = S.miss.filter((v) => v !== q);
  if (!ok) S.miss.push(q);
  save();
}
let exam;
function testStart(review = false) {
  let list = review ? dueCards() : seq(quiz.length);
  if (!review)
    for (let i = list.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
  exam = { list: list.slice(0, 10), pos: 0, correct: 0, review };
  testQuestion();
}
function testQuestion() {
  let { list, pos, correct, review } = exam;
  if (pos === list.length) {
    S.logs.unshift({
      k: 5,
      date: today,
      text:
        (review ? "Review" : "AZ-140 practice") + " · " + correct + "/" + pos,
    });
    S.best = Math.max(S.best || 0, correct);
    render();
    return pop(
      "Score · " + correct + "/" + pos,
      "<p>Missed cards return tomorrow. This short practice set does not predict an exam result.</p>" +
        btn("Return to Wealth", "tab=1;go(1)"),
    );
  }
  let q = quiz[list[pos]].split("|"),
    offset = Math.floor(Math.random() * 3);
  pop(
    "Question " + (pos + 1) + " / " + list.length,
    "<p>" +
      q[0] +
      "</p>" +
      seq(3)
        .map((i) => (i + offset) % 3)
        .map((i) => btn(q[i + 1], "markTest(" + i + ")"))
        .join(""),
  );
}
function markTest(i) {
  let q = exam.list[exam.pos++],
    a = quiz[q].split("|");
  if (!i) exam.correct++;
  scoreCard(q, !i);
  pop(
    i ? "Review this" : "Correct",
    "<h3>" +
      a[1] +
      "</h3><p>" +
      a[4] +
      "</p>" +
      btn("Continue", "testQuestion()", "full primary"),
  );
}
function academy() {
  let n = dueCards().length;
  return (
    card(
      "AZ-140 · study room",
      "<p>" +
        Object.keys(S.cards).length +
        " of " +
        quiz.length +
        " cards seen · " +
        n +
        " due</p>" +
        bar(Object.keys(S.cards).length, quiz.length) +
        (n ? btn("Review due cards", "testStart(true)", "full primary") : "") +
        btn("10-question practice test", "testStart()") +
        "<p>" +
        link(
          "Microsoft exam objectives",
          "https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/az-140",
        ) +
        "</p>",
    ) + skillTree()
  );
}
// Each seven-day cycle pairs a Gospel or letters reading with a Catechism passage.
const catechesis =
  `The search for God|Acts 17:22–28|27–30|Our desire for God invites a response.
Revelation|Hebrews 1:1–4|50–65|God reveals himself fully in Christ.
Scripture and Tradition|2 Thessalonians 2:13–17|74–83|The apostles handed on the Gospel in preaching and writing.
Reading Scripture|Luke 24:13–35|101–114|Read a passage within the whole story of salvation.
Faith|Mark 9:14–29|142–155|Faith includes trust even in the midst of doubt.
The Trinity|Matthew 28:16–20|232–237|Christians profess one God in three divine persons.
Creation|Genesis 1:26–31|355–361|Every person bears the image of God.
Sin and hope|Romans 5:12–21|385–390|Christ offers grace where humanity encounters sin.
Incarnation|John 1:1–18|456–463|God the Son truly took on our humanity.
Mary|Luke 1:26–38|484–494|Mary responds freely to grace.
The Kingdom|Mark 4:26–34|541–546|Jesus uses ordinary images to reveal the Kingdom.
The cross|Luke 23:33–46|599–605|Jesus gives himself for all.
Resurrection|John 20:1–18|638–647|The Resurrection is central to Christian hope.
Holy Spirit|Acts 2:1–13|683–690|The Spirit draws us into the life of Christ.
The Church|1 Corinthians 12:12–27|787–795|Many members share one life in Christ.
The saints|Hebrews 12:1–3|946–959|The faithful share spiritual gifts across generations.
Eternal life|John 14:1–7|1020–1029|Christian hope looks toward communion with God.
Liturgy|Acts 2:42–47|1066–1075|The Church celebrates the saving work of Christ.
Baptism|Romans 6:1–11|1213–1216|Baptism joins us to Christ’s death and resurrection.
Confirmation|Acts 8:14–17|1285–1289|The Spirit strengthens Christian witness.
Eucharist|John 6:48–58|1322–1327|The Eucharist nourishes the life of the Church.
The Mass|Luke 22:14–20|1345–1355|The liturgy joins the Word and the Eucharist.
Real presence|1 Corinthians 11:23–29|1373–1381|Christ is truly present in the Eucharist.
Reconciliation|John 20:19–23|1422–1429|Conversion is a continuing return to God.
Confession|Luke 15:11–32|1450–1460|Contrition includes a desire to change.
Anointing|James 5:13–16|1499–1505|Christ meets people in illness.
Holy orders|John 21:15–19|1536–1543|Ordained ministry serves the people of God.
Marriage|John 2:1–11|1601–1605|Married love is a vocation to faithful self-giving.
Freedom|Galatians 5:13–15|1730–1738|Freedom grows through choices for good.
Conscience|Romans 2:14–16|1776–1785|Conscience needs formation and honest attention.
Virtues|Philippians 4:4–9|1803–1811|Repeated good choices build stable habits.
Faith, hope and love|1 Corinthians 13:1–13|1812–1829|Love gives the virtues their purpose.
Grace|Ephesians 2:1–10|1996–2005|God’s gift precedes our response.
The common good|Luke 10:25–37|1905–1912|Our neighbor’s well-being matters.
Love of God|Matthew 22:34–40|2083–2094|Worship directs our love toward God.
Sunday|Mark 2:23–28|2174–2188|Sunday centers on worship and rest.
Family|Luke 2:41–52|2201–2208|Home is a first school of love.
Human life|Matthew 5:21–26|2258–2262|Respect for life extends to anger and reconciliation.
Fidelity|Matthew 19:3–9|2331–2336|Love requires respect for the whole person.
Stewardship|Luke 19:1–10|2401–2406|Possessions carry responsibility toward others.
Truth|Matthew 5:33–37|2464–2470|Honest speech builds trust.
Contentment|Luke 12:13–21|2534–2543|Gratitude helps us resist envy.
Prayer|Luke 11:1–13|2558–2565|Prayer is a living relationship with God.
Christ teaches prayer|Matthew 6:5–15|2607–2615|Jesus teaches confidence in the Father.
Intercession|1 Timothy 2:1–6|2634–2636|We can bring other people’s needs before God.
Thanksgiving|Luke 17:11–19|2637–2638|Gratitude turns attention toward the giver.
Contemplation|Mark 1:35–39|2709–2719|Quiet attention makes room for God.
Persistence|Luke 18:1–8|2725–2733|Distraction is an invitation to return to prayer.
Our Father|Matthew 6:9–13|2759–2766|Christ gives us a shared language of prayer.
Mercy|Matthew 25:31–46|2443–2449|Service encounters Christ in those in need.
Witness|1 Peter 3:13–17|904–907|Explain your hope with gentleness and respect.
Discernment|1 Corinthians 12:4–11|897–900|Discuss your gifts with a parish mentor before choosing a ministry.`
    .split("\n")
    .map((s) => s.split("|"));
const exercises = [
  "Read the passage slowly. Who is speaking and to whom?",
  "Read the Catechism paragraphs. Put one idea into your own words.",
  "Pray about one phrase for two minutes. What would you ask Jesus?",
  "Explain the teaching to a curious friend. What question would you need to look up?",
  "Examine your day. Where did you love well? Where do you need forgiveness?",
  "Choose one quiet act of service connected to this teaching.",
  "Recall the passage without looking. Write down what you want to carry into next week.",
];
function lesson(n = S.faith) {
  if (n >= 365)
    return ["Formation complete", "Review your notes with a parish mentor."];
  if (n === 364)
    return [
      "Discern your next step",
      "Review your year. Bring one question about serving your parish to a priest or ministry leader.",
    ];
  let [t, ref, c, summary] = catechesis[Math.floor(n / 7)],
    slug = ref
      .split(":")[0]
      .replaceAll(" ", "")
      .toLowerCase()
      .replace(/(\D)(\d+)$/, "$1/$2");
  return [
    t,
    "<b>" +
      summary +
      "</b><br><br>" +
      link(ref, "https://bible.usccb.org/bible/" + slug) +
      " · " +
      link("CCC " + c, "https://www.vatican.va/archive/ENG0015/_INDEX.HTM") +
      "<br><br>" +
      exercises[n % 7] +
      "<br><br>Prayer · Lord, help me live what I learn today.",
  ];
}
function formation() {
  let n = S.faith,
    [t, body] = lesson(),
    sun = day(-new Date().getDay());
  return (
    card(
      "Formation · " + n + " / 365",
      bar(n, 365) +
        "<h2>" +
        t +
        "</h2><p>" +
        body +
        "</p>" +
        (n < 365
          ? btn("Complete study day " + (n + 1), "faithDone()", "full primary")
          : "") +
        btn("Write a reflection", "journal(6)"),
    ) +
    card(
      "Sunday Mass · " + sun,
      "<p>" +
        S.mass.length +
        " Sundays recorded · includes the Saturday vigil</p>" +
        btn(
          S.mass.includes(sun) ? "✓ Attended · undo" : "Record attendance",
          "mass()",
        ),
    ) +
    card(
      "Parish service",
      "<p>Listen first. Ask your parish where help is needed, try a volunteer role, then reflect with a mentor before starting a ministry.</p>" +
        btn("Log service", "journal(7)"),
    )
  );
}
function mass() {
  let d = day(-new Date().getDay());
  if (S.mass.includes(d)) S.mass = S.mass.filter((x) => x !== d);
  else S.mass.push(d);
  render();
}
function faithDone() {
  if (S.faith >= 365) return;
  S.logs.unshift({
    date: today,
    k: 6,
    text: "Day " + (S.faith + 1) + " · " + lesson()[0],
  });
  S.faith++;
  if (!D().done.includes(2)) {
    D().swap[2] = 0;
    D().study = S.faith - 1;
    finish(2);
  } else {
    modal.close();
    render();
    flash("Study recorded", true);
  }
}

function weekly() {
  let start = day(-((new Date().getDay() + 6) % 7)),
    tag = today.slice(0, 7),
    wins = Object.entries(S.days).filter(
      ([k, d]) => k >= start && k <= today && d.done.length >= 3,
    ).length;
  return { start, tag, wins };
}
function boss() {
  let { start, tag, wins } = weekly();
  return card(
    "Weekly boss · The Gatekeeper",
    "<p>Finish three quests on four separate days this week. Recovery quests count.</p>" +
      bar(wins, 4) +
      "<p>" +
      wins +
      " / 4 days · resets Monday</p>" +
      (S.trophies[start]
        ? "<b>Defeated · +75 XP</b>"
        : wins >= 4
          ? btn("Claim 75 XP", "claimBoss()", "full primary")
          : "") +
      btn(
        S.reviews[tag] ? "View monthly check-in" : "Monthly check-in",
        "assess()",
      ),
  );
}
function claimBoss() {
  let { start, wins } = weekly();
  if (wins >= 4 && !S.trophies[start]) {
    S.trophies[start] = true;
    render();
    flash("Boss defeated · +75 XP", true);
  }
}
function assess() {
  let tag = today.slice(0, 7);
  pop(
    "Check-in · " + tag,
    form(
      "reviewMonth(this)",
      [
        "How is recovery? Any pain or fatigue?",
        "What changed in your debt or career?",
        "How did prayer shape one decision?",
        "One change for next month",
      ]
        .map((s, i) =>
          field(
            s,
            "a" + i,
            S.reviews[tag]?.[i] || "",
            "required maxlength=300",
          ),
        )
        .join(""),
      "Save assessment",
    ),
  );
}
function reviewMonth(f) {
  S.reviews[today.slice(0, 7)] = seq(4).map((i) => f.elements["a" + i].value);
  modal.close();
  render();
  flash("Monthly review saved");
}
function heroStats() {
  let attrs = names.map((_, i) =>
    sum(days().map((d) => d.done.filter((k) => k % 3 === i).length)),
  );
  let badges = [
    ["First steps", "Common", S.logs.some((a) => a.training)],
    ["Weekly victor", "Rare", Object.keys(S.trophies).length],
    ["Paid in full", "Rare", S.accounts.some((a) => a.start && !a.balance)],
    ["Scholar", "Rare", S.best >= 9],
    ["Pilgrim", "Epic", S.faith >= 30],
    ["Marathoner", "Legendary", tr().complete],
  ];
  return (
    card(
      "Character · Level " + level(),
      '<div class="grid">' +
        ["Endurance", "Wisdom", "Devotion"]
          .map(
            (s, i) =>
              "<div>" +
              sprite(i, 45) +
              "<br><small>" +
              s +
              "</small><b>" +
              attrs[i] +
              "</b></div>",
          )
          .join("") +
        " </div><p>Earn one point per quest in its path. New cloak colors at levels 3, 6 and 10.</p>",
    ) +
    boss() +
    card(
      "Badges",
      badges
        .map(
          ([t, r, v]) =>
            '<p class="line"><span>' +
            (v ? "★ " : "◇ ") +
            t +
            "</span><em>" +
            r +
            "</em></p>",
        )
        .join(""),
    )
  );
}
function returnQuest() {
  let last = Object.keys(S.days)
    .filter((k) => k < today && S.days[k].done.length)
    .sort()
    .pop();
  return last && gap(today, last) >= 3 && !D().done.length
    ? btn(
        "Welcome back · Try a one-minute quest",
        "shorten();quest(0)",
        "full primary",
      )
    : "";
}
function verify2(x) {
  if (x.extra != null && !valid(x.extra)) return false;
  if (!x.train)
    return (
      ![
        "faith",
        "cards",
        "skills",
        "mass",
        "reviews",
        "trophies",
        "running",
        "cycle",
        "pay",
      ].some((k) => k in x) &&
      Object.values(x.days).every((d) => d.study == null)
    );
  if (x.running && (!valid(x.running.at) || !valid(x.running.elapsed)))
    return false;
  let t = x.train;
  return (
    valid(t.week) &&
    t.week >= 1 &&
    t.week <= 52 &&
    dateValid(t.start) &&
    valid(t.attempt) &&
    Array.isArray(t.history) &&
    valid(x.faith) &&
    x.faith <= 365 &&
    Array.isArray(x.mass) &&
    Array.isArray(x.skills) &&
    x.skills.length <= 10 &&
    x.skills.every((v) => typeof v === "string") &&
    x.cards &&
    typeof x.cards === "object" &&
    Object.values(x.cards).every(
      (v) => valid(v.n) && v.n <= 5 && dateValid(v.due),
    ) &&
    x.reviews &&
    typeof x.reviews === "object" &&
    x.trophies &&
    typeof x.trophies === "object" &&
    (!x.pay || dateValid(x.pay)) &&
    (!x.cycle || [7, 14, 28].includes(x.cycle)) &&
    x.accounts.every(
      (a) =>
        (a.apr == null || Number.isFinite(a.apr)) &&
        (a.min == null || valid(a.min)),
    ) &&
    Object.values(x.days).every(
      (d) => d.study == null || (valid(d.study) && d.study <= 365),
    )
  );
}

document.addEventListener("visibilitychange", roll);
setInterval(roll, 30000);
render();
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => flash("Offline setup failed. Reload online."));
