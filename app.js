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
  total = () => sum(days().map(xp)),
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
      " · " +
      m +
      ' min</small></div><span class="xp">' +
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
    '</div></div><div class="line"><h2>Daily quests</h2>' +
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
    [3, 4, 5].map(tile).join("")
  );
}
function quick() {
  pop(
    "One minute each",
    "<p>Switch unfinished daily quests to a movement break, one expense check and a short prayer. Same XP.</p>" +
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
    stage(tab) +
    (tab === 1
      ? stage(3) + wallet()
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
    entries() +
    btn("Full journal", "go(2)")
  );
}
function progress() {
  let n = days().filter((a) => a.chest).length;
  return (
    '<h1>Progress</h1><div class="grid">' +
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
  D();
  save();
  $("main").innerHTML =
    "<header><strong>" +
    sprite(4, 38) +
    ' ASCEND</strong><div class="pill">' +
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
  if (page === 0) landscape(level());
}
function roll() {
  if (today !== day()) {
    today = day();
    go(0);
  }
}
document.addEventListener("visibilitychange", roll);
setInterval(roll, 30000);
render();
if ("serviceWorker" in navigator && location.protocol !== "file:")
  navigator.serviceWorker
    .register("./sw.js")
    .catch(() => flash("Offline setup failed. Reload online."));
