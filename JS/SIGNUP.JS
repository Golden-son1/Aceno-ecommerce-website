// /JS/signup.js

// Import Firebase libraries
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, updateProfile } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import { getFirestore, doc, setDoc } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

// --- Your Firebase configuration ---
const firebaseConfig = {
  apiKey: "AIzaSyCGGYgvr2huD6L65G56pCeOIE_MMzc3fXQ",
  authDomain: "reid-fashion.firebaseapp.com",
  projectId: "reid-fashion",
  storageBucket: "reid-fashion.firebasestorage.app",
  messagingSenderId: "680159626729",
  appId: "1:680159626729:web:aaa639eff3a9d84ba5b778"
};

// --- Initialize Firebase ---
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// --- Password toggle (eye icon) ---
const passwordInput = document.getElementById("password");
const toggleIcon = document.querySelector(".password-toggle");

if (toggleIcon) {
  toggleIcon.addEventListener("click", () => {
    const type = passwordInput.type === "password" ? "text" : "password";
    passwordInput.type = type;
    toggleIcon.classList.toggle("fa-eye-slash");
  });
}

// --- Password validation ---
passwordInput.addEventListener("input", () => {
  const value = passwordInput.value;
  document.getElementById("length").className = value.length >= 8 ? "valid" : "invalid";
  document.getElementById("upper").className = /[A-Z]/.test(value) ? "valid" : "invalid";
  document.getElementById("number").className = /\d/.test(value) ? "valid" : "invalid";
});

// --- Handle sign-up form submission ---
const form = document.getElementById("signup-form");


form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const firstName = document.getElementById("firstName").value.trim();
  const lastName = document.getElementById("lastName").value.trim();
  const email = document.getElementById("email").value.trim();
  const phone = document.getElementById("phone").value.trim();
  const password = passwordInput.value.trim();

  // --- Password validation rules ---
  if (password.length < 8) {
    alert("❌ Password must be at least 8 characters long.");
    return;
  }
  if (!/[A-Z]/.test(password)) {
    alert("❌ Password must contain at least one uppercase letter.");
    return;
  }
  if (!/\d/.test(password)) {
    alert("❌ Password must contain at least one number.");
    return;
  }

  const signupBtn = document.getElementById("signup-btn");

  // --- Start loading state ---
  signupBtn.disabled = true;
  signupBtn.classList.add("loading");

  try {
    // Create user in Firebase
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Update profile display name
    await updateProfile(user, { displayName: `${firstName} ${lastName}` });

    // Save user info in Firestore
    await setDoc(doc(db, "users", user.uid), {
      firstName,
      lastName,
      email,
      phone,
      createdAt: new Date(),
    });

    alert("✅ Account created successfully!");
    window.location.href = "./login.html"; // Redirect to login
  } catch (error) {
    alert("❌ Error: " + error.message);
    signupBtn.disabled = false;
    signupBtn.classList.remove("loading");
  }
});
