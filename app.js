const STORAGE_KEY = "familyNutritionApp";
const MEAL_TARGETS = {
  "Sáng": 0.25,
  "Trưa": 0.35,
  "Tối": 0.3,
  "Phụ": 0.1
};
const MODE_FACTORS = {
  reduce: 0.9,
  maintain: 1,
  gain: 1.1
};
const MODE_LABELS = {
  reduce: "Giảm nhẹ calo",
  maintain: "Duy trì năng lượng",
  gain: "Tăng năng lượng"
};
const FOOD_LIBRARY = [
  { food: "Yến mạch sữa chuối", type: "Sáng", calories: 420, protein: 17, carbs: 68, fat: 9, tags: ["sữa", "chuối", "yến mạch", "ngọt"] },
  { food: "Bánh mì trứng rau củ", type: "Sáng", calories: 390, protein: 18, carbs: 45, fat: 15, tags: ["trứng", "rau", "bánh mì"] },
  { food: "Phở bò phần nhỏ", type: "Sáng", calories: 460, protein: 27, carbs: 58, fat: 12, tags: ["bò", "phở", "nước"] },
  { food: "Cơm gà luộc rau xanh", type: "Trưa", calories: 620, protein: 39, carbs: 78, fat: 16, tags: ["gà", "cơm", "rau"] },
  { food: "Cơm cá hồi đậu que", type: "Trưa", calories: 680, protein: 36, carbs: 74, fat: 25, tags: ["cá", "cá hồi", "cơm", "rau"] },
  { food: "Bún thịt nạc rau sống", type: "Trưa", calories: 560, protein: 31, carbs: 70, fat: 15, tags: ["thịt", "bún", "rau"] },
  { food: "Cơm đậu hũ sốt cà", type: "Trưa", calories: 520, protein: 23, carbs: 72, fat: 14, tags: ["đậu hũ", "chay", "cơm", "rau"] },
  { food: "Cháo gà nấm", type: "Tối", calories: 430, protein: 25, carbs: 55, fat: 11, tags: ["gà", "cháo", "nấm", "nhẹ"] },
  { food: "Miến cá rau cải", type: "Tối", calories: 470, protein: 30, carbs: 58, fat: 12, tags: ["cá", "miến", "rau", "nhẹ"] },
  { food: "Salad ức gà khoai lang", type: "Tối", calories: 500, protein: 38, carbs: 48, fat: 15, tags: ["gà", "salad", "khoai", "rau"] },
  { food: "Sữa chua trái cây", type: "Phụ", calories: 210, protein: 9, carbs: 32, fat: 5, tags: ["sữa", "trái cây", "ngọt"] },
  { food: "Sinh tố bơ sữa", type: "Phụ", calories: 290, protein: 8, carbs: 30, fat: 15, tags: ["bơ", "sữa", "sinh tố"] },
  { food: "Chuối và hạt điều", type: "Phụ", calories: 240, protein: 6, carbs: 31, fat: 11, tags: ["chuối", "hạt", "ngọt"] },
  { food: "Trứng luộc và sữa", type: "Phụ", calories: 230, protein: 17, carbs: 12, fat: 12, tags: ["trứng", "sữa"] }
];

const state = loadState();
const elements = {
  selectedDate: document.querySelector("#selectedDate"),
  memberForm: document.querySelector("#memberForm"),
  memberName: document.querySelector("#memberName"),
  memberGoal: document.querySelector("#memberGoal"),
  memberMode: document.querySelector("#memberMode"),
  memberPreferences: document.querySelector("#memberPreferences"),
  membersList: document.querySelector("#membersList"),
  memberCount: document.querySelector("#memberCount"),
  mealForm: document.querySelector("#mealForm"),
  mealMember: document.querySelector("#mealMember"),
  mealType: document.querySelector("#mealType"),
  foodName: document.querySelector("#foodName"),
  calories: document.querySelector("#calories"),
  protein: document.querySelector("#protein"),
  carbs: document.querySelector("#carbs"),
  fat: document.querySelector("#fat"),
  mealCount: document.querySelector("#mealCount"),
  mealsList: document.querySelector("#mealsList"),
  dailySummary: document.querySelector("#dailySummary"),
  summaryDate: document.querySelector("#summaryDate"),
  suggestionMember: document.querySelector("#suggestionMember"),
  suggestionMealType: document.querySelector("#suggestionMealType"),
  suggestionSummary: document.querySelector("#suggestionSummary"),
  suggestionsList: document.querySelector("#suggestionsList"),
  chartMember: document.querySelector("#chartMember"),
  weeklyChart: document.querySelector("#weeklyChart"),
  chartLegend: document.querySelector("#chartLegend")
};

