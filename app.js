const $ = (selector) => document.querySelector(selector);
const icons = {
  grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  chart: "M4 20V12M12 20V4M20 20V8",
  line: "M2 18l7-9 5 5 8-10",
  bag: "M4 7h16l1 14H3zM9 10V6a3 3 0 0 1 6 0v4",
  users: "M3 21v-2a6 5 0 0 1 12 0v2M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M16 4q6 3 0 7M17 15q5 1 4 6",
  calendar: "M3 5h18v16H3zM7 3v4M17 3v4M3 10h18",
  download: "M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5",
  menu: "M3 6h18M3 12h18M3 18h18",
  moon: "M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12",
  sun: "M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2",
  revenue: "M19 6a8 9 0 1 0 0 12M3 10h12M3 14h11",
  percent: "M4 20 20 4M9 6a3 3 0 1 0-6 0 3 3 0 1 0 6 0M21 18a3 3 0 1 0-6 0 3 3 0 1 0 6 0",
};
function icon(name) {
  return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[name]}"/></svg>`;
}
document
  .querySelectorAll("[data-icon]")
  .forEach((el) => el.insertAdjacentHTML("afterbegin", icon(el.dataset.icon)));

const labels = ["Revenue", "Visitors", "Orders", "Conversion"];
const colours = ["var(--accent)", "#9080cf", "#479e91", "#daa44c"];
const channels = ["Organic search", "Direct", "Social media", "Referral"];
const number = (n) => n.toLocaleString("en-US", { maximumFractionDigits: 0 });
const format = (n, i) => (i === 0 ? "€" + number(n) : i === 3 ? n.toFixed(2) + "%" : number(n));
const date = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const sum = (values) => values.reduce((a, b) => a + b, 0);

// Reproducible demo orders, with local calendar dates ending today.
let seed = 345;
function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const first =
  "Mia Noah Amelia Theo Oliver Luca James Sofia Emma Lily Ben Nina Ella Hugo Leo Ava Maya Jack Ruby Finn".split(
    " ",
  );
const last =
  "Evans Carter Kim Stone Webb Moore Park Morgan Reed Jones Fischer Clarke Bell Smith Silva Cruz Wood Adler Rossi Hall".split(
    " ",
  );
let id = 14080;
const days = Array.from({ length: 180 }, (_, i) => {
  const day = new Date();
  day.setDate(day.getDate() - 179 + i);
  const visitors = Math.round(
    (320 + i * 2.7) * (1 + 0.19 * Math.sin(i * 1.1) + 0.14 * Math.sin(i * 0.47) + 0.4 * random()),
  );
  const sources = [0.44, 0.27, 0.18].map((x) => Math.floor(visitors * (x + random() * 0.06 - 0.03)));
  sources.push(visitors - sum(sources));
  const orders = Array.from({ length: Math.round(visitors * (0.016 + 0.014 * random())) }, () => {
    const name = first[Math.floor(random() * 20)] + " " + last[Math.floor(random() * 20)];
    return { id: ++id, name, day, amount: Math.floor(25 + random() * 132), paid: random() > 0.065 };
  });
  return { day, sources, visitors, orders };
});
function totals(period) {
  const visitors = sum(period.map((d) => d.visitors));
  const paid = period.flatMap((d) => d.orders).filter((o) => o.paid);
  return [sum(paid.map((o) => o.amount)), visitors, paid.length, (100 * paid.length) / visitors];
}
let current,
  previous,
  metric = 0,
  bar = false,
  page = 0,
  view,
  rows,
  headings;
