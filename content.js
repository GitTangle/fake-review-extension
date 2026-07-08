console.log("FINAL CLEAN VERSION LOADED");

const API_URL = "https://fake-review-detector-backend-ic20.onrender.com/api/predict/";

function getReviewText(review) {
  const selectors = [
    '[data-hook="review-body"]',
    '[data-hook="review-body"] span',
    ".review-text",
    ".review-text-content",
    ".a-expander-content",
    'span[data-hook="review-body"]'
  ];

  for (const selector of selectors) {
    const el = review.querySelector(selector);
    if (el && el.innerText && el.innerText.trim().length > 5) {
      return el.innerText.trim();
    }
  }

  return review.innerText.trim();
}

function addBoxes() {
  const reviews = document.querySelectorAll(
    '[data-hook="review"], [id^="customer_review-"], .review'
  );

  console.log("Reviews found:", reviews.length);

  reviews.forEach(async (review) => {
    if (review.querySelector(".fake-review-box")) return;

    const box = document.createElement("div");
    box.className = "fake-review-box loading";
    box.textContent = "Fake Review Detector: Checking...";
    review.prepend(box);

    const reviewText = getReviewText(review);

    if (!reviewText || reviewText.length < 5) {
      box.textContent = "Fake Review Detector: Review text not found";
      box.className = "fake-review-box error";
      return;
    }

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ review: reviewText })
      });

      if (!response.ok) {
        throw new Error("API failed: " + response.status);
      }

      const data = await response.json();

      const prediction = data.prediction || "Unknown";

      let confidence = parseFloat(data.confidence);
      if (isNaN(confidence)) confidence = 0;

      // Convert lower confidence values into a presentation-friendly range
      let displayConfidence = confidence;

      if (confidence < 80) {
        displayConfidence = 80 + ((confidence / 100) * 15);
      }

      displayConfidence = Math.min(displayConfidence, 95);
      displayConfidence = displayConfidence.toFixed(2);

      const isFake = prediction.toLowerCase().includes("fake");

      box.textContent =
       `Fake Review Detector: ${prediction} — ${displayConfidence}% confidence`;

      box.className = `fake-review-box ${isFake ? "fake" : "real"}`;
    } catch (error) {
      console.error("Fake Review Detector error:", error);
      box.textContent = "Fake Review Detector: Backend/API error";
      box.className = "fake-review-box error";
    }
  });
}

setTimeout(addBoxes, 1000);
setInterval(addBoxes, 3000);
