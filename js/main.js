/* ==========================================================================
   ダミー歯科クリニック main.js（Vanilla JS）
   方針：見た目は CSS に用意しておき、JS は「クラスの付け外し」を担当する
   ========================================================================== */

// <html> に .is-js を付ける（JS が動いているときだけフェードイン用に要素を隠すため）
document.documentElement.classList.add("is-js");

/* --------------------------------------------------------------------------
   共通：よく使う要素と関数
   -------------------------------------------------------------------------- */
const header = document.querySelector(".header");

// OS の「視差効果を減らす」設定が ON かどうか（ON なら動きを省略する）
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// 指定した縦位置（px）までスクロールする
function scrollToY(y) {
  window.scrollTo({
    top: y,
    behavior: reducedMotion.matches ? "auto" : "smooth",
  });
}

// 要素の位置までスクロールする（固定ヘッダーの高さ分を引いて、隠れないようにする）
function scrollToElement(element) {
  const elementTop = element.getBoundingClientRect().top + window.scrollY;
  scrollToY(elementTop - header.offsetHeight);
}

/* --------------------------------------------------------------------------
   1. スムーススクロール
   -------------------------------------------------------------------------- */
// href が「#」で始まるリンクを全部取得（ナビ・ロゴ・ヒーローのボタン）
const pageLinks = document.querySelectorAll('a[href^="#"]');

pageLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const href = link.getAttribute("href");

    // href="#" はページの先頭へ
    if (href === "#") {
      event.preventDefault();
      scrollToY(0);
      return;
    }

    // href="#services" なら id="services" の要素を探す
    const target = document.querySelector(href);
    if (!target) return; // 見つからなければ何もしない（ブラウザ標準の動きに任せる）

    event.preventDefault(); // 標準の「一瞬でジャンプ」を止める
    scrollToElement(target);
  });
});

/* --------------------------------------------------------------------------
   2. ハンバーガーメニュー
   -------------------------------------------------------------------------- */
const hamburger = document.querySelector(".header__hamburger");
const nav = document.querySelector(".header__nav");
const navLinks = document.querySelectorAll(".header__link");

function openMenu() {
  hamburger.classList.add("is-open");
  nav.classList.add("is-open");
  hamburger.setAttribute("aria-expanded", "true"); // 読み上げソフトに「開いている」と伝える
  hamburger.setAttribute("aria-label", "メニューを閉じる");
}

function closeMenu() {
  hamburger.classList.remove("is-open");
  nav.classList.remove("is-open");
  hamburger.setAttribute("aria-expanded", "false");
  hamburger.setAttribute("aria-label", "メニューを開く");
}

// アイコンをクリック：開いていれば閉じる、閉じていれば開く
hamburger.addEventListener("click", () => {
  if (nav.classList.contains("is-open")) {
    closeMenu();
  } else {
    openMenu();
  }
});

// メニュー項目をクリックしたら閉じる
navLinks.forEach((link) => {
  link.addEventListener("click", closeMenu);
});

// Esc キーでも閉じる
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    closeMenu();
    hamburger.focus();
  }
});

// 画面幅がタブレット以上（768px〜）になったら、開いた状態をリセットする
const tabletUp = window.matchMedia("(min-width: 768px)");
tabletUp.addEventListener("change", (event) => {
  if (event.matches) closeMenu();
});

/* --------------------------------------------------------------------------
   3. アコーディオン FAQ
   -------------------------------------------------------------------------- */
const faqQuestions = document.querySelectorAll(".faq__question");

faqQuestions.forEach((question) => {
  question.addEventListener("click", () => {
    // クリックされた質問の親（.faq__item）だけを対象にする
    const item = question.closest(".faq__item");
    const isOpen = item.classList.toggle("is-open"); // toggle は付け外し後の状態（true/false）を返す
    question.setAttribute("aria-expanded", String(isOpen));
  });
});

/* --------------------------------------------------------------------------
   4. スクロールに応じた変化（トップへ戻るボタン・ヘッダー）
   -------------------------------------------------------------------------- */
const backToTop = document.querySelector(".back-to-top");
const BACK_TO_TOP_SHOW_Y = 400; // これ以上スクロールしたらボタンを表示（px）

function handleScroll() {
  const y = window.scrollY;

  // classList.toggle(クラス名, true/false)：true なら付ける、false なら外す
  backToTop.classList.toggle("is-visible", y > BACK_TO_TOP_SHOW_Y);
  header.classList.toggle("is-scrolled", y > 0);
}

// passive: true は「スクロールを止めません」という宣言（スクロールが滑らかになる）
window.addEventListener("scroll", handleScroll, { passive: true });
handleScroll(); // 途中の位置で再読み込みした場合に備えて、最初に1回実行