const plot = $("#plot");
const range = $("#range");
const search = $("input");
function render() {
  const n = Number(range.value);
  current = days.slice(-n);
  previous = days.slice(-2 * n, -n);
  $("#dates").textContent =
    date(current[0].day) + " – " + date(current.at(-1).day) + " " + current.at(-1).day.getFullYear();
  const now = totals(current),
    then = totals(previous);
  $("#metrics").innerHTML = labels
    .map((label, i) => {
      const delta = 100 * (now[i] / then[i] - 1);
      const values = current.map((d) => totals([d])[i]);
      const low = Math.min(...values),
        span = Math.max(...values) - low || 1;
      const points = values
        .map((v, j) => (100 * j) / (n - 1) + "," + (31 - (28 * (v - low)) / span))
        .join(" ");
      return `<button aria-pressed="${metric === i}" title="Compare daily ${label.toLowerCase()}"><span class="row">${icon(["revenue", "users", "bag", "percent"][i])}${label}</span>
 <strong>${format(now[i], i)}</strong><span class="change ${delta < 0 ? "negative" : ""}" aria-label="${delta.toFixed(1)}% versus previous period">${delta < 0 ? "↘" : "↗"} ${Math.abs(delta).toFixed(1)}%</span>
 <svg class="spark" aria-hidden="true" viewBox="0 0 100 34" preserveAspectRatio="none"><polyline points="${points}" fill="none" stroke="${colours[i]}" stroke-width="2" stroke-linejoin="round"/></svg></button>`;
    })
    .join("");
  $("#metrics")
    .querySelectorAll("button")
    .forEach(
      (el, i) =>
        (el.onclick = () => {
          metric = i;
          $("#metrics")
            .querySelectorAll("button")
            .forEach((b, k) => b.setAttribute("aria-pressed", k === i));
          draw();
        }),
    );
  draw();
  traffic();
  records();
}

