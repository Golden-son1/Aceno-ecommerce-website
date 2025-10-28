// /JS/login.js

// ===============================
// 🔹 IMPORTS
// ===============================
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import {
    getAuth,
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    RecaptchaVerifier,
    signInWithPhoneNumber,
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

// ===============================
// 🔹 FIREBASE CONFIG
// ===============================
const firebaseConfig = {
    apiKey: "AIzaSyCGGYgvr2huD6L65G56pCeOIE_MMzc3fXQ",
    authDomain: "reid-fashion.firebaseapp.com",
    projectId: "reid-fashion",
    storageBucket: "reid-fashion.firebasestorage.app",
    messagingSenderId: "680159626729",
    appId: "1:680159626729:web:aaa639eff3a9d84ba5b778",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// ===============================
// 🔹 HELPER FUNCTION
// ===============================
function setLoading(button, isLoading, text) {
    button.disabled = isLoading;
    button.textContent = text;
    if (isLoading) button.classList.add("btn-loading");
    else button.classList.remove("btn-loading");
}

// ===============================
// 🔹 EMAIL LOGIN
// ===============================
const loginForm = document.getElementById("login-form");
const loginBtn = document.getElementById("login-btn");

if (loginForm) {
    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value.trim();

        try {
            setLoading(loginBtn, true, "Logging in...");
            await signInWithEmailAndPassword(auth, email, password);
            alert("✅ Login successful!");
            window.location.href = "/index.html";
        } catch (error) {
            alert("❌ Login failed: " + error.message);
        } finally {
            setLoading(loginBtn, false, "Login");
        }
    });
}

// ===============================
// 🔹 GOOGLE LOGIN
// ===============================
const googleBtn = document.querySelector(".social-btn.google");
if (googleBtn) {
    googleBtn.addEventListener("click", async () => {
        const provider = new GoogleAuthProvider();
        try {
            setLoading(googleBtn, true, "Connecting...");
            await signInWithPopup(auth, provider);
            alert("✅ Google login successful!");
            window.location.href = "/index.html";
        } catch (error) {
            // Note: Firebase will often block Google Sign-In if the provider is not enabled in the Console.
            alert("❌ Google login failed. Check Firebase settings: " + error.message);
        } finally {
            setLoading(googleBtn, false, "Continue with Google");
        }
    });
}

// ===============================
// 🔹 PHONE LOGIN
// ===============================
const phoneLoginBtn = document.getElementById("phone-login-btn");
const phoneSection = document.getElementById("phone-login-section");
const sendOtpBtn = document.getElementById("send-otp-btn");
const verifyOtpBtn = document.getElementById("verify-otp-btn");
const otpCodeInput = document.getElementById("otp-code");
const phoneInputField = document.getElementById("phone-number");
let confirmationResult;

// Initialize country input
if (phoneInputField) {
    window.intlTelInput(phoneInputField, {
        initialCountry: "ng",
        preferredCountries: ["ng", "gh", "us", "gb", "ca"],
        utilsScript:
            "https://cdnjs.cloudflare.com/ajax/libs/intl-tel-input/18.2.1/js/utils.js",
    });
}

// 🔹 Recaptcha Setup
function setupRecaptcha() {
    // Only set up Recaptcha once
    if (!window.recaptchaVerifier) {
        if (!auth) {
            console.error("Firebase Auth not initialized yet!");
            return;
        }

        window.recaptchaVerifier = new RecaptchaVerifier(
            "recaptcha-container",
            { size: "normal" }, // 'normal' or 'invisible'
            auth
        );

        // Render the widget so it appears on the page
        window.recaptchaVerifier.render().then((widgetId) => {
             console.log("Recaptcha rendered with ID:", widgetId);
        });
    }
}


if (phoneLoginBtn) {
    phoneLoginBtn.addEventListener("click", () => {
        phoneSection.classList.toggle("active");
        if (phoneSection.classList.contains("active")) {
            setupRecaptcha();
        }
        phoneLoginBtn.textContent = phoneSection.classList.contains("active")
            ? "Hide Phone Login"
            : "Login with Phone";
    });
}

// ✅ Send OTP
if (sendOtpBtn) {
    sendOtpBtn.addEventListener("click", async () => {
        const iti = window.intlTelInputGlobals.getInstance(phoneInputField);
        // Get the full E.164 format number (e.g., +23480...)
        const phoneNumber = iti.getNumber(window.intlTelInputUtils.numberFormat.E164);

        if (!phoneNumber || !iti.isValidNumber()) return alert("Enter a valid phone number!");
        
        // Ensure RecaptchaVerifier is set up
        if (!window.recaptchaVerifier) {
             alert("Error: reCAPTCHA not initialized. Try reloading.");
             return;
        }

        try {
            setLoading(sendOtpBtn, true, "Sending...");
            
            // This is the core call that sends the SMS
            confirmationResult = await signInWithPhoneNumber(
                auth,
                phoneNumber,
                window.recaptchaVerifier
            );
            
            alert("📲 OTP sent! Check your phone.");
            document.getElementById("otp-section").style.display = "block";
        } catch (error) {
            alert("❌ Failed to send OTP. Check console for details. Error: " + error.message);
            console.error("OTP Error:", error);
        } finally {
            setLoading(sendOtpBtn, false, "Send OTP");
        }
    });
}

// ✅ Verify OTP
if (verifyOtpBtn) {
    verifyOtpBtn.addEventListener("click", async () => {
        const otpCode = otpCodeInput.value.trim();
        if (!otpCode) return alert("Enter the OTP!");

        try {
            setLoading(verifyOtpBtn, true, "Verifying...");
            // confirmationResult comes from the successful signInWithPhoneNumber call
            await confirmationResult.confirm(otpCode);
            alert("✅ Phone login successful!");
            window.location.href = "/index.html";
        } catch (error) {
            alert("❌ Verification failed: " + error.message);
        } finally {
            setLoading(verifyOtpBtn, false, "Verify OTP");
        }
    });
}

// ===============================
// 🛒 CART SYSTEM (Existing Logic)
// ===============================
// ... (Your existing cart functions like getLoggedInUser, loadCart, saveCart, updateCartCount, etc., remain here)

const cartCountElement = document.querySelector(".cart-count");

function getLoggedInUser() {
    return auth.currentUser;
}

function loadCart() {
    const user = getLoggedInUser();
    if (!user) return [];
    const cartKey = `cart_${user.uid}`;
    return JSON.parse(localStorage.getItem(cartKey)) || [];
}

function saveCart(cart) {
    const user = getLoggedInUser();
    if (!user) return;
    const cartKey = `cart_${user.uid}`;
    localStorage.setItem(cartKey, JSON.stringify(cart));
}

function updateCartCount() {
    const cart = loadCart();
    if (cartCountElement) cartCountElement.textContent = cart.length;
}

function addToCart(product) {
    const user = getLoggedInUser();
    if (!user) {
        window.location.href = "/TML/login.html";
        return;
    }

    let cart = loadCart();
    const exists = cart.find((item) => item.id === product.id);

    if (exists) {
        alert("🛍️ Item already in cart!");
    } else {
        cart.push(product);
        saveCart(cart);
        updateCartCount();
        alert("✅ Added to cart!");
    }
}

// Attach add-to-cart buttons
document.querySelectorAll(".add-to-cart-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
        const product = {
            id: btn.dataset.id,
            name: btn.dataset.name,
            price: btn.dataset.price,
            img: btn.dataset.img,
        };
        addToCart(product);
    });
});

// Update cart when user logs in
onAuthStateChanged(auth, (user) => {
    if (user) updateCartCount();
});