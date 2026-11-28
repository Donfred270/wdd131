const products = [
  { id: "fc-1888", name: "Flux Capacitor" },
  { id: "fc-2050", name: "Power Laces" },
  { id: "fs-1987", name: "Time Circuits" },
  { id: "ac-2000", name: "Low Voltage Reactor" },
  { id: "jj-1969", name: "Warp Equalizer" }
];

const productSelect = document.querySelector("#product");
const reviewStatus = document.querySelector("#review-status");

if (productSelect) {
  for (const { id, name } of products) {
    productSelect.add(new Option(name, id));
  }
}

if (reviewStatus) {
  const query = new URLSearchParams(window.location.search);
  const product = products.find(({ id }) => id === query.get("product"));
  const rating = query.get("rating") ?? "";
  const installation = query.get("installation") ?? "";
  const submitted = product && /^[1-5]$/.test(rating) && /^\d{4,}-\d{2}-\d{2}$/.test(installation);

  if (submitted) {
    document.querySelector("#confirmation-title").textContent = "Thank you for your review!";
    reviewStatus.textContent = `Your review for ${product.name} is complete.`;
  }

  try {
    const countKey = "wdd131ProductReviewCount";
    const savedCount = Number(localStorage.getItem(countKey));
    let count = Number.isSafeInteger(savedCount) && savedCount >= 0 ? savedCount : 0;

    if (submitted && !history.state?.reviewCounted) {
      count += 1;
      localStorage.setItem(countKey, String(count));
      history.replaceState({ reviewCounted: true }, "");
    }

    document.querySelector("#review-count").textContent = count;
    document.querySelector("#review-total").hidden = false;
  } catch {
    if (submitted) {
      reviewStatus.textContent += " The review count is unavailable in this browser.";
    }
  }
}