function draw() {
  if (!plot.clientWidth) return;
  $("#trendTitle").textContent = labels[metric] + " overview";
  $("#line").setAttribute("aria-pressed", !bar);
  $("#bars").setAttribute("aria-pressed", bar);
  const w = plot.clientWidth,
    h = plot.clientHeight;
  const data = [previous, current].map((period) => period.map((d) => totals([d])[metric]));
  const max = Math.max(...data.flat());
  const step = metric === 0 ? 500 : metric === 1 ? 100 : metric === 2 ? 4 : 1;
  const ceiling = Math.ceil(max / step) * step;
  const count = current.length;
  const space = (w - 64) / (bar ? count : count - 1);
  const x = (i) => 44 + space * (i + (bar ? 0.5 : 0));
  const y = (v) => h - 28 - ((h - 38) * v) / ceiling;
  const color = colours[metric];
  let svg = `<defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".26"/><stop offset="1" stop-color="${color}" stop-opacity=".01"/></linearGradient></defs>`;
  for (let i = 0; i <= 4; i++) {
    const v = (ceiling * i) / 4;
    const label = metric === 3 ? v + "%" : format(v, metric);
    svg += `<text x="0" y="${y(v) + 4}">${label}</text><path d="M44 ${y(v)}H${w - 18}" stroke="var(--edge)" stroke-dasharray="4 4"/>`;
  }
  const ticks = Math.min(count - 1, Math.max(2, Math.floor(w / 80)));
  for (let j = 0; j <= ticks; j++) {
    const i = Math.round(((count - 1) * j) / ticks);
    svg += `<text text-anchor="middle" x="${x(i)}" y="${h - 4}">${date(current[i].day)}</text>`;
  }
  data.forEach((values, k) => {
    const stroke = k ? color : "var(--old)";
    if (bar) {
      values.forEach(
        (v, i) =>
          (svg += `<rect x="${x(i) + (k ? 0 : -0.4) * space}" y="${y(v)}" width="${space * 0.39}" height="${y(0) - y(v)}" rx="${Math.min(3, space * 0.15)}" fill="${stroke}"/>`),
      );
    } else {
      let path = "M" + x(0) + " " + y(values[0]);
      for (let i = 1; i < count; i++) {
        const mid = x(i) - space / 2;
        path += ` C${mid} ${y(values[i - 1])} ${mid} ${y(values[i])} ${x(i)} ${y(values[i])}`;
      }
      if (k) svg += `<path d="${path} L${x(count - 1)} ${y(0)} H${x(0)} Z" fill="url(#wash)"/>`;
      svg += `<path d="${path}" fill="none" stroke="${stroke}" stroke-width="${k ? 2.8 : 2}" stroke-dasharray="${k ? "none" : "5 5"}"/>`;
    }
  });
  $(".key").style.setProperty("--accent", metric === 0 ? "" : color);
  plot.innerHTML = `<svg width="100%" height="100%" aria-hidden="true">${svg}<g id="marker"></g></svg><div id="tip" aria-live="polite" hidden></div>`;
  const tip = $("#tip");
  let index = count - 1;
  function show(i) {
    index = Math.max(0, Math.min(count - 1, i));
    const pos = x(index);
    $("#marker").innerHTML =
      `<path stroke="var(--sub)" stroke-dasharray="3 4" d="M${pos} 10V${y(0)}"/><circle cx="${pos}" cy="${y(data[1][index])}" r="5" stroke="var(--paper)" stroke-width="2" fill="${color}"/>`;
    tip.innerHTML = [current, previous]
      .map((period, k) => date(period[index].day) + " · " + format(data[1 - k][index], metric))
      .join("<br>");
    tip.hidden = false;
    tip.style.left =
      (pos + tip.offsetWidth + 12 > w ? Math.max(0, pos - tip.offsetWidth - 12) : pos + 12) + "px";
  }
  plot.onpointermove = plot.onpointerdown = (e) =>
    show(Math.round((e.clientX - plot.getBoundingClientRect().left - x(0)) / space));
  plot.onblur = plot.onpointerleave = () => {
    tip.hidden = true;
    $("#marker").replaceChildren();
  };
  plot.onkeydown = (e) => {
    if (e.key === "Escape") plot.onblur();
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      show(index + (e.key === "ArrowRight" ? 1 : -1));
    }
  };
}
function traffic() {
  const values = channels.map((_, i) => sum(current.map((d) => d.sources[i])));
  const total = sum(values);
  let offset = 0;
  const arcs = values.map((v, i) => {
    const percent = (v / total) * 100;
    const arc = `<circle pathLength="100" cx="50" cy="50" r="41" fill="none" stroke="${colours[i]}" stroke-width="13" stroke-dasharray="${percent - 0.7} 100" stroke-dashoffset="${-offset}"/>`;
    offset += percent;
    return arc;
  });
  $("#ring").innerHTML =
    '<svg viewBox="0 0 100 100"><g transform="rotate(-90 50 50)">' +
    arcs.join("") +
    "</g></svg><div></div>";
  $("#legend").innerHTML = channels
    .map(
      (c, i) =>
        `<button><i style="background:${colours[i]}"></i>${c}<span>${number(values[i])}</span><b>${((100 * values[i]) / total).toFixed(1)}%</b></button>`,
    )
    .join("");
  const circles = $("#ring").querySelectorAll("circle");
  let selected = -1;
  function highlight(i) {
    $("#ring div").innerHTML =
      "<strong>" + number(values[i] ?? total) + "</strong>" + (channels[i] ?? "Visitors");
    circles.forEach((el, j) => el.classList.toggle("active", j === i));
  }
  circles.forEach((el, i) => {
    const btn = $("#legend").children[i];
    for (const item of [el, btn]) {
      item.onpointerenter = () => highlight(i);
      item.onpointerleave = () => highlight(selected);
      item.onclick = () => {
        selected = selected === i ? -1 : i;
        highlight(selected);
      };
    }
  });
  highlight(-1);
}

