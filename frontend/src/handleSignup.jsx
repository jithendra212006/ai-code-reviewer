import axios from "axios"; 

// Signup button click
const handleSignup = async (e) => {
  e.preventDefault();

  try {
    const res = await axios.post("http://localhost:5000/api/auth/signup", {
      name,
      email,
      password,
    });

    console.log("Signup success:", res.data);

    // Animate then redirect to login (or editor if you want)
    gsap.to(containerRef.current, {
      opacity: 0,
      y: -40,
      duration: 0.5,
      ease: "power3.in",
      onComplete: () => navigate("/login"), // better to go login after signup
    });
  } catch (err) {
    console.error("Signup error:", err.response?.data || err.message);
    alert(err.response?.data?.message || "Signup failed");
  }
};