if (!state.members.length) {
  state.members = [
    { id: crypto.randomUUID(), name: "Người lớn", goal: 2000, mode: "maintain", preferences: "gà, cá, rau" },
    { id: crypto.randomUUID(), name: "Trẻ em", goal: 1500, mode: "maintain", preferences: "trứng, sữa, trái cây" }
  ];
  saveState();
}

migrateMembers();

elements.selectedDate.value = formatDate(new Date());
bindEvents();
render();

function bindEvents() {
  elements.memberForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = elements.memberName.value.trim();
    const goal = Number(elements.memberGoal.value);

    if (!name || !Number.isFinite(goal)) return;

    state.members.push({
      id: crypto.randomUUID(),
      name,
      goal,
      mode: elements.memberMode.value,
      preferences: elements.memberPreferences.value.trim()
    });

    elements.memberForm.reset();
    elements.memberGoal.value = 2000;
    elements.memberMode.value = "maintain";
    saveState();
    render();
  });

  elements.mealForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!state.members.length) return;

    state.meals.push({
      id: crypto.randomUUID(),
      memberId: elements.mealMember.value,
      date: elements.selectedDate.value,
      type: elements.mealType.value,
      food: elements.foodName.value.trim(),
      calories: toNumber(elements.calories.value),
      protein: toNumber(elements.protein.value),
      carbs: toNumber(elements.carbs.value),
      fat: toNumber(elements.fat.value)
    });

    elements.foodName.value = "";
    elements.calories.value = "";
    elements.protein.value = "";
    elements.carbs.value = "";
    elements.fat.value = "";
    elements.foodName.focus();
    saveState();
    render();
  });

  elements.selectedDate.addEventListener("change", render);
  elements.chartMember.addEventListener("change", drawWeeklyChart);
  elements.suggestionMember.addEventListener("change", renderSuggestions);
  elements.suggestionMealType.addEventListener("change", renderSuggestions);
}

function render() {
  renderMembers();
  renderMemberOptions();
  renderMeals();
  renderSummary();
  renderSuggestions();
  drawWeeklyChart();
}

function renderMembers() {
  elements.memberCount.textContent = `${state.members.length} người`;

  if (!state.members.length) {
    elements.membersList.innerHTML = `<div class="empty">Chưa có thành viên.</div>`;
    return;
  }

  elements.membersList.innerHTML = state.members.map((member) => `
    <article class="member-card">
      <div>
        <strong>${escapeHtml(member.name)}</strong>
        <span class="muted">${formatNumber(getAdjustedGoal(member))} calo/ngày · ${escapeHtml(MODE_LABELS[member.mode] || MODE_LABELS.maintain)}</span>
        ${renderPreferenceTags(member.preferences)}
      </div>
      <button class="icon-button" type="button" title="Xóa thành viên" data-remove-member="${member.id}">×</button>
    </article>
  `).join("");

  elements.membersList.querySelectorAll("[data-remove-member]").forEach((button) => {
    button.addEventListener("click", () => {
      const memberId = button.dataset.removeMember;
      state.members = state.members.filter((member) => member.id !== memberId);
      state.meals = state.meals.filter((meal) => meal.memberId !== memberId);
      saveState();
      render();
    });
  });
}

function renderMemberOptions() {
  const selectedMealMember = elements.mealMember.value;
  const selectedChartMember = elements.chartMember.value || "all";
  const selectedSuggestionMember = elements.suggestionMember.value;
  const options = state.members.map((member) => (
    `<option value="${member.id}">${escapeHtml(member.name)}</option>`
  )).join("");

  elements.mealMember.innerHTML = options;
  elements.suggestionMember.innerHTML = options;
  elements.chartMember.innerHTML = [
    `<option value="all">Tất cả thành viên</option>`,
    ...state.members.map((member) => `<option value="${member.id}">${escapeHtml(member.name)}</option>`)
  ].join("");

  if (state.members.some((member) => member.id === selectedMealMember)) {
    elements.mealMember.value = selectedMealMember;
  }

  if (selectedChartMember === "all" || state.members.some((member) => member.id === selectedChartMember)) {
    elements.chartMember.value = selectedChartMember;
  }

  if (state.members.some((member) => member.id === selectedSuggestionMember)) {
    elements.suggestionMember.value = selectedSuggestionMember;
  }

  elements.mealForm.querySelectorAll("input, select, button").forEach((control) => {
    control.disabled = state.members.length === 0;
  });
  elements.suggestionMember.disabled = state.members.length === 0;
  elements.suggestionMealType.disabled = state.members.length === 0;
}