function records() {
  const orders = current.flatMap((d) => d.orders).reverse();
  const customers = new Map();
  for (const o of orders) {
    if (!customers.has(o.name)) customers.set(o.name, [o.name, date(o.day), 0, 0]);
    const person = customers.get(o.name);
    if (o.paid) {
      person[2]++;
      person[3] += o.amount;
    }
  }
  let list;
  if (view === "customers") {
    headings = ["Customer", "Latest order", "Paid orders", "Spent (€)"];
    list = [...customers.values()];
  } else if (view === "analytics") {
    headings = ["Day", "Revenue (€)", "Visitors", "Paid orders", "Conversion"];
    list = current
      .map((d) => {
        const [revenue, visitors, paid, rate] = totals([d]);
        return [date(d.day), revenue, visitors, paid, rate.toFixed(2) + "%"];
      })
      .reverse();
  } else {
    headings = ["Order", "Customer", "Date", "Status", "Amount (€)"];
    list = orders.map((o) => ["#" + o.id, o.name, date(o.day), o.paid ? "Paid" : "Refunded", o.amount]);
  }
  const overview = view === "overview";
  $("#records h2").textContent = {
    overview: "Recent orders",
    analytics: "Daily performance",
    orders: "All orders",
    customers: "Customer activity",
  }[view];
  $("#all").hidden = !overview;
  search.hidden = overview;
  rows = list.filter((row) => row.join(" ").toLowerCase().includes(search.value.trim().toLowerCase()));
  const start = page * 10;
  const visible = rows.slice(start, overview ? 5 : start + 10);
  $("table").innerHTML =
    "<thead><tr>" +
    headings.map((h) => "<th>" + h + "</th>").join("") +
    "</tr></thead><tbody>" +
    visible
      .map(
        (row) =>
          "<tr>" +
          row
            .map((v, i) => {
              const key = headings[i];
              if (key === "Customer")
                v =
                  "<b>" +
                  v
                    .split(" ")
                    .map((s) => s[0])
                    .join("") +
                  "</b>" +
                  v;
              if (key === "Status")
                v = '<span class="status ' + (v === "Paid" ? "" : "negative") + '">' + v + "</span>";
              if (key.includes("€")) v = "€" + number(v);
              return "<td>" + v + "</td>";
            })
            .join("") +
          "</tr>",
      )
      .join("") +
    (!rows.length ? '<tr><td colspan="5">No matching records</td></tr>' : "") +
    "</tbody>";
  $("#pages").hidden = overview || !rows.length;
  $("#pages span").textContent =
    start + 1 + "–" + (start + visible.length) + " of " + number(rows.length);
  $("#prev").disabled = !page;
  $("#next").disabled = start + 10 >= rows.length;
  $("#export").disabled = !rows.length;
}
$("#export").onclick = () => {
  const csv = [headings, ...rows].map((row) => row.join(",")).join("\r\n");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv;charset=utf-8" }));
  link.download = "ep-" + (view === "overview" ? "orders" : view) + "-" + range.value + "d.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
function navigate() {
  const active =
    [...document.querySelectorAll("nav a")].find((a) => a.hash === location.hash) || $("nav a");
  document.querySelectorAll("nav a").forEach((a) => a.removeAttribute("aria-current"));
  active.setAttribute("aria-current", "page");
  view = active.hash.slice(1);
  $("h1").textContent = view === "overview" ? "Store overview" : active.textContent;
  $("#charts").hidden = $("#metrics").hidden = ["orders", "customers"].includes(view);
  search.value = "";
  page = 0;
  render();
  window.scrollTo(0, 0);
}
function theme(dark) {
  document.body.classList.toggle("dark", dark);
  $("#theme").innerHTML = dark ? icon("sun") + "Light mode" : icon("moon") + "Dark mode";
  try {
    localStorage.setItem("ep-mode", dark ? "dark" : "light");
  } catch {}
}
$("#theme").onclick = () => theme(!document.body.classList.contains("dark"));
try {
  theme(localStorage.getItem("ep-mode") !== "light");
} catch {
  theme(true);
}
$("#prev").onclick = () => {
  page--;
  records();
};
$("#next").onclick = () => {
  page++;
  records();
};
search.oninput = () => {
  page = 0;
  records();
};
range.onchange = () => {
  page = 0;
  render();
};
$("#line").onclick = () => {
  bar = false;
  draw();
};
$("#bars").onclick = () => {
  bar = true;
  draw();
};
window.onhashchange = navigate;
new ResizeObserver(draw).observe(plot);
navigate();
