const quests = [
  [
    "Golden hour",
    "Find a public spot you both know. Photograph the same sunset from two different angles.",
    100,
    17,
    32,
  ],
  [
    "The reunion",
    "Invite an old friend for a walk or a call. Revisit one memory you tell differently.",
    250,
    43,
    43,
  ],
  [
    "The diner",
    "Try a new snack at a familiar café. Each give it a three-word review.",
    150,
    76,
    27,
  ],
  [
    "Uncharted",
    "Walk a new route through a familiar public park in daylight. Find a detail worth sketching.",
    300,
    84,
    75,
  ],
  [
    "Sound safari",
    "Sit outside for five minutes. Pick out three sounds and give the scene a soundtrack.",
    120,
    47,
    82,
  ],
  [
    "Lost colours",
    "Each pick a colour. Find all of them together on a public street before heading home.",
    200,
    17,
    72,
  ],
];
const $ = (s) => document.querySelector(s),
  key = "field.v1",
  log = [];
let snapshot,
  blocked = false;
try {
  snapshot = localStorage.getItem(key);
  const entries = JSON.parse(snapshot ?? "[]");
  if (
    !Array.isArray(entries) ||
    entries.length > quests.length ||
    new Set(entries.map((x) => x.id)).size !== entries.length ||
    entries.some(
      (x) =>
        !Number.isInteger(x.id) ||
        !quests[x.id] ||
        !Array.isArray(x.crew) ||
        !x.crew.every((n) => typeof n === "string") ||
        typeof x.note !== "string" ||
        typeof x.date !== "string",
    )
  )
    throw Error();
  log.push(...entries);
} catch {
  blocked = true;
}
function persist(entries) {
  try {
    if (blocked || snapshot !== localStorage.getItem(key)) throw Error();
    const raw = JSON.stringify(entries);
    localStorage.setItem(key, raw);
    snapshot = raw;
    log.splice(0, log.length, ...entries);
    return true;
  } catch {
    alert(
      "Journal unchanged. Check storage or reload to see changes from another tab.",
    );
    return false;
  }
}
let current = 0;
function draw(i) {
  current = i;
  let [title, brief, xp] = quests[i],
    done = log.some((x) => x.id === i),
    total = log.reduce((v, x) => v + quests[x.id][2], 0);
  $("#level").textContent =
    "CREW LEVEL " + (1 + Math.floor(total / 300)) + " / " + total + " XP";
  $("#number").textContent =
    "MISSION 0" + (i + 1) + " / " + (done ? "STAMPED" : "OPEN");
  $("#title").textContent = title;
  $("#brief").textContent = brief;
  $("#reward").textContent = "+" + xp + " XP  /  CO-OP OR SOLO";
  $("form").hidden = done;
  $("#status").textContent = done ? log.find((x) => x.id === i).note : "";
  $("#note").value = "";
  $("#map")
    .querySelectorAll("button")
    .forEach((b) => b.remove());
  quests.forEach(([name, , , x, y], j) => {
    if (j === 5 && log.length < 2 && !log.some((x) => x.id === 5)) return;
    let pin = document.createElement("button");
    pin.style.left = x + "%";
    pin.style.top = y + "%";
    pin.setAttribute("aria-label", name);
    pin.setAttribute("aria-pressed", i === j);
    pin.textContent = log.some((x) => x.id === j) ? "✓" : "0" + (j + 1);
    pin.onclick = () => {
      draw(j);
      if (innerWidth < 800) $("article").scrollIntoView({ block: "nearest" });
    };
    $("#map").append(pin);
  });
}
$("form").onsubmit = (e) => {
  e.preventDefault();
  let crew = [
      ...new Set(
        $("#crew")
          .value.split(",")
          .map((x) => x.trim())
          .filter(Boolean),
      ),
    ],
    note = $("#note").value.trim();
  if (!crew.length || !note) {
    $("#status").textContent = "Add a name and a memory.";
    return;
  }
  if (log.some((x) => x.id === current)) return;
  if (
    !persist([
      ...log,
      { id: current, crew, note, date: new Date().toLocaleDateString() },
    ])
  )
    return;
  draw(current);
  $("#status").textContent =
    "Stamped! " +
    (log.length === 2 ? "A hidden mission appeared on your map. " : "") +
    note;
};
$("#journal").onclick = () => {
  let entries = $("#entries");
  entries.replaceChildren();
  if (!log.length) entries.textContent = "Your first adventure goes here.";
  for (let x of [...log].reverse()) {
    let h = document.createElement("b"),
      p = document.createElement("p");
    h.textContent = x.date + " / " + quests[x.id][0];
    p.textContent = x.crew.join(" + ") + " — " + x.note;
    let undo = document.createElement("button");
    undo.textContent = "Remove stamp";
    undo.onclick = () => {
      if (!confirm("Remove this memory and its XP?")) return;
      if (!persist(log.filter((y) => y.id !== x.id))) return;
      $("dialog").close();
      draw(x.id === 5 && log.length < 2 ? 0 : x.id);
    };
    entries.append(h, p, undo);
  }
  $("dialog").showModal();
};
$("#closeBtn").onclick = () => $("dialog").close();
draw(
  quests.findIndex((_, i) => !log.some((x) => x.id === i)) < 0
    ? 0
    : quests.findIndex((_, i) => !log.some((x) => x.id === i)),
);

if (blocked)
  $("#status").textContent =
    "Journal unavailable. Your existing storage will be preserved.";
