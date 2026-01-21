const mealsGrid = document.getElementById("meals");
const favoriteList = document.getElementById("fav-meals");
const mealPopup = document.getElementById("meal-popup");
const mealInfoContainer = document.getElementById("meal-info");
const closePopupBtn = document.getElementById("close-popup");
const searchInput = document.getElementById("search-term");
const searchButton = document.getElementById("search");

// Ініціалізація
getRandomMeal();
updateFavoritesDisplay();

async function getRandomMeal() {
  try {
    const resp = await fetch(
      "https://www.themealdb.com/api/json/v1/1/random.php",
    );
    const respData = await resp.json();
    const randomMeal = respData.meals[0];
    renderMealCard(randomMeal, true);
  } catch (error) {
    console.error("Error fetching random meal");
  }
}

async function getMealById(id) {
  const resp = await fetch(
    "https://www.themealdb.com/api/json/v1/1/lookup.php?i=" + id,
  );
  const respData = await resp.json();
  return respData.meals[0];
}

async function getMealsBySearch(term) {
  const resp = await fetch(
    "https://www.themealdb.com/api/json/v1/1/search.php?s=" + term,
  );
  const respData = await resp.json();
  return respData.meals;
}

function renderMealCard(mealData, isRandom = false) {
  const mealCard = document.createElement("div");
  mealCard.classList.add("meal-card");

  mealCard.innerHTML = `
        <div class="meal-header">
            ${isRandom ? `<span class="tag-random">Recipe of the Day</span>` : ""}
            <img src="${mealData.strMealThumb}" alt="${mealData.strMeal}">
        </div>
        <div class="meal-footer">
            <h4>${mealData.strMeal}</h4>
            <button class="like-btn"><i class="fas fa-heart"></i></button>
        </div>
    `;

  const likeBtn = mealCard.querySelector(".like-btn");

  // Перевіряємо, чи вже в обраному
  const mealIds = getFavoritesFromLS();
  if (mealIds.includes(mealData.idMeal)) {
    likeBtn.classList.add("active");
  }

  likeBtn.addEventListener("click", (e) => {
    e.stopPropagation(); // Щоб не відкривався попап при кліку на серце

    if (likeBtn.classList.contains("active")) {
      removeFavorite(mealData.idMeal);
      likeBtn.classList.remove("active");
    } else {
      addFavorite(mealData.idMeal);
      likeBtn.classList.add("active");
    }
    updateFavoritesDisplay();
  });

  mealCard.addEventListener("click", () => {
    showMealDetails(mealData);
  });

  mealsGrid.appendChild(mealCard);
}

function addFavorite(mealId) {
  const mealIds = getFavoritesFromLS();
  localStorage.setItem("favoriteMeals", JSON.stringify([...mealIds, mealId]));
}

function removeFavorite(mealId) {
  const mealIds = getFavoritesFromLS();
  localStorage.setItem(
    "favoriteMeals",
    JSON.stringify(mealIds.filter((id) => id !== mealId)),
  );
}

function getFavoritesFromLS() {
  const mealIds = JSON.parse(localStorage.getItem("favoriteMeals"));
  return mealIds === null ? [] : mealIds;
}

async function updateFavoritesDisplay() {
  favoriteList.innerHTML = "";
  const mealIds = getFavoritesFromLS();

  for (let i = 0; i < mealIds.length; i++) {
    const mealId = mealIds[i];
    const meal = await getMealById(mealId);
    renderFavoriteItem(meal);
  }
}

function renderFavoriteItem(mealData) {
  const favItem = document.createElement("li");

  favItem.innerHTML = `
        <img src="${mealData.strMealThumb}" alt="${mealData.strMeal}">
        <span>${mealData.strMeal}</span>
        <button class="remove-fav-btn"><i class="fas fa-times-circle"></i></button>
    `;

  const btn = favItem.querySelector(".remove-fav-btn");
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    removeFavorite(mealData.idMeal);
    updateFavoritesDisplay();

    // Оновити сердечко в основній сітці, якщо картка там є
    // (спрощення: перезавантажуємо сітку або просто прибираємо клас active, якщо знайдемо елемент)
  });

  favItem.addEventListener("click", () => {
    showMealDetails(mealData);
  });

  favoriteList.appendChild(favItem);
}

function showMealDetails(mealData) {
  mealInfoContainer.innerHTML = "";
  const mealContent = document.createElement("div");

  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    if (mealData["strIngredient" + i]) {
      ingredients.push(
        `${mealData["strIngredient" + i]} - ${mealData["strMeasure" + i]}`,
      );
    } else {
      break;
    }
  }

  mealContent.innerHTML = `
        <h1>${mealData.strMeal}</h1>
        <img src="${mealData.strMealThumb}" alt="${mealData.strMeal}">
        <h3>Instructions:</h3>
        <p>${mealData.strInstructions}</p>
        <h3>Ingredients:</h3>
        <ul>
            ${ingredients.map((ing) => `<li>${ing}</li>`).join("")}
        </ul>
    `;

  mealInfoContainer.appendChild(mealContent);
  mealPopup.classList.remove("hidden");
}

searchButton.addEventListener("click", async () => {
  const search = searchInput.value;
  if (search) {
    mealsGrid.innerHTML = "";
    const meals = await getMealsBySearch(search);
    if (meals) {
      meals.forEach((meal) => {
        renderMealCard(meal);
      });
    }
  }
});

searchInput.addEventListener("keypress", async (e) => {
  if (e.key === "Enter") {
    searchButton.click();
  }
});

closePopupBtn.addEventListener("click", () => {
  mealPopup.classList.add("hidden");
});