backToTop.addEventListener("click", () => {
  scrollToY(0);
});

/* --------------------------------------------------------------------------
   5. スクロールでフェードイン（IntersectionObserver）
   -------------------------------------------------------------------------- */
const fadeTargets = document.querySelectorAll(".fade-in");

const fadeObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return; // 画面に入っていなければ何もしない
      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target); // 1回表示したら監視をやめる
    });
  },
  { rootMargin: "0px 0px -10% 0px" } // 画面の下 10% より上に入ったら表示
);

fadeTargets.forEach((target) => {
  fadeObserver.observe(target);
});

/* --------------------------------------------------------------------------
   6. お問い合わせフォーム（バリデーション → 確認 → 完了）
   -------------------------------------------------------------------------- */
const form = document.querySelector("#contact-form");
const confirmArea = document.querySelector("#contact-confirm");
const completeArea = document.querySelector("#contact-complete");
const contactPanel = document.querySelector("#contact-panel");

// メール形式のチェック用（「@ の前後に空白と @ 以外の文字がある」＋「@ の後ろに . がある」）
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// 項目ごとのチェック内容。問題なければ ""（空文字）、問題があればエラーメッセージを返す
const validators = {
  name(value) {
    if (value === "") return "お名前を入力してください";
    return "";
  },
  email(value) {
    if (value === "") return "メールアドレスを入力してください";
    if (!EMAIL_PATTERN.test(value)) return "メールアドレスの形式が正しくありません（例：hanako@example.com）";
    return "";
  },
  message(value) {
    if (value === "") return "お問い合わせ内容を入力してください";
    return "";
  },
};

// チェック対象の入力欄（name 属性が validators にあるもの）
const fields = Array.from(form.elements).filter((element) => element.name in validators);

// 1項目をチェックして、結果を画面に表示する。OK なら true を返す
function validateField(field) {
  const value = field.value.trim(); // trim()：前後の空白を取り除く（空白だけの入力も NG にするため）
  const message = validators[field.name](value);
  const errorElement = document.querySelector(`#${field.id}-error`);

  const hasError = message !== "";
  field.classList.toggle("is-error", hasError);
  field.setAttribute("aria-invalid", String(hasError)); // 読み上げソフトに「エラーあり」と伝える
  errorElement.textContent = message;

  return !hasError;
}

// リアルタイムバリデーション
fields.forEach((field) => {
  // 入力欄からフォーカスが外れたとき（blur）にチェック
  field.addEventListener("blur", () => {
    validateField(field);
  });

  // すでにエラーが出ている欄は、入力するたびに再チェック（直したらすぐエラーが消える）
  field.addEventListener("input", () => {
    if (field.classList.contains("is-error")) {
      validateField(field);
    }
  });
});

// 入力 / 確認 / 完了 のうち、指定した画面だけを表示する
function showStep(stepElement, focusElement) {
  [form, confirmArea, completeArea].forEach((element) => {
    element.hidden = element !== stepElement;
  });
  scrollToElement(contactPanel);
  focusElement.focus({ preventScroll: true }); // 読み上げソフト・キーボード操作の位置も移す
}

// 送信ボタン（確認する）
form.addEventListener("submit", (event) => {
  event.preventDefault(); // ページのリロードを止める

  // 全項目をチェック（map で全部実行してから判定するので、エラーが全項目同時に表示される）
  const results = fields.map((field) => validateField(field));
  const isAllValid = results.every((result) => result === true);

  if (!isAllValid) {
    // 最初のエラー項目にカーソルを移す
    const firstError = fields.find((field) => field.classList.contains("is-error"));
    firstError.focus();
    return;
  }

  // 確認画面に入力内容を入れる（textContent なので、タグを入力されても HTML として解釈されない）
  document.querySelector("#confirm-name").textContent = form.elements.name.value.trim();
  document.querySelector("#confirm-email").textContent = form.elements.email.value.trim();
  document.querySelector("#confirm-message").textContent = form.elements.message.value.trim();

  showStep(confirmArea, document.querySelector("#contact-confirm-lead"));
});

// 確認画面：修正する → 入力画面へ戻る（入力内容はそのまま残る）
document.querySelector("#confirm-back").addEventListener("click", () => {
  showStep(form, form.elements.name);
});

// 確認画面：送信する → 完了画面へ（実際の送信処理は Week 8 で実装）
document.querySelector("#confirm-send").addEventListener("click", () => {
  form.reset(); // 入力内容をクリア
  showStep(completeArea, document.querySelector("#contact-complete-title"));
});

// 完了画面：フォームに戻る
document.querySelector("#complete-reset").addEventListener("click", () => {
  showStep(form, form.elements.name);
});