function renderMeals() {
  const dailyMeals = getMealsForDate(elements.selectedDate.value);
  elements.mealCount.textContent = `${dailyMeals.length} món`;

  if (!dailyMeals.length) {
    elements.mealsList.innerHTML = `<div class="empty">Chưa có bữa ăn trong ngày này.</div>`;
    return;
  }

  elements.mealsList.innerHTML = dailyMeals.map((meal) => {
    const member = getMember(meal.memberId);
    return `
      <article class="meal-row">
        <div>
          <strong>${escapeHtml(meal.food)}</strong>
          <div class="meal-meta">
            <span>${escapeHtml(member?.name || "Đã xóa")}</span>
            <span>Bữa ${escapeHtml(meal.type)}</span>
            <span>${formatNumber(meal.calories)} calo</span>
            <span>Đạm ${formatNumber(meal.protein)}g</span>
            <span>Carb ${formatNumber(meal.carbs)}g</span>
            <span>Béo ${formatNumber(meal.fat)}g</span>
          </div>
        </div>
        <button class="icon-button" type="button" title="Xóa bữa ăn" data-remove-meal="${meal.id}">×</button>
      </article>
    `;
  }).join("");

  elements.mealsList.querySelectorAll("[data-remove-meal]").forEach((button) => {
    button.addEventListener("click", () => {
      state.meals = state.meals.filter((meal) => meal.id !== button.dataset.removeMeal);
      saveState();
      render();
    });
  });
}

function renderSummary() {
  elements.summaryDate.textContent = formatDisplayDate(elements.selectedDate.value);

  if (!state.members.length) {
    elements.dailySummary.innerHTML = `<div class="empty">Thêm thành viên để xem tổng dinh dưỡng.</div>`;
    return;
  }

  const summaries = state.members.map((member) => {
    const totals = sumMeals(getMealsForDate(elements.selectedDate.value, member.id));
    const adjustedGoal = getAdjustedGoal(member);
    const percent = adjustedGoal > 0 ? Math.min((totals.calories / adjustedGoal) * 100, 130) : 0;
    const label = `${formatNumber(totals.calories)} / ${formatNumber(adjustedGoal)} calo`;

    return `
      <article class="summary-card">
        <h3>${escapeHtml(member.name)}</h3>
        <div class="muted">${label}</div>
        <div class="progress" aria-label="${label}">
          <span style="width: ${percent}%"></span>
        </div>
        <div class="nutrients">
          <div><strong>${formatNumber(totals.protein)}g</strong><span>Đạm</span></div>
          <div><strong>${formatNumber(totals.carbs)}g</strong><span>Carb</span></div>
          <div><strong>${formatNumber(totals.fat)}g</strong><span>Béo</span></div>
        </div>
      </article>
    `;
  }).join("");

  elements.dailySummary.innerHTML = summaries;
}

function renderSuggestions() {
  if (!state.members.length) {
    elements.suggestionSummary.innerHTML = "";
    elements.suggestionsList.innerHTML = `<div class="empty">Thêm thành viên để nhận gợi ý thực đơn.</div>`;
    return;
  }

  const member = getMember(elements.suggestionMember.value) || state.members[0];
  const mealType = elements.suggestionMealType.value || "Sáng";
  const totals = sumMeals(getMealsForDate(elements.selectedDate.value, member.id));
  const adjustedGoal = getAdjustedGoal(member);
  const remaining = Math.max(adjustedGoal - totals.calories, 0);
  const mealTarget = Math.max(150, Math.round(adjustedGoal * (MEAL_TARGETS[mealType] || 0.25)));
  const targetCalories = remaining > 0 ? Math.min(mealTarget, remaining) : mealTarget;
  const suggestions = getMealSuggestions(member, mealType, targetCalories);

  elements.suggestionSummary.innerHTML = `
    <strong>${escapeHtml(member.name)}</strong> còn khoảng
    <strong>${formatNumber(remaining)} calo</strong> trong ngày.
    Bữa ${escapeHtml(mealType)} nên ở mức khoảng
    <strong>${formatNumber(targetCalories)} calo</strong>.
  `;

  if (!suggestions.length) {
    elements.suggestionsList.innerHTML = `<div class="empty">Chưa có món phù hợp trong thư viện mẫu.</div>`;
    return;
  }

  elements.suggestionsList.innerHTML = suggestions.map((item, index) => `
    <article class="suggestion-card">
      <div>
        <div class="suggestion-score">Gợi ý ${index + 1} · phù hợp ${item.score}%</div>
        <h3>${escapeHtml(item.food)}</h3>
        <div class="meal-meta">
          <span>${formatNumber(item.calories)} calo</span>
          <span>Đạm ${formatNumber(item.protein)}g</span>
          <span>Carb ${formatNumber(item.carbs)}g</span>
          <span>Béo ${formatNumber(item.fat)}g</span>
        </div>
        ${renderPreferenceTags(item.tags.join(", "))}
      </div>
      <button class="secondary-button" type="button" data-add-suggestion="${item.food}">Thêm món</button>
    </article>
  `).join("");

  elements.suggestionsList.querySelectorAll("[data-add-suggestion]").forEach((button) => {
    button.addEventListener("click", () => {
      const suggestion = suggestions.find((item) => item.food === button.dataset.addSuggestion);
      if (!suggestion) return;

      state.meals.push({
        id: crypto.randomUUID(),
        memberId: member.id,
        date: elements.selectedDate.value,
        type: mealType,
        food: suggestion.food,
        calories: suggestion.calories,
        protein: suggestion.protein,
        carbs: suggestion.carbs,
        fat: suggestion.fat
      });

      saveState();
      render();
    });
  });
}

function drawWeeklyChart() {
  const canvas = elements.weeklyChart;
  const ctx = canvas.getContext("2d");
  const selectedMember = elements.chartMember.value || "all";
  const days = getWeekDays(elements.selectedDate.value);
  const values = days.map((date) => {
    const memberId = selectedMember === "all" ? null : selectedMember;
    return sumMeals(getMealsForDate(date, memberId)).calories;
  });

  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = Math.max(640, Math.floor(rect.width * dpr));
  canvas.height = Math.floor(340 * dpr);
  ctx.scale(dpr, dpr);

  const width = canvas.width / dpr;
  const height = canvas.height / dpr;
  ctx.clearRect(0, 0, width, height);

  const padding = { top: 28, right: 18, bottom: 52, left: 58 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;
  const maxValue = Math.max(500, ...values) * 1.15;

  ctx.strokeStyle = "#dfe5df";
  ctx.lineWidth = 1;
  ctx.fillStyle = "#66736b";
  ctx.font = "12px Arial";

  for (let i = 0; i <= 4; i += 1) {
    const y = padding.top + (chartHeight / 4) * i;
    const value = maxValue - (maxValue / 4) * i;
    ctx.beginPath();
    ctx.moveTo(padding.left, y);
    ctx.lineTo(width - padding.right, y);
    ctx.stroke();
    ctx.fillText(formatNumber(value), 8, y + 4);
  }

  const barGap = 14;
  const barWidth = Math.max(22, (chartWidth / values.length) - barGap);

  values.forEach((value, index) => {
    const x = padding.left + index * (chartWidth / values.length) + barGap / 2;
    const barHeight = (value / maxValue) * chartHeight;
    const y = padding.top + chartHeight - barHeight;
    const date = new Date(`${days[index]}T00:00:00`);

    ctx.fillStyle = "#21785d";
    roundedRect(ctx, x, y, barWidth, barHeight, 6);
    ctx.fill();

    ctx.fillStyle = "#1d2a24";
    ctx.font = "700 12px Arial";
    ctx.textAlign = "center";
    ctx.fillText(formatNumber(value), x + barWidth / 2, y - 8);

    ctx.fillStyle = "#66736b";
    ctx.font = "12px Arial";
    ctx.fillText(dayLabel(date), x + barWidth / 2, height - 26);
    ctx.fillText(`${date.getDate()}/${date.getMonth() + 1}`, x + barWidth / 2, height - 10);
  });

  ctx.textAlign = "left";
  elements.chartLegend.textContent = `Tổng calo từ ${formatDisplayDate(days[0])} đến ${formatDisplayDate(days[6])}`;
}

function getMealSuggestions(member, mealType, targetCalories) {
  const preferences = parsePreferences(member.preferences);
  return FOOD_LIBRARY
    .filter((item) => item.type === mealType)
    .map((item) => {
      const calorieDiff = Math.abs(item.calories - targetCalories);
      const calorieScore = Math.max(0, 55 - (calorieDiff / Math.max(targetCalories, 1)) * 55);
      const matchedTags = item.tags.filter((tag) => preferences.includes(normalizeText(tag)));
      const preferenceScore = preferences.length ? Math.min(35, matchedTags.length * 18) : 16;
      const proteinScore = item.protein >= 15 ? 10 : 5;

      return {
        ...item,
        score: Math.round(Math.min(100, calorieScore + preferenceScore + proteinScore))
      };
    })
    .sort((a, b) => b.score - a.score || Math.abs(a.calories - targetCalories) - Math.abs(b.calories - targetCalories))
    .slice(0, 3);
}

function getAdjustedGoal(member) {
  const factor = MODE_FACTORS[member.mode] || MODE_FACTORS.maintain;
  return Math.round(member.goal * factor);
}

function parsePreferences(value) {
  return String(value || "")
    .split(",")
    .map((item) => normalizeText(item))
    .filter(Boolean);
}

function renderPreferenceTags(value) {
  const tags = String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 6);

  if (!tags.length) {
    return `<div class="tags"><span class="tag">Chưa có sở thích</span></div>`;
  }

  return `<div class="tags">${tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("")}</div>`;
}

function getMealsForDate(date, memberId = null) {
  return state.meals.filter((meal) => {
    const sameDate = meal.date === date;
    const sameMember = memberId ? meal.memberId === memberId : true;
    return sameDate && sameMember;
  });
}

function sumMeals(meals) {
  return meals.reduce((total, meal) => ({
    calories: total.calories + meal.calories,
    protein: total.protein + meal.protein,
    carbs: total.carbs + meal.carbs,
    fat: total.fat + meal.fat
  }), { calories: 0, protein: 0, carbs: 0, fat: 0 });
}

function getWeekDays(dateString) {
  const selected = new Date(`${dateString}T00:00:00`);
  const start = new Date(selected);
  const mondayOffset = (selected.getDay() + 6) % 7;
  start.setDate(selected.getDate() - mondayOffset);

  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start);
    date.setDate(start.getDate() + index);
    return formatDate(date);
  });
}

function getMember(id) {
  return state.members.find((member) => member.id === id);
}

function migrateMembers() {
  let changed = false;
  state.members = state.members.map((member) => {
    const nextMember = {
      ...member,
      mode: member.mode || "maintain",
      preferences: member.preferences || ""
    };

    if (nextMember.mode !== member.mode || nextMember.preferences !== member.preferences) {
      changed = true;
    }

    return nextMember;
  });

  if (changed) {
    saveState();
  }
}

function loadState() {
  const fallback = { members: [], meals: [] };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return {
      members: Array.isArray(saved?.members) ? saved.members : [],
      meals: Array.isArray(saved?.meals) ? saved.meals : []
    };
  } catch {
    return fallback;
  }
}

function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function formatNumber(value) {
  return Math.round(value * 10) / 10;
}

function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric"
  });
}

function dayLabel(date) {
  return ["CN", "T2", "T3", "T4", "T5", "T6", "T7"][date.getDay()];
}

function normalizeText(value) {
  return String(value || "").trim().toLowerCase();
}

function roundedRect(ctx, x, y, width, height, radius) {
  const safeRadius = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + safeRadius, y);
  ctx.lineTo(x + width - safeRadius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + safeRadius);
  ctx.lineTo(x + width, y + height - safeRadius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - safeRadius, y + height);
  ctx.lineTo(x + safeRadius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - safeRadius);
  ctx.lineTo(x, y + safeRadius);
  ctx.quadraticCurveTo(x, y, x + safeRadius, y);
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
